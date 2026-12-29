// Run once from the lifehub folder, after restructure.mjs: node add-features.mjs
import fs from 'node:fs'
const HOME = 'src/presentation/pages/HomePage.jsx', TYPES = 'src/domain/recordTypes.js', MAIN = 'src/main.jsx'
const files = Object.fromEntries([HOME, TYPES, MAIN].map(f => [f, fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n')]))
if (files[HOME].includes('PlanFeatures')) throw Error('Already added.')
for (const f of ['src/domain/insights.js', 'src/presentation/components/PlanFeatures.jsx']) if (!fs.existsSync(f)) throw Error('Create this file first: ' + f)
function edit(file, from, to) {
  if (!files[file].includes(from)) throw Error(`Nothing changed. Could not find in ${file}: ${from}`)
  files[file] = files[file].replace(from, () => to)
}
const after = (from, add) => edit(HOME, from, from + add), before = (from, add) => edit(HOME, from, add + from)

before("const ICONS", "import { Automations, GoalTip, NoteList, RoutineLine, ContactLine, MonthlyReport, Preferences } from '../components/PlanFeatures.jsx'\nimport { streak } from '../../domain/insights.js'\n")
before("  const [picked, setSub]", "  const [hidden, setHidden] = useState(() => JSON.parse(localStorage.hidden || '[]'))\n")
after("<Guide /><Celebrate />", "<Automations user={user} of={of} />")
after("{tab === 'Insights' && <Insights of={of} />}", "\n    {tab === 'Insights' && <MonthlyReport of={of} />}")
after("<Bar p={i.data.done / i.data.target * 100} />", "<GoalTip d={i.data} />")
edit(HOME, "days this month</label>", "days this month, streak {streak(days, i.data.rest)}</label>")
edit(HOME, "{L('note', i => <><strong>{i.data.name}</strong><p>{i.data.text}</p></>)}", "{L('note', i => <NoteList user={user} note={i} />)}")
after("{view === 'Today' && <>", "{L('routine', i => <RoutineLine user={user} item={i} />)}")
after("{view === 'Health' && <>", "{L('contact', i => <ContactLine item={i} />)}")
before("<Importer user={user} />", "<Preferences of={of} hidden={hidden} setHidden={setHidden} />\n      ")
edit(HOME, "Object.entries(ICONS).map(", "Object.entries(ICONS).filter(([t]) => !hidden.includes(t)).map(")

edit(TYPES, "['date','Date','date'],['photo','Receipt photo','photo']]]", "['date','Date','date'],['repeat','Repeats','select',['never','monthly']],['photo','Receipt photo','photo']]]")
edit(TYPES, "habit: ['Habit', [['name','Habit','text']]],", "habit: ['Habit', [['name','Habit','text'],['rest','Rest day','select',['none','Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']]]],\n  routine: ['Routine step', [['name','Step','text'],['time','When','select',['morning','evening']]]],\n  contact: ['Emergency contact', [['name','Name','text'],['phone','Phone number','text']]],")
edit(TYPES, "['meal','Meal','select',['breakfast','lunch','dinner','snack']],", "['meal','Meal','select',['breakfast','lunch','dinner','snack']],['cost','Cost, if bought (₱)','money0'],")

edit(MAIN, "createRoot(", "applyTextSize()\ncreateRoot(")
edit(MAIN, "import App", "import { applyTextSize } from './presentation/components/PlanFeatures.jsx'\nimport App")
for (const [f, text] of Object.entries(files)) fs.writeFileSync(f, text)
console.log('Features added.')