export const TL = {
  Overview: 'Buod',
  Funds: 'Pondo',
  Planner: 'Plano',
  Habits: 'Gawi',
  Wellness: 'Kalusugan',
  Settings: 'Mga setting',
  Save: 'I-save',
  Cancel: 'Kanselahin',
  Remove: 'Alisin',
  Edit: 'Baguhin',
  '+ Add': '+ Dagdag',
  Add: 'Idagdag',
  Start: 'Simulan',
  Restore: 'Ibalik',
  Calculate: 'Kalkulahin',
  Statistics: 'Estadistika',
  Achievements: 'Mga tagumpay',
  'My performance': 'Aking pagganap',
  'Recycle bin': 'Basurahan',
  'Activity log': 'Talaan ng gawain',
  'Move a plan': 'Ilipat ang plano',
  'Sign out': 'Mag-sign out',
  Entries: 'Mga tala',
  Accounts: 'Mga account',
  Plans: 'Mga plano',
  Exercise: 'Ehersisyo',
  Health: 'Kalusugan',
}

export function translate() {
  for (const el of document.querySelectorAll('h1,h2,button'))
    for (const n of el.childNodes)
      if (n.nodeType === 3 && TL[n.nodeValue.trim()]) n.nodeValue = TL[n.nodeValue.trim()]
}

export function startLanguage() {
  if (localStorage.lang !== 'tl') return
  new MutationObserver(translate).observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true,
  })
}
