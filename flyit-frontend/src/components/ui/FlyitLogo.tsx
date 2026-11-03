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
     className = ''
}) => {
     const sizeConfig = {
          sm: { emblem: 26, text: 'text-xl', tagline: 'text-[9px]' },
          md: { emblem: 34, text: 'text-2xl', tagline: 'text-[10px]' },
          lg: { emblem: 44, text: 'text-3xl', tagline: 'text-xs' },
          xl: { emblem: 56, text: 'text-4xl', tagline: 'text-sm' },
     }[size];

     const isMonochrome = variant === 'monochrome';

     return (
          <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
               {/* Minimal Modern Aerodynamic Emblem */}
               <svg
                    width={sizeConfig.emblem}
                    height={sizeConfig.emblem}
                    viewBox="0 0 48 48"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="shrink-0 transition-transform duration-300 hover:scale-105"
               >
                    <defs>
                         <linearGradient id="flyit-emblem-grad-1" x1="4" y1="44" x2="44" y2="4" gradientUnits="userSpaceOnUse">
                              <stop offset="0%" stopColor="#4F46E5" />
                              <stop offset="55%" stopColor="#7C3AED" />
                              <stop offset="100%" stopColor="#06B6D4" />
                         </linearGradient>
                         <linearGradient id="flyit-emblem-grad-2" x1="12" y1="36" x2="38" y2="18" gradientUnits="userSpaceOnUse">
                              <stop offset="0%" stopColor="#6366F1" />
                              <stop offset="100%" stopColor="#38BDF8" />
                         </linearGradient>
                         <filter id="flyit-glow" x="-20%" y="-20%" width="140%" height="140%">
                              <feGaussianBlur stdDeviation="2" result="blur" />
                              <feComposite in="SourceGraphic" in2="blur" operator="over" />
                         </filter>
                    </defs>

                    {/* Background Soft Ambient Circle */}
                    <rect
                         x="2"
                         y="2"
                         width="44"
                         height="44"
                         rx="12"
                         fill={isMonochrome ? "currentColor" : "url(#flyit-emblem-grad-1)"}
                         fillOpacity={isMonochrome ? "0.15" : "0.12"}
                    />

                    {/* Top Swept Wing / Primary Blade forming upper bar of 'F' */}
                    <path
                         d="M12 36L18 13C18.4 11.8 19.6 11 20.8 11L41 7C41.8 6.8 42.4 7.6 42 8.3L34.5 17C33.9 17.7 33 18.1 32 18.1L22 18.1L17.5 35.5C17.2 36.6 15.9 37.1 14.9 36.5L12 36Z"
                         fill={isMonochrome ? "currentColor" : "url(#flyit-emblem-grad-1)"}
                    />

                    {/* Middle Supersonic Winglet forming middle bar of 'F' */}
                    <path
                         d="M17 26.5L33.5 22.5C34.3 22.3 35 23 34.6 23.7L30 29.5C29.4 30.2 28.5 30.6 27.6 30.6L16.2 30.6L17 26.5Z"
                         fill={isMonochrome ? "currentColor" : "url(#flyit-emblem-grad-2)"}
                         opacity={isMonochrome ? "0.8" : "0.95"}
                    />

                    {/* Dynamic Wingtip Vapor Particle */}
                    <circle
                         cx="39.5"
                         cy="10.5"
                         r="2"
                         fill={isMonochrome ? "currentColor" : "#38BDF8"}
                    />
               </svg>

               {/* Typography Wordmark */}
               {variant !== 'emblem' && (
                    <div className="flex flex-col leading-none">
                         <div className={`font-sans tracking-tight font-black flex items-center ${sizeConfig.text}`}>
                              <span className={isMonochrome ? "text-current" : "text-foreground"}>
                                   Fly
                              </span>
                              <span className={isMonochrome ? "text-current opacity-80" : "text-primary relative inline-block"}>
                                   it
                                   {/* Supersonic Jet Accent on 'i' dot */}
                                   <span
                                        className="absolute -top-0.5 left-[2px] w-1.5 h-1.5 rounded-full bg-cyan-400 dark:bg-cyan-300 animate-pulse"
                                        style={{ display: isMonochrome ? 'none' : 'block' }}
                                   />
                              </span>
                         </div>
                         {showTagline && (
                              <span className={`font-semibold uppercase tracking-widest text-outline mt-0.5 ${sizeConfig.tagline}`}>
                                   Aviation Ops
                              </span>
                         )}
                    </div>
               )}
          </div>
     );
};

export default FlyitLogo;
