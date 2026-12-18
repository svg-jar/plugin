import type { LosslessEntry } from '@eksml/xml/lossless';
import type { SvgImportMode } from './query.ts';
import type { RUNTIME_TARGETS } from './constants.ts';

/** Supported framework targets for component generation. */
export type SvgJarTarget = (typeof RUNTIME_TARGETS)[number];

/**
 * Parsed SVG metadata extracted from the root `<svg>` element.
 */
export interface SvgData {
  /** The `viewBox` attribute value, e.g. `"0 0 24 24"`. */
  viewBox: string | null;
  /** The `width` attribute value, e.g. `"24"`. */
  width: string | null;
  /** The `height` attribute value, e.g. `"24"`. */
  height: string | null;
  /** The SVG content in eksml lossless format. */
  entries: LosslessEntry[];
}

/**
 * A symbol registered in a sprite sheet.
 */
export interface SpriteSymbol {
  /** Deterministic hash of the SVG content. */
  symbolId: string;
  /** The `<symbol>` element in lossless format. */
  entries: LosslessEntry[];
  /** Metadata from the original SVG. */
  metadata: SvgData;
}

/**
 * Per-import metadata created by the `load` hook and consumed by `transform`.
 */
export interface SvgModule {
  /** The resolved module ID (absolute path + query). */
  id: string;
  /** Absolute path to the .svg file, without the query string. */
  filePath: string;
  /** Deterministic hash of the SVG content. */
  symbolId: string;
  /** Import mode derived from the query string. */
  mode: SvgImportMode;
  /** Sprite name (only meaningful when `mode === 'sprite'`). */
  spriteName: string;
  /** Target from `?target=<target>`, or the `target` option. */
  target: SvgJarTarget;
  /** Parsed SVG metadata and lossless entries. */
  data: SvgData;
  /** Attributes from the root `<svg>` to set on the rendered `<svg>`, or `null` if none. */
  rootAttrs: Record<string, string> | null;
  /**
   * Module IDs of SVGs referenced via `<use href>` inside this SVG.
   * Used in dev mode to embed referenced symbols inline. Empty when
   * there are no embedded SVG refs.
   */
  useRefs: string[];
}
