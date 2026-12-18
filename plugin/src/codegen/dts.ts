import type { SvgJarTarget } from '../core/options.ts';
import type { SvgImportMode } from '../core/query.ts';

/**
 * Generates declaration (`.d.ts`) code for a virtual SVG declaration
 * module. Served by the `load` hook when a declaration bundler resolves
 * an SVG import from a `.d.ts` module.
 *
 * Component imports use the named `SvgComponent` type that
 * `@svg-jar/plugin/types/<target>` exports, so the type is defined once in
 * `client/<target>-types.d.ts`.
 *
 * @param mode   Import mode. `?file` imports are a URL string for every target.
 * @param target Target of the import.
 */
export function generateDts(mode: SvgImportMode, target: SvgJarTarget): string {
  if (mode === 'file') {
    return [`declare const url: string;`, `export default url;`].join('\n');
  }

  return [
    `import type { SvgComponent } from '@svg-jar/plugin/types/${target}';`,
    `declare const Component: SvgComponent;`,
    `export default Component;`,
  ].join('\n');
}
