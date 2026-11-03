import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import LeftMenuPane from '../../features/admin/components/LeftMenuPane';
import { Menu } from 'lucide-react';
import FlyitLogo from '../ui/FlyitLogo';

const AdminLayout: React.FC = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(() => {
    try {
      return localStorage.getItem('flyit_admin_sidebar_collapsed') === 'true';
    } catch {
      return false;
    }
  });

  const handleToggleCollapse = () => {
    setIsCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('flyit_admin_sidebar_collapsed', String(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  return (
    <div className="h-screen flex flex-col lg:flex-row bg-background overflow-hidden">
      {/* Mobile / Tablet Admin Top Header */}
      <div className="h-14 bg-surface border-b border-outline-variant/30 px-4 flex items-center justify-between lg:hidden shrink-0 z-30">
        <button
          type="button"
          onClick={() => setIsMobileMenuOpen(true)}
          className="p-2 rounded-lg text-tertiary hover:bg-surface-variant transition-colors cursor-pointer"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center">
          <FlyitLogo size="sm" />
        </div>

        <div className="w-9" />
      </div>

      {/* Mobile Drawer Backdrop & Slide-over */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-scrim/40 backdrop-blur-xs transition-opacity"
            onClick={() => setIsMobileMenuOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] bg-surface h-full shadow-2xl flex flex-col z-10 animate-in slide-in-from-left duration-200">
            <LeftMenuPane onClose={() => setIsMobileMenuOpen(false)} isCollapsed={false} />
          </div>
        </div>
      )}

      {/* Desktop Left Sidebar with smooth transition */}
      <div
        className={`hidden lg:block border-r border-outline-variant/30 bg-surface shrink-0 h-full transition-[width] duration-300 ease-in-out ${
          isCollapsed ? 'w-20' : 'w-68'
        }`}
      >
        <LeftMenuPane
          isCollapsed={isCollapsed}
          onToggleCollapse={handleToggleCollapse}
        />
      </div>

      {/* Main Content Area */}
      <div className="flex-1 bg-background p-4 sm:p-6 lg:p-8 overflow-y-auto">
        <Outlet />
      </div>
    </div>
  );
};

export default AdminLayout;
