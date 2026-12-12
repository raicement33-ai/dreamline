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
      return 'bg-gray-200 text-gray-400 cursor-not-allowed opacity-50'
    }
    if (state === 'occupied') {
      return 'bg-red-100 text-red-600 cursor-not-allowed'
    }
    if (state === 'reserved') {
      return 'bg-amber-100 text-amber-600 cursor-not-allowed'
    }
    if (isSelected) {
      return 'bg-blue-600 text-white ring-2 ring-blue-600 ring-offset-2'
    }
    return 'bg-green-100 text-green-700 hover:bg-green-200 cursor-pointer'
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
          <div className="size-6 rounded bg-green-100 border border-green-300" />
          <span className="text-gray-600">Available</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="size-6 rounded bg-blue-600" />
          <span className="text-gray-600">Selected</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="size-6 rounded bg-amber-100 border border-amber-300" />
          <span className="text-gray-600">Reserved</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="size-6 rounded bg-red-100 border border-red-300" />
          <span className="text-gray-600">Occupied</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="size-6 rounded bg-gray-200 border border-gray-300" />
          <span className="text-gray-600">Blocked</span>
        </div>
      </div>

      {/* Bus Layout */}
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        {/* Driver indicator */}
        <div className="mb-4 flex items-center gap-2 text-sm text-gray-500">
          <div className="size-8 rounded-full border-2 border-dashed border-gray-300 flex items-center justify-center">
            <svg className="size-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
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
                      'flex size-10 items-center justify-center rounded-lg text-sm font-semibold transition-all shadow-sm',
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
        <div className="mt-4 text-center text-xs text-gray-500 font-medium">Front of bus →</div>
      </div>

      {/* Selected seats summary */}
      {selectedSeats.length > 0 && (
        <div className="rounded-xl bg-blue-50 border border-blue-200 p-4">
          <p className="font-semibold text-gray-900">
            {selectedSeats.length} seat{selectedSeats.length !== 1 ? 's' : ''} selected:{' '}
            <span className="text-blue-600">{selectedSeats.sort((a, b) => Number(a) - Number(b)).join(', ')}</span>
          </p>
          <p className="text-sm text-gray-600 mt-1">
            {selectedSeats.length} of {maxSeats} passengers
          </p>
        </div>
      )}
    </div>
  )
}
