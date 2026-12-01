import React, { useState } from 'react';
import {
  BookOpen,
  Terminal,
  Layers,
  Database,
  Filter,
  BarChart2,
  TrendingUp,
  Leaf,
  Brain,
  Sliders,
  Copy,
  Check,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import { Card, CardHeader, CardContent } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { useToast } from '../hooks/useToast';
import { METHODOLOGY_PHASES } from '../constants/academic';

export const Methodology: React.FC = () => {
  const { addToast } = useToast();
  const [copiedStep, setCopiedStep] = useState<number | null>(null);

  const handleCopyCode = (step: number, code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedStep(step);
    addToast('Illustrative Code Copied', 'Illustrative R code snippet copied to clipboard.', 'success');
    setTimeout(() => setCopiedStep(null), 2500);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-mintAccent/20">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <Badge variant="emerald" size="sm" icon={<Sparkles className="w-3.5 h-3.5 text-mintAccent" />}>
              Research Architecture
            </Badge>
            <span className="text-xs text-mintAccent/75">R Programming Capstone Framework</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Scientific & Statistical Methodology
          </h1>
          <p className="text-xs sm:text-sm text-mintAccent/85 mt-1">
            An eight-stage econometric and time-series modeling blueprint designed for reproducible Indian tourism analytics.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="emerald" size="md">
            Operational R Statistical Pipeline
          </Badge>
        </div>
      </div>

      {/* Methodological Notice */}
      <div className="p-4 rounded-2xl glass-panel border border-mintAccent/30 flex items-start gap-3 text-xs text-white shadow-glass">
        <AlertCircle className="w-5 h-5 text-mintAccent shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-bold text-mintAccent">
            Methodological Architecture: Reproducible R + Plumber Implementation
          </p>
          <p className="text-white/85 leading-relaxed">
            The eight-stage statistical specifications below document the live R analytical workflows executed inside <code>backend-r/R/</code> (utilizing <code>readr</code>, <code>dplyr</code>, <code>forecast</code>, <code>plumber</code>, <code>httr</code>, and <code>writexl</code>) and served dynamically to the React frontend.
          </p>
        </div>
      </div>

      {/* Methodology Pipeline Quick Overview Flow */}
      <Card className="p-5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-mintAccent mb-3.5">
          End-to-End Analytical Workflow Pipeline (8 Phases)
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
          {METHODOLOGY_PHASES.map((p) => (
            <div
              key={p.step}
              className="p-3 rounded-xl bg-forest-900/60 border border-mintAccent/20 text-center shadow-sm"
            >
              <span className="w-7 h-7 rounded-full bg-emerald-500/30 text-mintAccent font-black text-xs inline-flex items-center justify-center mb-1.5 border border-mintAccent/40">
                {p.step}
              </span>
              <p className="text-[11px] font-bold text-white line-clamp-1">
                {p.title.split(' ')[0]} {p.title.split(' ')[1] || ''}
              </p>
            </div>
          ))}
        </div>
      </Card>

      {/* Detailed Stage-by-Stage Breakdown */}
      <div className="space-y-5">
        {METHODOLOGY_PHASES.map((phase) => (
          <Card key={phase.step} className="overflow-hidden">
            <div className="p-5 border-b border-mintAccent/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 bg-forest-900/40">
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 text-white flex items-center justify-center font-bold text-base shadow-glass shrink-0 border border-mintAccent/30">
                  {phase.step}
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-white">
                    Phase {phase.step}: {phase.title}
                  </h3>
                  <p className="text-xs text-mintAccent/80 mt-0.5">
                    {phase.description}
                  </p>
                </div>
              </div>

              {/* R Packages */}
              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                <span className="text-[11px] font-semibold text-mintAccent/75 mr-1">R Packages:</span>
                {phase.rPackages.map((pkg) => (
                  <span
                    key={pkg}
                    className="font-mono text-[11px] px-2.5 py-0.5 rounded-full glass-pill text-mintAccent font-semibold"
                  >
                    {pkg}
                  </span>
                ))}
              </div>
            </div>

            <CardContent className="p-5 space-y-4">
              <div className="text-xs text-white/90 leading-relaxed">
                <strong className="text-white font-bold">Planned Purpose: </strong>
                {phase.details}
              </div>

              {/* Illustrative R Code Snippet Block */}
              <div className="rounded-xl overflow-hidden border border-mintAccent/25 bg-forest-deep/90 text-white">
                <div className="px-4 py-2.5 bg-forest-950/80 border-b border-mintAccent/20 flex items-center justify-between text-xs font-mono text-mintAccent/80">
                  <div className="flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-mintAccent" />
                    <span>Illustrative R Specification (Step {phase.step})</span>
                  </div>
                  <button
                    onClick={() => handleCopyCode(phase.step, phase.codeSnippet)}
                    className="flex items-center gap-1.5 text-mintAccent hover:text-white transition-colors"
                    title="Copy code"
                  >
                    {copiedStep === phase.step ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-mintAccent" />
                        <span className="text-mintAccent text-[10px] font-bold">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span className="text-[10px] font-bold">Copy</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="p-4 font-mono text-xs overflow-x-auto text-mintAccent leading-relaxed">
                  <code>{phase.codeSnippet}</code>
                </pre>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};
