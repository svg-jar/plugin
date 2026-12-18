import fs from 'node:fs';
import path from 'node:path';
import { execa } from 'execa';
import { build } from 'tsdown';
import { describe, it, expect, beforeAll } from 'vitest';
import { SvgJarPlugin } from '../../src/index.ts';

const PLUGIN_DIR = path.resolve(import.meta.dirname, '..', '..');
const PROJECT_DIR = path.resolve(PLUGIN_DIR, '..', 'test-projects', 'tsdown', 'internal-package');
const DIST = path.join(PROJECT_DIR, 'dist');

function readDist(fileName: string): string {
  return fs.readFileSync(path.join(DIST, fileName), 'utf-8');
}

/**
 * Builds the tsdown example project against the freshly built plugin and
 * asserts on the actual dist output. This exercises the real declaration
 * path (dts importer detection -> virtual `.d.ts` module -> declaration
 * codegen -> rolldown-plugin-dts bundling), which unit tests cannot: the
 * detection is coupled to rolldown-plugin-dts internals, and tsdown
 * exiting 0 alone proved nothing (it also exited 0 while emitting a
 * declaration file full of runtime JS).
 */
describe('tsdown integration (internal-package example)', () => {
  let buildOutput: string;

  beforeAll(async () => {
    // Build the plugin first: the example resolves @svg-jar/plugin via the
    // workspace, whose exports point at dist/. Skipping this would silently
    // test a stale build.
    await execa('pnpm', ['build'], { cwd: PLUGIN_DIR });
    const result = await execa('pnpm', ['build'], { cwd: PROJECT_DIR, all: true });
    buildOutput = result.all ?? '';
  }, 120_000);

  it('emits no sourcemap warnings', () => {
    // The example builds with `sourcemap: true`; a transform hook that
    // returns a string without a map makes rolldown warn SOURCEMAP_BROKEN
    // once per imported SVG.
    expect(buildOutput).not.toContain('SOURCEMAP_BROKEN');
  });

  describe('JS output', () => {
    it('replaces sprite placeholders with base-prefixed URLs', () => {
      const code = readDist('index.js');

      expect(code).not.toContain('__SVG_JAR_SPRITE__');
      expect(code).toMatch(/\/vendor\/icons\/assets\/sprite-[a-f0-9]+\.svg#[a-f0-9]+/);
    });

    it('exports a base-prefixed URL for the ?file import', () => {
      expect(readDist('index.js')).toMatch(/\/vendor\/icons\/assets\/star-[a-f0-9]+\.svg/);
    });

    it('emits the sprite and file assets', () => {
      const assets = fs.readdirSync(path.join(DIST, 'assets'));

      expect(assets.find((f) => /^sprite-[a-f0-9]+\.svg$/.test(f))).toBeDefined();
      expect(assets.find((f) => /^star-[a-f0-9]+\.svg$/.test(f))).toBeDefined();
    });
  });

  describe('declaration output', () => {
    it('declares the component and URL exports', () => {
      const dts = readDist('index.d.ts');

      expect(dts).toContain('type SvgComponent = (options?: SvgOptions) => SVGSVGElement;');
      expect(dts).toContain('declare const Component: SvgComponent;');
      expect(dts).toContain('declare const url: string;');
      expect(dts).toContain('declare function createNextButton(label: string): HTMLButtonElement;');
      expect(dts).toMatch(/export \{.*Component as Square.*\}/);
    });

    it('contains no runtime code or JS imports', () => {
      const dts = readDist('index.d.ts');

      // createSvg may appear inside inlined doc comments; assert it is
      // never imported or called in actual declaration code.
      expect(dts).not.toMatch(/import\s*\{[^}]*createSvg/);
      expect(dts).not.toMatch(/^\s*(?:declare\s+)?(?:const|var|let)[^=\n]*=\s*.*createSvg/m);
      expect(dts).not.toMatch(/from\s+["'][^"']*\.js["']/);
      expect(dts).not.toContain('__SVG_JAR_SPRITE__');
    });
  });
});

describe('tsdown ?target declarations', () => {
  it('declares each import with the type of its target, once per type', async () => {
    const [bundle] = await build({
      config: false,
      entry: path.resolve(import.meta.dirname, '..', '_fixtures', 'entry-dts.ts'),
      dts: true,
      write: false,
      clean: false, // tsdown empties dist/ by default, even with write: false
      logLevel: 'silent',
      plugins: [SvgJarPlugin.rolldown({ target: 'ember' })],
    });
    const dts = bundle.chunks.find((c) => c.fileName.endsWith('.d.mts'));
    if (dts?.type !== 'chunk') throw new Error('No declaration file in output');

    expect(dts.code).toContain('type SvgComponent$1 = ComponentLike<');
    expect(dts.code).toContain('declare const Component: SvgComponent$1;');
    expect(dts.code).toContain('type SvgComponent = (options?: SvgOptions) => SVGSVGElement;');
    expect(dts.code).toContain('declare const Component$1: SvgComponent;');
    // Imports with the plugin's target share one declaration, whatever the file or other query params.
    expect(dts.code).toContain(
      'export { Component as Icon, Component as InlineIcon, Component as OtherIcon, Component$1 as createIcon };',
    );
  });
});
