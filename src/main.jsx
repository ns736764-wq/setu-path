import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

const googleFontsLink = document.getElementById('sp-google-fonts')
if (googleFontsLink) googleFontsLink.media = 'all'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
