import React from 'react';

export const DataPipeline: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <div className={`absolute inset-0 pointer-events-none overflow-hidden ${className}`}>
      {/* Flowing animated data pipeline tracks */}
      <svg className="w-full h-full opacity-30">
        <defs>
          <linearGradient id="pipeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#7C3AED" stopOpacity="0.1" />
            <stop offset="50%" stopColor="#22D3EE" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#D946EF" stopOpacity="0.1" />
          </linearGradient>
        </defs>
        <path
          d="M-100 200 C 300 100, 600 350, 1100 250 S 1600 400, 2200 300"
          fill="none"
          stroke="url(#pipeGrad)"
          strokeWidth="2.5"
          strokeDasharray="8 8"
          className="animate-pulse"
        />
        <path
          d="M-100 500 C 400 650, 800 400, 1300 550 S 1800 350, 2200 600"
          fill="none"
          stroke="url(#pipeGrad)"
          strokeWidth="2"
          strokeDasharray="6 6"
        />
      </svg>
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-[#7C3AED]/10 rounded-full blur-3xl" />
    </div>
  );
};
