import React from 'react';
import { NavLink } from 'react-router-dom';
import { Layers, Github, ExternalLink } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-[#7C3AED]/20 bg-[#050509]/90 py-12 px-6">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#7C3AED] to-[#22D3EE] p-[1.5px] flex items-center justify-center">
            <div className="w-full h-full bg-[#080B16] rounded-[7px] flex items-center justify-center">
              <Layers className="w-4 h-4 text-[#22D3EE]" />
            </div>
          </div>
          <div>
            <span className="font-display font-bold text-white tracking-wide">DataNova<span className="text-[#22D3EE]">.AI</span></span>
            <p className="text-xs text-[#94A3B8]">Clean Data. Discover Patterns. Visualize Intelligence.</p>
          </div>
        </div>

        <div className="flex items-center gap-6 text-xs text-[#94A3B8]">
          <NavLink to="/dashboard" className="hover:text-white transition-colors">Overview Dashboard</NavLink>
          <NavLink to="/cleaning" className="hover:text-white transition-colors">Cleaning Studio</NavLink>
          <NavLink to="/eda" className="hover:text-white transition-colors">Exploratory EDA</NavLink>
          <NavLink to="/reports" className="hover:text-white transition-colors">PDF Reports</NavLink>
        </div>

        <div className="text-xs text-[#94A3B8] text-right">
          <p>© 2026 DataNova AI. Designed for <span className="text-[#A855F7] font-semibold">THIRANX Internship</span>.</p>
          <p className="text-[11px] text-[#94A3B8]/60">Task 1: Data Cleaning & Visualization Project</p>
        </div>
      </div>
    </footer>
  );
};
