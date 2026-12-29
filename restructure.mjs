// Run once from the lifehub folder: node restructure.mjs
import fs from 'node:fs'
import path from 'node:path'
const P = path.posix
const MOVES = {
  'App.jsx': 'app/App.jsx',
  'validate.js': 'domain/validation.js',
  'data.js': 'infrastructure/database.js',
  'Auth.jsx': 'presentation/pages/AuthPage.jsx',
  'Home.jsx': 'presentation/pages/HomePage.jsx',
  'ui.jsx': 'presentation/components/forms.jsx',
  'more.jsx': 'presentation/components/features.jsx',
  'extras.jsx': 'presentation/components/insights.jsx',
  'Run.jsx': 'presentation/components/RunTracker.jsx',
  'styles.css': 'presentation/styles.css',
  'main.jsx': 'main.jsx'
}
if (fs.existsSync('src/app')) throw Error('Already restructured.')
const files = {}
for (const f of Object.keys(MOVES)) files[f] = fs.readFileSync('src/' + f, 'utf8').replace(/\r\n/g, '\n')
function edit(file, from, to) {
  if (!files[file].includes(from)) throw Error(`Nothing changed. Could not find this in ${file}: ${from}`)
  files[file] = files[file].replace(from, () => to)
}

// 1. charts inside Funds > Entries
edit('Home.jsx', "{seg(['Entries', 'Accounts', 'Plans', 'Charts'])}", "{seg(['Entries', 'Accounts', 'Plans'])}")
edit('Home.jsx', "{view === 'Charts' && <Charts tx={tx} accounts={accounts} />}", "{view === 'Entries' && <Charts tx={tx} accounts={accounts} />}")
edit('extras.jsx', "<div>{points.map(p => `${p.l} ${p.text}`).join(', ')}</div>", "<div>Latest: {points.at(-1).text}</div>")

// 2. welcome page and theme button before sign-in
edit('App.jsx', "if (!user) return <Auth guest={() => { localStorage.guest = '1'; setUser('local') }} />",
  "const guest = () => { localStorage.guest = '1'; setUser('local') }\n  if (!user && !start) return <Welcome open={setStart} guest={guest} />\n  if (!user) return <Auth guest={guest} signUp={start === 'up'} back={() => setStart(null)} />")
edit('App.jsx', "const [user, setUser] = useState(undefined)", "const [user, setUser] = useState(undefined)\n  const [start, setStart] = useState(null)")
edit('App.jsx', "import Auth from './Auth.jsx'", "import Auth from './Auth.jsx'\nimport Welcome from '../presentation/pages/WelcomePage.jsx'")
edit('Auth.jsx', "export default function Auth({ guest }) {", "export default function Auth({ guest, signUp, back }) {")
edit('Auth.jsx', "const [up, setUp] = useState(false)", "const [up, setUp] = useState(signUp)")
edit('Auth.jsx', "<header>", "<div className=\"row\"><button type=\"button\" className=\"link\" onClick={back}>← Back</button><ThemeToggle /></div>\n    <header>")
edit('Auth.jsx', "import { Snail } from './ui.jsx'", "import { Snail } from './ui.jsx'\nimport ThemeToggle from '../components/ThemeToggle.jsx'")

// 3. move business rules out of the UI file
const ui = files['ui.jsx']
const a = ui.indexOf('const CATS'), b = ui.indexOf('const num = ')
const line = name => ui.match(new RegExp(`^export const ${name} = .*$`, 'm'))[0]
if (a < 0 || b < 0) throw Error('Nothing changed. Could not find the record types in ui.jsx.')
const format = line('today') + '\n' + line('peso') + '\n'
const types = ui.slice(a, b)
files['ui.jsx'] = "import { today, peso } from '../../domain/format.js'\nimport { TYPES } from '../../domain/recordTypes.js'\nexport { today, peso, TYPES }\n" +
  ui.replace(types, '').replace(line('today') + '\n', '').replace(line('peso') + '\n', '')

// 4. point every import at the new locations
const byName = Object.fromEntries(Object.entries(MOVES).map(([k, v]) => ['./' + k, v]))
for (const [old, to] of Object.entries(MOVES)) {
  files[old] = files[old].replace(/(from |import )'(\.\/[^']+)'/g, (m, kw, spec) => {
    if (!byName[spec]) return m
    let rel = P.relative(P.dirname(to), byName[spec])
    return `${kw}'${rel.startsWith('.') ? rel : './' + rel}'`
  })
}

const NEW = {
  'domain/format.js': format,
  'domain/recordTypes.js': types,
  'presentation/components/ThemeToggle.jsx': `import { useState } from 'react'

export default function ThemeToggle() {
  const [theme, setTheme] = useState(document.documentElement.dataset.theme)
  const toggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    document.documentElement.dataset.theme = localStorage.theme = next
    setTheme(next)
  }
  return <button type="button" className="soft" onClick={toggle}>{theme === 'dark' ? 'Light' : 'Dark'}</button>
}
`,
  'presentation/pages/WelcomePage.jsx': `import { Snail } from '../components/forms.jsx'
import ThemeToggle from '../components/ThemeToggle.jsx'

export default function WelcomePage({ open, guest }) {
  return <main className="auth">
    <div className="row"><span /><ThemeToggle /></div>
    <header><Snail w={180} /><h1>Welcome to LifeHub</h1><p>Funds, plans, habits and wellness in one calm place, even offline.</p></header>
    <div>
      <button className="add" onClick={() => open('up')}>Get started</button>
      <button onClick={() => open('in')}>I already have an account</button>
      <button className="link" onClick={guest}>Continue without an account</button>
    </div>
  </main>
}
`
}

// everything was found, so now it is safe to write
fs.cpSync('src', 'src_backup', { recursive: true })
const write = (to, text) => { fs.mkdirSync(path.dirname('src/' + to), { recursive: true }); fs.writeFileSync('src/' + to, text) }
for (const [old, to] of Object.entries(MOVES)) { if (old !== to) fs.rmSync('src/' + old); write(to, files[old]) }
for (const [to, text] of Object.entries(NEW)) write(to, text)
fs.writeFileSync('test.mjs', fs.readFileSync('test.mjs', 'utf8').replace('./src/validate.js', './src/domain/validation.js'))
console.log('Done. Your old files are in src_backup.')