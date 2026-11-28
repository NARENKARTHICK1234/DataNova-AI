import React from 'react';
import { useLocation } from 'react-router-dom';
import { DataSphere } from './DataSphere';
import { ParticleWave } from './ParticleWave';
import { DatabaseBackground } from './DatabaseBackground';
import { DigitalGrid } from './DigitalGrid';
import { DataPipeline } from './DataPipeline';
import { DataMatrixBackground } from './DataMatrixBackground';
import { NeuralNetworkBackground } from './NeuralNetworkBackground';
import { AuroraBackground } from './AuroraBackground';

export const PageBackground: React.FC = () => {
  const location = useLocation();
  const path = location.pathname;

  // Render unique, page-specific background visuals according to Section 8 specs
  if (path === '/') {
    return (
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <DataSphere className="absolute inset-0" />
        <DigitalGrid className="opacity-20" />
      </div>
    );
  }

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden bg-[#050509]">
      <DigitalGrid />
      {path === '/dashboard' && <ParticleWave />}
      {path === '/datasets' && <DatabaseBackground />}
      {path === '/profiling' && <ParticleWave />}
      {path === '/cleaning' && <DataPipeline />}
      {path === '/missing-values' && <DataMatrixBackground />}
      {path === '/duplicates' && <DataMatrixBackground />}
      {path === '/outliers' && <NeuralNetworkBackground />}
      {path === '/transformation' && <DataPipeline />}
      {path === '/eda' && <NeuralNetworkBackground />}
      {path === '/visualizations' && <ParticleWave />}
      {path === '/insights' && <NeuralNetworkBackground />}
      {path === '/comparison' && <DataPipeline />}
      {path === '/reports' && <DatabaseBackground />}
      {path === '/settings' && <AuroraBackground />}
    </div>
  );
};
