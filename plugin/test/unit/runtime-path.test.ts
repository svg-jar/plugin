import { describe, it, expect } from 'vitest';
import { makeRuntimePath } from '../../src/codegen/runtime-path.ts';
import { RUNTIME_TARGETS } from '../../src/core/options.ts';
import packageJson from '../../package.json' with { type: 'json' };

describe('makeRuntimePath', () => {
  it('returns a path the package exports for every target', () => {
    const exportPaths = Object.keys(packageJson.exports);

    for (const target of RUNTIME_TARGETS) {
      expect(exportPaths).toContain(makeRuntimePath(target).replace('@svg-jar/plugin', '.'));
    }
  });
});
