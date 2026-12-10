// Resource shrinking (Play Console on 1.1.1, 2026-12-10: "Resource shrinking isn't enabled"). The shrinker removes
// resources the code doesn't name; the ones found by name at run time are the images and files bundled from JS
// (require('…png'), here the widget's mark): React Native copies them into res/drawable-* and res/raw named after their
// path (assets_brand_widgetmark, node_modules_exporouter_assets_…), and React Native, expo-asset, expo-updates and
// react-native-android-widget (ResourceUtils.getResourceId -> getIdentifier) look them up by that name.
// Expo CLI's release bundling (export:embed) already writes raw/keep.xml listing each one by exact name, into the
// generated resources. This is a second, broader net, by path prefix, so a future Expo that stops writing that file
// can't silently drop the widget's mark: res/raw/bowser_keep.xml (never "keep.xml": that would clash with Expo's).
// Layouts and XML (the widget's layouts, its provider) are named in the code and the manifest, so the shrinker keeps
// them anyway. Safe mode also keeps names that appear as strings in the code. Needs a native build.
const fs = require('fs');
const path = require('path');
const { withDangerousMod } = require('expo/config-plugins');

/** The file's name under res/raw: not "keep", which Expo CLI writes into the generated resources */
const FILE = 'bowser_keep.xml';
/** What it keeps: the prefixes React Native gives assets bundled from the app (assets/…, src/…) and from packages */
const KEEP = [
  '@drawable/assets_*', '@drawable/src_*', '@drawable/node_modules_*',
  '@raw/assets_*', '@raw/src_*', '@raw/node_modules_*',
];

function keepXml() {
  return [
    '<?xml version="1.0" encoding="utf-8"?>',
    '<!-- Written by plugins/with-resource-keep.js at prebuild: bundled assets, found by name at run time, kept from',
    '     resource shrinking (beside the exact list Expo writes in raw/keep.xml). -->',
    '<resources xmlns:tools="http://schemas.android.com/tools"',
    '    tools:shrinkMode="safe"',
    `    tools:keep="${KEEP.join(',')}" />`,
    '',
  ].join('\n');
}

/** Writes res/raw/bowser_keep.xml under an Android project's app module */
function writeKeep(platformProjectRoot) {
  const dir = path.join(platformProjectRoot, 'app', 'src', 'main', 'res', 'raw');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, FILE), keepXml());
}

const withResourceKeep = (config) =>
  withDangerousMod(config, ['android', async (c) => {
    writeKeep(c.modRequest.platformProjectRoot);
    return c;
  }]);

module.exports = withResourceKeep;
module.exports.FILE = FILE;
module.exports.KEEP = KEEP;
module.exports.keepXml = keepXml;
module.exports.writeKeep = writeKeep;
