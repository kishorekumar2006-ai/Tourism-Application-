import React from 'react';
import { Download, FileSpreadsheet, FileText, Printer, Database } from 'lucide-react';
import { Card, CardContent } from '../common/Card';
import { Button } from '../common/Button';

export type ExportDatasetKey =
  | 'state_visits'
  | 'annual_trends'
  | 'monthly_seasonality'
  | 'forecasts'
  | 'destination_comparison'
  | 'environmental_audit'
  | 'integrated_summary';

interface ExportReportToolbarProps {
  selectedDataset: ExportDatasetKey;
  onSelectDataset: (ds: ExportDatasetKey) => void;
  onExportCsv: () => Promise<void>;
  onExportExcel: () => Promise<void>;
  onExportPdf: () => Promise<void>;
  onPrintPreview: () => void;
  exportingState: string | null;
}

export const ExportReportToolbar: React.FC<ExportReportToolbarProps> = ({
  selectedDataset,
  onSelectDataset,
  onExportCsv,
  onExportExcel,
  onExportPdf,
  onPrintPreview,
  exportingState,
}) => {
  return (
    <Card className="border border-emerald-500/30 bg-gradient-to-r from-[#031F1B]/95 via-[#042F2A]/90 to-[#031F1B]/95 print:hidden">
      <CardContent className="p-4 flex flex-col 2xl:flex-row 2xl:items-center justify-between gap-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 min-w-0">
          <div className="flex items-center gap-2 text-xs font-bold text-white shrink-0">
            <Database className="w-4 h-4 text-[#6EE7B7]" />
            <span>Export Dataset Scope:</span>
          </div>
          <select
            aria-label="Select dataset table to export"
            value={selectedDataset}
            onChange={(e) => onSelectDataset(e.target.value as ExportDatasetKey)}
            className="w-full sm:w-96 min-w-0 px-3 py-2 rounded-xl bg-[#031F1B] border border-white/20 text-xs text-white focus:outline-none focus:border-emerald-400"
          >
            <option value="state_visits">State / UT Tourism Visits (Filtered 2023–2024)</option>
            <option value="annual_trends">Longitudinal Annual Series (Visits, Arrivals, FEE)</option>
            <option value="monthly_seasonality">Monthly Seasonality (FTA & Revenue 2019/2023/2024)</option>
            <option value="forecasts">Forecasting Projections & 80%/95% Bounds (2025–2027)</option>
            <option value="destination_comparison">Destination Comparison Matrix (State + ASI + Weather + AQ)</option>
            <option value="environmental_audit">Environmental Sustainability Data Gap Audit</option>
            <option value="integrated_summary">Integrated Executive KPI Summary</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Button
            variant="secondary"
            size="sm"
            onClick={onExportCsv}
            isLoading={exportingState === 'csv'}
            icon={<Download className="w-3.5 h-3.5" />}
          >
            Export Filtered CSV
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={onExportExcel}
            isLoading={exportingState === 'excel'}
            icon={<FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />}
          >
            Export Excel (.xlsx)
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={onExportPdf}
            isLoading={exportingState === 'pdf'}
            icon={<FileText className="w-3.5 h-3.5" />}
          >
            Generate PDF Report
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={onPrintPreview}
            icon={<Printer className="w-3.5 h-3.5" />}
          >
            Print View
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
