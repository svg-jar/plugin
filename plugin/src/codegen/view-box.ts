/**
 * The viewBox for the `<svg>` that holds the `<use>`.
 *
 * The `<symbol>` keeps the source viewBox, and `<use>` draws the symbol
 * from 0,0 of the outer `<svg>`. So the outer viewBox starts at 0,0 and
 * has the same size. With the source origin, an icon with a viewBox such as
 * `0 -960 960 960` (Material Symbols) is drawn outside the visible area.
 *
 * @example
 *   outerViewBox('0 -960 960 960') // → '0 0 960 960'
 *   outerViewBox('0 0 24 24')      // → '0 0 24 24'
 */
export function outerViewBox(viewBox: string | null): string | null {
  if (!viewBox) return viewBox;

  const parts = viewBox.trim().split(/[\s,]+/);
  if (parts.length !== 4) return viewBox;

  return `0 0 ${parts[2]} ${parts[3]}`;
}
