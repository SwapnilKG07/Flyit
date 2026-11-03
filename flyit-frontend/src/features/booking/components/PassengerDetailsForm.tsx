import React from 'react'
import type { PassengerRequest } from '../../../types'
import { Radio, RadioGroup, TextField, Label, Input } from "@heroui/react";

interface PassengerDetailsFormProps {
     index?: number;
     passengerRequest: PassengerRequest;
     onChange: (field: keyof PassengerRequest, value: string) => void;
}

const PassengerDetailsForm: React.FC<PassengerDetailsFormProps> = ({
     index = 0,
     passengerRequest,
     onChange
}) => {
     return (
          <div className="flex flex-col gap-6 p-2">
               <div className="flex flex-col gap-1">
                    <Label className="text-sm font-medium text-foreground mb-1">Gender</Label>
                    <RadioGroup 
                         name={`gender-passenger-${index}`} 
                         orientation="horizontal" 
                         value={passengerRequest.gender?.toLowerCase() || 'male'}
                         onChange={(e: any) => {
                              const val = typeof e === 'string' ? e : e?.target?.value;
                              onChange('gender', val ? val.toUpperCase() : 'MALE');
                         }}
                    >
                         <Radio value="male">
                              <Radio.Content>
                                   <Radio.Control>
                                        <Radio.Indicator />
                                   </Radio.Control>
                                   Male
                              </Radio.Content>
                         </Radio>
                         <Radio value="female">
                              <Radio.Content>
                                   <Radio.Control>
                                        <Radio.Indicator />
                                   </Radio.Control>
                                   Female
                              </Radio.Content>
                         </Radio>
                    </RadioGroup>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <TextField className="w-full flex flex-col gap-1">
                         <Label>First Name</Label>
                         <Input 
                              value={passengerRequest.firstName || ''}
                              onChange={(e) => onChange('firstName', e.target.value)}
                              placeholder="Enter first name"
                              variant="secondary"
                              className="rounded-md"
                         />
                    </TextField>
                    <TextField className="w-full flex flex-col gap-1">
                         <Label>Last Name</Label>
                         <Input 
                              value={passengerRequest.lastName || ''}
                              onChange={(e) => onChange('lastName', e.target.value)}
                              placeholder="Enter last name"
                              variant="secondary"
                              className="rounded-md"
                         />
                    </TextField>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <TextField className="w-full flex flex-col gap-1">
                         <Label>Age</Label>
                         <Input 
                              type="number"
                              value={passengerRequest.age ? String(passengerRequest.age) : ''}
                              onChange={(e) => onChange('age', e.target.value)}
                              placeholder="Enter age"
                              variant="secondary"
                              className="rounded-md"
                         />
                    </TextField>
                    <TextField className="w-full flex flex-col gap-1">
                         <Label>Document Number (Optional)</Label>
                         <Input 
                              value={passengerRequest.documentNumber || ''}
                              onChange={(e) => onChange('documentNumber', e.target.value)}
                              placeholder="Passport, Aadhar, etc."
                              variant="secondary"
                              className="rounded-md"
                         />
                    </TextField>
               </div>
          </div>
     )
}

export default PassengerDetailsForm