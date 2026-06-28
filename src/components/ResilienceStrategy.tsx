import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LabelList,
  ResponsiveContainer,
} from 'recharts';
import { Shield, Sparkles, AlertTriangle, Zap, ArrowRight, Gauge } from 'lucide-react';
import { PACIFIC_COUNTRIES, CountryData } from '../data';

interface ResilienceStrategyProps {
  selectedCountry: CountryData;
  activeYear: number;
}

export default function ResilienceStrategy({ selectedCountry, activeYear }: ResilienceStrategyProps) {
  // Get active year renewable shares for ALL countries to compare
  const comparativeData = useMemo(() => {
    return PACIFIC_COUNTRIES.map((country) => {
      const yearHistory = country.history.find((h) => h.year === activeYear) || country.history[0];
      return {
        id: country.id,
        name: country.name,
        share: yearHistory.renewableShare,
        source: country.primaryRenewableSource,
        vulnerability: country.vulnerabilityScore,
        resilience: country.resilienceScore,
        isActive: country.id === selectedCountry.id,
      };
    }).sort((a, b) => b.share - a.share);
  }, [selectedCountry, activeYear]);

  // Scatter plot data for the Resilience Matrix
  const scatterData = useMemo(() => {
    return comparativeData.map((item) => ({
      name: item.name,
      x: item.resilience,       // Adaptive Capacity Score (X-axis)
      y: item.vulnerability,    // Climate Vulnerability Score (Y-axis)
      z: item.share,            // Bubble size represents renewable share
      isActive: item.isActive,
    }));
  }, [comparativeData]);

  const CustomScatterTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-slate-950/95 border border-slate-800 p-3 rounded-xl shadow-2xl font-sans text-xs space-y-1">
          <p className="font-bold text-slate-100">{data.name}</p>
          <p className="text-emerald-400">Adaptive Capacity: <span className="font-mono font-bold">{data.x} pt</span></p>
          <p className="text-rose-400">Climate Vulnerability: <span className="font-mono font-bold">{data.y} pt</span></p>
          <p className="text-sky-400">Renewable Energy Share (SDG 7.2.1): <span className="font-mono font-bold">{data.z.toFixed(1)}%</span></p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Comparative SDG Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Comparative List (2/3 width) */}
        <div className="lg:col-span-2 bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold font-display text-slate-100 flex items-center gap-2">
                <Zap className="w-5 h-5 text-emerald-400" />
                Renewable Energy Adoption Matrix (SDG 7.2.1)
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Comparing the clean energy share of national energy consumption in <span className="text-emerald-400 font-bold font-mono">{activeYear}</span>.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {comparativeData.map((item, index) => (
              <div 
                key={item.id}
                className={`p-3 rounded-xl border transition-all duration-300 ${
                  item.isActive 
                    ? 'bg-emerald-500/10 border-emerald-500/40 shadow-[0_0_15px_rgba(16,185,129,0.1)]' 
                    : 'bg-slate-950/40 border-slate-800/60 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-mono text-slate-500 w-5">#{index + 1}</span>
                    <span className="font-semibold text-xs text-slate-200">{item.name}</span>
                    {item.isActive && (
                      <span className="text-[9px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.5 rounded font-medium">
                        Active
                      </span>
                    )}
                  </div>
                  <div className="flex items-baseline space-x-1.5">
                    <span className="text-xs font-mono font-bold text-emerald-400">
                      {item.share.toFixed(1)}%
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono">clean</span>
                  </div>
                </div>
                
                {/* Visual Progress Bar */}
                <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden flex">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${item.share}%` }}
                    transition={{ duration: 0.6, ease: 'easeOut' }}
                    className={`h-full rounded-full ${
                      item.isActive 
                        ? 'bg-gradient-to-r from-emerald-500 to-teal-400' 
                        : 'bg-slate-700'
                    }`}
                  />
                </div>

                <div className="flex justify-between items-center mt-1 text-[10px] text-slate-500">
                  <span>Primary Source: <strong className="text-slate-400 font-normal">{item.source}</strong></span>
                  <span className="font-mono">SDG Target: 100%</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Resilience Index Matrix (1/3 width) */}
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="text-lg font-semibold font-display text-slate-100 flex items-center gap-2">
              <Shield className="w-5 h-5 text-sky-400" />
              Climate Readiness Matrix
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Correlating the <strong>Vulnerability Score (Challenges)</strong> on the vertical axis with the <strong>Adaptive Resilience Score (Adaptive Capacity)</strong> on the horizontal axis.
            </p>

            {/* Matrix Plot Container */}
            <div className="h-60 w-full relative bg-slate-950/80 border border-slate-800/80 rounded-xl p-2 overflow-hidden">
              {/* Quadrant Lines */}
              <div className="absolute inset-0 flex items-center justify-center opacity-10">
                <div className="w-full h-0.5 bg-slate-400" />
                <div className="h-full w-0.5 bg-slate-400 absolute" />
              </div>

              {/* Quadrant Labels */}
              <div className="absolute top-2 left-2 text-[8px] text-rose-500 font-bold uppercase tracking-wider bg-rose-950/20 px-1 rounded">
                High Risk (Atolls)
              </div>
              <div className="absolute top-2 right-2 text-[8px] text-amber-400 font-bold uppercase tracking-wider bg-amber-950/20 px-1 rounded">
                Adaptive Leaders
              </div>
              <div className="absolute bottom-2 right-2 text-[8px] text-emerald-400 font-bold uppercase tracking-wider bg-emerald-950/20 px-1 rounded">
                Moderately Protected
              </div>

              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 15, right: 15, bottom: 5, left: -25 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.3} />
                  <XAxis 
                    type="number" 
                    dataKey="x" 
                    name="Resilience" 
                    domain={[30, 80]} 
                    stroke="#475569"
                    fontSize={8}
                    tickLine={false}
                  />
                  <YAxis 
                    type="number" 
                    dataKey="y" 
                    name="Vulnerability" 
                    domain={[70, 100]} 
                    stroke="#475569"
                    fontSize={8}
                    tickLine={false}
                  />
                  <Tooltip content={<CustomScatterTooltip />} cursor={{ strokeDasharray: '3 3' }} />
                  <Scatter name="Countries" data={scatterData}>
                    {scatterData.map((entry, index) => (
                      <circle
                        key={`cell-${index}`}
                        cx={0}
                        cy={0}
                        r={entry.isActive ? 7 : 5}
                        fill={entry.isActive ? '#10b981' : '#38bdf8'}
                        className={entry.isActive ? 'animate-pulse' : ''}
                        style={{ filter: entry.isActive ? 'drop-shadow(0 0 6px #10b981)' : 'none' }}
                      />
                    ))}
                    <LabelList 
                      dataKey="name" 
                      position="top" 
                      style={{ fill: '#94a3b8', fontSize: 7, fontFamily: 'JetBrains Mono', fontWeight: 'bold' }} 
                    />
                  </Scatter>
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-800/80 space-y-2.5 text-xs">
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Vulnerability of {selectedCountry.name}</span>
              <span className="text-rose-400 font-mono font-bold">{selectedCountry.vulnerabilityScore}/100</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Adaptive Capacity</span>
              <span className="text-emerald-400 font-mono font-bold">{selectedCountry.resilienceScore}/100</span>
            </div>
          </div>
        </div>
      </div>

      {/* Narrative Resilience Case Study */}
      <div className="bg-gradient-to-r from-emerald-950/20 to-slate-900/40 border border-emerald-900/30 rounded-2xl p-6">
        <div className="flex flex-col md:flex-row gap-6 items-center">
          <div className="p-4 bg-emerald-500/10 text-emerald-400 rounded-2xl">
            <Gauge className="w-10 h-10" />
          </div>
          <div className="space-y-2 flex-1">
            <h4 className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
              <span>Resilience Case Study: Energy Transition in {selectedCountry.name}</span>
              <Sparkles className="w-4 h-4 text-emerald-400" />
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Despite facing a high climate vulnerability score of <strong className="text-rose-300">{selectedCountry.vulnerabilityScore} points</strong>, {selectedCountry.name} is determined to break its dependence on imported fossil fuels. By deploying <strong className="text-emerald-300 font-medium">{selectedCountry.primaryRenewableSource}</strong> infrastructure, the clean energy adoption rate has reached <strong className="text-emerald-400 font-mono">{comparativeData.find(c => c.isActive)?.share.toFixed(1)}%</strong> as of {activeYear}.
            </p>
            <p className="text-xs text-slate-400 leading-relaxed">
              This resilience strategy not only reduces carbon emissions, but also strengthens localized microgrids to remain operational when extreme cyclones disrupt marine fossil fuel supply routes.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
