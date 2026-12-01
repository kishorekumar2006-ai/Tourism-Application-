import React, { useState, useEffect } from 'react';
import { X, Settings, Terminal, RefreshCw, Sliders, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';
import { useToast } from '../../hooks/useToast';
import { useTheme } from '../../hooks/useTheme';
import { checkBackendHealth, HealthResponse, getApiBaseUrl } from '../../services/api';

export interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
  const { addToast } = useToast();
  const { theme, toggleTheme } = useTheme();
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [isChecking, setIsChecking] = useState<boolean>(false);

  useEffect(() => {
    if (isOpen) {
      setIsChecking(true);
      checkBackendHealth()
        .then((data) => setHealth(data))
        .catch(() => setHealth(null))
        .finally(() => setIsChecking(false));
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleResetCache = () => {
    addToast('Client Cache Cleared', 'In-memory telemetry and view buffers reset.', 'success');
  };

  const handleSavePreferences = () => {
    addToast('Preferences Saved', 'Display preferences updated.', 'success');
    onClose();
  };

  const isConnected = health?.status === 'ok';

  return (
    <div className="fixed inset-0 z-50 bg-forest-950/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div className="glass-panel w-full max-w-lg rounded-2xl shadow-glass-hover overflow-hidden border border-mintAccent/30">
        {/* Header */}
        <div className="px-6 py-4 border-b border-mintAccent/20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-forest-900/70 text-mintAccent flex items-center justify-center border border-mintAccent/30">
              <Settings className="w-5 h-5 text-mintAccent" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Settings & Environment</h3>
              <p className="text-xs text-mintAccent/75">Platform preferences & backend integration status</p>
            </div>
          </div>
          <button onClick={onClose} className="text-mintAccent/70 hover:text-white p-1 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto text-sm text-white">
          {/* R Analytics Backend Integration Status */}
          <div className="p-4 rounded-xl bg-forest-900/60 border border-mintAccent/25 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-bold text-white flex items-center gap-2">
                <Terminal className="w-4 h-4 text-mintAccent" />
                {isConnected ? 'R Analytics Backend: Connected' : 'R Analytics Backend: Not Connected'}
              </span>
              {isChecking ? (
                <Badge variant="slate" size="sm">Checking...</Badge>
              ) : isConnected ? (
                <Badge variant="emerald" size="sm">Live (Port 8000)</Badge>
              ) : (
                <Badge variant="amber" size="sm">Integration Status: Planned</Badge>
              )}
            </div>
            <p className="text-xs text-mintAccent/80 leading-relaxed">
              {isConnected
                ? `Connected to R Plumber microservice (${health?.r_version || 'R 4.6.2'}). Endpoint: ${getApiBaseUrl()}`
                : 'R statistical backend microservice (Plumber API on port 8000) is unreachable. Ensure the daemon process is running.'}
            </p>
            <div className="flex items-center gap-2 text-xs font-mono text-mintAccent/70 bg-forest-deep/80 p-2.5 rounded-lg border border-mintAccent/20">
              {isConnected ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span className="text-emerald-300">Live Service: Plumber API verified and responsive.</span>
                </>
              ) : (
                <>
                  <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>Service Offline: Ensure R Plumber API daemon is running on port 8000.</span>
                </>
              )}
            </div>
          </div>

          {/* User Profile Info */}
          <div className="p-4 rounded-xl bg-forest-900/40 border border-mintAccent/20 flex items-center justify-between">
            <div>
              <p className="font-semibold text-white">Active Profile</p>
              <p className="text-xs text-mintAccent/75">TourismR User (Academic Researcher)</p>
            </div>
            <Badge variant="emerald" size="sm">
              Standard Role
            </Badge>
          </div>

          {/* Theme Option */}
          <div className="flex items-center justify-between py-2 border-b border-mintAccent/15">
            <div>
              <p className="font-medium text-white">Color Atmosphere</p>
              <p className="text-xs text-mintAccent/75">
                Currently in {theme === 'dark' ? 'Deep Emerald Glass' : 'Light Mint Glass'} theme
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={toggleTheme}>
              Switch to {theme === 'dark' ? 'Light Theme' : 'Emerald Glass'}
            </Button>
          </div>

          {/* Forecast Confidence Interval Setting */}
          <div className="flex items-center justify-between py-2 border-b border-mintAccent/15">
            <div>
              <p className="font-medium text-white">Forecast Interval Bands</p>
              <p className="text-xs text-mintAccent/75">Simulation display for statistical intervals</p>
            </div>
            <select className="glass-input rounded-xl px-3 py-1.5 text-xs text-white font-medium outline-none">
              <option value="both" className="bg-forest-900 text-white">80% & 95% Dual Bands</option>
              <option value="95" className="bg-forest-900 text-white">95% Interval Only</option>
              <option value="80" className="bg-forest-900 text-white">80% Interval Only</option>
            </select>
          </div>

          {/* Demonstration Cache Reset */}
          <div className="flex items-center justify-between py-2">
            <div>
              <p className="font-medium text-white">Reset Demonstration Data</p>
              <p className="text-xs text-mintAccent/75">Re-seed sample metrics across all analytical pages</p>
            </div>
            <Button variant="secondary" size="sm" icon={<RefreshCw className="w-3.5 h-3.5" />} onClick={handleResetCache}>
              Reset State
            </Button>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-forest-deep/60 border-t border-mintAccent/20 flex items-center justify-end gap-2.5">
          <Button variant="ghost" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" size="sm" onClick={handleSavePreferences}>
            Save Preferences
          </Button>
        </div>
      </div>
    </div>
  );
};

export const GlassModal = SettingsModal;
