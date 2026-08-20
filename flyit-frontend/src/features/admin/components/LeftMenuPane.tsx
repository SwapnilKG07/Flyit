import { Book, Calendar, LayoutSideContentLeft, Rectangles4 } from '@gravity-ui/icons';
import { Avatar, Button, Typography } from '@heroui/react';
import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { ROUTES } from '../../../routing/constants';
import { useTheme } from '../../../hooks/useTheme';
import { Moon, Sun } from 'lucide-react';

interface OptionType {
     label: string;
     icon: React.ReactNode;
     link: string
}
const LeftMenuPane = () => {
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
               <div className="flex items-center cursor-pointer mb-8 w-full" onClick={() => navigate('/')}>
                    <Avatar className="font-serif text-2xl bg-primary text-on-primary mr-2 rounded-sm">
                         ✈
                    </Avatar>
                    <div>
                         <span className="font-serif text-xl font-bold text-primary italic">
                              Flyit
                         </span>
                         <Typography type='body-sm' className='text-tertiary'>Management Console</Typography>
                    </div>
                    <Button className='rounded-md ml-auto' variant='ghost'><LayoutSideContentLeft className="w-6 h-6 text-tertiary hover:text-primary cursor-pointer" /></Button>

               </div>

               {options.map((item) => {
                    const isActive = location.pathname === item.link || location.pathname.startsWith(item.link + '/');

                    return <Button
                         key={item.label} // Always add a key when mapping!
                         size='lg'
                         onPress={() => navigate(item.link)}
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
