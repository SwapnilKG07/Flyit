import { Typography } from '@heroui/react';
import React from 'react'

interface RightPanelTemplateProps {
     heading?: string | React.ReactNode;
     subheading?: string | React.ReactNode;
     actions?: React.ReactNode
     children?: React.ReactNode
}

const RightPanelTemplate: React.FC<RightPanelTemplateProps> = ({
     heading,
     subheading,
     actions,
     children
}) => {
     const isStringHeading = typeof heading == 'string';
     const isStringSubHeading = typeof subheading == 'string';
     return (
          <div>
               {/* /Header */}
               <div className='flex justify-between mb-4'>
                    <div>
                         {isStringHeading ? <Typography type='h2' className='text-primary'>{heading}</Typography> : heading}
                         {isStringSubHeading ? <Typography type='body-sm' className='text-tertiary'>{subheading}</Typography> : heading}
                    </div>
                    {actions}
               </div>
               {/* Body */}
               {children}
          </div>
     )
}

export default RightPanelTemplate