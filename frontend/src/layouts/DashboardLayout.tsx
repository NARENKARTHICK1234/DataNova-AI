import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from '../components/Sidebar';
import { Header } from '../components/Header';
import { PageBackground } from '../components/backgrounds/PageBackground';

export const DashboardLayout: React.FC = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);

  return (
    <div className="min-h-screen bg-[#050509] text-[#F8FAFC] flex relative overflow-x-hidden">
      {/* Background visualization layer */}
      <PageBackground />

      {/* Fixed Sidebar */}
      <Sidebar collapsed={sidebarCollapsed} setCollapsed={setSidebarCollapsed} />

      {/* Main Content Area */}
      <div className={`flex-1 flex flex-col min-h-screen transition-all duration-300 relative z-10 ${
        sidebarCollapsed ? 'ml-20' : 'ml-64'
      }`}>
        <Header sidebarCollapsed={sidebarCollapsed} />
        <main className="flex-1 p-6 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
