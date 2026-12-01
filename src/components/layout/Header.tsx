import React, { useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import {
  Search,
  Bell,
  Sun,
  Moon,
  Menu,
  ChevronRight,
  Filter,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { useTheme } from '../../hooks/useTheme';
import { useFilters } from '../../hooks/useFilters';
import { YEARS_LIST } from '../../constants/academic';
import { Badge } from '../common/Badge';

export interface HeaderProps {
  onOpenSearch: () => void;
  onToggleMobileMenu: () => void;
  onOpenSettings?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenSearch, onToggleMobileMenu, onOpenSettings }) => {
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const { selectedYear, setSelectedYear } = useFilters();
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadCount, setUnreadCount] = useState(2);

  const pageMeta: Record<string, { title: string; category: string }> = {
    '/': { title: 'Executive Overview Dashboard', category: 'Overview' },
    '/visitor-analysis': { title: 'Visitor Pattern & Spatial Analysis', category: 'Visitor Patterns' },
    '/sustainability': { title: 'Economic & Sustainability Impact', category: 'Sustainability' },
    '/forecasting': { title: 'Tourism Trend Forecasting & Decision Support', category: 'Forecasting' },
    '/external-apis': { title: 'Live External APIs & Intelligence Hub', category: 'Live Intelligence' },
    '/advanced-analytics': { title: 'Advanced Analytics, Comparison & Reporting', category: 'Reports & Export' },
    '/data-management': { title: 'Dataset Repository & Schema Validation', category: 'Data Management' },
    '/methodology': { title: 'R Statistical Methodology & Modeling Flow', category: 'R Methodology' },
    '/about': { title: 'About Project & UN SDG Alignment', category: 'About Project' },
  };

  const currentMeta = pageMeta[location.pathname] || { title: 'Analytics Dashboard', category: 'Analytics' };

  const notifications = [
    {
      id: 1,
      title: 'Carrying Capacity Notice',
      description: 'Demonstration alert: Peak footfalls exceed capacity threshold at key monuments.',
      time: '15m ago',
      type: 'warning',
    },
    {
      id: 2,
      title: 'Historical Baseline Update',
      description: 'Demonstration baseline synchronized with 12 Indian states dataset.',
      time: '1h ago',
      type: 'info',
    },
  ];

  return (
    <header className="h-20 px-4 md:px-6 my-3 mx-3 rounded-2xl bg-[#031F1B]/90 backdrop-blur-xl border border-white/10 flex items-center justify-between sticky top-3 z-20 shadow-glass">
      {/* Left: Mobile Toggle & Breadcrumbs / Page Title */}
      <div className="flex items-center gap-3.5">
        <button
          onClick={onToggleMobileMenu}
          className="lg:hidden p-2 rounded-xl bg-white/5 hover:bg-white/10 text-[#A0B7AD] hover:text-white border border-white/10"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex flex-col">
          {/* Breadcrumbs */}
          <nav className="flex items-center gap-1.5 text-xs text-[#A0B7AD] font-medium">
            <Link to="/" className="hover:text-white transition-colors">
              TourismR
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-[#A0B7AD]/60" />
            <span className="text-white font-semibold">{currentMeta.category}</span>
          </nav>
          {/* Page Title */}
          <h2 className="text-base sm:text-lg font-bold text-white tracking-tight truncate max-w-xs sm:max-w-md lg:max-w-lg">
            {currentMeta.title}
          </h2>
        </div>
      </div>

      {/* Right: Actions, Global Year Filter, Search, Notifications, Theme, User */}
      <div className="flex items-center gap-2.5 sm:gap-3">
        {/* Global Year Selector */}
        <div className="hidden sm:flex items-center gap-2 bg-[#042F2A]/80 border border-white/15 px-3 py-1.5 rounded-xl text-xs">
          <Filter className="w-3.5 h-3.5 text-[#10B981]" />
          <span className="text-[#A0B7AD] font-medium hidden md:inline">Year:</span>
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            className="bg-transparent text-white font-bold outline-none cursor-pointer text-xs"
          >
            {YEARS_LIST.map((year) => (
              <option key={year} value={year} className="bg-[#031F1B] text-white">
                {year}
              </option>
            ))}
          </select>
        </div>

        {/* Global Search Trigger */}
        <button
          onClick={onOpenSearch}
          className="flex items-center gap-2 bg-[#042F2A]/80 hover:bg-[#064E3B] px-3 py-1.5 rounded-xl text-xs text-[#D1DED8] hover:text-white transition-all border border-white/15"
          title="Search anything (Ctrl+K)"
        >
          <Search className="w-3.5 h-3.5 text-[#A0B7AD]" />
          <span className="hidden md:inline text-white">Search...</span>
          <kbd className="hidden lg:inline-block text-[10px] font-mono px-1.5 py-0.5 bg-[#031F1B] rounded border border-white/20 text-[#A0B7AD]">
            ⌘K
          </kbd>
        </button>

        {/* Notifications Popover */}
        <div className="relative">
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              if (!showNotifications) setUnreadCount(0);
            }}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white relative transition-colors border border-white/10"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#10B981] ring-2 ring-[#031F1B]" />
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-3 w-80 sm:w-96 bg-[#031F1B]/95 backdrop-blur-2xl rounded-2xl border border-white/15 shadow-2xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150">
              <div className="p-4 border-b border-white/10 flex items-center justify-between bg-[#042F2A]/60">
                <div className="flex items-center gap-2">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                    Analytical Research Alerts
                  </h4>
                  <Badge variant="emerald" size="sm">
                    Notice
                  </Badge>
                </div>
                <button
                  onClick={() => setShowNotifications(false)}
                  className="text-xs text-[#A0B7AD] hover:text-white"
                >
                  Dismiss
                </button>
              </div>

              <div className="divide-y divide-white/10 max-h-72 overflow-y-auto">
                {notifications.map((notif) => (
                  <div key={notif.id} className="p-4 hover:bg-white/5 transition-colors">
                    <div className="flex items-start gap-3">
                      <div className="shrink-0 mt-0.5">
                        {notif.type === 'warning' ? (
                          <AlertTriangle className="w-4 h-4 text-amber-400" />
                        ) : (
                          <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-white">{notif.title}</p>
                        <p className="text-[11px] text-[#B4C8C0] mt-1 leading-relaxed">
                          {notif.description}
                        </p>
                        <span className="text-[10px] text-[#A0B7AD] mt-1.5 inline-block">
                          {notif.time}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-3 bg-[#021A16] border-t border-white/10 text-center">
                <span className="text-[11px] text-[#A0B7AD] font-medium">
                  Sustainable Tourism Monitoring Feed
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Theme Toggle Button */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white transition-colors border border-white/10"
          title="Theme Toggle"
          aria-label="Toggle theme"
        >
          <Sun className="w-4 h-4 text-amber-300" />
        </button>

        {/* User Profile Avatar - Neutral TourismR User */}
        <div
          onClick={onOpenSettings}
          className="flex items-center gap-2.5 pl-2.5 border-l border-white/15 cursor-pointer group"
          title="TourismR User Profile & System Status"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#07845F] to-[#042F2A] text-white flex items-center justify-center font-black text-xs border border-white/20 shadow-sm">
            TU
          </div>
          <div className="hidden xl:block text-left">
            <p className="text-xs font-bold text-white leading-tight">
              TourismR User
            </p>
            <p className="text-[10px] text-[#B4C8C0] leading-tight">
              Capstone Researcher
            </p>
          </div>
        </div>
      </div>
    </header>
  );
};

export const GlassNavbar = Header;
