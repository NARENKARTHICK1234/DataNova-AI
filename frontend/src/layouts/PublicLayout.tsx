import React from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import { PageBackground } from '../components/backgrounds/PageBackground';
import { Footer } from '../components/Footer';
import { Layers, ArrowRight, Sparkles } from 'lucide-react';

export const PublicLayout: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#050509] text-[#F8FAFC] flex flex-col relative selection:bg-[#7C3AED] selection:text-white overflow-x-hidden">
      {/* Page Background (Cinematic 3D Data Sphere & Digital Grid) */}
      <PageBackground />

      {/* Landing Navigation Bar */}
      <nav className="h-20 fixed top-0 left-0 right-0 z-30 bg-[#050509]/80 backdrop-blur-lg border-b border-[#7C3AED]/20 px-8 flex items-center justify-between">
        <NavLink to="/" className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#7C3AED] to-[#22D3EE] p-[2px] flex items-center justify-center shadow-lg shadow-[#7C3AED]/40">
            <div className="w-full h-full bg-[#080B16] rounded-[10px] flex items-center justify-center">
              <Layers className="w-5 h-5 text-[#22D3EE]" />
            </div>
          </div>
          <div>
            <span className="font-display font-extrabold text-xl tracking-wider text-white">DataNova<span className="text-[#22D3EE]">.AI</span></span>
            <span className="block text-[10px] text-[#A855F7] tracking-widest uppercase font-semibold">Intelligent DS Platform</span>
          </div>
        </NavLink>

        <div className="hidden md:flex items-center gap-8 text-sm text-[#94A3B8] font-medium">
          <a href="#features" className="hover:text-white transition-colors">Features</a>
          <a href="#pipeline" className="hover:text-white transition-colors">Architecture</a>
          <a href="#stack" className="hover:text-white transition-colors">Tech Stack</a>
          <a href="#attribution" className="hover:text-white transition-colors">THIRANX Task 1</a>
        </div>

        <div className="flex items-center gap-4">
          <NavLink
            to="/datasets"
            className="hidden sm:inline-flex px-4 py-2 rounded-xl text-xs font-semibold text-[#CBD5E1] hover:text-white bg-[#11162B] border border-[#1E2642] hover:border-[#7C3AED]/50 transition-all"
          >
            Upload Data
          </NavLink>
          <NavLink
            to="/dashboard"
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-[#7C3AED] to-[#2563EB] shadow-lg shadow-[#7C3AED]/40 hover:shadow-[#7C3AED]/70 hover:scale-105 transition-all"
          >
            <span>Explore Dashboard</span>
            <ArrowRight size={14} />
          </NavLink>
        </div>
      </nav>

      {/* Main Public Outlet */}
      <main className="flex-1 relative z-10 pt-20">
        <Outlet />
      </main>

      {/* Public Footer */}
      <Footer />
    </div>
  );
};
