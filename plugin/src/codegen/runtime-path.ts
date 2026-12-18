import type { SvgJarTarget } from '../core/options.ts';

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
