import React from 'react'
import { Outlet } from 'react-router-dom'
import LeftMenuPane from '../../features/admin/components/LeftMenuPane';

const AdminLayout: React.FC = () => {
  return (
    <div className='h-screen flex bg-background'>
      {/* Left with fixed width */}
      <div className='border-r border-outline-variant/30 w-70 bg-surface'>
        <LeftMenuPane></LeftMenuPane>
      </div>
      {/* /right outlet */}
      <div className='flex-1 bg-background p-8 overflow-y-auto'>
        <Outlet />
      </div>
    </div>
  )
}

export default AdminLayout;