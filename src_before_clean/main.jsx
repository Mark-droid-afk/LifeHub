import '@fontsource/lobster-two/700.css'
import '@fontsource/dm-serif-display/400.css'
import '@fontsource/nunito/400.css'
import '@fontsource/nunito/700.css'
import React from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/outfit/800.css'
import '@fontsource/plus-jakarta-sans/400.css'
import '@fontsource/plus-jakarta-sans/700.css'
import './presentation/styles.css'
import { applyTextSize } from './presentation/components/PlanFeatures.jsx'
import { startLanguage } from './presentation/components/Final.jsx'
import App from './app/App.jsx'
document.documentElement.dataset.theme = localStorage.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
applyTextSize()
startLanguage()
createRoot(document.getElementById('root')).render(<App />)
