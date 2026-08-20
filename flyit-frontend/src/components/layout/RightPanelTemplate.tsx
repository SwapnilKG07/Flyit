import { Typography } from '@heroui/react';
import React from 'react'

interface RightPanelTemplateProps {
     heading?: string | React.ReactNode;
     subheading?: string | React.ReactNode;
     actions?: React.ReactNode
     children?: React.ReactNode
     breadcrumbs?: React.ReactNode
}

const RightPanelTemplate: React.FC<RightPanelTemplateProps> = ({
     heading,
     subheading,
     actions,
     breadcrumbs,
     children
}) => {
     const isStringHeading = typeof heading == 'string';
     const isStringSubHeading = typeof subheading == 'string';
     return (
          <div className='w-full h-full flex flex-col'>
               {/* /Header */}
               <div className='mb-6 flex justify-between items-start'>
                    <div>
                         {breadcrumbs && <div className="mb-2">{breadcrumbs}</div>}
                         {isStringHeading ? <Typography type='h2' className='text-primary'>{heading}</Typography> : heading}
                         {isStringSubHeading ? <Typography type='body-sm' className='text-tertiary'>{subheading}</Typography> : heading}
                    </div>
                    {actions}
               </div>
               {/* Body */}
               <div className="flex-1">
                    {children}
               </div>
          </div>
     )
}

export default RightPanelTemplate