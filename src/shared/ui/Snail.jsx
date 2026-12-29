export const Snail = ({ w = 90 }) => (
  <svg
    width={w}
    height={w * 0.75}
    viewBox="0 0 120 90"
    role="img"
    aria-label="LifeHub snail"
    style={{ justifySelf: 'center' }}
  >
    <g stroke="#1F3D2B" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
      <path d="M4 83L30 64H82V46Q82 36 93 36T104 46V70Q104 83 90 83Z" fill="#8CCB5E" />
      <path d="M89 36L84 14M99 36L108 16" fill="none" />
      <circle cx="84" cy="10" r="4" fill="#fff" />
      <circle cx="109" cy="12" r="4" fill="#fff" />
      <circle cx="50" cy="47" r="34" fill="#F28C45" />
      <path
        d="M50 80C28 72 28 28 54 26C76 26 76 62 54 62C40 62 38 42 52 40Q62 40 61 49M92 52Q96 56 100 52"
        fill="none"
      />
    </g>
  </svg>
)
