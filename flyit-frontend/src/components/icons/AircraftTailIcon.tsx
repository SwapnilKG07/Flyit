import React from 'react';

export const AircraftTailIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2.5" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
    width="1em"
    height="1em"
  >
    {/* The slanted tail fin outline scaled up to fill the box better */}
    <path d="M3 21h18V3h-7L3 21z" />
    
    {/* The small logo/bolt circle inside */}
    <circle cx="13" cy="14" r="2" fill="currentColor" />
  </svg>
);
