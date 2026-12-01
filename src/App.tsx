import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './hooks/useTheme';
import { ToastProvider } from './hooks/useToast';
import { FilterProvider } from './hooks/useFilters';
import { Layout } from './components/layout/Layout';

// Page components
import { Overview } from './pages/Overview';
import { VisitorAnalysis } from './pages/VisitorAnalysis';
import { Sustainability } from './pages/Sustainability';
import { Forecasting } from './pages/Forecasting';
import { ExternalIntegrations } from './pages/ExternalIntegrations';
import { AdvancedDashboard } from './pages/AdvancedDashboard';
import { DataManagement } from './pages/DataManagement';
import { Methodology } from './pages/Methodology';
import { About } from './pages/About';

export function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <FilterProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Layout />}>
                <Route index element={<Overview />} />
                <Route path="visitor-analysis" element={<VisitorAnalysis />} />
                <Route path="sustainability" element={<Sustainability />} />
                <Route path="forecasting" element={<Forecasting />} />
                <Route path="external-apis" element={<ExternalIntegrations />} />
                <Route path="advanced-analytics" element={<AdvancedDashboard />} />
                <Route path="data-management" element={<DataManagement />} />
                <Route path="methodology" element={<Methodology />} />
                <Route path="about" element={<About />} />
                {/* Fallback */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </FilterProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

export default App;
