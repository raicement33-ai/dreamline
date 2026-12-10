export type SeatState = 'available' | 'reserved' | 'occupied' | 'blocked'

/** Rows of seat numbers; `null` marks the aisle. */
export function seatRows(layout: string, seatCount: number): (string | null)[][] {
  const left = 2
  const right = layout === '2x1' ? 1 : 2
  const perRow = left + right
  const rows: (string | null)[][] = []
  let n = 1
  while (n <= seatCount) {
    const row: (string | null)[] = []
    for (let i = 0; i < left; i++) row.push(n <= seatCount ? String(n++) : null)
    row.push(null)
    for (let i = 0; i < right; i++) row.push(n <= seatCount ? String(n++) : null)
    rows.push(row)
    if (perRow <= 0) break
  }
  return rows
}

export function isValidSeat(seat: string, seatCount: number) {
  if (!/^\d{1,2}$/.test(seat)) return false
  const n = Number(seat)
  return n >= 1 && n <= seatCount
}
