import { existsSync } from 'node:fs';
import path from 'node:path';
import { describe, it, expect } from 'vitest';
import { createResolveIdHook } from '../../src/hooks/resolve-id.ts';
import { resolveOptions, RUNTIME_TARGETS } from '../../src/core/options.ts';
import { PluginState } from '../../src/core/state.ts';

const CLIENT_DIR = path.resolve(import.meta.dirname, '..', '..', 'client');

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
    it('resolves to the declaration file of the plugin target for .d.ts, .d.mts and .d.cts importers', () => {
      const resolveId = createResolveIdHook(createState());

      for (const extension of ['.d.ts', '.d.mts', '.d.cts']) {
        expect(resolveId('./icon.svg', `/workspace/lib/src/index${extension}`)).toBe(
          path.join(CLIENT_DIR, 'dom-component.d.ts'),
        );
      }
    });

    it('resolves imports from every directory to the same declaration file', () => {
      const resolveId = createResolveIdHook(createState());

      expect(resolveId('./icon.svg', '/workspace/lib/src/index.d.ts')).toBe(
        resolveId('../icons/icon.svg', '/workspace/lib/src/nav/index.d.ts'),
      );
    });

    it('resolves to the declaration file of a ?target import', () => {
      const resolveId = createResolveIdHook(createState());

      expect(resolveId('./icon.svg?target=react', '/workspace/lib/src/index.d.ts')).toBe(
        path.join(CLIENT_DIR, 'react-component.d.ts'),
      );
    });

    it('resolves ?file imports to one declaration file for every target', () => {
      const resolveId = createResolveIdHook(createState());

      expect(resolveId('./icon.svg?file', '/workspace/lib/src/index.d.ts')).toBe(path.join(CLIENT_DIR, 'file.d.ts'));
      expect(resolveId('./icon.svg?file&target=react', '/workspace/lib/src/index.d.ts')).toBe(
        path.join(CLIENT_DIR, 'file.d.ts'),
      );
    });

    it('resolves to a declaration file that exists for every target', () => {
      const resolveId = createResolveIdHook(createState());

      for (const target of RUNTIME_TARGETS) {
        const id = resolveId(`./icon.svg?target=${target}`, '/workspace/lib/src/index.d.ts');
        expect(id && existsSync(id), target).toBe(true);
      }
      const fileId = resolveId('./icon.svg?file', '/workspace/lib/src/index.d.ts');
      expect(fileId && existsSync(fileId)).toBe(true);
    });

    it('leaves a bare import it cannot find to other resolvers', () => {
      const resolveId = createResolveIdHook(createState());

      expect(resolveId('not-installed/icon.svg', '/workspace/lib/src/index.d.ts')).toBeNull();
    });
  });
});
