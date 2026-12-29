export const PATHS = {
  money: 'M3 7h18v10H3zM12 10a2 2 0 1 0 0 4a2 2 0 0 0 0-4M6 10v4M18 10v4',
  move: 'M13 4a1.500 1.500 0 1 0 0 3a1.500 1.500 0 0 0 0-3M7 21l3-5l3 2v3M10 16l1-6l-4 2v3M11 10l3 3h4',
  check: 'M4 4h16v16H4zM8 12l3 3l5-6',
  tasks: 'M9 4h6v3H9zM9 5H6v16h12V5h-3M9 12h6M9 16h6',
  flame: 'M12 3c1 5 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 3-6c1 2 2 2 2 2s2-3 1-7z',
  medal: 'M12 9a6 6 0 1 0 0 12a6 6 0 0 0 0-12M9 10L6 3h4l2 5M15 10l3-7h-4l-2 5',
  lock: 'M6 11h12v10H6zM8 11V8a4 4 0 0 1 8 0v3',
  pin: 'M12 21c5-6 7-9 7-12a7 7 0 0 0-14 0c0 3 2 6 7 12M12 7a2 2 0 1 0 0 4a2 2 0 0 0 0-4',
}

export function Icon({ name }) {
  return (
    <svg className="ico" viewBox="0 0 24 24" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  )
}
