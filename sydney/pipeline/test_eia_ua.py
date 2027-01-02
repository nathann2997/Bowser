"""EIA refuses the browser User-Agent fetch.py sends elsewhere (403 since 19 Dec 2026): every EIA download uses EIA_UA.
Reads fetch.py as text: the checks are about what the source sends, not a live request."""
import os, re, unittest

SRC = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "fetch.py")).read()


class EiaUserAgent(unittest.TestCase):
    def test_eia_downloads_use_the_plain_user_agent(self):
        # straight through get(), or read_sheet(url, headers, ...), which passes its headers to get()
        calls = re.findall(r"get\((EIA_\w+)[^)]*?headers=(\w+)", SRC) + re.findall(r"read_sheet\((EIA_\w+), (\w+)", SRC)
        self.assertEqual(sorted(u for u, _ in calls), ["EIA_BRENT", "EIA_PAGE", "EIA_ULSD"])
        self.assertEqual({h for _, h in calls}, {"EIA_UA"})
        self.assertIn("r = ok(get(url, headers=headers))", SRC)   # read_sheet sends what it's given
        # and no request written with an EIA address in place sends the browser string (a regex over fetch.py's source
        # lines, not a URL check)
        eia = re.compile(r"https://(?:www\.)?eia\.gov/")
        for line in SRC.splitlines():
            if eia.search(line) and "get(" in line: self.assertNotIn("headers=UA", line)

    def test_eia_user_agent_is_not_a_browser_string(self):
        ua = re.search(r'^EIA_UA = \{"User-Agent": "([^"]+)"\}', SRC, re.M).group(1)
        self.assertNotIn("Mozilla", ua)
        self.assertIn("checkbowser.app", ua)


if __name__ == "__main__":
    unittest.main()
