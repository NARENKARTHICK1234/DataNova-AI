import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Database,
  BarChart3,
  Wand2,
  FileQuestion,
  Copy,
  AlertTriangle,
  Sliders,
  LineChart,
  Palette,
  Sparkles,
  GitCompare,
  FileDown,
  Settings,
  Home,
  ChevronLeft,
  ChevronRight,
  Layers
} from 'lucide-react';

interface SidebarProps {
  collapsed: boolean;
  setCollapsed: (c: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ collapsed, setCollapsed }) => {
  const location = useLocation();

  const navGroups = [
    {
      group: 'OVERVIEW',
      items: [
        { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { path: '/datasets', label: 'Datasets', icon: Database },
        { path: '/profiling', label: 'Data Profiling', icon: BarChart3 },
      ]
    },
    {
      group: 'DATA PREPROCESSING',
      items: [
        { path: '/cleaning', label: 'Cleaning Studio', icon: Wand2 },
        { path: '/missing-values', label: 'Missing Values', icon: FileQuestion },
        { path: '/duplicates', label: 'Duplicate Detection', icon: Copy },
        { path: '/outliers', label: 'Outlier Detection', icon: AlertTriangle },
        { path: '/transformation', label: 'Transformation', icon: Sliders },
      ]
    },
    {
      group: 'DATA SCIENCE',
      items: [
        { path: '/eda', label: 'Exploratory EDA', icon: LineChart },
        { path: '/visualizations', label: 'Visual Studio', icon: Palette },
        { path: '/insights', label: 'Smart Insights', icon: Sparkles },
        { path: '/comparison', label: 'Quality Compare', icon: GitCompare },
      ]
    },
    {
      group: 'DATA MANAGEMENT',
      items: [
        { path: '/reports', label: 'Reports & Export', icon: FileDown },
      ]
    },
    {
      group: 'PREFERENCES',
      items: [
        { path: '/settings', label: 'Settings', icon: Settings },
        { path: '/', label: 'Back to Home', icon: Home },
      ]
    }
  ];

  return (
    <aside
      className={`fixed top-0 left-0 h-screen z-30 transition-all duration-300 flex flex-col bg-[#080B16]/90 backdrop-blur-xl border-r border-[#7C3AED]/20 ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Brand Header */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-[#7C3AED]/15">
        <NavLink to="/" className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#7C3AED] to-[#22D3EE] p-[2px] flex items-center justify-center shadow-lg shadow-[#7C3AED]/30">
            <div className="w-full h-full bg-[#080B16] rounded-[10px] flex items-center justify-center">
              <Layers className="w-5 h-5 text-[#22D3EE]" />
            </div>
          </div>
          {!collapsed && (
            <div>
              <span className="font-display font-bold text-lg tracking-wider text-white">DataNova<span className="text-[#22D3EE]">.AI</span></span>
              <span className="block text-[10px] text-[#A855F7] tracking-widest uppercase font-semibold">Enterprise DS</span>
            </div>
          )}
        </NavLink>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1.5 rounded-lg bg-[#11162B] text-[#94A3B8] hover:text-white border border-[#1E2642] hover:border-[#7C3AED]/40 transition-colors"
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      {/* Nav Groups List */}
      <div className="flex-1 overflow-y-auto py-4 px-3 space-y-6">
        {navGroups.map((grp) => (
          <div key={grp.group}>
            {!collapsed && (
              <h3 className="text-[10px] font-semibold text-[#94A3B8]/60 uppercase tracking-widest px-3 mb-2">
                {grp.group}
              </h3>
            )}
            <div className="space-y-1">
              {grp.items.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                      isActive
                        ? 'bg-gradient-to-r from-[#7C3AED]/25 to-[#22D3EE]/10 text-white border-l-4 border-[#7C3AED] shadow-[0_0_20px_rgba(124,58,237,0.25)]'
                        : 'text-[#94A3B8] hover:text-white hover:bg-[#11162B]/60'
                    }`}
                    title={collapsed ? item.label : undefined}
                  >
                    <Icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-[#22D3EE]' : 'text-[#94A3B8]'}`} />
                    {!collapsed && <span>{item.label}</span>}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Footer Info */}
      {!collapsed && (
        <div className="p-4 border-t border-[#7C3AED]/15 bg-[#050509]/40">
          <div className="text-[11px] text-[#94A3B8] text-center">
            <span className="font-semibold text-white">THIRANX Internship</span>
            <div className="text-[#A855F7]">Task 1: Cleaning & EDA</div>
          </div>
        </div>
      )}
    </aside>
  );
};
