import React from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { AnnualVisitorTrendItem } from '../../services/api';
import { EmptyState } from '../common/EmptyState';
import { TrendingUp } from 'lucide-react';

interface AnnualArrivalsChartProps {
  data?: AnnualVisitorTrendItem[];
  height?: number;
}

export const AnnualArrivalsChart: React.FC<AnnualArrivalsChartProps> = ({ data, height = 320 }) => {
  if (!data || data.length === 0) {
    return (
      <EmptyState
        title="No Annual Trend Data Available"
        description="Connect to R backend service to visualize empirical longitudinal arrivals and visits."
        icon={<TrendingUp className="w-6 h-6 text-mintAccent" />}
      />
    );
  }

  // Filter to continuous series (2011 to 2024)
  const chartData = data
    .filter((d) => d.year >= 2011)
    .map((d) => ({
      year: String(d.year),
      dtvBillion: d.dtv !== null ? Number((d.dtv / 1e9).toFixed(2)) : null,
      ftvMillion: d.ftv !== null ? Number((d.ftv / 1e6).toFixed(2)) : null,
      ftaMillion: d.fta_million !== null ? Number(d.fta_million.toFixed(2)) : null,
      dtvGrowth: d.dtv_growth_pct,
      ftvGrowth: d.ftv_growth_pct,
      ftaGrowth: d.fta_growth_pct,
    }));

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer>
        <ComposedChart
          data={chartData}
          margin={{ top: 10, right: 20, bottom: 20, left: 10 }}
        >
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(110, 231, 183, 0.12)" />
          <XAxis
            dataKey="year"
            stroke="#6EE7B7"
            fontSize={12}
            tickLine={false}
            axisLine={{ stroke: 'rgba(110, 231, 183, 0.25)' }}
          />
          <YAxis
            yAxisId="left"
            stroke="#6EE7B7"
            fontSize={12}
            tickLine={false}
            axisLine={false}
            tickFormatter={(val) => `${val}B`}
          />
          <YAxis
            yAxisId="right"
            orientation="right"
            stroke="#38BDF8"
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
                    <p className="font-bold text-white mb-2 pb-1 border-b border-mintAccent/20">
                      Observation Year: {label}
                    </p>
                    <div className="space-y-1.5 font-medium">
                      <p className="text-emerald-400 flex items-center justify-between gap-4">
                        <span>Domestic Visits (DTV):</span>
                        <span className="font-bold text-white">
                          {item.dtvBillion !== null ? `${item.dtvBillion} Billion` : '—'}
                        </span>
                      </p>
                      <p className="text-sky-300 flex items-center justify-between gap-4">
                        <span>Foreign Visits (FTV):</span>
                        <span className="font-bold text-white">
                          {item.ftvMillion !== null ? `${item.ftvMillion} Million` : '—'}
                        </span>
                      </p>
                      <p className="text-amber-300 flex items-center justify-between gap-4">
                        <span>Port Arrivals (FTA):</span>
                        <span className="font-bold text-white">
                          {item.ftaMillion !== null ? `${item.ftaMillion} Million` : '—'}
                        </span>
                      </p>
                    </div>
                  </div>
                );
              }
              return null;
            }}
          />
          <Legend
            verticalAlign="top"
            align="right"
            wrapperStyle={{ paddingBottom: 14, fontSize: 12, color: '#FFFFFF' }}
          />
          <Bar
            yAxisId="left"
            dataKey="dtvBillion"
            name="Domestic Visits (Billion)"
            fill="#10B981"
            radius={[4, 4, 0, 0]}
            maxBarSize={32}
          />
          <Line
            yAxisId="right"
            type="monotone"
            dataKey="ftvMillion"
            name="Foreign Visits (Million)"
            stroke="#38BDF8"
            strokeWidth={2.5}
            dot={{ r: 3, fill: '#38BDF8', stroke: '#022C22', strokeWidth: 1.5 }}
          />
          <Line
            yAxisId="right"
            type="monotone"
            dataKey="ftaMillion"
            name="Immigration Arrivals (Million FTA)"
            stroke="#FBBF24"
            strokeWidth={2}
            strokeDasharray="4 4"
            dot={{ r: 3, fill: '#FBBF24', stroke: '#022C22', strokeWidth: 1.5 }}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
};
