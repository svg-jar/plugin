import { describe, it, expect } from 'vitest';
import { createResolveIdHook } from '../../src/hooks/resolve-id.ts';
import { resolveOptions } from '../../src/core/options.ts';
import { PluginState } from '../../src/core/state.ts';
import { generateDts } from '../../src/codegen/dts.ts';

function createState(): PluginState {
  const state = new PluginState(resolveOptions({ target: 'dom' }));
  // The build can run from a workspace root that does not have the plugin installed.
  state.root = '/workspace';
  return state;
}

describe('resolveId', () => {
  it('ignores non-SVG imports', () => {
    const resolveId = createResolveIdHook(createState());

    expect(resolveId('./index.ts', '/workspace/lib/src/main.ts')).toBeNull();
  });

  it('resolves an SVG imported from a source module to the file path with its query', () => {
    const resolveId = createResolveIdHook(createState());

    expect(resolveId('./icon.svg?unsafe-inline', '/workspace/lib/src/index.ts')).toBe(
      '/workspace/lib/src/icon.svg?unsafe-inline',
    );
  });

  describe('SVG imported from a declaration module', () => {
    it('resolves to the declaration module of the plugin target for .d.ts, .d.mts and .d.cts importers', () => {
      const resolveId = createResolveIdHook(createState());

      for (const extension of ['.d.ts', '.d.mts', '.d.cts']) {
        expect(resolveId('./icon.svg', `/workspace/lib/src/index${extension}`)).toBe(
          '/workspace/lib/src/svg-jar-dom.d.ts',
        );
      }
    });

    it('puts the declaration module in the importer directory, so its types import resolves from that package', () => {
      const resolveId = createResolveIdHook(createState());

      expect(resolveId('./icon.svg', '/workspace/lib/src/index.d.ts')).toBe('/workspace/lib/src/svg-jar-dom.d.ts');
      expect(resolveId('../icons/icon.svg', '/workspace/lib/src/nav/index.d.ts')).toBe(
        '/workspace/lib/src/nav/svg-jar-dom.d.ts',
      );
    });

    it('resolves to the declaration module of a ?target import', () => {
      const resolveId = createResolveIdHook(createState());

      expect(resolveId('./icon.svg?target=react', '/workspace/lib/src/index.d.ts')).toBe(
        '/workspace/lib/src/svg-jar-react.d.ts',
      );
    });

    it('resolves ?file imports to one declaration module for every target', () => {
      const resolveId = createResolveIdHook(createState());

      expect(resolveId('./icon.svg?file', '/workspace/lib/src/index.d.ts')).toBe(
        '/workspace/lib/src/svg-jar-file.d.ts',
      );
      expect(resolveId('./icon.svg?file&target=react', '/workspace/lib/src/index.d.ts')).toBe(
        '/workspace/lib/src/svg-jar-file.d.ts',
      );
    });

    it('leaves a bare import it cannot find to other resolvers', () => {
      const resolveId = createResolveIdHook(createState());

      expect(resolveId('not-installed/icon.svg', '/workspace/lib/src/index.d.ts')).toBeNull();
    });

    it('stores the declaration code for load', () => {
      const state = createState();
      const resolveId = createResolveIdHook(state);

      const id = resolveId('./icon.svg?unsafe-inline', '/workspace/lib/src/index.d.ts');

      expect(id && state.declarations.get(id)).toBe(generateDts('inline', 'dom'));
    });
  });
});
