/**
 * @jest-environment node
 */
// Resource shrinking (1.1.2, Play Console: "Resource shrinking isn't enabled") keeps the assets bundled from JS, which
// are found by name at run time: plugins/with-resource-keep.js writes res/raw/bowser_keep.xml beside the exact list Expo
// CLI writes in raw/keep.xml, and the resolved config turns shrinking on with R8.
import { beforeAll, describe, expect, it, jest } from '@jest/globals';

/* eslint-disable @typescript-eslint/no-require-imports */
const fs = require('fs');
const os = require('os');
const path = require('path');
const resolve = (require as unknown as { resolve: (id: string, o?: { paths: string[] }) => string }).resolve;   // no @types/node
const cli = resolve('@expo/cli/package.json', { paths: [resolve('expo/package.json')] });
const { getPrebuildConfigAsync } = require(resolve('@expo/prebuild-config', { paths: [cli] }));
const { compileModsAsync } = require('expo/config-plugins');
const { FILE, KEEP, keepXml, writeKeep } = require('../../../plugins/with-resource-keep');
const { getAndroidResourceIdentifier } = require('@react-native/asset-utils');
/* eslint-enable @typescript-eslint/no-require-imports */

declare const __dirname: string;
const root: string = path.resolve(__dirname, '../../..');

/** React Native's own name for a bundled asset, as the release bundle copies it into res/ */
const rnName = (httpServerLocation: string, name: string, type: string): string =>
  getAndroidResourceIdentifier({ httpServerLocation, name, type, width: 1, height: 1, scales: [1], hash: '', fileSystemLocation: '', files: [] });
/** Whether one of keep.xml's patterns keeps resource `type`/`name` */
const kept = (type: string, name: string) =>
  (KEEP as string[]).some((k) => {
    const [t, n] = k.slice(1).split('/');
    return t === type && new RegExp(`^${n.replace(/\*/g, '.*')}$`).test(name);
  });

describe('resource shrinking keeps what is found by name', () => {
  beforeAll(() => { jest.spyOn(console, 'warn').mockImplementation(() => {}); });

  it('keeps the widget mark and every other asset bundled from JS, by React Native\'s own names', () => {
    // app/assets/brand/widget-mark.png is served from /assets/assets/brand
    expect(rnName('/assets/assets/brand', 'widget-mark', 'png')).toBe('assets_brand_widgetmark');
    expect(kept('drawable', rnName('/assets/assets/brand', 'widget-mark', 'png'))).toBe(true);
    // expo-router's and react-navigation's icons, and a font, as a release export names them
    expect(kept('drawable', rnName('/assets/node_modules/expo-router/assets', 'arrow_down', 'png'))).toBe(true);
    expect(kept('raw', rnName('/assets/node_modules/@expo-google-fonts/material-symbols', '400Regular', 'ttf'))).toBe(true);
    expect(kept('drawable', rnName('/assets/src/assets', 'icon', 'png'))).toBe(true);
    // a library's own drawables and layouts are left to the shrinker (the widget's are named in code and manifest)
    expect(kept('drawable', 'abc_ic_menu_overflow_material')).toBe(false);
    expect(kept('layout', 'abc_action_bar_title_item')).toBe(false);
    expect(keepXml()).toContain('tools:shrinkMode="safe"');
    expect(keepXml()).toContain(`tools:keep="${(KEEP as string[]).join(',')}"`);
  });

  it('writes res/raw/bowser_keep.xml in the app module at prebuild, never keep.xml (Expo CLI writes that one)', () => {
    expect(FILE).toBe('bowser_keep.xml');
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bowser-keep-'));
    writeKeep(dir);
    expect(fs.readdirSync(path.join(dir, 'app/src/main/res/raw'))).toEqual(['bowser_keep.xml']);
    expect(fs.readFileSync(path.join(dir, 'app/src/main/res/raw/bowser_keep.xml'), 'utf8')).toBe(keepXml());
    fs.rmSync(dir, { recursive: true, force: true });
  });

  it('turns resource shrinking on, with R8, in the resolved config', async () => {
    const { exp } = await getPrebuildConfigAsync(root, { platforms: ['android'] });
    expect(exp.version).toBe('1.1.2');
    const config = await compileModsAsync(exp, { projectRoot: root, platforms: ['android'], introspect: true, assertMissingModProviders: false });
    const props = Object.fromEntries(
      (config._internal.modResults.android.gradleProperties as { type: string; key: string; value: string }[])
        .filter((p) => p.type === 'property').map((p) => [p.key, p.value]),
    );
    expect(props['android.enableMinifyInReleaseBuilds']).toBe('true');
    expect(props['android.enableShrinkResourcesInReleaseBuilds']).toBe('true');
  }, 60000);
});
