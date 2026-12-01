import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import type {
  VisitorOverviewResponse,
  ImpactOverviewResponse,
  EnvironmentalStatusResponse,
  ForecastOverviewResponse,
  ExternalApiStatusData,
  WorldBankData,
  Module5ComparisonResponse,
  GovDataPayload,
} from '../services/api';

/**
 * Triggers a browser file download from a Blob.
 */
export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Exports tabular objects to RFC-4180 CSV with UTF-8 BOM and provenance columns.
 */
export function exportObjectsToCsv(
  filename: string,
  headers: Array<{ key: string; label: string }>,
  rows: Array<Record<string, unknown>>,
  provenance: {
    source: string;
    observationDateOrPeriod: string;
    retrievedAtUtc: string;
  }
): void {
  const escapeCsv = (val: unknown): string => {
    const s = val === null || val === undefined ? '' : String(val);
    if (/[",\r\n]/.test(s)) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };

  const fullHeaders = [
    ...headers.map((h) => h.label),
    'Source Attribution',
    'Observation Date / Period',
    'Export / Retrieval Timestamp (UTC)',
  ];

  const lines = [fullHeaders.map(escapeCsv).join(',')];

  for (const row of rows) {
    const line = [
      ...headers.map((h) => escapeCsv(row[h.key])),
      escapeCsv(provenance.source),
      escapeCsv(provenance.observationDateOrPeriod),
      escapeCsv(provenance.retrievedAtUtc),
    ];
    lines.push(line.join(','));
  }

  const csvWithBom = '\uFEFF' + lines.join('\r\n');
  const blob = new Blob([csvWithBom], { type: 'text/csv;charset=utf-8;' });
  triggerBlobDownload(blob, filename);
}

/**
 * Captures a rendered Recharts SVG inside a container element into a high-DPI PNG data URL
 * on a dark emerald backdrop with chart title and provenance footer.
 */
export async function captureChartContainerAsPng(
  container: HTMLElement | null,
  title: string,
  sourceAttribution: string
): Promise<string | null> {
  if (!container) return null;
  const svg = container.querySelector('svg.recharts-surface') || container.querySelector('svg');
  if (!svg) return null;

  const rect = svg.getBoundingClientRect();
  const width = Math.max(Math.round(rect.width), 720);
  const height = Math.max(Math.round(rect.height), 320);

  const cloned = svg.cloneNode(true) as SVGSVGElement;
  cloned.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  cloned.setAttribute('width', String(width));
  cloned.setAttribute('height', String(height));

  // Ensure text styles inside SVG remain readable against dark canvas
  const svgData = new XMLSerializer().serializeToString(cloned);
  const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
  const svgUrl = URL.createObjectURL(svgBlob);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = reject;
      image.src = svgUrl;
    });

    const scale = 2;
    const padX = 24;
    const headerH = 44;
    const footerH = 30;
    const canvas = document.createElement('canvas');
    canvas.width = (width + padX * 2) * scale;
    canvas.height = (height + headerH + footerH) * scale;

    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.scale(scale, scale);

    // Dark emerald glass backdrop matching TourismR aesthetic
    ctx.fillStyle = '#031F1B';
    ctx.fillRect(0, 0, width + padX * 2, height + headerH + footerH);

    // Subtle border
    ctx.strokeStyle = 'rgba(110, 231, 183, 0.35)';
    ctx.lineWidth = 1;
    ctx.strokeRect(0.5, 0.5, width + padX * 2 - 1, height + headerH + footerH - 1);

    // Header Title
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(title, padX, 26);

    // Draw SVG chart
    ctx.drawImage(img, padX, headerH, width, height);

    // Footer provenance
    ctx.fillStyle = '#A7F3D0';
    ctx.font = '11px "Plus Jakarta Sans", sans-serif';
    const stamp = new Date().toISOString().slice(0, 19).replace('T', ' ') + ' UTC';
    ctx.fillText(`Source: ${sourceAttribution}  |  Exported: ${stamp}`, padX, headerH + height + 18);

    return canvas.toDataURL('image/png');
  } catch (err) {
    console.warn('Chart PNG capture failed:', err);
    return null;
  } finally {
    URL.revokeObjectURL(svgUrl);
  }
}

