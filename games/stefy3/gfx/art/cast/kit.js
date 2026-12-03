/** kit.js - grid helpers for the cast: frames derived from the drawn ones (paint over, swap keys, shift, bob, raise) */
// A grid is an array of equal-width strings; every helper returns a new grid and leaves its input alone.

/** w transparent pixels. */
export function blank(w) {
  return '.'.repeat(w);
}

/** n transparent rows of width w. */
export function blankRows(w, n) {
  return Array.from({ length: n }, () => blank(w));
}

/** Edits [x, y, text] written over the grid; '_' in a text keeps the pixel under it. */
export function paint(grid, edits) {
  const g = grid.map((r) => r.split(''));
  for (const [x, y, s] of edits) {
    for (let i = 0; i < s.length; i++) if (s[i] !== '_' && x + i < g[y].length) g[y][x + i] = s[i];
  }
  return g.map((r) => r.join(''));
}

/** The edits that set column x, rows y0..y1, to one key. */
export function column(x, y0, y1, ch) {
  const out = [];
  for (let y = y0; y <= y1; y++) out.push([x, y, ch]);
  return out;
}

/** A pattern laid over row y, only where the grid already has a pixel ('_' keeps it). */
export function over(grid, y, pattern) {
  const r = grid[y].split('');
  for (let x = 0; x < r.length; x++) if (r[x] !== '.' && pattern[x] && pattern[x] !== '_') r[x] = pattern[x];
  const g = grid.slice();
  g[y] = r.join('');
  return g;
}

/** Keys swapped by a map ({ from: to }) in rows y0..y1. */
export function swap(grid, map, y0 = 0, y1 = grid.length - 1) {
  return grid.map((r, y) => (y < y0 || y > y1 ? r : r.replace(/./g, (c) => map[c] || c)));
}

/** Rows y0..y1 moved one pixel sideways (dx 1 right, -1 left; the pixel pushed off the edge must be transparent). */
export function shift(grid, y0, y1, dx) {
  return grid.map((r, y) => {
    if (y < y0 || y > y1) return r;
    return dx > 0 ? '.' + r.slice(0, -1) : r.slice(1) + '.';
  });
}

/** The breath of an idle: everything above row y one pixel lower (row y dropped, a transparent row on top). */
export function bob(grid, y) {
  return [blank(grid[0].length), ...grid.slice(0, y), ...grid.slice(y + 1)];
}

/** n transparent rows added under the feet: with the bottom-centre anchor the body shows n pixels higher. */
export function raise(grid, n) {
  return [...grid, ...blankRows(grid[0].length, n)];
}

/** Rows 0..y-1 of a grid with other rows under them (legs, a seat). */
export function onto(top, y, rows) {
  return [...top.slice(0, y), ...rows];
}

/** n transparent rows on top of a grid's rows 0..y-1, then the given rows (a body lowered onto a seat). */
export function seat(top, n, y, rows) {
  return [...blankRows(top[0].length, n), ...top.slice(0, y), ...rows];
}
