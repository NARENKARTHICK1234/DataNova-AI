import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { DatasetProvider } from './context/DatasetContext';

// Layouts
import { PublicLayout } from './layouts/PublicLayout';
import { DashboardLayout } from './layouts/DashboardLayout';

// 15 Multi-Page Routes
import { Home } from './pages/Home';
import { Dashboard } from './pages/Dashboard';
import { Datasets } from './pages/Datasets';
import { Profiling } from './pages/Profiling';
import { Cleaning } from './pages/Cleaning';
import { MissingValues } from './pages/MissingValues';
import { Duplicates } from './pages/Duplicates';
import { Outliers } from './pages/Outliers';
import { Transformation } from './pages/Transformation';
import { EDA } from './pages/EDA';
import { Visualizations } from './pages/Visualizations';
import { Insights } from './pages/Insights';
import { Comparison } from './pages/Comparison';
import { Reports } from './pages/Reports';
import { Settings } from './pages/Settings';

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <DatasetProvider>
        <BrowserRouter>
          <Routes>
            {/* Route 1: Public Landing Page */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<Home />} />
            </Route>

            {/* Routes 2 - 15: Analytics Dashboard Pages */}
            <Route element={<DashboardLayout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/datasets" element={<Datasets />} />
              <Route path="/profiling" element={<Profiling />} />
              <Route path="/cleaning" element={<Cleaning />} />
              <Route path="/missing-values" element={<MissingValues />} />
              <Route path="/duplicates" element={<Duplicates />} />
              <Route path="/outliers" element={<Outliers />} />
              <Route path="/transformation" element={<Transformation />} />
              <Route path="/eda" element={<EDA />} />
              <Route path="/visualizations" element={<Visualizations />} />
              <Route path="/insights" element={<Insights />} />
              <Route path="/comparison" element={<Comparison />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/settings" element={<Settings />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </DatasetProvider>
    </ThemeProvider>
  );
};

export default App;
