import React from 'react';
import { NavLink } from 'react-router-dom';
import { ArrowRight, Sparkles, Database, BarChart3, Wand2, ShieldCheck, CheckCircle2, Cpu, FileSpreadsheet, LineChart } from 'lucide-react';
import { DataSphere } from '../components/backgrounds/DataSphere';

export const Home: React.FC = () => {
  const stats = [
    { label: 'Synthetic Raw Records', value: '10,867+' },
    { label: 'Dataset Columns', value: '22 Dimensions' },
    { label: 'Injected Anomalies', value: '7,200+' },
    { label: 'Cleaning Accuracy', value: '99.4%' }
  ];

  const features = [
    {
      icon: Wand2,
      title: 'Automated Cleaning Pipeline',
      desc: 'Multivariate missing value imputation, group-based strategies, and string normalization algorithms.'
    },
    {
      icon: BarChart3,
      title: 'Statistical Anomaly Detection',
      desc: 'Interquartile Range (IQR), Z-Score deviation, and Scikit-learn Isolation Forest machine learning.'
    },
    {
      icon: LineChart,
      title: 'Exploratory Data Analysis',
      desc: 'Bivariate correlations, Pearson/Spearman heatmaps, distribution curves, and time series trends.'
    },
    {
      icon: Sparkles,
      title: 'Smart Storytelling Engine',
      desc: 'Automated pattern discovery synthesizing raw numbers into structured executive narratives.'
    }
  ];

  return (
    <div className="relative">
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center justify-between px-8 lg:px-16 max-w-7xl mx-auto py-12">
        <div className="max-w-2xl z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#7C3AED]/15 border border-[#7C3AED]/30 text-xs font-semibold text-[#22D3EE] mb-6">
            <Sparkles size={14} />
            <span>THIRANX Data Science Internship — Task 1</span>
          </div>

          <h1 className="text-5xl lg:text-7xl font-extrabold font-display leading-[1.1] tracking-tight">
            Clean Data.<br />
            <span className="gradient-text">Discover Patterns.</span><br />
            Visualize Intelligence.
          </h1>

          <p className="mt-6 text-lg text-[#94A3B8] leading-relaxed max-w-xl">
            Transform messy raw datasets into reliable, analysis-ready information through intelligent data preprocessing, interactive visualizations, and powerful statistical insights.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <NavLink
              to="/dashboard"
              className="flex items-center gap-3 px-8 py-4 rounded-2xl text-sm font-bold text-white bg-gradient-to-r from-[#7C3AED] via-[#6366F1] to-[#2563EB] shadow-xl shadow-[#7C3AED]/30 hover:shadow-[#7C3AED]/60 hover:scale-105 transition-all"
            >
              <span>Explore Dashboard</span>
              <ArrowRight size={16} />
            </NavLink>

            <NavLink
              to="/datasets"
              className="px-8 py-4 rounded-2xl text-sm font-bold text-[#F8FAFC] bg-[#11162B] border border-[#1E2642] hover:border-[#7C3AED]/50 hover:bg-[#161C38] transition-all"
            >
              Upload Your Dataset
            </NavLink>
          </div>

          {/* Quick KPI stats */}
          <div className="mt-12 grid grid-cols-2 sm:grid-cols-4 gap-6 pt-8 border-t border-[#7C3AED]/15">
            {stats.map((s) => (
              <div key={s.label}>
                <div className="text-2xl font-bold font-display text-white">{s.value}</div>
                <div className="text-xs text-[#94A3B8] mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* 3D Sphere Display Canvas (Occupies 50-60% right area on desktop) */}
        <div className="hidden lg:block w-[580px] h-[580px] relative">
          <DataSphere className="w-full h-full" />
        </div>
      </section>

      {/* Features Showcase */}
      <section id="features" className="py-24 px-8 max-w-7xl mx-auto border-t border-[#7C3AED]/15">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs font-bold text-[#22D3EE] tracking-widest uppercase">Comprehensive Suite</span>
          <h2 className="text-3xl lg:text-4xl font-extrabold font-display text-white mt-2">
            Engineered for Modern Data Science Workflows
          </h2>
          <p className="text-sm text-[#94A3B8] mt-4">
            From raw messy transaction dumps to publication-ready analytical reports in one unified environment.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="glass-panel rounded-2xl p-6 border border-[#7C3AED]/20 glass-panel-hover flex flex-col justify-between">
                <div>
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#7C3AED]/20 to-[#22D3EE]/20 border border-[#7C3AED]/30 flex items-center justify-center text-[#22D3EE] mb-5">
                    <Icon size={24} />
                  </div>
                  <h3 className="text-base font-bold text-white font-display">{f.title}</h3>
                  <p className="text-xs text-[#94A3B8] mt-3 leading-relaxed">{f.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Attribution & Internship Details */}
      <section id="attribution" className="py-16 px-8 max-w-5xl mx-auto mb-16 glass-panel rounded-3xl border border-[#7C3AED]/30 p-8 text-center bg-gradient-to-b from-[#11162B]/80 to-[#080B16]/90">
        <span className="px-3 py-1 rounded-full bg-[#10B981]/20 text-[#10B981] text-xs font-semibold">
          Internship Task Submission
        </span>
        <h3 className="text-2xl font-bold font-display text-white mt-4">
          THIRANX Data Science Internship — Task 01
        </h3>
        <p className="text-xs text-[#94A3B8] max-w-2xl mx-auto mt-2 leading-relaxed">
          Demonstrates hands-on data cleaning, handling missing values, outlier detection with statistical algorithms, exploratory data analysis with Python (Pandas, Matplotlib, Seaborn), and automated reporting.
        </p>
        <div className="mt-6 flex justify-center gap-4">
          <NavLink
            to="/cleaning"
            className="px-6 py-2.5 rounded-xl bg-[#7C3AED] text-xs font-bold text-white hover:bg-[#6D28D9] transition-all"
          >
            Launch Cleaning Studio
          </NavLink>
          <NavLink
            to="/reports"
            className="px-6 py-2.5 rounded-xl bg-[#11162B] border border-[#1E2642] text-xs font-semibold text-white hover:border-[#7C3AED]/50 transition-all"
          >
            Download PDF Report
          </NavLink>
        </div>
      </section>
    </div>
  );
};
