import '@fontsource-variable/inter'
import '@fontsource-variable/playfair-display'
import './shared/styles/tokens.css'
import './shared/styles/base.css'
import './shared/i18n'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './app/App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
