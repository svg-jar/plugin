import type { ResolvedOptions, SvgJarTarget } from './options.ts';
import type { SvgImportMode } from './query.ts';
import type { SvgData } from '../svg/parse.ts';
import { SpriteRegistry } from './sprite-registry.ts';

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

/**
 * Shared state passed to each hook module. Encapsulates all mutable
 * cross-hook data in a single typed object rather than scattered
 * closure variables.
 */
export class PluginState {
  /** Resolved plugin options. */
  readonly options: ResolvedOptions;

  /** Sprite registry for collecting and tree-shaking symbols. */
  readonly sprites: SpriteRegistry = new SpriteRegistry();

  /** Per-import metadata, keyed by resolved module ID. */
  readonly modules: Map<string, SvgModule> = new Map();

  /** File-mode assets to emit in generateBundle. Keyed by module ID. */
  readonly fileAssets: Map<string, { fileName: string; source: string }> = new Map();

  /** Code of the virtual SVG declaration modules, keyed by the module ID resolveId returned. */
  readonly declarations: Map<string, string> = new Map();

  /** Whether the current build is a dev server (serve) vs production build. */
  isDev = false;

  /**
   * Base public path (e.g. `"/"`). Used to construct final asset URLs.
   * Seeded from the `base` plugin option; in Vite the resolved config
   * `base` is used when the option is not set.
   */
  base: string;

  /** Project root directory. Used to compute relative paths. Defaults to cwd. */
  root: string = process.cwd();

  constructor(options: ResolvedOptions) {
    this.options = options;
    this.base = options.base ?? '/';
  }

  /**
   * Resets all mutable state. Called on `buildStart` to ensure a clean
   * slate between builds (e.g. when running in watch mode).
   *
   * `declarations` is kept: a cached rebuild loads declaration IDs without
   * calling `resolveId` again, and each entry depends only on its ID.
   */
  reset(): void {
    this.sprites.reset();
    this.modules.clear();
    this.fileAssets.clear();
  }
}
