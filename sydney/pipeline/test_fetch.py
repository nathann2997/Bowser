"""Tests for fetch.py's download helpers, with requests faked: nothing here touches the network.
Run: python3 -m unittest sydney/pipeline/test_fetch.py"""
import io, os, sys, tempfile, unittest
from unittest import mock

import pandas as pd
import requests
from urllib.parse import urlsplit

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import fetch   # defines the pulls only: the fetch loop runs when fetch.py is run as a script


def response(status=200, body=b"", ctype="application/octet-stream", url="https://www.eia.gov/x"):
    """A real requests.Response, as get() returns it (body already read)"""
    r = requests.Response()
    r.status_code, r._content, r.url = status, body, url
    r.reason = {200: "OK", 403: "Forbidden", 503: "Service Unavailable"}.get(status, "")
    r.headers["content-type"] = ctype
    return r


def xlsx(sheet, rows):
    buf = io.BytesIO()
    with pd.ExcelWriter(buf, engine="openpyxl") as w:
        pd.DataFrame(rows).to_excel(w, sheet_name=sheet, index=False, header=False)
    return buf.getvalue()


class Streamed:
    """What requests.get(..., stream=True) gives get(): headers, a url, chunks"""
    def __init__(self, status, body=b"ok", url="https://www.rba.gov.au/f.csv"):
        self.status_code, self.url, self.headers, self._body = status, url, {"content-length": str(len(body))}, body
    def iter_content(self, n): yield self._body
    def close(self): pass


class Import(unittest.TestCase):
    def test_importing_fetches_nothing(self):
        self.assertEqual(fetch.log, [])        # the loop over the pulls didn't run
        self.assertEqual(fetch.failed, [])


class PullMacro(unittest.TestCase):
    """2026-12-19 on: EIA refused the downloads, and every run logged only "macro: FAILED ValueError: Excel file format
    cannot be determined", which named neither the site nor the status"""
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        p = mock.patch.object(fetch, "INBOX", self.tmp.name); p.start(); self.addCleanup(p.stop)

    def run_with(self, by_url):
        with mock.patch.object(fetch, "get", side_effect=lambda url, **kw: by_url(url)):
            return fetch.pull_macro()

    def test_a_refused_download_names_its_status_and_url(self):
        with self.assertRaises(requests.HTTPError) as e:
            self.run_with(lambda url: response(403, b"<html>Access denied</html>", "text/html", url))
        self.assertIn("403", str(e.exception))
        self.assertIn("eia.gov", str(e.exception))
        self.assertEqual(os.listdir(self.tmp.name), [])   # nothing written for update.py

    def test_a_page_where_a_spreadsheet_should_be_names_the_site(self):
        with self.assertRaises(RuntimeError) as e:
            self.run_with(lambda url: response(200, b"<!DOCTYPE html><title>Just a moment</title>", "text/html", url))
        msg = str(e.exception)
        self.assertIn("www.eia.gov", msg)
        self.assertIn("HTTP 200", msg)
        self.assertIn("text/html", msg)
        self.assertLess(len(f"macro: FAILED RuntimeError: {msg}"), 230)   # fits the log line (fetch cuts at 200)

    def test_the_rba_files_are_checked_too(self):
        brent = xlsx("Data 1", [["Back to Contents"], ["Sourcekey"], ["Date", "Brent"], [pd.Timestamp("2026-12-17"), 92.59]])
        def by_url(url):
            if urlsplit(url).hostname == "www.eia.gov": return response(200, brent, url=url)
            return response(403, b"denied", "text/html", url)
        with self.assertRaises(requests.HTTPError) as e:
            self.run_with(by_url)
        self.assertIn("rba.gov.au", str(e.exception))


class PullNsw(unittest.TestCase):
    def test_a_refused_key_says_401_not_keyerror(self):
        url = "https://api.onegov.nsw.gov.au/oauth/client_credential/accesstoken?grant_type=client_credentials"
        with mock.patch.dict(os.environ, {"NSW_API_KEY": "KEY-1234", "NSW_API_SECRET": "SECRET-5678"}), \
             mock.patch.object(fetch, "get", return_value=response(401, b'{"ErrorCode":"invalid_client"}', "application/json", url)) as g:
            with self.assertRaises(requests.HTTPError) as e: fetch.pull_nsw()
        msg = str(e.exception)
        self.assertIn("401", msg)
        self.assertNotIn("KEY-1234", msg); self.assertNotIn("SECRET-5678", msg)   # the log line carries no credential
        self.assertEqual(g.call_count, 1)                                         # no prices call without a token


class Get(unittest.TestCase):
    def setUp(self):
        p = mock.patch.object(fetch.time, "sleep"); p.start(); self.addCleanup(p.stop)

    def test_retries_a_5xx_then_returns_the_answer(self):
        with mock.patch.object(fetch.requests, "get", side_effect=[Streamed(503), Streamed(200, b"prices")]) as g:
            r = fetch.get("https://www.rba.gov.au/f.csv")
        self.assertEqual((r.status_code, r._content, g.call_count), (200, b"prices", 2))
        self.assertEqual(g.call_args.kwargs["timeout"], 90)   # every call has a timeout

    def test_a_4xx_comes_back_at_once_for_the_caller_to_check(self):
        with mock.patch.object(fetch.requests, "get", side_effect=[Streamed(403, b"no")]) as g:
            r = fetch.get("https://www.rba.gov.au/f.csv")
        self.assertEqual((r.status_code, g.call_count), (403, 1))
        with self.assertRaises(requests.HTTPError): fetch.ok(response(403, url=r.url))

    def test_network_errors_are_retried_then_raised(self):
        with mock.patch.object(fetch.requests, "get", side_effect=requests.ConnectionError("down")) as g:
            with self.assertRaises(requests.ConnectionError): fetch.get("https://www.rba.gov.au/f.csv", tries=3)
        self.assertEqual(g.call_count, 3)

    def test_other_hosts_are_refused_before_any_request(self):
        with mock.patch.object(fetch.requests, "get") as g:
            with self.assertRaises(RuntimeError): fetch.get("https://example.com/f.csv")
            with self.assertRaises(RuntimeError): fetch.get("http://www.rba.gov.au/f.csv")   # https only
        g.assert_not_called()


if __name__ == "__main__":
    unittest.main()
