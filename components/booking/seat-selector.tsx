'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'
import type { SeatState } from '@/lib/seats'

interface SeatSelectorProps {
  seatLayout: string
  seatCount: number
  seatStates: Record<string, SeatState>
  selectedSeats: string[]
  onToggleSeat: (seat: string) => void
  maxSeats?: number
}

export function SeatSelector({
  seatLayout,
  seatCount,
  seatStates,
  selectedSeats,
  onToggleSeat,
  maxSeats = 10,
}: SeatSelectorProps) {
  // Generate seat rows
  const left = seatLayout === '2x1' ? 2 : 2
  const right = seatLayout === '2x1' ? 1 : 2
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

  const getSeatStyle = (seat: string | null) => {
    if (seat === null) return 'bg-transparent'
    const state = seatStates[seat]
    const isSelected = selectedSeats.includes(seat)

    if (state === 'blocked') {
      return 'bg-muted/30 text-muted-foreground cursor-not-allowed opacity-50'
    }
    if (state === 'occupied') {
      return 'bg-destructive/20 text-destructive cursor-not-allowed'
    }
    if (state === 'reserved') {
      return 'bg-warning/20 text-warning cursor-not-allowed'
    }
    if (isSelected) {
      return 'bg-accent text-accent-foreground ring-2 ring-accent'
    }
    return 'bg-secondary text-secondary-foreground hover:bg-secondary/80 cursor-pointer'
  }

  const canSelect = (seat: string) => {
    const state = seatStates[seat]
    return state === 'available' || state === undefined
  }

  const handleClick = (seat: string) => {
    if (!canSelect(seat)) return
    if (selectedSeats.includes(seat)) {
      onToggleSeat(seat)
    } else if (selectedSeats.length < maxSeats) {
      onToggleSeat(seat)
    }
  }

  return (
    <div className="space-y-4">
      {/* Legend */}
      <div className="flex flex-wrap gap-4 text-sm">
        <div className="flex items-center gap-2">
          <div className="size-6 rounded bg-secondary" />
          <span className="text-muted-foreground">Available</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="size-6 rounded bg-accent" />
          <span className="text-muted-foreground">Selected</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="size-6 rounded bg-warning/20" />
          <span className="text-muted-foreground">Reserved</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="size-6 rounded bg-destructive/20" />
          <span className="text-muted-foreground">Occupied</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="size-6 rounded bg-muted/30" />
          <span className="text-muted-foreground">Blocked</span>
        </div>
      </div>

      {/* Bus Layout */}
      <div className="rounded-lg border bg-card p-6">
        {/* Driver indicator */}
        <div className="mb-4 flex items-center gap-2 text-sm text-muted-foreground">
          <div className="size-8 rounded-full border-2 border-dashed border-muted-foreground/30" />
          <span>Driver</span>
        </div>

        {/* Seats */}
        <div className="space-y-2">
          {rows.map((row, rowIndex) => (
            <div key={rowIndex} className="flex items-center justify-center gap-2">
              {row.map((seat, seatIndex) => {
                if (seat === null) {
                  return <div key={`aisle-${rowIndex}-${seatIndex}`} className="w-8" />
                }
                return (
                  <button
                    key={seat}
                    type="button"
                    onClick={() => handleClick(seat)}
                    disabled={!canSelect(seat) || (selectedSeats.length >= maxSeats && !selectedSeats.includes(seat))}
                    className={cn(
                      'flex size-10 items-center justify-center rounded text-sm font-medium transition-all',
                      getSeatStyle(seat)
                    )}
                    aria-label={`Seat ${seat}`}
                    aria-pressed={selectedSeats.includes(seat)}
                  >
                    {seat}
                  </button>
                )
              })}
            </div>
          ))}
        </div>

        {/* Front of bus indicator */}
        <div className="mt-4 text-center text-xs text-muted-foreground">Front of bus →</div>
      </div>

      {/* Selected seats summary */}
      {selectedSeats.length > 0 && (
        <div className="rounded-lg bg-accent/10 p-4">
          <p className="font-semibold">
            {selectedSeats.length} seat{selectedSeats.length !== 1 ? 's' : ''} selected:{' '}
            <span className="text-accent">{selectedSeats.sort((a, b) => Number(a) - Number(b)).join(', ')}</span>
          </p>
        </div>
      )}
    </div>
  )
}
