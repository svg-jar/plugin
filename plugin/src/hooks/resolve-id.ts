import { existsSync } from 'node:fs';
import path from 'node:path';
import type { UnpluginBuildContext, UnpluginContext } from 'unplugin';
import type { PluginState } from '../core/state.ts';
import { isDtsImporter, makeSvgDtsId, parseModuleId, type SvgDtsKind, type SvgImport } from '../core/query.ts';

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
export function createResolveIdHook(
  state: PluginState,
): (this: UnpluginBuildContext & UnpluginContext, id: string, importer: string | undefined) => string | null {
  return function resolveId(id, importer) {
    const svgImport = parseModuleId(id, state.options);
    if (!svgImport) return null;

    const { filePath, query } = svgImport;

    // SVG imports from declaration modules (rolldown-plugin-dts / tsdown
    // resolve imports from virtual `.d.ts` twins) resolve to a virtual
    // declaration module instead of the component module, so the emitted
    // `.d.ts` bundle gets type declarations rather than runtime JS.
    const dtsKind = isDtsImporter(importer) ? getDtsKind(svgImport) : null;

    // Relative or absolute paths - resolve and re-append query.
    if (filePath.startsWith('.') || filePath.startsWith('/')) {
      if (!importer) return null;
      const resolved = path.resolve(path.dirname(importer), filePath);
      return dtsKind ? makeSvgDtsId(resolved, dtsKind) : resolved + query;
    }

    // Bare specifier - try naive node_modules resolution.
    // This bypasses package.json `exports` which often doesn't include .svg files.
    if (importer) {
      const resolved = resolveFromNodeModules(filePath, path.dirname(importer));
      if (resolved) return dtsKind ? makeSvgDtsId(resolved, dtsKind) : resolved + query;
    }

    return null;
  };
}

/**
 * Returns the kind of declaration module for an SVG import.
 */
function getDtsKind({ mode, target }: SvgImport): SvgDtsKind {
  return mode === 'file' ? 'file' : target;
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
