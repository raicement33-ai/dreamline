// Seeds the editable route network. Fares and departure times are INDICATIVE and
// stored with fare_verified/schedule_verified = false until an admin confirms them.
// Run: node --env-file=.env.development.local scripts/seed.mjs
import pg from 'pg'

const towns = {
  Nairobi: 'Nairobi', Mombasa: 'Coast', Kilifi: 'Coast', Malindi: 'Coast', Minjila: 'Coast',
  Witu: 'Coast', Kibaoni: 'Coast', Mpeketoni: 'Coast', Hindi: 'Coast', Mokowe: 'Coast', Lamu: 'Coast',
  Nakuru: 'Rift Valley', Narok: 'Rift Valley', Kericho: 'Rift Valley', Eldoret: 'Rift Valley',
  Kitale: 'Rift Valley', Kapsabet: 'Rift Valley',
  Kisii: 'Nyanza', Keroka: 'Nyanza', Oyugis: 'Nyanza', 'Kendu Bay': 'Nyanza', 'Homa Bay': 'Nyanza',
  Kisumu: 'Nyanza', Maseno: 'Nyanza', Yala: 'Nyanza', Ugunja: 'Nyanza',
  Luanda: 'Western', Sabatia: 'Western', Chavakali: 'Western', Kakamega: 'Western', Mumias: 'Western',
  Butere: 'Western', Bumala: 'Western', Busia: 'Western', Bungoma: 'Western', Webuye: 'Western', Malaba: 'Western',
  Meru: 'Eastern', Maua: 'Eastern', Kitui: 'Eastern',
}

// [corridor name, [[town, approx km from corridor start], ...], [departure times]]
const corridors = [
  ['Nairobi – Mombasa', [['Nairobi', 0], ['Mombasa', 485]], ['08:00', '21:00']],
  ['Coast – Lamu', [['Mombasa', 0], ['Kilifi', 60], ['Malindi', 120], ['Minjila', 220], ['Witu', 255], ['Kibaoni', 270], ['Mpeketoni', 285], ['Hindi', 310], ['Mokowe', 325], ['Lamu', 330]], ['07:00']],
  ['Nairobi – Malindi', [['Nairobi', 0], ['Mombasa', 485], ['Kilifi', 545], ['Malindi', 605]], ['20:00']],
  ['Western – Busia', [['Nairobi', 0], ['Nakuru', 160], ['Kericho', 260], ['Kisumu', 345], ['Maseno', 370], ['Luanda', 380], ['Yala', 395], ['Ugunja', 410], ['Bumala', 430], ['Busia', 445]], ['08:00', '21:00']],
  ['Western – Butere', [['Nairobi', 0], ['Nakuru', 160], ['Kisumu', 345], ['Sabatia', 380], ['Chavakali', 388], ['Kakamega', 410], ['Mumias', 445], ['Butere', 460]], ['08:30', '21:30']],
  ['North Rift – Malaba', [['Nairobi', 0], ['Nakuru', 160], ['Eldoret', 310], ['Webuye', 380], ['Bungoma', 410], ['Malaba', 455]], ['08:00', '21:00']],
  ['North Rift – Kitale', [['Nairobi', 0], ['Nakuru', 160], ['Eldoret', 310], ['Kitale', 380]], ['09:00', '22:00']],
  ['North Rift – Kapsabet', [['Nairobi', 0], ['Nakuru', 160], ['Eldoret', 310], ['Kapsabet', 350]], ['09:30']],
  ['South Nyanza – Homa Bay', [['Nairobi', 0], ['Narok', 145], ['Keroka', 285], ['Kisii', 310], ['Oyugis', 345], ['Kendu Bay', 375], ['Homa Bay', 400]], ['08:00', '21:00']],
  ['Mount Kenya – Maua', [['Nairobi', 0], ['Meru', 230], ['Maua', 300]], ['08:00', '20:30']],
  ['Eastern – Kitui', [['Nairobi', 0], ['Kitui', 165]], ['08:00', '14:00']],
  ['Coast – Western', [['Mombasa', 0], ['Nairobi', 485], ['Nakuru', 645], ['Kisumu', 830], ['Busia', 930]], ['16:00']],
  ['Coast – North Rift', [['Mombasa', 0], ['Nairobi', 485], ['Nakuru', 645], ['Eldoret', 795], ['Kitale', 865]], ['16:30']],
  ['Coast – Kisii', [['Mombasa', 0], ['Nairobi', 485], ['Narok', 630], ['Kisii', 795]], ['15:30']],
]

const buses = [
  ['DL-S01', 'Dreamline Standard 01', 'standard', '2x2', 44, ['Wi-Fi', 'Power outlets', 'Reclining seats']],
  ['DL-S02', 'Dreamline Standard 02', 'standard', '2x2', 44, ['Wi-Fi', 'Power outlets', 'Reclining seats']],
  ['DL-S03', 'Dreamline Standard 03', 'standard', '2x2', 44, ['Wi-Fi', 'Power outlets', 'Reclining seats']],
  ['DL-V01', 'Dreamline VIP 01', 'vip', '2x1', 30, ['Wi-Fi', 'Power outlets', 'Extra legroom', 'Wide reclining seats']],
  ['DL-V02', 'Dreamline VIP 02', 'vip', '2x1', 30, ['Wi-Fi', 'Power outlets', 'Extra legroom', 'Wide reclining seats']],
]

