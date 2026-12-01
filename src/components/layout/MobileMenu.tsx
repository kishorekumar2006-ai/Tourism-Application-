import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  X,
  Compass,
  BarChart3,
  TrendingUp,
  Leaf,
  Database,
  BookOpen,
  Info,
  ShieldCheck,
  Globe,
  FileBarChart2,
} from 'lucide-react';
import { cn } from '../../lib/utils';

export interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MobileMenu: React.FC<MobileMenuProps> = ({ isOpen, onClose }) => {
  const location = useLocation();

  if (!isOpen) return null;

  const navItems = [
    { title: 'Overview Dashboard', path: '/', icon: Compass },
    { title: 'Visitor Patterns', path: '/visitor-analysis', icon: BarChart3 },
    { title: 'Economic & Sustainability', path: '/sustainability', icon: Leaf },
    { title: 'Tourism Forecasting', path: '/forecasting', icon: TrendingUp },
    { title: 'Live Intelligence & APIs', path: '/external-apis', icon: Globe },
    { title: 'Reports & Export', path: '/advanced-analytics', icon: FileBarChart2 },
    { title: 'Data Management', path: '/data-management', icon: Database },
    { title: 'R Methodology', path: '/methodology', icon: BookOpen },
    { title: 'About Project', path: '/about', icon: Info },
  ];

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-forest-950/80 backdrop-blur-md transition-opacity"
        onClick={onClose}
      />

      {/* Drawer */}
      <div className="fixed inset-y-0 left-0 w-72 max-w-[85vw] glass-panel border-r border-mintAccent/25 shadow-2xl flex flex-col justify-between p-5 animate-in slide-in-from-left duration-250">
        <div>
          <div className="flex items-center justify-between pb-4 border-b border-mintAccent/20">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 text-white flex items-center justify-center font-bold text-base shadow-glass-glow border border-mintAccent/30">
                TR
              </div>
              <div>
                <h3 className="font-extrabold text-base text-white">
                  Tourism<span className="text-mintAccent">R</span>
                </h3>
                <p className="text-[11px] text-mintAccent/70">Capstone Analytics</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-mintAccent/80 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="mt-5 space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={onClose}
                  className={cn(
                    'flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all',
                    isActive
                      ? 'bg-gradient-to-r from-emerald-600 to-teal-700 text-white shadow-glass-glow border border-mintAccent/40'
                      : 'text-white/80 hover:bg-forest-900/60 hover:text-white'
                  )}
                >
                  <Icon className="w-5 h-5 text-mintAccent" />
                  <span>{item.title}</span>
                </NavLink>
              );
            })}
          </div>
        </div>

        <div className="pt-4 border-t border-mintAccent/20 text-xs text-mintAccent/80">
          <div className="flex items-center gap-2 font-semibold text-white mb-1">
            <ShieldCheck className="w-4 h-4 text-mintAccent" />
            <span>SDG 8 • 11 • 12 India Focus</span>
          </div>
          <p className="text-[11px] text-mintAccent/60">Empirical Tourism Analytics Platform</p>
        </div>
      </div>
    </div>
  );
};
