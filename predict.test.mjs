import assert from 'node:assert'
import { forecast, unusual, quickParse, stepDetector } from './src/domain/predict.js'
const now = new Date(2026, 11, 10)
assert.equal(forecast([{ kind: 'expense', amount: 1000, date: '2026-12-02' }], now), 3100)
const t = [1, 2, 3, 4].map(i => ({ kind: 'expense', category: 'Food', amount: 100, date: '2026-11-0' + i })).concat({ kind: 'expense', category: 'Food', amount: 900, date: '2026-12-09' })
assert.equal(unusual(t, now).length, 1)
assert.deepEqual([quickParse('lunch 120', now).amount, quickParse('lunch 120', now).category], [120, 'Food'])
assert.equal(quickParse('dentist tomorrow', now).date, '2026-12-11')
assert.equal(quickParse('meeting at 10am', now).kind, 'task')
const step = stepDetector(); let n = 0
for (let i = 0; i < 200; i++) if (step(0, 0, 9.8 + (i % 10 < 3 ? 4 : 0), i * 50)) n++
assert(n >= 15 && n <= 25, 'steps ' + n)
console.log('smart feature tests passed')
