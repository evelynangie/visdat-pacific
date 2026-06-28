import React from 'react';
import { motion } from 'motion/react';
import { Thermometer, Waves, DollarSign, Users, Sparkles, AlertTriangle } from 'lucide-react';
import { CountryData, ClimateYearData } from '../data';

interface KpiCardsProps {
  selectedCountry: CountryData;
  activeYearData: ClimateYearData;
  previousYearData?: ClimateYearData;
}

export default function KpiCards({ selectedCountry, activeYearData, previousYearData }: KpiCardsProps) {
  // Calculate helpers
  const tempDiff = previousYearData
    ? (activeYearData.surfaceTempAnomaly - previousYearData.surfaceTempAnomaly).toFixed(2)
    : null;
  const tempIsRising = tempDiff ? parseFloat(tempDiff) > 0 : false;

  const seaDiff = previousYearData
    ? (activeYearData.seaLevelRise - previousYearData.seaLevelRise).toFixed(1)
    : null;

  return (
    <div id="kpi-section" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {/* KPI 1: Temperature Anomaly */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.05 }}
        className="bg-slate-900/60 backdrop-blur-md border border-slate-800 rounded-2xl p-5 relative overflow-hidden"
      >
        <div className="absolute right-0 top-0 w-24 h-24 bg-coral-500/5 rounded-full blur-2xl" />
        <div className="flex items-center justify-between mb-3">
          <span className="text-slate-400 text-xs font-medium tracking-wide uppercase">Surface Temp Anomaly</span>
          <div className="p-2.5 bg-orange-500/10 text-orange-400 rounded-xl">
            <Thermometer className="w-5 h-5" />
          </div>
        </div>
        <div className="flex items-baseline space-x-2">
          <span className="text-3xl font-bold font-mono text-orange-400">
            +{activeYearData.surfaceTempAnomaly.toFixed(2)}°C
          </span>
          <span className="text-xs text-slate-400">vs Baseline</span>
        </div>
        <div className="mt-3 flex items-center space-x-1.5 text-xs">
          {tempDiff && parseFloat(tempDiff) !== 0 ? (
            <span className={tempIsRising ? "text-rose-400 font-semibold" : "text-emerald-400 font-semibold"}>
              {tempIsRising ? '↑' : '↓'} {Math.abs(parseFloat(tempDiff))}°C
            </span>
          ) : (
            <span className="text-slate-500">-</span>
          )}
          <span className="text-slate-500">from previous year</span>
        </div>
      </motion.div>

      {/* KPI 2: Sea Level Rise */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1 }}
        className="bg-slate-900/60 backdrop-blur-md border border-slate-800 rounded-2xl p-5 relative overflow-hidden"
      >
        <div className="absolute right-0 top-0 w-24 h-24 bg-blue-500/5 rounded-full blur-2xl" />
        <div className="flex items-center justify-between mb-3">
          <span className="text-slate-400 text-xs font-medium tracking-wide uppercase">Sea Level Rise</span>
          <div className="p-2.5 bg-sky-500/10 text-sky-400 rounded-xl">
            <Waves className="w-5 h-5" />
          </div>
        </div>
        <div className="flex items-baseline space-x-2">
          <span className="text-3xl font-bold font-mono text-sky-400">
            +{activeYearData.seaLevelRise.toFixed(1)} <span className="text-lg">mm</span>
          </span>
          <span className="text-xs text-slate-400">since 1990</span>
        </div>
        <div className="mt-3 flex items-center space-x-1.5 text-xs">
          {seaDiff && parseFloat(seaDiff) !== 0 ? (
            <span className="text-rose-400 font-semibold">
              ↑ {seaDiff} mm
            </span>
          ) : (
            <span className="text-slate-500">-</span>
          )}
          <span className="text-slate-500">annual increase</span>
        </div>
      </motion.div>

      {/* KPI 3: Economic Losses */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.15 }}
        className="bg-slate-900/60 backdrop-blur-md border border-slate-800 rounded-2xl p-5 relative overflow-hidden"
      >
        <div className="absolute right-0 top-0 w-24 h-24 bg-rose-500/5 rounded-full blur-2xl" />
        <div className="flex items-center justify-between mb-3">
          <span className="text-slate-400 text-xs font-medium tracking-wide uppercase">Socio-Economic Impact</span>
          <div className="p-2.5 bg-rose-500/10 text-rose-400 rounded-xl">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>
        <div className="flex flex-col space-y-1">
          <div className="flex items-baseline space-x-2">
            {activeYearData.economicLoss !== null ? (
              <span className="text-2xl font-bold font-mono text-rose-400">
                ${activeYearData.economicLoss >= 1000 
                  ? `${(activeYearData.economicLoss / 1000).toFixed(2)}B` 
                  : `${activeYearData.economicLoss.toFixed(1)}M`}
              </span>
            ) : (
              <span className="text-base font-semibold text-slate-500 italic bg-slate-950/40 px-2 py-0.5 rounded border border-slate-800/60">
                Unavailable (Preprocessed)
              </span>
            )}
            <span className="text-xs text-slate-400">({activeYearData.year})</span>
          </div>
          <div className="text-[10px] text-slate-500 flex items-center gap-1">
            <span>Affected:</span>
            {activeYearData.affectedVictims !== null ? (
              <span className="text-orange-400 font-bold font-mono">
                {activeYearData.affectedVictims.toFixed(1)}k people
              </span>
            ) : (
              <span className="text-slate-500 font-medium">N/A</span>
            )}
          </div>
        </div>
        <div className="mt-3 flex items-center space-x-1.5 text-xs">
          {activeYearData.event ? (
            <span className="text-rose-400 font-semibold flex items-center gap-1 bg-rose-500/10 px-1.5 py-0.5 rounded text-[11px] truncate">
              <AlertTriangle className="w-3.5 h-3.5" /> {activeYearData.event}
            </span>
          ) : (
            <span className="text-emerald-400 font-semibold text-[11px] flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Stable Conditions
            </span>
          )}
        </div>
      </motion.div>

      {/* KPI 4: Renewable Share / SDG 7.2.1 */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.2 }}
        className="bg-slate-900/60 backdrop-blur-md border border-slate-800 rounded-2xl p-5 relative overflow-hidden"
      >
        <div className="absolute right-0 top-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-2xl" />
        <div className="flex items-center justify-between mb-3">
          <span className="text-slate-400 text-xs font-medium tracking-wide uppercase">Renewable Energy Share</span>
          <div className="p-2.5 bg-emerald-500/10 text-emerald-400 rounded-xl">
            <Sparkles className="w-5 h-5" />
          </div>
        </div>
        <div className="flex items-baseline space-x-2">
          <span className="text-3xl font-bold font-mono text-emerald-400">
            {activeYearData.renewableShare.toFixed(1)}%
          </span>
          <span className="text-xs text-slate-400">of energy mix</span>
        </div>
        <div className="mt-3 text-xs text-slate-400 truncate">
          Primary source: <span className="text-emerald-300 font-medium">{selectedCountry.primaryRenewableSource}</span>
        </div>
      </motion.div>
    </div>
  );
}
