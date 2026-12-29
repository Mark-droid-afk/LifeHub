import React from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/outfit/800.css'
import '@fontsource/plus-jakarta-sans/400.css'
import '@fontsource/plus-jakarta-sans/700.css'
import './styles.css'
import App from './App.jsx'
document.documentElement.dataset.theme = localStorage.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
createRoot(document.getElementById('root')).render(<App />)
