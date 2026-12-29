import { Snail } from './Snail.jsx'

export const Bar = ({ p }) => {
  const w = Math.min(100, p || 0)
  return (
    <div className="track">
      <span style={{ position: 'absolute', bottom: 2, left: `calc(${w}% - ${w * 0.32}px)` }}>
        <Snail w={32} />
      </span>
      <div className="bar">
        <i style={{ width: w + '%' }} />
      </div>
    </div>
  )
}
