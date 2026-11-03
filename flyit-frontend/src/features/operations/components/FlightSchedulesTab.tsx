import React, { useState } from 'react';
import { Button, Typography } from '@heroui/react';
import { Calendar, Trash2, Pencil, Plus, Clock } from 'lucide-react';
import { useGetSchedulesByFlightId, useDeleteSchedule } from '../hooks/scheduleOperations';
import { useParams } from 'react-router-dom';
import { ScheduleDrawer } from './ScheduleDrawer';
import toast from 'react-hot-toast';

const DAYS_OF_WEEK = [
     { key: 'MONDAY', label: 'M' },
     { key: 'TUESDAY', label: 'T' },
     { key: 'WEDNESDAY', label: 'W' },
     { key: 'THURSDAY', label: 'T' },
     { key: 'FRIDAY', label: 'F' },
     { key: 'SATURDAY', label: 'S' },
     { key: 'SUNDAY', label: 'S' }
];

const formatDate = (dateString: string) => {
     if (!dateString) return '';
     return new Date(dateString).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

export const FlightSchedulesTab: React.FC = () => {
     const { id } = useParams<{ id: string }>();
     const flightId = id ? parseInt(id, 10) : undefined;
     const { schedules, loading, error, refetch } = useGetSchedulesByFlightId(flightId);
     const { deleteSchedule, isDeleting } = useDeleteSchedule();

     const [isDrawerOpen, setIsDrawerOpen] = useState(false);
     const [selectedSchedule, setSelectedSchedule] = useState<any | null>(null);
     const [selectedScheduleId, setSelectedScheduleId] = useState<number | null>(null);

     const handleCreateClick = () => {
          setSelectedSchedule(null);
          setSelectedScheduleId(null);
          setIsDrawerOpen(true);
     };

     const handleEditClick = (schedule: any) => {
          setSelectedSchedule(schedule);
          setSelectedScheduleId(schedule.id);
          setIsDrawerOpen(true);
     };

     const handleDeleteClick = async (scheduleId: number) => {
          if (!window.confirm('Are you sure you want to terminate this flight schedule?')) {
               return;
          }

          const res = await deleteSchedule(scheduleId);
          if (res.success) {
               toast.success('Schedule terminated successfully.');
               refetch();
          } else {
               toast.error(res.error || 'Failed to terminate schedule.');
          }
     };

     return (
          <div className="flex flex-col gap-6 py-2">
               <div className="flex justify-between items-center">
                    <Typography type="h4">Active Schedules</Typography>
                    <Button 
                         variant='primary' 
                         className='bg-primary text-on-primary font-medium rounded-md px-4 cursor-pointer hover:bg-primary/90 flex items-center gap-1.5'
                         onPress={handleCreateClick}
                    >
                         <Plus className="w-4 h-4" />
                         <span>Create Schedule</span>
                    </Button>
               </div>

               <div className="border border-outline-variant shadow-sm rounded-md overflow-hidden bg-surface">
                    <table className="w-full text-left text-sm">
                         <thead className="bg-surface-variant/30 text-[11px] font-bold text-on-surface-variant uppercase border-b border-outline-variant">
                              <tr>
                                   <th className="px-6 py-4">Valid Dates</th>
                                   <th className="px-6 py-4">Route & Timings</th>
                                   <th className="px-6 py-4">Operating Days</th>
                                   <th className="px-6 py-4">Status</th>
                                   <th className="px-6 py-4 text-right">Actions</th>
                              </tr>
                         </thead>
                         <tbody className="divide-y divide-outline-variant">
                              {loading && (
                                   <tr>
                                        <td colSpan={5} className="px-6 py-12 text-center text-on-surface-variant">
                                             Loading schedules...
                                        </td>
                                   </tr>
                              )}

                              {!loading && error && (
                                   <tr>
                                        <td colSpan={5} className="px-6 py-8 text-center text-danger bg-danger-50">
                                             {error}
                                        </td>
                                   </tr>
                              )}

                              {(() => {
                                   if (loading || error) return null;
                                   
                                   const scheduleList = Array.isArray(schedules) ? schedules : schedules?.content;
                                   
                                   if (!scheduleList || scheduleList.length === 0) {
                                        return (
                                             <tr>
                                                  <td colSpan={5} className="px-6 py-12 text-center text-on-surface-variant">
                                                       No active schedules found for this route.
                                                  </td>
                                             </tr>
                                        );
                                   }

                                   return scheduleList.map((schedule: any) => {
                                        const isNextDay = schedule.departureTime > schedule.arrivalTime;
                                        const depTime = schedule.departureTime?.slice(0, 5) || '--:--';
                                        const arrTime = schedule.arrivalTime?.slice(0, 5) || '--:--';
                                        const depAirport = schedule.departureAirport?.iataCode || 'DEP';
                                        const arrAirport = schedule.arrivalAirport?.iataCode || 'ARR';

                                        return (
                                             <tr key={schedule.id} className="hover:bg-surface-variant/10 transition-colors">
                                                  <td className="px-6 py-4 whitespace-nowrap">
                                                       <div className="flex items-center gap-2 font-medium text-foreground">
                                                            <Calendar className="w-4 h-4 text-primary" />
                                                            <span>{formatDate(schedule.startDate)} - {formatDate(schedule.endDate)}</span>
                                                       </div>
                                                  </td>
                                                  <td className="px-6 py-4 whitespace-nowrap">
                                                       <div className="flex items-center gap-2 font-medium text-on-surface-variant">
                                                            <Clock className="w-4 h-4 text-primary" />
                                                            <span>{depTime} {depAirport} — {arrTime} {arrAirport}</span>
                                                            {isNextDay && <span className="font-bold text-primary ml-1">(+1)</span>}
                                                       </div>
                                                  </td>
                                                  <td className="px-6 py-4 whitespace-nowrap">
                                                       <div className="flex gap-1">
                                                            {DAYS_OF_WEEK.map(day => {
                                                                 const isActive = schedule.operatingDays?.includes(day.key);
                                                                 return (
                                                                      <div 
                                                                           key={day.key} 
                                                                           className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold
                                                                                ${isActive ? 'bg-primary text-on-primary shadow-sm' : 'bg-surface-variant/50 text-on-surface-variant/40'}`}
                                                                      >
                                                                           {day.label}
                                                                      </div>
                                                                 );
                                                            })}
                                                       </div>
                                                  </td>
                                                  <td className="px-6 py-4 whitespace-nowrap">
                                                       <div className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-success/10 text-success">
                                                            Active
                                                       </div>
                                                  </td>
                                                  <td className="px-6 py-4 whitespace-nowrap text-right">
                                                       <div className="flex items-center justify-end gap-3 text-on-surface-variant">
                                                            <button 
                                                                 type="button"
                                                                 title="Edit Schedule"
                                                                 onClick={() => handleEditClick(schedule)}
                                                                 className="p-1.5 rounded-md hover:bg-primary/10 hover:text-primary transition-colors cursor-pointer"
                                                            >
                                                                 <Pencil className="w-4 h-4" />
                                                            </button>
                                                            <button 
                                                                 type="button"
                                                                 title="Terminate Schedule"
                                                                 disabled={isDeleting}
                                                                 onClick={() => handleDeleteClick(schedule.id)}
                                                                 className="p-1.5 rounded-md hover:bg-danger/10 hover:text-danger transition-colors cursor-pointer disabled:opacity-50"
                                                            >
                                                                 <Trash2 className="w-4 h-4" />
                                                            </button>
                                                       </div>
                                                  </td>
                                             </tr>
                                        );
                                   });
                              })()}
                         </tbody>
                    </table>
               </div>
               
               {flightId && (
                    <ScheduleDrawer 
                         isOpen={isDrawerOpen} 
                         flightId={flightId} 
                         scheduleId={selectedScheduleId}
                         initialData={selectedSchedule}
                         onClose={(needRefresh) => {
                              setIsDrawerOpen(false);
                              setSelectedSchedule(null);
                              setSelectedScheduleId(null);
                              if (needRefresh) {
                                   refetch();
                              }
                         }} 
                    />
               )}
          </div>
     );
};
