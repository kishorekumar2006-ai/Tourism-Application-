import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Compass, BarChart3, TrendingUp, Database, BookOpen, Info, MapPin, X, ArrowRight, Leaf, Globe, FileBarChart2 } from 'lucide-react';
import { Badge } from './Badge';

export interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const quickNav = [
    { title: 'Overview Dashboard', path: '/', icon: <Compass className="w-4 h-4" />, category: 'Navigation' },
    { title: 'Visitor Patterns', path: '/visitor-analysis', icon: <BarChart3 className="w-4 h-4" />, category: 'Analytics' },
    { title: 'Economic & Sustainability', path: '/sustainability', icon: <Leaf className="w-4 h-4" />, category: 'Analytics' },
    { title: 'Tourism Forecasting', path: '/forecasting', icon: <TrendingUp className="w-4 h-4" />, category: 'Analytics' },
    { title: 'Live Intelligence & External APIs', path: '/external-apis', icon: <Globe className="w-4 h-4" />, category: 'Live Data' },
    { title: 'Advanced Reports, Comparison & Export', path: '/advanced-analytics', icon: <FileBarChart2 className="w-4 h-4" />, category: 'Reporting' },
    { title: 'Data Management & Schema', path: '/data-management', icon: <Database className="w-4 h-4" />, category: 'Dataset' },
    { title: 'R Methodology & Modeling Flow', path: '/methodology', icon: <BookOpen className="w-4 h-4" />, category: 'Research' },
    { title: 'About Project & UN SDGs', path: '/about', icon: <Info className="w-4 h-4" />, category: 'About' },
  ];

  const searchItems = [
    ...quickNav,
    { title: 'Taj Mahal & Agra Fort (Uttar Pradesh)', path: '/visitor-analysis', icon: <MapPin className="w-4 h-4 text-mintAccent" />, category: 'Destination' },
    { title: 'Jaipur Historic Pink City (Rajasthan)', path: '/visitor-analysis', icon: <MapPin className="w-4 h-4 text-mintAccent" />, category: 'Destination' },
    { title: 'Munnar & Western Ghats (Kerala)', path: '/sustainability', icon: <MapPin className="w-4 h-4 text-mintAccent" />, category: 'Destination' },
    { title: 'Goa Coastal Tourism & Carrying Capacity', path: '/sustainability', icon: <MapPin className="w-4 h-4 text-mintAccent" />, category: 'Destination' },
    { title: 'SARIMA Time Series Predictions 2025-2028', path: '/forecasting', icon: <TrendingUp className="w-4 h-4 text-mintAccent" />, category: 'Forecast' },
    { title: 'SDG 8: Decent Work & Economic Growth', path: '/about', icon: <Badge variant="sdg8">SDG 8</Badge>, category: 'SDG Goal' },
    { title: 'SDG 11: Sustainable Cities & Heritage', path: '/about', icon: <Badge variant="sdg11">SDG 11</Badge>, category: 'SDG Goal' },
    { title: 'SDG 12: Responsible Consumption Footprint', path: '/about', icon: <Badge variant="sdg12">SDG 12</Badge>, category: 'SDG Goal' },
  ];

  const filtered = query.trim()
    ? searchItems.filter(
        (item) =>
          item.title.toLowerCase().includes(query.toLowerCase()) ||
          item.category.toLowerCase().includes(query.toLowerCase())
      )
    : quickNav;

  const handleSelect = (path: string) => {
    navigate(path);
    onClose();
    setQuery('');
  };

  return (
    <div className="fixed inset-0 z-50 bg-forest-950/80 backdrop-blur-md flex items-start justify-center pt-20 p-4 animate-in fade-in duration-150">
      <div className="glass-panel w-full max-w-xl rounded-2xl shadow-glass-hover overflow-hidden border border-mintAccent/30">
        {/* Search Input Bar */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-mintAccent/20">
          <Search className="w-5 h-5 text-mintAccent" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search analytics, destinations, forecasts, or SDG indicators..."
            className="flex-1 bg-transparent border-0 outline-none text-sm text-white placeholder:text-mintAccent/50"
          />
          <kbd className="hidden sm:inline-block text-[10px] uppercase font-mono px-2 py-0.5 bg-forest-900/80 text-mintAccent rounded border border-mintAccent/30">
            ESC
          </kbd>
          <button
            onClick={onClose}
            className="text-mintAccent/70 hover:text-white p-1 rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results List */}
        <div className="max-h-80 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="py-8 text-center text-sm text-mintAccent/70">
              No results found for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            filtered.map((item, idx) => (
              <button
                key={idx}
                onClick={() => handleSelect(item.path)}
                className="w-full flex items-center justify-between p-3 rounded-xl text-left hover:bg-forest-900/60 transition-colors group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-forest-900/70 border border-mintAccent/20 flex items-center justify-center shrink-0 text-mintAccent">
                    {item.icon}
                  </div>
                  <div className="truncate">
                    <p className="text-sm font-semibold text-white truncate group-hover:text-mintAccent">
                      {item.title}
                    </p>
                    <span className="text-[11px] text-mintAccent/60 uppercase tracking-wider">
                      {item.category}
                    </span>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-mintAccent/40 group-hover:text-mintAccent group-hover:translate-x-0.5 transition-all shrink-0 ml-2" />
              </button>
            ))
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-4 py-3 bg-forest-deep/60 border-t border-mintAccent/20 flex items-center justify-between text-xs text-mintAccent/70">
          <span>Use &uarr; &darr; to navigate</span>
          <span className="font-semibold text-white">TourismR Glassmorphism Platform</span>
        </div>
      </div>
    </div>
  );
};
