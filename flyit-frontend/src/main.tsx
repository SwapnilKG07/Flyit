import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { AuthProvider } from './context/AuthContext.tsx'
import { Toaster } from 'react-hot-toast'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider> {/* Wrap the App */}
      <App />
      <Toaster
        position="top-right"
        containerStyle={{
          top: 72,
        }}
      />
    </AuthProvider>
  </StrictMode>,
)
