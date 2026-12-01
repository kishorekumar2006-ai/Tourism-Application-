import React, { useState, useEffect } from 'react';
import {
  Database,
  KeyRound,
  ExternalLink,
  Table,
  FileText,
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  ShieldAlert,
} from 'lucide-react';
import { Card, CardHeader } from '../common/Card';
import { Badge } from '../common/Badge';
import { fetchGovData, GovDataPayload, GovDataCatalogItem } from '../../services/api';

export const DataGovExplorerWidget: React.FC = () => {
  const [govData, setGovData] = useState<GovDataPayload | null>(null);
  const [selectedCatalogItem, setSelectedCatalogItem] = useState<GovDataCatalogItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isCurrent = true;
    const loadGov = async () => {
      setLoading(true);
      setError(null);
      const res = await fetchGovData(selectedCatalogItem?.resource_id, 10, 0);
      if (!isCurrent) return;
      if (res && res.success && res.data) {
        setGovData(res.data);
        if (!selectedCatalogItem && res.data.catalog?.length > 0) {
          setSelectedCatalogItem(res.data.catalog[0]);
        }
      } else {
        setError(res?.error || 'Failed to query data.gov.in endpoint.');
      }
      setLoading(false);
    };

    loadGov();
    return () => {
      isCurrent = false;
    };
  }, [selectedCatalogItem?.resource_id]);

  const catalog = govData?.catalog || [];
  const isConfigured = govData?.configured === true;

  // Robust field extraction: derive from fields, field_metadata, or records
  const tableFields: Array<{ id: string; name: string }> = React.useMemo(() => {
    if (govData?.fields && Array.isArray(govData.fields) && govData.fields.length > 0) {
      return govData.fields.map((f: any) => ({
        id: String(f.id || f.name),
        name: String(f.name || f.id),
      }));
    }
    const meta = (govData as any)?.field_metadata;
    if (meta && Array.isArray(meta) && meta.length > 0) {
      return meta.map((f: any) => ({
        id: String(f.id || f.name),
        name: String(f.name || f.id),
      }));
    }
    if (govData?.records && Array.isArray(govData.records) && govData.records.length > 0) {
      return Object.keys(govData.records[0]).map((k) => ({
        id: k,
        name: k.replace(/_/g, ' ').toUpperCase(),
      }));
    }
    return [];
  }, [govData]);

  const recordsCount =
    govData?.records_retrieved ??
    (govData as any)?.pagination?.returned_records ??
    (Array.isArray(govData?.records) ? govData.records.length : 0);

  return (
    <Card className="p-6 space-y-6">
      <CardHeader
        icon={<Database className="w-5 h-5 text-emerald-400" />}
        title="data.gov.in – Open Government Data (OGD) Explorer"
        subtitle="National portal access to official datasets published by the Ministry of Tourism, Govt of India"
        action={
          isConfigured ? (
            <Badge variant="emerald" size="sm" icon={<CheckCircle2 className="w-3 h-3 text-emerald-300" />}>
              API Key Configured
            </Badge>
          ) : (
            <Badge variant="amber" size="sm" icon={<KeyRound className="w-3 h-3 text-amber-300" />}>
              Credential Required
            </Badge>
          )
        }
      />

      {loading ? (
        <div className="p-8 text-center text-mintAccent/60 text-xs animate-pulse">
          Connecting to data.gov.in gateway...
        </div>
      ) : error ? (
        <div className="p-4 rounded-xl bg-rose-950/50 border border-rose-500/40 text-rose-200 text-xs">
          {error}
        </div>
      ) : govData ? (
        <div className="space-y-5">
          {/* Unconfigured Mode Advisory */}
          {!isConfigured && (
            <div className="p-4 rounded-xl bg-amber-950/40 border border-amber-500/40 text-amber-200 text-xs space-y-2">
              <div className="flex items-center gap-2 font-bold text-amber-300">
                <KeyRound className="w-4 h-4 text-amber-400 shrink-0" />
                <span>data.gov.in API Key Required for Live Record Streaming</span>
              </div>
              <p className="leading-relaxed text-[11px] text-amber-200/90">
                The Indian Open Government Data platform requires a registered personal API key to query live JSON records from the resource API. Currently, <code className="text-white bg-amber-950/80 px-1 py-0.5 rounded">DATA_GOV_IN_API_KEY</code> is unconfigured in the R backend environment.
              </p>
              <div className="text-[10px] text-amber-300/80 bg-amber-950/60 p-2.5 rounded-lg border border-amber-600/30 font-mono">
                Setup: Add DATA_GOV_IN_API_KEY="your_api_key_here" to backend-r/.Renviron and restart the R Plumber daemon.
              </div>
            </div>
          )}

          {/* Dataset Catalog Browser */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-white uppercase tracking-wider text-[11px]">
                Verified Tourism Datasets on OGD India:
              </span>
              <span className="text-mintAccent/60 text-[10px]">{catalog.length} verified catalog entries</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {catalog.map((cat) => {
                const isSelected = selectedCatalogItem?.resource_id === cat.resource_id;
                return (
                  <button
                    key={cat.resource_id}
                    onClick={() => setSelectedCatalogItem(cat)}
                    className={`p-3.5 rounded-xl border text-left transition-all flex flex-col justify-between ${
                      isSelected
                        ? 'bg-emerald-950/50 border-emerald-400/60 shadow-xs'
                        : 'bg-forest-950/60 border-forest-800/50 hover:bg-forest-900/60'
                    }`}
                  >
                    <div>
                      <div className="text-[10px] font-mono text-mintAccent/60">
                        {cat.department}
                      </div>
                      <div className="text-xs font-bold text-white mt-1 line-clamp-2">
                        {cat.title}
                      </div>
                      <p className="text-[11px] text-mintAccent/70 mt-1 line-clamp-2">
                        {cat.description || (cat as any).notes || ''}
                      </p>
                    </div>

                    <div className="mt-3 pt-2 border-t border-forest-800/60 flex items-center justify-between text-[10px] text-mintAccent/60 gap-2">
                      <span className="truncate">Period: {cat.updated_date || (cat as any).reporting_period || (cat as any).frequency || 'Live'}</span>
                      <span className="text-emerald-400 font-semibold shrink-0">{cat.license}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Resource Details or Records Table */}
          {isConfigured && govData.records && govData.records.length > 0 ? (
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-white">
                  Live Streamed Records ({recordsCount} retrieved
                  {(govData as any)?.pagination?.total_records
                    ? ` of ${Number((govData as any).pagination.total_records).toLocaleString()} total`
                    : ''})
                </span>
                <span className="text-[10px] text-mintAccent/60">
                  Resource: {govData.resource_id}
                </span>
              </div>
              <div className="overflow-x-auto rounded-xl border border-forest-800/60 bg-forest-950/80">
                <table className="w-full text-left text-xs">
                  <thead className="bg-forest-900/80 text-mintAccent text-[11px] uppercase tracking-wider border-b border-forest-800/60">
                    <tr>
                      {tableFields.map((f) => (
                        <th key={f.id} className="p-2.5 font-bold">
                          {f.name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-forest-800/40 text-mintAccent/90">
                    {govData.records.map((row, idx) => (
                      <tr key={idx} className="hover:bg-forest-900/40">
                        {tableFields.map((f) => {
                          const cell = row[f.id];
                          const text =
                            cell === null || cell === undefined
                              ? '—'
                              : typeof cell === 'object'
                              ? JSON.stringify(cell)
                              : String(cell);
                          return (
                            <td key={f.id} className="p-2.5 font-mono text-[11px]">
                              {text}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-forest-950/60 border border-forest-800/50 text-xs text-mintAccent/70 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-emerald-400" />
                <span>
                  Resource ID: <code className="text-white font-mono">{selectedCatalogItem?.resource_id || govData.resource_id || '—'}</code>
                </span>
              </div>
              <span className="text-[10px] text-mintAccent/50">
                {isConfigured
                  ? 'No records returned for the active query window'
                  : 'Ready to stream once API key is provided'}
              </span>
            </div>
          )}
        </div>
      ) : null}

      <div className="pt-3 border-t border-forest-800/60 flex items-center justify-between text-[11px] text-mintAccent/60">
        <span>License: Government Open Data License (GODL) – India</span>
        <a
          href="https://data.gov.in"
          target="_blank"
          rel="noreferrer"
          className="hover:text-white flex items-center gap-1 transition-colors"
        >
          <span>data.gov.in National Portal</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </Card>
  );
};
