import { peso, today } from '../../domain/format.js'
export default function FundsCharts({ tx }) {
  const months = [3, 2, 1, 0].map(n => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - n); return d })
  const sum = (m, k) => tx.filter(t => t.data.kind === k && t.data.date.startsWith(m)).reduce((a, t) => a + t.data.amount, 0)
  const data = months.map(d => { const m = d.toLocaleDateString('en-CA').slice(0, 7); return { l: d.toLocaleDateString('en', { month: 'short' }), i: sum(m, 'income'), e: sum(m, 'expense') } })
  const max = Math.max(1, ...data.flatMap(d => [d.i, d.e]))
  const weeks = [1, 2, 3, 4, 5].map(w => tx.filter(t => t.data.kind === 'expense' && t.data.date.startsWith(today().slice(0, 7)) && Math.ceil(+t.data.date.slice(8) / 7) === w).reduce((a, t) => a + t.data.amount, 0))
  const top = Math.max(1, ...weeks)
  return <>
    <section><h2>Income and expenses</h2><div className="columns">{data.map(d => <div key={d.l}><span className="pair"><i style={{ height: d.i / max * 100 + '%' }} title={'Income ' + peso(d.i)} /><i className="out" style={{ height: d.e / max * 100 + '%' }} title={'Expenses ' + peso(d.e)} /></span><small>{d.l}</small></div>)}</div>
      <small>Green is income, orange is expenses. This month: {peso(data[3].i)} in, {peso(data[3].e)} out.</small></section>
    <section><h2>Spending by week</h2>{weeks.map((v, i) => <div key={i}><div className="row"><span>Week {i + 1}</span><strong>{peso(v)}</strong></div><div className="bar"><i style={{ width: v / top * 100 + '%' }} /></div></div>)}</section></>
}
