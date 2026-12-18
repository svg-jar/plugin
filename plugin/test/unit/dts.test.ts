import { describe, it, expect } from 'vitest';
import { generateDts } from '../../src/codegen/dts.ts';
import packageJson from '../../package.json' with { type: 'json' };
import { RUNTIME_TARGETS } from '../../src/core/constants.ts';

describe('generateDts', () => {
  it('generates a URL string declaration for file mode regardless of target', () => {
    for (const target of RUNTIME_TARGETS) {
      expect(generateDts('file', target)).toMatchInlineSnapshot(`
        "declare const url: string;
        export default url;"
      `);
    }
  });

  it('declares a component with the SvgComponent type of the target', () => {
    expect(generateDts('sprite', 'react')).toMatchInlineSnapshot(`
      "import type { SvgComponent } from '@svg-jar/plugin/types/react';
      declare const Component: SvgComponent;
      export default Component;"
    `);
  });

  it('declares sprite and inline imports the same way', () => {
    for (const target of RUNTIME_TARGETS) {
      expect(generateDts('inline', target)).toBe(generateDts('sprite', target));
    }
  });

  it('imports the type from a path the package exports for every target', () => {
    const exportPaths = Object.keys(packageJson.exports);

    for (const target of RUNTIME_TARGETS) {
      const [, specifier] = /from '([^']+)'/.exec(generateDts('sprite', target)) ?? [];
      expect(exportPaths).toContain(specifier?.replace('@svg-jar/plugin', '.'));
    }
  });
});
