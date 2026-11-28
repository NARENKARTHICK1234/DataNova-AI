import React from 'react';

export const AuroraBackground: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <div className={`absolute inset-0 pointer-events-none overflow-hidden ${className}`}>
      <div 
        className="absolute -top-40 -left-40 w-[800px] h-[800px] rounded-full blur-[140px] opacity-25 animate-pulse-glow"
        style={{ background: 'radial-gradient(circle, #7C3AED 0%, #2563EB 50%, transparent 80%)' }}
      />
      <div 
        className="absolute -bottom-40 -right-40 w-[700px] h-[700px] rounded-full blur-[130px] opacity-25"
        style={{ background: 'radial-gradient(circle, #22D3EE 0%, #D946EF 50%, transparent 80%)' }}
      />
    </div>
  );
};
