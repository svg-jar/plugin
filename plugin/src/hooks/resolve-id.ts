import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import type { PluginState } from '../core/state.ts';
import { parseModuleId, type SvgImport } from '../core/query.ts';

/**
 * The plugin's own `client` directory. Found through the package's
 * `./package.json` export, so it is the same from `src` and `dist`.
 */
const CLIENT_DIR = path.join(
  path.dirname(createRequire(import.meta.url).resolve('@svg-jar/plugin/package.json')),
  'client',
);

/**
 * Creates the `resolveId` hook function.
 *
 * Intercepts `.svg` imports and resolves them. For relative/absolute imports,
 * the bundler's default resolution is used. For bare specifiers (e.g.
 * `some-package/icon.svg`), a naive node_modules lookup is performed that
 * bypasses the `exports` field in package.json - many icon packages don't
 * expose `.svg` files via their exports map.
 *
 * The query string is preserved through resolution so `load` and `transform`
 * can read import mode and per-SVG options.
 */
export function createResolveIdHook(state: PluginState): (id: string, importer: string | undefined) => string | null {
  return function resolveId(id, importer) {
    const svgImport = parseModuleId(id, state.options);
    if (!svgImport) return null;

    const filePath = resolveFilePath(svgImport.filePath, importer);
    if (!filePath) return null;

    // With tsdown's `dts: true`, rolldown-plugin-dts generates a `.d.ts` module
    // for each source file and bundles those too. A generated `.d.ts` keeps the
    // SVG imports its exports depend on, so they arrive here with a `.d.ts`
    // importer. They resolve to a declaration file in `client/`, so the
    // bundled `.d.ts` gets types instead of the component's runtime JS.
    if (isDtsImporter(importer)) return resolveDeclaration(svgImport);

    // Re-append the query so `load` and `transform` can read it.
    return filePath + svgImport.query;
  };
}

/**
 * Returns the absolute path of an imported SVG file, or `null` when the
 * plugin cannot find it, so other resolvers can try.
 *
 * Relative and absolute paths resolve against the importer. Bare specifiers
 * use a naive node_modules lookup that bypasses package.json `exports`,
 * which often doesn't include .svg files.
 */
function resolveFilePath(filePath: string, importer: string | undefined): string | null {
  if (!importer) return null;
  if (filePath.startsWith('.') || filePath.startsWith('/')) return path.resolve(path.dirname(importer), filePath);
  return resolveFromNodeModules(filePath, path.dirname(importer));
}

/**
 * Returns true if the importer is a declaration module (`.d.ts`, `.d.mts`
 * or `.d.cts`).
 */
function isDtsImporter(importer: string | undefined): boolean {
  return importer != null && /\.d\.[cm]?ts$/.test(importer);
}

/**
 * Returns the path of the declaration file for an SVG import:
 * `client/<target>-component.d.ts`, or `client/file.d.ts` for `?file`
 * imports. The type depends only on the mode and target, so every import
 * with the same type shares one module, whatever the SVG file.
 */
function resolveDeclaration({ mode, target }: SvgImport): string {
  return path.join(CLIENT_DIR, mode === 'file' ? 'file.d.ts' : `${target}-component.d.ts`);
}

/**
 * Walks up from `startDir` looking for `node_modules/<id>`.
 * Returns the absolute path if found, `null` otherwise.
 */
function resolveFromNodeModules(id: string, startDir: string): string | null {
  let dir = startDir;
  while (true) {
    const candidate = path.join(dir, 'node_modules', id);
    if (existsSync(candidate)) return candidate;

    const parent = path.dirname(dir);
    if (parent === dir) break; // reached filesystem root
    dir = parent;
  }
  return null;
}
