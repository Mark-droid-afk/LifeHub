// LifeHub upgrade 3 (Phase 1). Put beside package.json and run once: node upgrade3.mjs
import fs from 'node:fs'
const P = 'src/presentation/', PLAN = P + 'components/PlannerBoard.jsx', HOME = P + 'pages/HomePage.jsx'
if (!fs.existsSync(P + 'components/ChartBoard.jsx')) throw Error('Run upgrade2.mjs first.')
const t = Object.fromEntries([PLAN, HOME].map(f => [f, fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n')]))
if (t[PLAN].includes('TaskLine')) throw Error('Already upgraded.')
function edit(f, from, to) { if (!t[f].includes(from)) throw Error('Nothing changed. Missing in ' + f + ': ' + from); t[f] = t[f].replace(from, () => to) }

// subtasks, repeating tasks and projects
edit(PLAN, "import { Snail } from './forms.jsx'", "import { Snail } from './forms.jsx'\nimport { TaskLine } from './features.jsx'")
edit(PLAN, "[priority, setPriority] = useState('normal')", "[priority, setPriority] = useState('normal')\n  const [project, setProject] = useState(''), [repeat, setRepeat] = useState('never'), [subtasks, setSubtasks] = useState('')\n  const extraError = fieldError('name', 'Project', 'text', project) || fieldError('text', 'Subtasks', 'area', subtasks)")
edit(PLAN, "if (!text.trim() || error) return", "if (!text.trim() || error || extraError) return")
edit(PLAN, "{ priority, repeat: 'never', done: '' }", "{ priority, repeat, project: sanitize(project).trim(), subtasks: sanitize(subtasks).trim(), done: '' }")
edit(PLAN, "setText(''); setTime(''); setTab('Day')", "setText(''); setTime(''); setProject(''); setRepeat('never'); setSubtasks(''); setTab('Day')")
edit(PLAN, "<button className=\"add\" disabled={!text.trim() || !!error}>", `{kind === 'task' && <>
        <label>Project<input maxLength={100} value={project} onChange={e => setProject(e.target.value)} /></label>
        <label>Repeats<select value={repeat} onChange={e => setRepeat(e.target.value)}><option>never</option><option>daily</option><option>weekly</option><option>monthly</option></select></label>
        <label>Subtasks, one per line<textarea rows="3" value={subtasks} onChange={e => setSubtasks(e.target.value)} /></label></>}
      {extraError && <span className="err">{extraError}</span>}
      <button className="add" disabled={!text.trim() || !!error || !!extraError}>`)
const a = t[PLAN].indexOf('<label className="check">{i.type === \'task\''), b = t[PLAN].indexOf("{i.type !== 'bill' &&", a)
if (a < 0 || b < 0) throw Error('Nothing changed. Could not find the task row.')
t[PLAN] = t[PLAN].slice(0, a) + `{i.type === 'task' ? <div><TaskLine user={user} task={i} /></div>
          : <span><strong>{i.data.name}</strong><br /><small>{[i.type, i.data.date, i.data.time].filter(Boolean).join(', ')}</small></span>}
        ` + t[PLAN].slice(b)

// offline map back under Exercise
edit(HOME, "<CurrentMap /><PlaceRoute", "<CurrentMap /><OfflineMap route={of('exercise').find(e => e.data.route)?.data.route} /><PlaceRoute")
// the diary is no longer part of the app
t[HOME] = t[HOME].replace(/<button[^>]*onClick=\{\(\) => setPin\('diaryPin'\)\}>Set diary PIN<\/button>/, '').replace('Added to diary automatically', 'Shown in today’s trail')

for (const [f, text] of Object.entries(t)) fs.writeFileSync(f, text)
console.log('Upgrade 3 done.')
