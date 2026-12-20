/**
 * The reference's hero background: 5.5px squares, a few of them up to ~3% lighter
 * than the page, scattered like a dither. Built once as a 132px SVG tile from a
 * seeded generator, so server and client render the same pattern.
 */
function tile(): string {
  let seed = 7;
  const rand = () => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return seed / 0x7fffffff;
  };
  const cells = 24;
  const size = 5.5;
  const rects: string[] = [];
  for (let y = 0; y < cells; y++) {
    for (let x = 0; x < cells; x++) {
      // Checker parity with random drop-outs, as in the reference.
      if ((x + y) % 2 === 1 && rand() < 0.62) {
        const a = (0.012 + rand() * 0.018).toFixed(3);
        rects.push(`<rect x="${x * size}" y="${y * size}" width="${size}" height="${size}" fill="white" fill-opacity="${a}"/>`);
      }
    }
  }
  const s = cells * size;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" shape-rendering="crispEdges">${rects.join("")}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

export const DITHER = tile();
