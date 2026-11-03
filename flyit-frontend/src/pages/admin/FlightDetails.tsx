import React from 'react'
import RightPanelTemplate from '../../components/layout/RightPanelTemplate'
import { Breadcrumbs, BreadcrumbsItem, Card, Chip, Spinner, Tabs, Typography } from "@heroui/react";
import { ROUTES } from '../../routing/constants';
import { useGetFlightById } from '../../features/operations/hooks/flightOperations';
import { useParams } from 'react-router-dom';
import { ArrowRight } from '@gravity-ui/icons';
import { PlaneLanding, PlaneTakeoff } from 'lucide-react';
import { FlightSchedulesTab } from '../../features/operations/components/FlightSchedulesTab';
import { FlightInstancesTab } from '../../features/operations/components/FlightInstancesTab';

const FlightDetails: React.FC = () => {
     const { id } = useParams<{ id: string }>();
     const flightId = id ? parseInt(id, 10) : undefined;
     const { flightResponse, loading } = useGetFlightById(flightId);

     const flightBreadcrumbs = (
          <Breadcrumbs>
               <BreadcrumbsItem href={ROUTES.AIRLINE_OPERATIONS}>Operations</BreadcrumbsItem>
               <BreadcrumbsItem>{loading ? <Spinner size='sm' /> : flightResponse?.flightNumber ?? 'Flight Details'}</BreadcrumbsItem>
          </Breadcrumbs>
     );

     return (
          <RightPanelTemplate breadcrumbs={flightBreadcrumbs}>
               {flightResponse ? (
                    <>
                         <Card className='flex flex-col rounded-md p-6 gap-2'>
                              <div className="w-fit mb-1">
                                   <Chip color={flightResponse.isOperational ? "success" : "default"} size="sm" variant='soft' className="rounded-sm font-semibold">
                                        {flightResponse.isOperational ? "ACTIVE" : "DISABLED"}
                                   </Chip>
                              </div>
                              <div className='flex flex-row justify-between items-end'>
                                   <div>
                                        <Typography type='h2' className="mb-2">{flightResponse.flightNumber}</Typography>
                                        <div className='flex flex-row items-center gap-2 mt-1'>
                                             <Typography className='font-bold text-lg'>{flightResponse.departureAirport.iataCode}</Typography>
                                             <PlaneTakeoff className='text-outline w-5 h-5 mx-1' />
                                             <Typography className='text-on-surface-variant font-medium mr-3'>{flightResponse.departureAirport.city.name}</Typography>

                                             <ArrowRight className='text-outline-variant w-4 h-4 mx-2' />

                                             <Typography className='font-bold text-lg ml-3'>{flightResponse.arrivalAirport.iataCode}</Typography>
                                             <PlaneLanding className='text-outline w-5 h-5 mx-1' />
                                             <Typography className='text-on-surface-variant font-medium'>{flightResponse.arrivalAirport.city.name}</Typography>
                                        </div>
                                   </div>

                                   <div className="flex gap-8 pb-1 border-l border-default-200 pl-8">
                                        <div className="flex flex-col items-start">
                                             <span className="text-[10px] font-bold text-tertiary uppercase mb-1">
                                                  Economy
                                             </span>
                                             <div className="font-bold text-lg text-foreground">
                                                  ₹{flightResponse.economyPrice?.toLocaleString('en-IN') || 0}
                                             </div>
                                        </div>
                                        <div className="flex flex-col items-start">
                                             <span className="text-[10px] font-bold text-tertiary uppercase mb-1">
                                                  Business
                                             </span>
                                             <div className="font-bold text-lg text-primary">
                                                  ₹{flightResponse.businessPrice?.toLocaleString('en-IN') || 0}
                                             </div>
                                        </div>
                                        <div className="flex flex-col items-start">
                                             <span className="text-[10px] font-bold text-tertiary uppercase mb-1">
                                                  First Class
                                             </span>
                                             <div className="font-bold text-lg text-secondary">
                                                  ₹{flightResponse.firstClassPrice?.toLocaleString('en-IN') || 0}
                                             </div>
                                        </div>
                                   </div>
                              </div>
                         </Card>

                         <Tabs variant="secondary" className='mt-4'>
                              {/* Force the container itself to shrink */}
                              <Tabs.ListContainer className="w-fit!">
                                   <Tabs.List
                                        aria-label="Options"
                                        // !inline-flex and !w-fit force HeroUI to drop its full-width behavior
                                        className='inline-flex! justify-start gap-8 w-fit!'
                                   >
                                        {/* !flex-none prevents the component from forcing flex-1 (equal width tabs) */}
                                        <Tabs.Tab id="schedules" className="flex-none! w-fit! pb-2">
                                             Flight Schedules
                                             <Tabs.Indicator />
                                        </Tabs.Tab>
                                        <Tabs.Tab id="instances" className="flex-none! w-fit! pb-2">
                                             Flight Instances
                                             <Tabs.Indicator />
                                        </Tabs.Tab>
                                   </Tabs.List>
                              </Tabs.ListContainer>

                              <Tabs.Panel className="pt-4" id="schedules" >
                                   <FlightSchedulesTab />
                              </Tabs.Panel>
                              <Tabs.Panel className="pt-4" id="instances">
                                   <FlightInstancesTab />
                              </Tabs.Panel>
                         </Tabs>
                    </>
               ) : null}
          </RightPanelTemplate>
     )
}

export default FlightDetails
