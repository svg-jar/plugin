import type { SvgJarTarget } from '../core/options.ts';
import type { SvgImportMode } from '../core/query.ts';
import { generateProd } from './prod.ts';
import { generateDev, generateDevSprite } from './dev.ts';
import { generateFile } from './file.ts';

/**
 * Context passed to code generation functions.
 */
export interface CodegenContext {
  /** Framework target (e.g. `'dom'`, `'ember'`). */
  target: SvgJarTarget;
  /** Deterministic symbol ID. */
  symbolId: string;
  /** The `viewBox` attribute value. */
  viewBox: string | null;
  /** The `width` attribute value. */
  width: string | null;
  /** The `height` attribute value. */
  height: string | null;
  /** Import mode. */
  mode: SvgImportMode;
  /** Whether this is a dev build. */
  isDev: boolean;
  /**
   * When `true`, the sprite is inlined in the HTML document and the
   * `<use href>` should reference a local fragment (`#symbolId`) rather
   * than an external asset path.
   */
  isEmbedded: boolean;
  /** The children of the root `<svg>`, without the `<svg>` element itself (for inline mode). */
  svgMarkup: string;
  /** The SVG content as a `<symbol>` element string (for dev sprite mode). */
  symbolMarkup: string;
  /** Markup for `<symbol>` entries referenced via `<use>` (for dev sprite mode). */
  refSymbols: string[];
  /** Attributes from the root `<svg>` to set on the rendered `<svg>`, or `null` if none. */
  rootAttrs: Record<string, string> | null;
}

/**
 * Generates the JS module code for an SVG import based on the context.
 *
 * Dispatches to the appropriate codegen function based on the import mode
 * and whether this is a dev or production build:
 *
 * - `file` mode → raw URL export (both dev and prod)
 * - `inline` mode → inline markup (both dev and prod)
 * - `sprite` + dev → symbol-based inline sprite (cross-browser `<use>` refs)
 * - `sprite` + prod → sprite placeholder (resolved in `renderChunk`)
 *
 * @param ctx The codegen context with all necessary metadata.
 * @returns   The generated JS module source code.
 */
export function generateCode(ctx: CodegenContext): string {
  if (ctx.mode === 'file') {
    return generateFile(ctx.symbolId);
  }

  if (ctx.mode === 'inline') {
    // Inline mode embeds the full SVG markup in both dev and prod.
    return generateDev(ctx.target, ctx.viewBox, ctx.width, ctx.height, ctx.svgMarkup, ctx.rootAttrs);
  }

  if (ctx.isDev) {
    // Dev sprite mode — embed the SVG as a <symbol> with a <use> ref.
    // Referenced SVGs are also embedded as <symbol> entries so all
    // <use> references are local fragment refs (cross-browser safe).
    return generateDevSprite(
      ctx.target,
      ctx.viewBox,
      ctx.width,
      ctx.height,
      ctx.symbolMarkup,
      ctx.symbolId,
      ctx.refSymbols,
      ctx.rootAttrs,
    );
  }

  // Production sprite mode — embed a placeholder that renderChunk resolves,
  // or a local fragment ref for embedded sprites.
  return generateProd(ctx.target, ctx.symbolId, ctx.viewBox, ctx.width, ctx.height, ctx.isEmbedded, ctx.rootAttrs);
}
