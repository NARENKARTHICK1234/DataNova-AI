import React from 'react';
import { PageBackground } from './PageBackground';

export const BackgroundProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="relative min-h-screen bg-[#050509] text-[#F8FAFC]">
      <PageBackground />
      <div className="relative z-10">{children}</div>
    </div>
  );
};
