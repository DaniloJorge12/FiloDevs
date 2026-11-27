import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './styles.css'
import './pages/catalog.css'
import './components/MajuAssistant.css'
import { migrateOldAddress } from './services/navigation.js'

migrateOldAddress()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
