// LifeHub upgrade 8. Put beside package.json and run once: node upgrade8.mjs
import fs from 'node:fs'
import { execSync } from 'node:child_process'
const P = 'src/presentation/', HOME = P + 'pages/HomePage.jsx', MORE = P + 'components/More.jsx', CARD = P + 'components/ProfileCard.jsx', MAIN = 'src/main.jsx'
const t = Object.fromEntries([HOME, MORE, CARD, MAIN].map(f => [f, fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n')]))
if (t[MAIN].includes('lobster')) throw Error('Already upgraded.')
function edit(f, from, to) { if (!t[f].includes(from)) throw Error('Nothing changed. Missing in ' + f + ': ' + from); t[f] = t[f].replace(from, () => to) }

// icons instead of emoji
for (const [emoji, name] of [['💰', 'money'], ['🏃', 'move'], ['✅', 'check'], ['📋', 'tasks'], ['🔥', 'flame']]) edit(MORE, `['${emoji}', `, `['${name}', `)
edit(MORE, "<span>{i} {l}</span>", "<span className=\"with-icon\"><Icon name={i} />{l}</span>")
edit(MORE, "<span>{got ? '🏅' : '🔒'} {b}</span>", "<span className=\"with-icon\"><Icon name={got ? 'medal' : 'lock'} />{b}</span>")
edit(MORE, "export function Performance(", "export function Performance(")
edit(MORE, "const ago = ", "import Icon from './Icon.jsx'\nconst ago = ")
edit(CARD, "<small>📍 {localStorage.city}</small>", "<small className=\"with-icon\"><Icon name=\"pin\" />{localStorage.city}</small>")
edit(CARD, "import Avatar from './Avatar.jsx'", "import Avatar from './Avatar.jsx'\nimport Icon from './Icon.jsx'")

// title with a short description
edit(HOME, "<h1>{tab}</h1>", "<div><h1 className=\"page\">{tab}</h1><p className=\"tagline\">{ABOUT[tab]}</p></div>")
edit(HOME, "const ICONS", `const ABOUT = { Overview: 'Your day at a glance.', Funds: 'Track money in and out.', Planner: 'Plan your days ahead.', Habits: 'Small steps, every day.', Wellness: 'Move and look after yourself.', Settings: 'Your profile and preferences.', Statistics: 'See how your week went.', Insights: 'Patterns from your data.' }
const ICONS`)

console.log('Installing the title font…')
execSync('npm install @fontsource/lobster-two@5', { stdio: 'inherit' })
t[MAIN] = "import '@fontsource/lobster-two/700.css'\n" + t[MAIN]
for (const [f, text] of Object.entries(t)) fs.writeFileSync(f, text)
fs.writeFileSync(P + 'components/Icon.jsx', `const PATHS = {
  money: 'M3 7h18v10H3zM12 10a2 2 0 1 0 0 4a2 2 0 0 0 0-4M6 10v4M18 10v4',
  move: 'M13 4a1.500 1.500 0 1 0 0 3a1.500 1.500 0 0 0 0-3M7 21l3-5l3 2v3M10 16l1-6l-4 2v3M11 10l3 3h4',
  check: 'M4 4h16v16H4zM8 12l3 3l5-6',
  tasks: 'M9 4h6v3H9zM9 5H6v16h12V5h-3M9 12h6M9 16h6',
  flame: 'M12 3c1 5 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 3-6c1 2 2 2 2 2s2-3 1-7z',
  medal: 'M12 9a6 6 0 1 0 0 12a6 6 0 0 0 0-12M9 10L6 3h4l2 5M15 10l3-7h-4l-2 5',
  lock: 'M6 11h12v10H6zM8 11V8a4 4 0 0 1 8 0v3',
  pin: 'M12 21c5-6 7-9 7-12a7 7 0 0 0-14 0c0 3 2 6 7 12M12 7a2 2 0 1 0 0 4a2 2 0 0 0 0-4'
}
export default function Icon({ name }) {
  return <svg className="ico" viewBox="0 0 24 24" aria-hidden="true"><path d={PATHS[name]} /></svg>
}
`)
fs.appendFileSync(P + 'styles.css', `
/* upgrade 8: page titles and icons */
h1.page{font-family:'Lobster Two',Georgia,cursive;font-weight:700;font-size:36px;line-height:1.1}
.tagline{margin:2px 0 0;font-size:14px;color:var(--mute)}
.with-icon{display:inline-flex;align-items:center;gap:10px}.profile .with-icon{align-self:center;gap:4px}
.ico{width:20px;height:20px;flex:none;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
`)
console.log('Upgrade 8 done.')
