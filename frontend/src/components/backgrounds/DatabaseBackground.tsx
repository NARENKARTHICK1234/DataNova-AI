import React from 'react';

export const DatabaseBackground: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <div className={`absolute inset-0 pointer-events-none overflow-hidden ${className}`}>
      {/* 3D Glowing Cylinder SVG Accents */}
      <svg className="absolute top-1/4 right-10 w-96 h-96 opacity-25 filter blur-sm animate-pulse-glow" viewBox="0 0 200 200">
        <defs>
          <linearGradient id="dbGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#7C3AED" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#22D3EE" stopOpacity="0.4" />
          </linearGradient>
        </defs>
        <ellipse cx="100" cy="40" rx="70" ry="20" fill="url(#dbGrad)" stroke="#22D3EE" strokeWidth="2" />
        <path d="M30 40 v60 a70 20 0 0 0 140 0 v-60" fill="none" stroke="#7C3AED" strokeWidth="2" />
        <ellipse cx="100" cy="100" rx="70" ry="20" fill="none" stroke="#22D3EE" strokeWidth="1.5" />
        <path d="M30 100 v60 a70 20 0 0 0 140 0 v-60" fill="none" stroke="#7C3AED" strokeWidth="2" />
        <ellipse cx="100" cy="160" rx="70" ry="20" fill="url(#dbGrad)" stroke="#22D3EE" strokeWidth="2" />
      </svg>
      {/* Soft gradient spotlights */}
      <div className="absolute top-10 left-1/4 w-[500px] h-[500px] bg-[#7C3AED]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-1/3 w-[450px] h-[450px] bg-[#22D3EE]/10 rounded-full blur-3xl pointer-events-none" />
    </div>
  );
};
