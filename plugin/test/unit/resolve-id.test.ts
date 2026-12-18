import { describe, it, expect } from 'vitest';
import { createResolveIdHook } from '../../src/hooks/resolve-id.ts';
import { resolveOptions } from '../../src/core/options.ts';
import { PluginState } from '../../src/core/state.ts';
import { generateDts } from '../../src/codegen/dts.ts';

function createState(): PluginState {
  const state = new PluginState(resolveOptions({ target: 'dom' }));
  state.root = '/project';
  return state;
}

describe('resolveId', () => {
  it('ignores non-SVG imports', () => {
    const resolveId = createResolveIdHook(createState());

    expect(resolveId('./index.ts', '/project/src/main.ts')).toBeNull();
  });

  it('resolves an SVG imported from a source module to the file path with its query', () => {
    const resolveId = createResolveIdHook(createState());

    expect(resolveId('./icon.svg?unsafe-inline', '/project/src/index.ts')).toBe('/project/src/icon.svg?unsafe-inline');
  });

  describe('SVG imported from a declaration module', () => {
    it('resolves to the declaration module of the plugin target for .d.ts, .d.mts and .d.cts importers', () => {
      const resolveId = createResolveIdHook(createState());

      for (const importer of ['/project/src/index.d.ts', '/project/src/index.d.mts', '/project/src/index.d.cts']) {
        expect(resolveId('./icon.svg', importer)).toBe('/project/svg-jar-dom.d.ts');
      }
    });

    it('resolves to the declaration module of a ?target import', () => {
      const resolveId = createResolveIdHook(createState());

      expect(resolveId('./icon.svg?target=react', '/project/src/index.d.ts')).toBe('/project/svg-jar-react.d.ts');
    });

    it('resolves ?file imports to one declaration module for every target', () => {
      const resolveId = createResolveIdHook(createState());

      expect(resolveId('./icon.svg?file', '/project/src/index.d.ts')).toBe('/project/svg-jar-file.d.ts');
      expect(resolveId('./icon.svg?file&target=react', '/project/src/index.d.ts')).toBe('/project/svg-jar-file.d.ts');
    });

    it('stores the declaration code for load', () => {
      const state = createState();
      const resolveId = createResolveIdHook(state);

      const id = resolveId('./icon.svg?unsafe-inline', '/project/src/index.d.ts');

      expect(id && state.declarations.get(id)).toBe(generateDts('inline', 'dom'));
    });
  });
});
