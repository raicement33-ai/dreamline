export type SeatState = 'available' | 'reserved' | 'occupied' | 'blocked'

/** Rows of seat numbers; `null` marks the aisle. Returns realistic coach layout with driver at front. */
export function seatRows(layout: string, seatCount: number): (string | null)[][] {
  const left = 2
  const right = layout === '2x1' ? 1 : 2
  const perRow = left + right
  const rows: (string | null)[][] = []
  
  // Driver row (driver + 1 passenger seat)
  rows.push(['driver', null, '1'])
  
  let n = 2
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
  if (seat === 'driver') return false
  if (!/^\d{1,2}$/.test(seat)) return false
  const n = Number(seat)
  return n >= 1 && n <= seatCount
}
