import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { AuthProvider } from './context/AuthContext.tsx'
import { FlyitToaster } from './components/ui/FlyitToaster.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider> {/* Wrap the App */}
      <App />
      <FlyitToaster />
    </AuthProvider>
  </StrictMode>,
)
