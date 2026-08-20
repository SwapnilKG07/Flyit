import type {CalendarDate, CalendarDateTime, DateValue, ZonedDateTime} from "@internationalized/date";

import {Calendar, DateField, DatePicker, FieldError} from "@heroui/react";
import {getLocalTimeZone, today} from "@internationalized/date";
import React from "react";

interface CustomDatePickerProps{
 value:DateValue | null,
   onChange?: ((value: CalendarDate | CalendarDateTime | ZonedDateTime | null) => void) 

}

export const CustomDatePicker:React.FC<CustomDatePickerProps> =({value,onChange})=> {

  const currentDate = today(getLocalTimeZone());
  const isInvalid = value != null && value.compare(currentDate) < 0;

  return (
    <DatePicker
      isRequired
      isInvalid={isInvalid}
      minValue={currentDate}
      name="date"
      value={value}
      onChange={onChange}
      id="date"
      className="w-full"
    >
      <DateField.Group className="h-14 flex items-center bg-surface-variant border border-outline-variant/50 rounded-md shadow-sm w-full">
        <DateField.Input className='text-lg font-bold w-full h-full flex items-center px-3'>{(segment) => <DateField.Segment segment={segment} />}</DateField.Input>
        <DateField.Suffix>
          <DatePicker.Trigger>
            <DatePicker.TriggerIndicator />
          </DatePicker.Trigger>
        </DateField.Suffix>
      </DateField.Group>
      <FieldError>Date must be today or in the future.</FieldError>
      <DatePicker.Popover>
        <Calendar aria-label="Event date">
          <Calendar.Header>
            <Calendar.YearPickerTrigger>
              <Calendar.YearPickerTriggerHeading />
              <Calendar.YearPickerTriggerIndicator />
            </Calendar.YearPickerTrigger>
            <Calendar.NavButton slot="previous" />
            <Calendar.NavButton slot="next" />
          </Calendar.Header>
          <Calendar.Grid>
            <Calendar.GridHeader>
              {(day) => <Calendar.HeaderCell>{day}</Calendar.HeaderCell>}
            </Calendar.GridHeader>
            <Calendar.GridBody>{(date) => <Calendar.Cell date={date} />}</Calendar.GridBody>
          </Calendar.Grid>
          <Calendar.YearPickerGrid>
            <Calendar.YearPickerGridBody>
              {({year}) => <Calendar.YearPickerCell year={year} />}
            </Calendar.YearPickerGridBody>
          </Calendar.YearPickerGrid>
        </Calendar>
      </DatePicker.Popover>
    </DatePicker>
  );
}
