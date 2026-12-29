export const SPEED = { walk: 5, run: 9, cycle: 15 }

export const duration = (m) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`)

export function tripStats(meters, mode) {
  const km = +(meters / 1000).toFixed(2)
  return {
    km,
    minutes: Math.ceil((km / SPEED[mode]) * 60),
    steps: mode === 'cycle' ? 0 : Math.round(meters / (mode === 'run' ? 1.1 : 0.75)),
  }
}
