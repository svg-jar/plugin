// Type tests for the SVG import declarations. `pnpm typecheck` fails if an
// SVG import does not have the named `SvgComponent` type.

import type { SvgComponent } from '@svg-jar/plugin/types/ember';
import type { SvgComponent as DomSvgComponent } from '@svg-jar/plugin/types/dom';
import Arrow from '../app/icons/arrow.svg';
import Square from '../app/icons/square.svg?unsafe-inline';
import Circle from '../app/icons/circle.svg?sprite=shapes';
import createArrow from '../app/icons/arrow.svg?target=dom';

export const arrow: SvgComponent = Arrow;
export const square: SvgComponent = Square;
export const circle: SvgComponent = Circle;
export const domArrow: DomSvgComponent = createArrow;

// @ts-expect-error an SVG import is a component, so this fails unless the type is `any`
export const notANumber: number = Arrow;

// @ts-expect-error ?target=dom gives a function that returns an element, not an Ember component
export const notAComponent: SvgComponent = createArrow;
