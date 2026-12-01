import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  Compass,
  BarChart3,
  TrendingUp,
  Database,
  BookOpen,
  Info,
  ChevronLeft,
  ChevronRight,
  Leaf,
  Settings,
  ShieldCheck,
  Sparkles,
  Globe,
  FileBarChart2,
} from 'lucide-react';
import { cn } from '../../lib/utils';

export interface SidebarProps {
  isCollapsed: boolean;
  setIsCollapsed: (collapsed: boolean) => void;
  onOpenSettings?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isCollapsed, setIsCollapsed, onOpenSettings }) => {
  const location = useLocation();

  const navItems = [
    {
      title: 'Overview Dashboard',
      path: '/',
      icon: Compass,
    },
    {
      title: 'Visitor Patterns',
      path: '/visitor-analysis',
      icon: BarChart3,
    },
    {
      title: 'Economic & Sustainability',
      path: '/sustainability',
      icon: Leaf,
    },
    {
      title: 'Tourism Forecasting',
      path: '/forecasting',
      icon: TrendingUp,
    },
    {
      title: 'Live Intelligence & APIs',
      path: '/external-apis',
      icon: Globe,
    },
    {
      title: 'Reports & Export',
      path: '/advanced-analytics',
      icon: FileBarChart2,
    },
    {
      title: 'Data Management',
      path: '/data-management',
      icon: Database,
    },
    {
      title: 'R Methodology',
      path: '/methodology',
      icon: BookOpen,
    },
    {
      title: 'About Project',
      path: '/about',
      icon: Info,
    },
  ];

  return (
    <aside
      className={cn(
        'relative my-3 ml-3 rounded-2xl bg-[#031F1B]/90 backdrop-blur-xl border border-white/10 flex flex-col justify-between shrink-0 transition-all duration-300 z-30 select-none shadow-glass overflow-hidden',
        isCollapsed ? 'w-20' : 'w-72'
      )}
      style={{ height: 'calc(100vh - 1.5rem)' }}
    >
      {/* Top Header & Brand */}
      <div>
        <div className="h-20 px-4 flex items-center justify-between border-b border-white/10 bg-[#042F2A]/40">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#07845F] to-[#042F2A] text-white flex items-center justify-center shrink-0 border border-white/20 shadow-sm">
              <span className="font-extrabold text-xl tracking-wider font-mono text-white">
                TR
              </span>
            </div>
            {!isCollapsed && (
              <div className="min-w-0 transition-opacity duration-200">
                <div className="flex items-center gap-1.5">
                  <h1 className="font-extrabold text-lg tracking-tight text-white leading-tight">
                    Tourism<span className="text-[#10B981]">R</span>
                  </h1>
                  <span className="text-[10px] font-bold bg-[#07845F]/30 text-[#A7F3D0] px-2 py-0.5 rounded-full border border-[#07845F]/50">
                    SaaS
                  </span>
                </div>
                <p className="text-xs text-[#B4C8C0] truncate mt-0.5">
                  Sustainable Analytics
                </p>
              </div>
            )}
          </div>

          {/* Collapse/Expand Toggle Button */}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="w-8 h-8 rounded-xl bg-white/5 hover:bg-white/15 text-[#B4C8C0] hover:text-white flex items-center justify-center transition-all duration-150 border border-white/10"
            title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
          >
            {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* SDG Focus Highlights */}
        {!isCollapsed && (
          <div className="mx-3.5 mt-3.5 p-3 rounded-xl bg-[#042F2A]/60 border border-white/10">
            <div className="flex items-center justify-between text-xs text-[#D1DED8] font-semibold mb-1.5">
              <span className="flex items-center gap-1.5 text-white">
                <Sparkles className="w-3.5 h-3.5 text-[#6EE7B7]" /> UN SDG Focus
              </span>
              <span className="text-[10px] text-[#A0B7AD]">India 2030</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-[#A21942] text-white shadow-xs" title="SDG 8: Decent Work & Economic Growth">
                SDG 8
              </span>
              <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-[#FD9D24] text-white shadow-xs" title="SDG 11: Sustainable Cities & Communities">
                SDG 11
              </span>
              <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-[#BF8B2E] text-white shadow-xs" title="SDG 12: Responsible Consumption & Production">
                SDG 12
              </span>
            </div>
          </div>
        )}

        {/* Main Navigation Links */}
        <div className="px-3 py-4 space-y-1.5">
          <div className={cn('text-[11px] font-bold text-[#A0B7AD] px-3 pb-2 uppercase tracking-wider', isCollapsed && 'text-center')}>
            {isCollapsed ? '•••' : 'Analytics Platform'}
          </div>

          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={cn(
                  'flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 group relative',
                  isActive
                    ? 'bg-gradient-to-r from-[#07845F] to-[#042F2A] text-white shadow-md border border-[#10B981]/40'
                    : 'text-white hover:bg-white/10 hover:text-white',
                  isCollapsed && 'justify-center px-0'
                )}
                title={isCollapsed ? item.title : undefined}
              >
                <Icon
                  className={cn(
                    'w-5 h-5 shrink-0 transition-colors',
                    isActive ? 'text-[#6EE7B7]' : 'text-[#A0B7AD] group-hover:text-white'
                  )}
                />
                {!isCollapsed && (
                  <span className="truncate tracking-wide text-white">{item.title}</span>
                )}
              </NavLink>
            );
          })}
        </div>
      </div>

      {/* Bottom Footer Section */}
      <div className="p-3.5 border-t border-white/10 space-y-2 bg-[#042F2A]/30">
        <button
          onClick={onOpenSettings}
          className={cn(
            'w-full flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-white hover:bg-white/10 transition-colors',
            isCollapsed && 'justify-center px-0'
          )}
          title={isCollapsed ? 'Settings' : undefined}
        >
          <Settings className="w-5 h-5 text-[#A0B7AD] group-hover:text-white shrink-0" />
          {!isCollapsed && <span className="truncate text-white">Settings</span>}
        </button>

        {!isCollapsed && (
          <div className="px-3.5 py-2.5 bg-[#031F1B]/70 rounded-xl border border-white/10 text-xs">
            <div className="flex items-center gap-2 text-white font-semibold">
              <ShieldCheck className="w-4 h-4 text-[#10B981]" />
              <span>R Capstone Edition</span>
            </div>
            <p className="text-[11px] text-[#A0B7AD] mt-0.5">
              Academic Analytical Model
            </p>
          </div>
        )}
      </div>
    </aside>
  );
};

export const GlassSidebar = Sidebar;
