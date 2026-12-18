import { createUnplugin, type UnpluginInstance } from 'unplugin';
import { resolveOptions, type SvgJarOptions } from './core/options.ts';
import { PluginState } from './core/state.ts';
import { SVG_DTS_ID_FILTER, SVG_ID_FILTER } from './core/constants.ts';
import { createResolveIdHook } from './hooks/resolve-id.ts';
import { createLoadHook } from './hooks/load.ts';
import { createTransformHook } from './hooks/transform.ts';
import { createRenderChunkHook } from './hooks/render-chunk.ts';
import { createGenerateBundleHook } from './hooks/generate-bundle.ts';
import { createTransformHtmlHook } from './hooks/transform-html.ts';

/**
 * The main unplugin instance. Use the bundler-specific entry points
 * (e.g. `@svg-jar/plugin/vite`) for framework integration.
 */
export const SvgJarPlugin: UnpluginInstance<SvgJarOptions | undefined, false> = createUnplugin((rawOptions = {}) => {
  const options = resolveOptions(rawOptions);
  const state = new PluginState(options);

  return {
    name: 'svg-jar',
    enforce: 'pre',

    buildStart() {
      state.reset();
    },

    // Rolldown, Vite and Rollup >= 4.40 apply these filters natively and skip
    // the JS call for other modules. unplugin applies them for other bundlers.
    resolveId: {
      filter: { id: SVG_ID_FILTER },
      handler: createResolveIdHook(state),
    },
    load: {
      filter: { id: [SVG_ID_FILTER, SVG_DTS_ID_FILTER] },
      handler: createLoadHook(state),
    },
    transform: {
      filter: { id: SVG_ID_FILTER },
      handler: createTransformHook(state),
    },

    // Rollup/Vite-specific hooks for sprite assembly
    vite: {
      configResolved(config) {
        state.isDev = config.command === 'serve';
        state.base = state.options.base ?? config.base ?? '/';
        state.root = config.root ?? '';
      },
      renderChunk: createRenderChunkHook(state) as never,
      generateBundle: createGenerateBundleHook(state) as never,
      transformIndexHtml: createTransformHtmlHook(state),
      handleHotUpdate({ file, server }) {
        if (!file.endsWith('.svg')) return;

        // Find all modules that imported this SVG (with any query string)
        const affectedModules = [...state.modules.entries()]
          .filter(([, mod]) => mod.filePath === file)
          .map(([id]) => server.moduleGraph.getModuleById(id))
          .filter((mod): mod is NonNullable<typeof mod> => mod != null);

        if (affectedModules.length === 0) return;

        // Invalidate the SVG modules so they are re-loaded and re-transformed
        for (const mod of affectedModules) {
          server.moduleGraph.invalidateModule(mod);
        }

        // Trigger HMR update for all affected modules
        return affectedModules;
      },
    },

    rollup: {
      renderChunk: createRenderChunkHook(state) as never,
      generateBundle: createGenerateBundleHook(state) as never,
    },

    rolldown: {
      renderChunk: createRenderChunkHook(state) as never,
      generateBundle: createGenerateBundleHook(state) as never,
    },
  };
});

export type { SvgJarTarget } from './core/types.ts';
export type { SvgJarOptions } from './core/options.ts';
export { baselineSvgoConfig } from './svg/optimize.ts';