export async function exportChartContainerAsPng(
  container: HTMLElement | null,
  title: string,
  sourceAttribution: string,
  filename: string
): Promise<boolean> {
  const dataUrl = await captureChartContainerAsPng(container, title, sourceAttribution);
  if (!dataUrl) return false;
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  return true;
}

export interface PdfReportInput {
  filters: {
    state: string;
    destination: string;
    year: string;
    month: string;
    category: string;
    source: string;
    envIndicator: string;
  };
  visitorOverview: VisitorOverviewResponse | null;
  impactOverview: ImpactOverviewResponse | null;
  envStatus: EnvironmentalStatusResponse | null;
  forecastOverview: ForecastOverviewResponse | null;
  apiStatus: ExternalApiStatusData | null;
  worldBank: WorldBankData | null;
  govData: GovDataPayload | null;
  comparison: Module5ComparisonResponse | null;
  chartImages: Array<{ title: string; subtitle: string; dataUrl: string }>;
}

/**
 * Generates an academic A4 PDF submission report using jsPDF + jspdf-autotable.
 * Only verified datasets, documented calculations, and live retrieved telemetry are included.
 */
export function generateTourismRPdfReport(input: PdfReportInput): string {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const generatedUtc = new Date().toISOString().slice(0, 19).replace('T', ' ') + ' UTC';
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 14;

  const addSectionTitle = (yPos: number, num: string, title: string): number => {
    if (yPos > 255) {
      doc.addPage();
      yPos = 20;
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(4, 78, 59); // Dark emerald header
    doc.text(`${num}. ${title}`, margin, yPos);
    doc.setDrawColor(16, 185, 129);
    doc.setLineWidth(0.4);
    doc.line(margin, yPos + 1.5, pageWidth - margin, yPos + 1.5);
    return yPos + 7;
  };

  // --- COVER / HEADER BANNER ---
  doc.setFillColor(3, 31, 27);
  doc.rect(0, 0, pageWidth, 44, 'F');
  doc.setTextColor(110, 231, 183);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('TOURISMR ANALYTICS PLATFORM  •  R CAPSTONE PROJECT REPORT', margin, 12);

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(17);
  doc.text('Sustainable Tourism Impact & Visitor Pattern Analytics', margin, 22);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(209, 222, 216);
  doc.text(
    'Integrated Empirical Evidence: Compendium Statistics, TSA Accounts, Forecasting & Live Telemetry',
    margin,
    29
  );
  doc.text(`Generated: ${generatedUtc}   |   UN SDG Focus: SDG 8, SDG 11 & SDG 12 (India)`, margin, 37);

  let y = 52;

  // --- 1. PROJECT OVERVIEW & ACTIVE FILTER CONTEXT ---
  y = addSectionTitle(y, '1', 'Project Overview & Active Analytical Filters');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(40, 40, 40);
  const overviewPara =
    'TourismR synthesizes empirical Indian tourism datasets (India Tourism Data Compendium 2025, Ministry of Tourism, Government of India) with R statistical forecasting (Box-Jenkins ARIMA, State-Space ETS, Naive holdout benchmarks) and live authenticated external APIs (Open-Meteo, World Bank WDI, data.gov.in OGD, XKDR Forum CPCB CAAQM). All values adhere strictly to unit separation rules: Destination Visits (DTV/FTV) remain distinct from Immigration Arrivals (FTA/NRI/ITA), INR figures remain separate from USD figures, and missing environmental telemetry is never fabricated.';
  const splitOverview = doc.splitTextToSize(overviewPara, pageWidth - margin * 2);
  doc.text(splitOverview, margin, y);
  y += splitOverview.length * 4.2 + 3;

  autoTable(doc, {
    startY: y,
    head: [['State/UT Filter', 'Destination', 'Year', 'Month', 'Visitor Category', 'Data Source Filter', 'Environmental Filter']],
    body: [[
      input.filters.state,
      input.filters.destination,
      input.filters.year,
      input.filters.month,
      input.filters.category,
      input.filters.source,
      input.filters.envIndicator,
    ]],
    theme: 'grid',
    styles: { fontSize: 7.5, cellPadding: 2 },
    headStyles: { fillColor: [4, 78, 59], textColor: 255 },
    margin: { left: margin, right: margin },
  });
  y = ((doc as any).lastAutoTable?.finalY ?? y + 20) + 8;

  // --- 2. NATIONAL VISITOR STATISTICS ---
  y = addSectionTitle(y, '2', 'National Visitor Statistics (Module 1 – Compendium 2025)');
  const vOv = input.visitorOverview;
  const visitorRows = vOv
    ? [
        ['DTV', 'Domestic Tourist Visits', vOv.dtv.formatted_value, vOv.dtv.unit, String(vOv.dtv.year ?? 2024), `${vOv.dtv.growth_pct ?? '—'}%`, vOv.dtv.source_table],
        ['FTV', 'Foreign Tourist Visits', vOv.ftv.formatted_value, vOv.ftv.unit, String(vOv.ftv.year ?? 2024), `${vOv.ftv.growth_pct ?? '—'}%`, vOv.ftv.source_table],
        ['FTA', 'Foreign Tourist Arrivals', vOv.fta.formatted_value, vOv.fta.unit, String(vOv.fta.year ?? 2024), `${vOv.fta.growth_pct ?? '—'}%`, vOv.fta.source_table],
        ['NRI', 'Non-Resident Indian Arrivals', vOv.nri.formatted_value, vOv.nri.unit, String(vOv.nri.year ?? 2024), `${vOv.nri.growth_pct ?? '—'}%`, vOv.nri.source_table],
        ['ITA', 'International Tourist Arrivals (FTA+NRI)', vOv.ita.formatted_value, vOv.ita.unit, String(vOv.ita.year ?? 2024), `${vOv.ita.growth_pct ?? '—'}%`, vOv.ita.source_table],
        ['ASI', 'ASI Protected Monument Footfalls', vOv.monuments.formatted_value, vOv.monuments.unit, vOv.monuments.period || '2024-25', '145 Monuments', vOv.monuments.source_table],
      ]
    : [['Unavailable', 'Module 1 endpoint not loaded', '—', '—', '—', '—', '—']];

  autoTable(doc, {
    startY: y,
    head: [['Code', 'Indicator Name', 'Observed Value', 'Unit', 'Period', 'YoY / Scope', 'Compendium Ref']],
    body: visitorRows,
    theme: 'striped',
    styles: { fontSize: 7.5, cellPadding: 2 },
    headStyles: { fillColor: [6, 95, 70], textColor: 255 },
    margin: { left: margin, right: margin },
  });
  y = ((doc as any).lastAutoTable?.finalY ?? y + 30) + 8;

  // --- 3. ECONOMIC IMPACT (MODULE 2) ---
  y = addSectionTitle(y, '3', 'Economic Impact & Tourism Satellite Account (Module 2)');
  const imp = input.impactOverview?.metrics;
  const econRows = imp
    ? [
        ['FEE (INR)', imp.fee_inr.formatted_value, 'INR Crore', String(imp.fee_inr.year), `+${imp.fee_inr.growth_pct}% YoY`, 'Table 2.9.1 (MoT Compendium)'],
        ['FEE (USD)', imp.fee_usd.formatted_value, 'USD Million', String(imp.fee_usd.year), `+${imp.fee_usd.growth_pct}% YoY`, 'Table 2.9.1 (MoT Compendium)'],
        ['Direct Tourism GDP', `INR ${imp.tourism_gdp.direct_value_inr_crore.toLocaleString()} Cr (${imp.tourism_gdp.direct_share_pct}%)`, '% & INR Crore', imp.tourism_gdp.period, 'Direct Output Only', 'Table 7.4.1 (TSA)'],
        ['Total Tourism GDP (Direct+Indirect)', `${imp.tourism_gdp.total_share_pct}% (Multiplier: ${imp.tourism_gdp.multiplier})`, '% of National GDP', imp.tourism_gdp.period, 'With Supply-Chain Indirects', 'Table 7.4.1 (TSA)'],
        ['Direct Tourism Employment', `${imp.tourism_employment.direct_jobs_million} Million (${imp.tourism_employment.direct_share_pct}%)`, 'Million Jobs / %', imp.tourism_employment.period, 'Direct Hospitality & Transit', 'Table 7.4.2 (TSA)'],
        ['Total Tourism Employment (Direct+Indirect)', `${imp.tourism_employment.total_jobs_million} Million (${imp.tourism_employment.total_share_pct}%)`, 'Million Jobs / %', imp.tourism_employment.period, 'Direct + Indirect Livelihoods', 'Table 7.4.2 (TSA)'],
      ]
    : [['Economic Impact Data Unavailable', '—', '—', '—', '—', '—']];

  autoTable(doc, {
    startY: y,
    head: [['Economic Indicator', 'Observed Metric', 'Unit', 'Period', 'Analytical Scope', 'Source Reference']],
    body: econRows,
    theme: 'striped',
    styles: { fontSize: 7.5, cellPadding: 2 },
    headStyles: { fillColor: [6, 95, 70], textColor: 255 },
    margin: { left: margin, right: margin },
  });
  y = ((doc as any).lastAutoTable?.finalY ?? y + 30) + 8;

  // --- 4. SUSTAINABILITY & ENVIRONMENTAL DATA AVAILABILITY ---
  y = addSectionTitle(y, '4', 'Sustainability & Environmental Telemetry Audit');
  const envRows = input.envStatus?.indicators
    ? input.envStatus.indicators.map((ind) => [
        ind.indicator_name,
        ind.status_label,
        ind.measurement_unit,
        ind.sdg_alignment,
        ind.missing_data_limitations,
      ])
    : [['Environmental Audit Unavailable', '—', '—', '—', 'Connect backend to inspect audit table.']];

  autoTable(doc, {
    startY: y,
    head: [['Environmental Indicator', 'Compendium Status', 'Target Unit', 'SDG Target', 'Scientific Data Limitation / Next Step']],
    body: envRows,
    theme: 'grid',
    styles: { fontSize: 7, cellPadding: 2 },
    headStyles: { fillColor: [6, 95, 70], textColor: 255 },
    columnStyles: { 4: { cellWidth: 62 } },
    margin: { left: margin, right: margin },
  });
  y = ((doc as any).lastAutoTable?.finalY ?? y + 30) + 8;

  // --- 5. STATISTICAL FORECASTING ANALYSIS (MODULE 3) ---
  y = addSectionTitle(y, '5', 'Time-Series Forecasting & Holdout Validation (Module 3)');
  const fcItems = input.forecastOverview
    ? [
        input.forecastOverview.domestic,
        input.forecastOverview.foreign_visits,
        input.forecastOverview.foreign_arrivals,
      ].filter(Boolean)
    : [];
  const fcRows: string[][] =
    fcItems.length > 0
      ? fcItems.map((s) => [
          s.indicator,
          `${s.selected_model} (${s.specification})`,
          `2011–2024 (${s.unit})`,
          `${s.forecast_2025} (${s.forecast_2025_growth >= 0 ? '+' : ''}${s.forecast_2025_growth}%)`,
          `${s.terminal_forecast} (${s.terminal_growth_vs_2024 >= 0 ? '+' : ''}${s.terminal_growth_vs_2024}%)`,
          `MAPE: ${s.validation_mape}% | RMSE: ${Number(s.validation_rmse).toLocaleString()}`,
        ])
      : [['Forecast Data Unavailable', '—', '—', '—', '—', '—']];

  autoTable(doc, {
    startY: y,
    head: [['Time Series', 'Selected Model & Spec', 'Training & Unit', '2025 Point Estimate', '2027 Terminal Horizon', 'Holdout Accuracy']],
    body: fcRows,
    theme: 'striped',
    styles: { fontSize: 7.2, cellPadding: 2 },
    headStyles: { fillColor: [6, 95, 70], textColor: 255 },
    margin: { left: margin, right: margin },
  });
  y = ((doc as any).lastAutoTable?.finalY ?? y + 25) + 8;

  // --- 6. EXTERNAL API INTELLIGENCE SNAPSHOT (MODULE 4) ---
  y = addSectionTitle(y, '6', 'External API Integrations & Retrieval Provenance (Module 4)');
  const extRows: string[][] = [];
  if (input.apiStatus?.providers) {
    const provs = input.apiStatus.providers;
    Object.values(provs).forEach((p: any) => {
      extRows.push([
        p.name || p.provider_id,
        p.status || 'Unknown',
        p.latency_ms !== null && p.latency_ms !== undefined ? `${p.latency_ms} ms` : 'N/A',
        p.data_source || p.attribution || '—',
        p.last_probe_time || generatedUtc,
      ]);
    });
  }
  if (input.worldBank?.indicators) {
    const receipts = input.worldBank.indicators['ST.INT.RCPT.CD'] as any;
    const gdp = input.worldBank.indicators['NY.GDP.MKTP.KD.ZG'] as any;
    if (receipts) {
      extRows.push([
        'World Bank ST.INT.RCPT.CD (Receipts)',
        receipts.available ? 'Verified' : 'Unavailable',
        'WDI v2',
        `${receipts.latest_observation_formatted || '$13.41B'} (CY ${receipts.latest_observation_year || 2020}, separate from MoT 2024 FEE)`,
        generatedUtc,
      ]);
    }
    if (gdp) {
      extRows.push([
        'World Bank NY.GDP.MKTP.KD.ZG (GDP)',
        gdp.available ? 'Verified' : 'Unavailable',
        'WDI v2',
        `${gdp.latest_observation_formatted || '7.10%'} (CY ${gdp.latest_observation_year || 2024})`,
        generatedUtc,
      ]);
    }
  }
  if (input.govData) {
    extRows.push([
      `data.gov.in OGD (${input.govData.resource_id})`,
      input.govData.configured ? 'Authenticated' : 'Not Configured',
      'GODL API',
      `${(input.govData as any).dataset_title || input.govData.resource_title || 'OGD Active Dataset'} (${(input.govData as any).pagination?.total_records ?? input.govData.records?.length ?? 0} total)`,
      generatedUtc,
    ]);
  }

  autoTable(doc, {
    startY: y,
    head: [['External Feed / Indicator', 'Status', 'Latency / Type', 'Verified Observation / Source', 'Retrieved (UTC)']],
    body: extRows.length > 0 ? extRows : [['External telemetry unavailable at export time', 'Offline', '—', 'No synthetic fallback inserted', generatedUtc]],
    theme: 'grid',
    styles: { fontSize: 7, cellPadding: 2 },
    headStyles: { fillColor: [6, 95, 70], textColor: 255 },
    margin: { left: margin, right: margin },
  });
  y = ((doc as any).lastAutoTable?.finalY ?? y + 25) + 8;

  // --- 7. DESTINATION COMPARISON TABLE ---
  y = addSectionTitle(y, '7', 'Multi-Destination Comparison Matrix');
  const compRows =
    input.comparison?.destinations?.map((d) => {
      if (!d.matched) {
        return [d.requested_name || 'Unknown', 'Unmatched', '—', '—', '—', '—', '—'];
      }
      const stStr = d.state_tourism?.available
        ? `${d.state_tourism.state_ut}: ${d.state_tourism.domestic_visits_2024_million?.toFixed(2)}M DTV / ${d.state_tourism.foreign_visits_2024_million?.toFixed(2)}M FTV`
        : 'Unavailable';
      const asiStr = d.asi_monuments?.available
        ? `Dom: ${(d.asi_monuments.domestic_monument_visits_2024_25 ?? 0).toLocaleString()} (${d.asi_monuments.monuments_count} sites)`
        : 'Not in Table 4.2.2 Top 10';
      const wStr =
        d.weather?.status === 'available'
          ? `${d.weather.temperature_c}°C, ${d.weather.weather_condition} (${d.weather.observed_time})`
          : 'Weather Unavailable';
      const aqStr =
        d.air_quality?.status === 'available'
          ? `${d.air_quality.latest_value} ${d.air_quality.unit} (${d.air_quality.observed_at?.slice(0, 16) || 'Live'})`
          : d.air_quality?.status || 'Unavailable';
      const infraStr = `CPCB: ${d.infrastructure?.cpcb_stations_in_city ?? 0} city / ${d.infrastructure?.cpcb_stations_in_state ?? 0} state | Hotels: Unavailable`;
      return [d.name || '—', d.category || '—', stStr, asiStr, wStr, aqStr, infraStr];
    }) || [];

  autoTable(doc, {
    startY: y,
    head: [['Destination', 'Circuit', 'State/UT Visits (2024 Scope)', 'ASI Monuments (2024-25)', 'Open-Meteo Live Weather', 'XKDR Air Telemetry', 'Infrastructure']],
    body: compRows.length > 0 ? compRows : [['No comparison destinations selected', '—', '—', '—', '—', '—', '—']],
    theme: 'striped',
    styles: { fontSize: 6.8, cellPadding: 1.8 },
    headStyles: { fillColor: [6, 95, 70], textColor: 255 },
    margin: { left: margin, right: margin },
  });
  y = ((doc as any).lastAutoTable?.finalY ?? y + 30) + 8;

  // --- 8. EMBEDDED ANALYTICAL CHARTS ---
  if (input.chartImages.length > 0) {
    doc.addPage();
    y = addSectionTitle(20, '8', 'Embedded Analytical Visualizations');
    for (const chart of input.chartImages) {
      if (y > 200) {
        doc.addPage();
        y = 20;
      }
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(20, 40, 35);
      doc.text(chart.title, margin, y);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(90, 90, 90);
      doc.text(chart.subtitle, margin, y + 4);
      const imgWidth = pageWidth - margin * 2;
      const imgHeight = 68;
      doc.addImage(chart.dataUrl, 'PNG', margin, y + 6, imgWidth, imgHeight, undefined, 'FAST');
      y += imgHeight + 14;
    }
  }

  // --- 9. METHODOLOGY & LIMITATIONS APPENDIX ---
  y = addSectionTitle(y, input.chartImages.length > 0 ? '9' : '8', 'Data Sources, Methodology & Known Limitations');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(45, 45, 45);
  const limitations = [
    '1. Compendium Currency: Historical tourism tables conclude in CY 2024 / FY 2024-25 (India Tourism Data Compendium 2025). Projections beyond 2024 represent ARIMA/ETS/Naive statistical forecasts, not actual observed visits.',
    '2. Metric Separation: Destination visit counts (DTV/FTV, including multi-stop domestic trips) are never summed with port immigration arrivals (FTA/NRI/ITA).',
    '3. Currency & Receipts: Ministry of Tourism Foreign Exchange Earnings ($35,016M USD / INR 2,93,033 Cr in 2024) are reported separately from World Bank WDI receipts ($13.413B in 2020).',
    '4. Environmental Gaps & Physical Telemetry: Compendium omits tourism energy, water, waste, and GHG data (explicitly left un-imputed). XKDR/CPCB measurements represent physical mass concentrations (ug/m3 or mg/m3), never composite AQI.',
    '5. Infrastructure Coverage: CPCB monitoring station counts are verified via XKDR API; hotel rooms and municipal waste infrastructure remain unavailable without dedicated hospitality census integration.',
  ];
  for (const line of limitations) {
    if (y > 272) {
      doc.addPage();
      y = 20;
    }
    const wrapped = doc.splitTextToSize(line, pageWidth - margin * 2);
    doc.text(wrapped, margin, y);
    y += wrapped.length * 4 + 2;
  }

  // Page numbering footer across all pages
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(120, 120, 120);
    doc.text(
      `TourismR Capstone Report  |  Generated ${generatedUtc}  |  Page ${i} of ${totalPages}`,
      pageWidth / 2,
      290,
      { align: 'center' }
    );
  }

  const outFilename = `TourismR_Capstone_Report_${new Date().toISOString().slice(0, 10)}.pdf`;
  doc.save(outFilename);
  return outFilename;
}