const round50 = (n) => Math.max(300, Math.round(n / 50) * 50)
const addMinutes = (hhmm, mins) => {
  const [h, m] = hhmm.split(':').map(Number)
  const t = (((h * 60 + m + mins) % 1440) + 1440) % 1440
  return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`
}

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL })
const client = await pool.connect()
try {
  await client.query('BEGIN')
  const townIds = {}
  for (const [name, region] of Object.entries(towns)) {
    const r = await client.query(
      'INSERT INTO towns (name, region) VALUES ($1,$2) ON CONFLICT (name) DO UPDATE SET region = EXCLUDED.region RETURNING id',
      [name, region],
    )
    townIds[name] = r.rows[0].id
  }
  const busIds = {}
  for (const [code, name, cls, layout, seats, amenities] of buses) {
    const r = await client.query(
      `INSERT INTO buses (fleet_code, name, seat_class, seat_layout, seat_count, amenities) VALUES ($1,$2,$3,$4,$5,$6)
       ON CONFLICT (fleet_code) DO UPDATE SET name = EXCLUDED.name RETURNING id`,
      [code, name, cls, layout, seats, amenities],
    )
    busIds[code] = r.rows[0].id
  }

  const seenRoutes = new Set()
  let routeCount = 0
  let scheduleCount = 0
  for (const [corridor, stops, departures] of corridors) {
    for (const reverse of [false, true]) {
      const seq = reverse ? [...stops].reverse().map(([t, km]) => [t, stops[stops.length - 1][1] - km]) : stops
      for (let i = 0; i < seq.length; i++) {
        for (let j = i + 1; j < seq.length; j++) {
          const [from, kmFrom] = seq[i]
          const [to, kmTo] = seq[j]
          const key = `${from}>${to}`
          if (seenRoutes.has(key)) continue
          seenRoutes.add(key)
          const km = kmTo - kmFrom
          const minutes = Math.round((km / 55) * 60 + 30)
          const via = seq.slice(i + 1, j).map(([t]) => t)
          const fareStd = round50(km * 3.1)
          const fareVip = round50(fareStd * 1.35)
          const r = await client.query(
            `INSERT INTO routes (origin_id, destination_id, corridor, via, distance_km, duration_minutes, fare_standard, fare_vip)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT (origin_id, destination_id) DO NOTHING RETURNING id`,
            [townIds[from], townIds[to], corridor, via, km, minutes, fareStd, fareVip],
          )
          if (!r.rows[0]) continue
          routeCount++
          const routeId = r.rows[0].id
          const offset = Math.round((kmFrom / 55) * 60)
          for (let d = 0; d < departures.length; d++) {
            const dep = addMinutes(departures[d], offset)
            const arr = addMinutes(dep, minutes)
            const isNight = Number(departures[d].slice(0, 2)) >= 19
            const bus = isNight ? (d % 2 ? 'DL-V02' : 'DL-V01') : ['DL-S01', 'DL-S02', 'DL-S03'][(routeId + d) % 3]
            const extraStd = departures.length === 1 && !isNight
            await client.query(
              `INSERT INTO schedules (route_id, bus_id, departure_time, arrival_time, boarding_points, dropoff_points)
               VALUES ($1,$2,$3,$4,$5,$6)`,
              [routeId, busIds[bus], dep, arr, [`${from} booking office`], [`${to} booking office`]],
            )
            scheduleCount++
            if (extraStd) {
              await client.query(
                `INSERT INTO schedules (route_id, bus_id, departure_time, arrival_time, boarding_points, dropoff_points)
                 VALUES ($1,$2,$3,$4,$5,$6)`,
                [routeId, busIds['DL-V01'], addMinutes(dep, 60), addMinutes(arr, 60), [`${from} booking office`], [`${to} booking office`]],
              )
              scheduleCount++
            }
          }
        }
      }
    }
  }

  const content = {
    announcement: 'Fares and departure times shown are being confirmed by our operations team. Look for the "Confirmed" badge.',
    phone: '+254 700 000 000',
    email: 'info@dreamline.co.ke',
    address: 'Dreamline Express booking office, Nairobi, Kenya',
    hero_title: 'Travel Kenya in comfort, from the coast to the lake.',
    hero_subtitle: 'Book Dreamline Express seats online, pick your seat, and pay securely with M-Pesa.',
  }
  for (const [key, value] of Object.entries(content)) {
    await client.query('INSERT INTO site_content (key, value) VALUES ($1,$2) ON CONFLICT (key) DO NOTHING', [key, value])
  }
  await client.query('COMMIT')
  console.log(`Seeded ${Object.keys(towns).length} towns, ${routeCount} routes, ${scheduleCount} schedules`)
} catch (e) {
  await client.query('ROLLBACK')
  throw e
} finally {
  client.release()
  await pool.end()
}
