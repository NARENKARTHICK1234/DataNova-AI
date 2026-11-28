import React from 'react';

export const DigitalGrid: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <div className={`absolute inset-0 pointer-events-none overflow-hidden ${className}`}>
      {/* Perspective Grid Background */}
      <div 
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(124, 58, 237, 0.15) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(124, 58, 237, 0.15) 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px',
        }}
      />
      {/* Radial vignette glow */}
      <div className="absolute inset-0 bg-radial-gradient from-transparent via-[#050509]/60 to-[#050509]" />
    </div>
  );
};
