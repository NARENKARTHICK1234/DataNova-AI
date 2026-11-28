import React from 'react';
import { useLocation, NavLink } from 'react-router-dom';
import { useDataset } from '../context/DatasetContext';
import { useTheme } from '../context/ThemeContext';
import { Search, Database, Sun, Moon, Home, ShieldCheck, AlertCircle } from 'lucide-react';

export const Header: React.FC<{ sidebarCollapsed: boolean }> = ({ sidebarCollapsed }) => {
  const location = useLocation();
  const { datasets, activeDatasetId, setActiveDatasetId, activeDataset, viewVersion, setViewVersion } = useDataset();
  const { theme, setTheme } = useTheme();

  // Page title mapping
  const routeTitles: Record<string, string> = {
    '/dashboard': 'Executive Overview Dashboard',
    '/datasets': 'Dataset Ingestion & Storage',
    '/profiling': 'Automated Data Profiling',
    '/cleaning': 'Interactive Data Cleaning Studio',
    '/missing-values': 'Missing Value Analysis & Imputation',
    '/duplicates': 'Duplicate Record Detection',
    '/outliers': 'Statistical Anomaly & Outlier Engine',
    '/transformation': 'Feature Scaling & Transformation',
    '/eda': 'Exploratory Data Analysis (EDA)',
    '/visualizations': 'Interactive Visual Studio',
    '/insights': 'Smart Data Storytelling & Insights',
    '/comparison': 'Raw vs. Clean Quality Comparison',
    '/reports': 'Analytical Reports & Export Center',
    '/settings': 'Platform & Algorithm Settings'
  };

  const currentTitle = routeTitles[location.pathname] || 'Dashboard';

  return (
    <header className="h-16 sticky top-0 z-20 bg-[#080B16]/80 backdrop-blur-md border-b border-[#7C3AED]/20 px-6 flex items-center justify-between">
      {/* Page Title & Breadcrumbs */}
      <div>
        <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
          <NavLink to="/dashboard" className="hover:text-white">Platform</NavLink>
          <span>/</span>
          <span className="text-[#22D3EE] font-medium">{currentTitle}</span>
        </div>
        <h1 className="text-base font-bold text-white font-display">{currentTitle}</h1>
      </div>

      {/* Global Actions Bar */}
      <div className="flex items-center gap-3">
        {/* Dataset Selector */}
        <div className="flex items-center gap-2 bg-[#11162B] border border-[#1E2642] px-3 py-1.5 rounded-xl text-xs">
          <Database size={14} className="text-[#22D3EE]" />
          <select
            value={activeDatasetId || ''}
            onChange={(e) => setActiveDatasetId(e.target.value)}
            className="bg-transparent text-white focus:outline-none cursor-pointer max-w-[180px] truncate"
          >
            {datasets.map((d) => (
              <option key={d.dataset_id} value={d.dataset_id} className="bg-[#0B1020] text-white">
                {d.name} ({d.row_count.toLocaleString()} rows)
              </option>
            ))}
          </select>
        </div>

        {/* Raw / Clean Version Toggle */}
        <div className="flex items-center bg-[#11162B] p-1 rounded-xl border border-[#1E2642] text-xs">
          <button
            onClick={() => setViewVersion('raw')}
            className={`px-3 py-1 rounded-lg transition-all ${
              viewVersion === 'raw'
                ? 'bg-[#F43F5E]/20 text-[#F43F5E] font-semibold border border-[#F43F5E]/30'
                : 'text-[#94A3B8] hover:text-white'
            }`}
          >
            Raw Data
          </button>
          <button
            onClick={() => setViewVersion('current')}
            className={`px-3 py-1 rounded-lg transition-all ${
              viewVersion === 'current'
                ? 'bg-[#10B981]/20 text-[#10B981] font-semibold border border-[#10B981]/30'
                : 'text-[#94A3B8] hover:text-white'
            }`}
          >
            Cleaned Data
          </button>
        </div>

        {/* Theme Toggle */}
        <button
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="p-2 rounded-xl bg-[#11162B] border border-[#1E2642] text-[#94A3B8] hover:text-white hover:border-[#7C3AED]/40"
          title="Toggle Theme"
        >
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        </button>

        {/* Back to Home Link */}
        <NavLink
          to="/"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#7C3AED]/30 to-[#2563EB]/30 border border-[#7C3AED]/40 text-xs font-semibold text-white hover:shadow-lg hover:shadow-[#7C3AED]/20 transition-all"
        >
          <Home size={14} />
          <span>Home</span>
        </NavLink>
      </div>
    </header>
  );
};
