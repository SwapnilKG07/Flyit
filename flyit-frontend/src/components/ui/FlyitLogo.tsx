import React from 'react';

interface FlyitLogoProps {
     size?: 'sm' | 'md' | 'lg' | 'xl';
     variant?: 'full' | 'emblem' | 'monochrome';
     showTagline?: boolean;
     className?: string;
}

export const FlyitLogo: React.FC<FlyitLogoProps> = ({
     size = 'md',
     variant = 'full',
     showTagline = false,
     className = '',
}) => {
     // Sizing maps for logo height
     const fullSizeClasses = {
          sm: 'h-6 sm:h-7',
          md: 'h-8 sm:h-9',
          lg: 'h-11 sm:h-12',
          xl: 'h-14 sm:h-16',
     }[size];

     const emblemSizeClasses = {
          sm: 'h-6 w-6',
          md: 'h-8 w-8',
          lg: 'h-10 w-10',
          xl: 'h-14 w-14',
     }[size];

     const taglineSizeClasses = {
          sm: 'text-[8px]',
          md: 'text-[9px]',
          lg: 'text-[10px]',
          xl: 'text-xs',
     }[size];

     const isMonochrome = variant === 'monochrome';

     return (
          <div className={`inline-flex flex-col select-none ${className}`}>
               <div className="inline-flex items-center">
                    {variant === 'emblem' ? (
                         <img
                              src="/flyit-wing.png"
                              alt="FlyIt Emblem"
                              className={`${emblemSizeClasses} object-contain shrink-0 transition-transform duration-300 hover:scale-105 ${
                                   isMonochrome ? 'grayscale opacity-80' : ''
                              }`}
                         />
                    ) : (
                         <>
                              {/* Light theme version: Blue wing + Deep Navy wordmark */}
                              <img
                                   src="/flyit-logo-light.png"
                                   alt="FlyIt"
                                   className={`${fullSizeClasses} w-auto object-contain shrink-0 transition-transform duration-300 hover:scale-105 dark:hidden ${
                                        isMonochrome ? 'grayscale opacity-80' : ''
                                   }`}
                              />
                              {/* Dark theme version: Blue wing + Crisp White wordmark */}
                              <img
                                   src="/flyit-logo-dark.png"
                                   alt="FlyIt"
                                   className={`${fullSizeClasses} w-auto object-contain shrink-0 transition-transform duration-300 hover:scale-105 hidden dark:inline-block ${
                                        isMonochrome ? 'grayscale opacity-80' : ''
                                   }`}
                              />
                         </>
                    )}
               </div>

               {showTagline && variant !== 'emblem' && (
                    <span
                         className={`font-semibold uppercase tracking-widest text-outline text-tertiary mt-0.5 leading-none pl-1 ${taglineSizeClasses}`}
                    >
                         Aviation Ops
                    </span>
               )}
          </div>
     );
};

export default FlyitLogo;
