// Declaration of an SVG import with the web-component target, used by @svg-jar/plugin
// when tsdown bundles declarations. resolveId points SVG imports from a .d.ts
// module here. This file is not exported from the package.

import type { SvgComponent } from './web-component-types.d.ts';

declare const Component: SvgComponent;
export default Component;
