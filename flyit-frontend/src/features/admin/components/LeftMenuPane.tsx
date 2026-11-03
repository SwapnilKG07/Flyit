import { Book, Calendar, LayoutSideContentLeft, Rectangles4 } from '@gravity-ui/icons';
import { Avatar, Button, Typography } from '@heroui/react';
import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { ROUTES } from '../../../routing/constants';
import { useTheme } from '../../../hooks/useTheme';
import { Moon, Sun, X } from 'lucide-react';
import FlyitLogo from '../../../components/ui/FlyitLogo';

interface OptionType {
     label: string;
     icon: React.ReactNode;
     link: string
}

interface LeftMenuPaneProps {
     onClose?: () => void;
}

const LeftMenuPane: React.FC<LeftMenuPaneProps> = ({ onClose }) => {
     const { user } = useAuth();
     const { isDark, toggleTheme } = useTheme();
     const location = useLocation();
     
     const options: OptionType[] = [
          {
               label: 'Dashboard',
               icon: <Rectangles4 className="w-6 h-6" />,
               link: ROUTES.OWNER_DASHBOARD
          },
          {
               label: 'My Airline Details',
               icon: <Book className="w-6 h-6" />,
               link: ROUTES.AIRLINE_DETAILS
          },
          {
               label: 'Aircrafts',
               icon: <div className="w-6 h-6 flex items-center justify-center text-xl">✈</div>,
               link: ROUTES.AIRCRAFT_MANAGEMENT
          },
          {
               label: 'Operations',
               icon: <Calendar className="w-6 h-6" />,
               link: ROUTES.AIRLINE_OPERATIONS
          }
     ]

     const navigate = useNavigate();

     return (
          <div className='flex flex-col p-3 h-full'>
               <div className="flex items-center justify-between cursor-pointer mb-8 w-full">
                    <div onClick={() => { navigate('/'); onClose?.(); }}>
                         <FlyitLogo size="md" showTagline={true} />
                    </div>
                    <Button className='rounded-md' variant='ghost' onPress={() => onClose?.()}>
                         {onClose ? (
                              <X className="w-6 h-6 text-tertiary hover:text-primary cursor-pointer lg:hidden" />
                         ) : (
                              <LayoutSideContentLeft className="w-6 h-6 text-tertiary hover:text-primary cursor-pointer" />
                         )}
                    </Button>
               </div>

               {options.map((item) => {
                    const isActive = location.pathname === item.link || location.pathname.startsWith(item.link + '/');

                    return <Button
                         key={item.label} // Always add a key when mapping!
                         size='lg'
                         onPress={() => { navigate(item.link); onClose?.(); }}
                         variant={isActive ? 'primary' : "ghost"}
                         className={`rounded-md w-full my-1 justify-start gap-4 ${isActive ? "text-on-primary" : "text-tertiary"
                              } ${isActive ? "bg-primary" : null}`}
                    >
                         {item.icon} {item.label}
                    </Button>

               })}
               
               <div className="mt-auto flex flex-col gap-2">
                   <Button 
                       variant="ghost" 
                       size="lg" 
                       className="rounded-md w-full justify-start gap-4 text-tertiary hover:bg-surface-variant/50"
                       onPress={toggleTheme}
                   >
                       {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                       <Typography type='body'>{isDark ? 'Light Mode' : 'Dark Mode'}</Typography>
                   </Button>
                   
                   <Button variant='ghost' size='lg' className=' rounded-sm w-full justify-start gap-3'>
                        <Avatar size='sm' className='bg-primary'><Typography type='h6' className='text-on-primary font-bold'>{user?.user.fullName.charAt(0) || 'U'}</Typography></Avatar>
                        <div>
                             <Typography type='body'>{user?.user.fullName || 'User'}</Typography>
                        </div>
                   </Button>
               </div>
          </div>
     )
}

export default LeftMenuPane;
