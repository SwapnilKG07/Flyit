import React from 'react'

const AppNavbar: React.FC = () => {
  return (
    <nav className="h-16 w-full flex items-center px-4 md:px-margin-desktop sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-outline-variant/30 shadow-sm">
      <span className="font-serif text-2xl text-primary mr-2">
        ✈
      </span>
      <span className="font-serif text-2xl font-bold text-primary tracking-widest italic">
        Flyit
      </span>
    </nav>
  )
}

export default AppNavbar