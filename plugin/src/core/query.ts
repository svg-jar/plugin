import { RUNTIME_TARGETS, type ResolvedOptions, type SvgJarTarget } from './options.ts';

/**
 * Import mode determined by the query string on an SVG import.
 *
 * - `'sprite'`  - collected into a sprite sheet (default)
 * - `'inline'`  - full SVG markup embedded in the component
 * - `'file'`    - raw asset URL export, no component
 */
export type SvgImportMode = 'sprite' | 'inline' | 'file';

/**
 * An SVG import parsed from a module ID, with plugin option defaults applied.
 */
export interface SvgImport {
  /** Path to the .svg file, without the query string. */
  filePath: string;

  /** The query string including its leading `?`, or `''` when there is none. */
  query: string;

  /** Import mode derived from the query string. */
  mode: SvgImportMode;

  /** Sprite name from `?sprite=<name>`, or the `defaultSprite` option. */
  spriteName: string;

  /**
   * Whether to apply currentColor: `true` for `?current-color`, `false` for
   * `?skip-current-color`, otherwise the `currentColor` option.
   */
  currentColor: boolean;

  /** Target from `?target=<target>`, or the `target` option. */
  target: SvgJarTarget;
}

function isTarget(value: string): value is SvgJarTarget {
  return RUNTIME_TARGETS.some((target) => target === value);
}

/**
 * Returns the `?target=<target>` value, or `undefined` when there is none.
 * Throws when the value is not a supported target.
 */
function parseTarget(params: URLSearchParams, id: string): SvgJarTarget | undefined {
  const target = params.get('target');
  if (target === null) return undefined;

  if (!isTarget(target)) {
    const targets = RUNTIME_TARGETS.join(', ');
    throw new Error(`Unknown target "${target}" in "${id}". Use one of: ${targets}.`);
  }

  return target;
}

/**
 * Matches every module ID that `parseModuleId` accepts: a `.svg` file with
 * or without a query string. Used as the hook filter so bundlers can skip
 * calling the hooks for other modules.
 */
export const SVG_ID_FILTER: RegExp = /\.svg(?:\?|$)/;

/**
 * Parses a module ID (file path + query string) into an SVG import, using
 * the plugin options for anything the query string does not set. Hooks
 * receive every module ID, so this returns `null` for IDs that are not
 * `.svg` files.
 *
 * @param id      The module ID or import specifier, including any query string.
 * @param options Resolved plugin options.
 *
 * @example
 *   parseModuleId('/project/icon.svg?sprite=nav&current-color', options)
 *   // → { filePath: '/project/icon.svg', query: '?sprite=nav&current-color', mode: 'sprite',
 *   //     spriteName: 'nav', currentColor: true, target: options.target }
 *
 * @example
 *   parseModuleId('/project/component.ts', options)
 *   // → null
 */
export function parseModuleId(id: string, options: ResolvedOptions): SvgImport | null {
  const queryIndex = id.indexOf('?');
  const filePath = queryIndex === -1 ? id : id.slice(0, queryIndex);
  if (!filePath.endsWith('.svg')) return null;

  const query = queryIndex === -1 ? '' : id.slice(queryIndex);
  const params = new URLSearchParams(query);

  // Determine import mode
  let mode: SvgImportMode = 'sprite';
  if (params.has('unsafe-inline')) {
    mode = 'inline';
  } else if (params.has('file')) {
    mode = 'file';
  }

  // Per-SVG currentColor override > global option
  let currentColor = options.currentColor;
  if (params.has('current-color')) {
    currentColor = true;
  } else if (params.has('skip-current-color')) {
    currentColor = false;
  }

  return {
    filePath,
    query,
    mode,
    spriteName: params.get('sprite') ?? options.defaultSprite,
    currentColor,
    target: parseTarget(params, id) ?? options.target,
  };
}
