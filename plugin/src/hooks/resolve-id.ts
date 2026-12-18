import { existsSync } from 'node:fs';
import path from 'node:path';
import type { PluginState } from '../core/state.ts';
import { parseModuleId, type SvgImport } from '../core/query.ts';
import { generateDts } from '../codegen/dts.ts';

/**
 * Matches the virtual declaration module IDs that {@link resolveDeclaration}
 * creates (`svg-jar-<target>.d.ts` or `svg-jar-file.d.ts`). Used as part of
 * the `load` hook filter.
 */
export const SVG_DTS_ID_FILTER: RegExp = /svg-jar-[a-z-]+\.d\.ts$/;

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
    // importer. They resolve to a declaration module, so the bundled `.d.ts`
    // gets types instead of the component's runtime JS.
    if (isDtsImporter(importer)) return resolveDeclaration(state, svgImport, importer);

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
function isDtsImporter(importer: string | undefined): importer is string {
  return importer != null && /\.d\.[cm]?ts$/.test(importer);
}

/**
 * Returns the ID of the virtual declaration module for an SVG import, and
 * stores its code for `load`. The type depends only on the mode and target,
 * so every import in a package with the same type shares one module,
 * whatever the file.
 *
 * The ID must be an absolute path ending in `.d.ts`, or rolldown-plugin-dts
 * does not treat the module as declaration code. The file never exists, as
 * `load` supplies its code. It sits in a `.svg-jar` directory in the nearest
 * `node_modules`, so:
 * - the `@svg-jar/plugin/types/<target>` import resolves from the importer's
 *   package, not from wherever the build runs;
 * - it cannot clash with a project file or installed package, as npm package
 *   names cannot start with a dot.
 *
 * Without a `node_modules` (e.g. Yarn Plug'n'Play), it sits in the importer's
 * directory instead.
 *
 * @example
 *   resolveDeclaration(state, svgImport, '/project/src/index.d.ts')
 *   // → '/project/node_modules/.svg-jar/svg-jar-dom.d.ts'
 */
function resolveDeclaration(state: PluginState, { mode, target }: SvgImport, importer: string): string {
  const importerDir = path.dirname(importer);
  const nodeModules = findNodeModules(importerDir);
  const dir = nodeModules ? path.join(nodeModules, '.svg-jar') : importerDir;
  const id = path.join(dir, `svg-jar-${mode === 'file' ? 'file' : target}.d.ts`);
  state.declarations.set(id, generateDts(mode, target));
  return id;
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

/**
 * Walks up from `startDir` looking for a `node_modules` directory.
 * Returns its absolute path if found, `null` otherwise.
 */
function findNodeModules(startDir: string): string | null {
  let dir = startDir;
  while (true) {
    const candidate = path.join(dir, 'node_modules');
    if (existsSync(candidate)) return candidate;

    const parent = path.dirname(dir);
    if (parent === dir) break; // reached filesystem root
    dir = parent;
  }
  return null;
}
