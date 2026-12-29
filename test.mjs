import assert from 'node:assert'
import { fieldError, unsafe, authError } from './src/domain/validation.js'
for (const s of ['<br>', '<h1>x', '<script>alert(1)</script>', '<img src=x onerror="a()">', 'javascript:alert(1)', "' OR '1'='1", "1; DROP TABLE users", "x' --", 'UNION SELECT *', '%3Cscript']) assert(unsafe(s), s)
for (const s of ["O'Brien", 'I <3 this', 'select a gift from mom', 'Rice and eggs', 'Mom & Dad']) assert(!unsafe(s), s)
assert(fieldError('amount', 'Amount', 'money', '0')); assert(fieldError('amount', 'Amount', 'money', '1e9')); assert(!fieldError('amount', 'Amount', 'money', '₱1,500.50'))
assert(fieldError('hours', 'Hours', 'num', '30')); assert(!authError.email('a@b.co')); assert(authError.mobile('123'))
console.log('validation tests passed')
