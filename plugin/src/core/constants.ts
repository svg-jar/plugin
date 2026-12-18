import type { SvgJarTarget } from './types.ts';

/** Supported framework targets. `SvgJarTarget` is derived from this list. */
export const RUNTIME_TARGETS = ['dom', 'ember', 'react', 'preact', 'vue', 'solid', 'web-component'] as const;

/**
 * Returns the module path of the runtime for a target.
 *
 * @example
 *   makeRuntimePath('react')
 *   // → '@svg-jar/plugin/runtime/react'
 */
export function makeRuntimePath(target: SvgJarTarget): string {
  return `@svg-jar/plugin/runtime/${target}`;
}

/**
 * Matches every module ID that `parseModuleId` accepts: a `.svg` file with
 * or without a query string. Used as the hook filter so bundlers can skip
 * calling the hooks for other modules.
 */
export const SVG_ID_FILTER: RegExp = /\.svg(?:\?|$)/;

/**
 * Matches the virtual declaration module IDs that `resolveId` creates
 * (`<root>/svg-jar-<target>.d.ts` or `<root>/svg-jar-file.d.ts`). Used as
 * part of the `load` hook filter.
 */
export const SVG_DTS_ID_FILTER: RegExp = /svg-jar-[a-z-]+\.d\.ts$/;

/**
 * Root `<svg>` attributes passed to the rendered `<svg>` by default.
 * These are presentation attributes that the children of the root inherit.
 */
export const DEFAULT_ROOT_ATTRIBUTES: readonly string[] = [
  'fill',
  'fill-opacity',
  'fill-rule',
  'stroke',
  'stroke-width',
  'stroke-linecap',
  'stroke-linejoin',
  'stroke-miterlimit',
  'stroke-dasharray',
  'stroke-dashoffset',
  'stroke-opacity',
  'clip-rule',
  'opacity',
  'color',
];

/**
 * Placeholder prefix inserted into generated JS during the `transform` hook.
 * Resolved to final sprite URLs during `renderChunk`.
 */
export const PLACEHOLDER_PREFIX = '__SVG_JAR_SPRITE__' as const;

/**
 * Regex to find all sprite placeholders in rendered chunks.
 * Captures the symbol ID (hex hash) between the prefix and suffix.
 */
export const PLACEHOLDER_RE: RegExp = /__SVG_JAR_SPRITE__([a-f0-9]+)__/g;

/**
 * Creates a placeholder string for a sprite symbol reference.
 * This is embedded in the generated JS and later replaced with the
 * actual sprite URL + fragment in `renderChunk`.
 *
 * @param symbolId Deterministic hash identifying the symbol.
 *
 * @example
 *   makePlaceholder('abc123')
 *   // → '__SVG_JAR_SPRITE__abc123__'
 */
export function makePlaceholder(symbolId: string): string {
  return `${PLACEHOLDER_PREFIX}${symbolId}__`;
}
