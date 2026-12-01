import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { StateVisitorItem } from '../../services/api';
import { EmptyState } from '../common/EmptyState';
import { Compass } from 'lucide-react';

interface StateDistributionChartProps {
  data?: StateVisitorItem[];
  height?: number;
}

export const StateDistributionChart: React.FC<StateDistributionChartProps> = ({ data, height = 320 }) => {
  if (!data || data.length === 0) {
    return (
      <EmptyState
        title="No State Distribution Data"
        description="Connect to R backend service to visualize empirical State/UT tourist visits."
        icon={<Compass className="w-6 h-6 text-mintAccent" />}
      />
    );
  }

  // Take top 8 states by domestic visits for readability
  const chartData = [...data]
    .sort((a, b) => (b.domestic_visits_2024_million ?? 0) - (a.domestic_visits_2024_million ?? 0))
    .slice(0, 8)
    .map((s) => ({
      name: s.state_ut,
      region: s.region,
      domesticMillion: s.domestic_visits_2024_million !== null ? Number(s.domestic_visits_2024_million.toFixed(1)) : 0,
      foreignMillion: s.foreign_visits_2024_million !== null ? Number(s.foreign_visits_2024_million.toFixed(2)) : 0,
      dtvShare: s.domestic_share_2024_pct,
      ftvShare: s.foreign_share_2024_pct,
    }));

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer>
        <BarChart data={chartData} margin={{ top: 10, right: 20, bottom: 25, left: 10 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(110, 231, 183, 0.12)" />
          <XAxis
            dataKey="name"
            stroke="#A7F3D0"
            fontSize={11}
            tickLine={false}
            interval={0}
            angle={-18}
            textAnchor="end"
          />
          <YAxis
            stroke="#6EE7B7"
            fontSize={12}
            tickLine={false}
            axisLine={false}
            tickFormatter={(val) => `${val}M`}
          />
          <Tooltip
            content={({ active, payload, label }) => {
              if (active && payload && payload.length) {
                const item = payload[0].payload;
                return (
                  <div className="glass-panel p-3.5 rounded-xl shadow-glass text-xs border border-mintAccent/30">
                    <p className="font-bold text-white mb-1.5 pb-1 border-b border-mintAccent/20">
                      {label} ({item.region} Region)
                    </p>
                    <div className="space-y-1 font-medium">
                      <p className="text-emerald-400">
                        Domestic Visits (DTV): <span className="font-bold text-white">{item.domesticMillion} Million</span> ({item.dtvShare}% share)
                      </p>
                      <p className="text-sky-300">
                        Foreign Visits (FTV): <span className="font-bold text-white">{item.foreignMillion} Million</span> ({item.ftvShare}% share)
                      </p>
                    </div>
                  </div>
                );
              }
              return null;
            }}
          />
          <Legend verticalAlign="top" align="right" wrapperStyle={{ paddingBottom: 12, fontSize: 12, color: '#FFFFFF' }} />
          <Bar
            dataKey="domesticMillion"
            name="Domestic Visits (Million)"
            fill="#10B981"
            radius={[4, 4, 0, 0]}
            maxBarSize={32}
          />
          <Bar
            dataKey="foreignMillion"
            name="Foreign Visits (Million)"
            fill="#38BDF8"
            radius={[4, 4, 0, 0]}
            maxBarSize={32}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
