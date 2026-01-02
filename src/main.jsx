import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// CHANGE 1: Import HashRouter instead of BrowserRouter
import { HashRouter } from 'react-router-dom' 
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* CHANGE 2: Use HashRouter here */}
    <HashRouter>
      <App />
    </HashRouter>
  </StrictMode>,
)