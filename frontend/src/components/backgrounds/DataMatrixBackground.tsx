import React from 'react';

export const DataMatrixBackground: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <div className={`absolute inset-0 pointer-events-none overflow-hidden opacity-30 ${className}`}>
      <div 
        className="w-full h-full"
        style={{
          backgroundImage: `radial-gradient(rgba(34, 211, 238, 0.25) 1.5px, transparent 1.5px), radial-gradient(rgba(124, 58, 237, 0.25) 1.5px, transparent 1.5px)`,
          backgroundSize: '36px 36px',
          backgroundPosition: '0 0, 18px 18px'
        }}
      />
      <div className="absolute top-10 right-20 w-80 h-80 bg-[#22D3EE]/15 rounded-full blur-3xl" />
      <div className="absolute bottom-20 left-20 w-96 h-96 bg-[#7C3AED]/20 rounded-full blur-3xl" />
    </div>
  );
};
