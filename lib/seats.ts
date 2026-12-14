import type { SeatView } from './booking';

type Row = { row: string; seats: SeatView[] };
const AISLE_AFTER = 4; // seats 1-4 | aisle | 5-8
const IDEAL_ROW = 2; // row C: far enough from the screen (at the bottom) to see it all

// Choose n adjacent free seats, like a cinema usher would:
// best row first, then closest to the centre aisle, never splitting a group across the aisle unless it must.
export function bestSeats(map: { rows: Row[] }, n: number, tier?: SeatView['tier']): string[] | null {
  const find = (allowAisle: boolean) => {
    let best: { ids: string[]; score: number } | null = null;
    map.rows.forEach((r, rowIndex) => {
      if (tier && r.seats[0]?.tier !== tier) return;
      for (let start = 0; start + n <= r.seats.length; start++) {
        const block = r.seats.slice(start, start + n);
        if (block.some((s) => s.booked || s.held)) continue;
        const crossesAisle = start < AISLE_AFTER && start + n > AISLE_AFTER;
        if (crossesAisle && !allowAisle) continue;
        const centre = start + (n - 1) / 2; // 0-based
        const rowCentre = (r.seats.length - 1) / 2;
        const score = Math.abs(rowIndex - IDEAL_ROW) * 10 + Math.abs(centre - rowCentre);
        if (!best || score < best.score) best = { ids: block.map((s) => s.id), score };
      }
    });
    return best;
  };
  const result = find(false) ?? find(true);
  return result ? (result as { ids: string[] }).ids : null;
}
