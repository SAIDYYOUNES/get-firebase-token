import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import Firebase from './Firebase.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Firebase />
  </StrictMode>,
)
