import { HelmetProvider } from "react-helmet-async";
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HelmetProvider>
    <AuthProvider>
      <App />
    </AuthProvider>
    </HelmetProvider>
  </StrictMode>,
)