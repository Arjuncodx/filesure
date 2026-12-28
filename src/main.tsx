import '@fontsource-variable/figtree/index.css'
import '@fontsource-variable/schibsted-grotesk/index.css'
import './app/tokens.css'
import './app/global.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { App } from './app/App'

const root = document.getElementById('root')
if (!root) throw new Error('The page is missing its root element')

createRoot(root).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
