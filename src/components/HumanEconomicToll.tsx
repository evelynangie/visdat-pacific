import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import { AlertTriangle, TrendingDown, Landmark, Sprout, ShoppingBag, Info } from 'lucide-react';
import { CountryData, ClimateYearData } from '../data';

interface HumanEconomicTollProps {
  selectedCountry: CountryData;
  activeYear: number;
  onYearSelect: (year: number) => void;
}

export default function HumanEconomicToll({ selectedCountry, activeYear, onYearSelect }: HumanEconomicTollProps) {
  // Format data for Recharts
  const chartData = useMemo(() => {
    return selectedCountry.history.map((h) => ({
      ...h,
      "Economic Loss ($M)": h.economicLoss !== null ? parseFloat(h.economicLoss.toFixed(1)) : 0,
      "Affected Population (k people)": h.affectedVictims !== null ? parseFloat(h.affectedVictims.toFixed(1)) : 0,
      "Coconuts (in shell)": h.yieldCoconuts,
      "Pork (with bone)": h.yieldPork,
      "Other Vegetables": h.yieldVegetables,
      "Bananas": h.yieldBananas,
      "Beef & Buffalo": h.yieldBeef,
    }));
  }, [selectedCountry]);

  // Find active year's data
  const currentData = useMemo(() => {
    return selectedCountry.history.find((h) => h.year === activeYear) || selectedCountry.history[0];
  }, [selectedCountry, activeYear]);

  // Find previous year's data to calculate drops
  const previousData = useMemo(() => {
    const idx = selectedCountry.history.findIndex((h) => h.year === activeYear);
    return idx > 0 ? selectedCountry.history[idx - 1] : undefined;
  }, [selectedCountry, activeYear]);

  // Calculate yield drops for highlight
  const yieldDrops = useMemo(() => {
    if (!previousData) return { coconutsDrop: 0, bananasDrop: 0, vegetablesDrop: 0 };
    return {
      coconutsDrop: previousData.yieldCoconuts - currentData.yieldCoconuts,
      bananasDrop: previousData.yieldBananas - currentData.yieldBananas,
      vegetablesDrop: previousData.yieldVegetables - currentData.yieldVegetables,
    };
  }, [currentData, previousData]);

  // Custom tooltips
  const DisasterTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload as ClimateYearData;
      return (
        <div className="bg-slate-950/95 border border-slate-800 p-3 rounded-xl shadow-2xl font-sans text-xs space-y-1.5">
          <p className="font-bold text-slate-200 font-mono">Year {label}</p>
          {data.economicLoss !== null ? (
            <p className="text-rose-400">
              Loss: <span className="font-bold font-mono">${data.economicLoss.toFixed(1)} Million USD</span>
            </p>
          ) : (
            <p className="text-slate-500 italic">Loss: Unavailable (Preprocessed)</p>
          )}
          {data.affectedVictims !== null ? (
            <p className="text-orange-400">
              Affected: <span className="font-bold font-mono">{data.affectedVictims.toFixed(1)}k people</span>
            </p>
          ) : (
            <p className="text-slate-500 italic">Affected: Unavailable</p>
          )}
          {data.event && (
            <div className="mt-1 pt-1 border-t border-slate-800 text-amber-400 text-[10px] font-medium">
              ⚠️ {data.event}
            </div>
          )}
        </div>
      );
    }
    return null;
  };

  const CropTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-950/95 border border-slate-800 p-3 rounded-xl shadow-2xl font-sans text-xs space-y-1">
          <p className="font-bold text-slate-200 font-mono">Year {label}</p>
          {payload.map((entry: any, index: number) => (
            <div key={index} className="flex items-center justify-between space-x-4 text-[11px]">
              <div className="flex items-center space-x-1">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
                <span className="text-slate-400">{entry.name}:</span>
              </div>
              <span className="font-bold font-mono" style={{ color: entry.color }}>
                {entry.value} pt
              </span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Informative Header referencing the Cleaned Datasets */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-xl">
            <Sprout className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs uppercase font-mono font-bold text-slate-400 tracking-wider">
              Cleaned Data Source: impact_cleaned.csv & agriculture_cleaned.csv
            </h4>
            <p className="text-xs text-slate-300">
              This dashboard aligns socio-economic disaster losses with real agricultural production preprocessed in the Pacific.
            </p>
          </div>
        </div>
        <div className="hidden md:block text-xs font-mono text-slate-500 bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800">
          3,895 Row Ecosystem
        </div>
      </div>

      {/* Narrative Alert when there is a disaster event or 2024/2025 condition */}
      {currentData.event && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-rose-500/10 border border-rose-500/20 text-rose-300 rounded-2xl p-4 flex items-start gap-4"
        >
          <div className="p-2.5 bg-rose-500/20 text-rose-400 rounded-xl mt-0.5 shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h4 className="text-sm font-bold font-display text-rose-200">
              Extreme Climate Event Detected: {currentData.event} ({activeYear})
            </h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              This year was marked by an extreme disaster in {selectedCountry.name}. 
              {currentData.affectedVictims !== null ? (
                <span> The human impact recorded <strong className="text-rose-200">{currentData.affectedVictims.toFixed(1)}k people affected</strong> with infrastructure & economic losses estimated at <strong className="text-rose-200">${currentData.economicLoss?.toFixed(1)} Million USD</strong>.</span>
              ) : (
                <span> Real economic impacts for this year are empty/unavailable in the latest preprocessing dataset (visual fallback active).</span>
              )}
            </p>
            {previousData && (yieldDrops.coconutsDrop > 0 || yieldDrops.bananasDrop > 0) && (
              <div className="pt-2 flex flex-wrap gap-4 text-xs font-mono text-rose-400/90">
                {yieldDrops.coconutsDrop > 0 && (
                  <span>📉 Coconut Yield dropped -{yieldDrops.coconutsDrop.toFixed(0)}%</span>
                )}
                {yieldDrops.bananasDrop > 0 && (
                  <span>📉 Banana Yield dropped -{yieldDrops.bananasDrop.toFixed(0)}%</span>
                )}
                {yieldDrops.vegetablesDrop > 0 && (
                  <span>📉 Fresh Vegetable Yield dropped -{yieldDrops.vegetablesDrop.toFixed(0)}%</span>
                )}
              </div>
            )}
          </div>
        </motion.div>
      )}

      {/* Grid of Two Interactive Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Disaster Losses and Victim Toll */}
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 relative flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-base font-semibold font-display text-slate-100 flex items-center gap-2">
                <Landmark className="w-4.5 h-4.5 text-rose-400" />
                Financial Loss & Human Impact
              </h3>
            </div>
            <p className="text-xs text-slate-400 mb-4 leading-relaxed">
              Tracking economic losses (Red bars) vs total affected population (Orange bars). 
              {activeYear >= 2024 && (
                <span className="text-amber-400 font-medium"> Note: Latest year {activeYear} values are not yet available in preprocessing.</span>
              )}
            </p>
          </div>

          <div className="h-64 w-full">
            {activeYear >= 2024 ? (
              <div className="h-full w-full flex flex-col items-center justify-center bg-slate-950/40 rounded-xl border border-dashed border-slate-800 p-4 text-center">
                <Info className="w-8 h-8 text-amber-500/70 mb-2" />
                <span className="text-xs font-semibold text-slate-300">Data for {activeYear} Unavailable</span>
                <span className="text-[10px] text-slate-500 mt-1 max-w-xs">
                  Economic loss and affected population metrics are empty in the preprocessed dataset for this year. Please select a year &lt; 2024 to view historical values.
                </span>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  margin={{ top: 10, right: 10, left: -15, bottom: 0 }}
                  onClick={(e) => {
                    if (e && e.activeLabel) {
                      onYearSelect(Number(e.activeLabel));
                    }
                  }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.5} />
                  <XAxis 
                    dataKey="year" 
                    stroke="#64748b" 
                    fontSize={10}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    yAxisId="left"
                    stroke="#ef4444"
                    fontSize={10}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(val) => `$${val}M`}
                  />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    stroke="#f97316"
                    fontSize={10}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(val) => `${val}k`}
                  />
                  <Tooltip content={<DisasterTooltip />} />
                  <ReferenceLine
                    x={activeYear}
                    stroke="#f43f5e"
                    strokeWidth={2}
                    strokeDasharray="4 4"
                    yAxisId="left"
                  />
                  <Bar
                    yAxisId="left"
                    dataKey="Economic Loss ($M)"
                    fill="#ef4444"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={30}
                    name="Financial Losses"
                  />
                  <Bar
                    yAxisId="right"
                    dataKey="Affected Population (k people)"
                    fill="#f97316"
                    opacity={0.7}
                    radius={[4, 4, 0, 0]}
                    maxBarSize={30}
                    name="Affected Population"
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
          <div className="mt-3 text-center text-[10px] text-slate-500 italic font-mono">
            * Spikes coincide with years of severe cyclones or extreme natural disasters
          </div>
        </div>

        {/* Agricultural Sector Index Trends */}
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 relative">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-semibold font-display text-slate-100 flex items-center gap-2">
                <Sprout className="w-4.5 h-4.5 text-emerald-400" />
                Agricultural Sector Productivity Trends
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Measuring coconut, banana, vegetable, pork, and beef yield indices (1990 = 100 base).
              </p>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={chartData}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                onClick={(e) => {
                  if (e && e.activeLabel) {
                    onYearSelect(Number(e.activeLabel));
                  }
                }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.5} />
                <XAxis 
                  dataKey="year" 
                  stroke="#64748b" 
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#10b981"
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                  domain={[30, 120]}
                  tickFormatter={(val) => `${val}`}
                />
                <Tooltip content={<CropTooltip />} />
                <ReferenceLine
                  x={activeYear}
                  stroke="#f43f5e"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                />
                <Line
                  type="monotone"
                  dataKey="Coconuts (in shell)"
                  stroke="#fb923c"
                  strokeWidth={2}
                  dot={false}
                  name="Coconuts"
                />
                <Line
                  type="monotone"
                  dataKey="Bananas"
                  stroke="#eab308"
                  strokeWidth={2}
                  dot={false}
                  name="Bananas"
                />
                <Line
                  type="monotone"
                  dataKey="Other Vegetables"
                  stroke="#22c55e"
                  strokeWidth={2}
                  dot={false}
                  name="Vegetables"
                />
                <Line
                  type="monotone"
                  dataKey="Pork (with bone)"
                  stroke="#ec4899"
                  strokeWidth={1.5}
                  dot={false}
                  name="Pork"
                />
                <Line
                  type="monotone"
                  dataKey="Beef & Buffalo"
                  stroke="#6366f1"
                  strokeWidth={1.5}
                  dot={false}
                  name="Beef"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 text-center text-[10px] text-slate-500 italic font-mono">
            * Declines in productivity coincide with years of extreme temperature anomalies (Tab 1)
          </div>
        </div>
      </div>

      {/* Analysis Grid */}
      <div className="bg-slate-900/30 border border-slate-800 rounded-2xl p-6">
        <h4 className="text-sm font-bold font-display text-slate-200 mb-4 flex items-center gap-2">
          <TrendingDown className="w-4 h-4 text-rose-400" />
          Storytelling Correlation: Extreme Climate Hits the Dinner Plate
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-slate-400 leading-relaxed">
          <div className="space-y-2 bg-slate-950/40 p-4 rounded-xl border border-slate-800/60">
            <div className="flex items-center gap-2 font-medium text-orange-300">
              <ShoppingBag className="w-4 h-4" />
              <span>Coconuts (in shell)</span>
            </div>
            <p>
              A primary staple and export in the Pacific. Ocean warming and coastal droughts reduced the coconut yield index in {selectedCountry.name} to <span className="text-orange-400 font-semibold font-mono">{currentData.yieldCoconuts}</span> pt in {activeYear}.
            </p>
          </div>
          <div className="space-y-2 bg-slate-950/40 p-4 rounded-xl border border-slate-800/60">
            <div className="flex items-center gap-2 font-medium text-emerald-300">
              <Sprout className="w-4 h-4" />
              <span>Other Vegetables & Bananas</span>
            </div>
            <p>
              Local bananas and fresh vegetables are highly sensitive to saltwater intrusion and coastal floods. Saltwater entering the soil causes massive root damage, reducing the banana index to <span className="text-emerald-400 font-semibold font-mono">{currentData.yieldBananas}</span> pt.
            </p>
          </div>
          <div className="space-y-2 bg-slate-950/40 p-4 rounded-xl border border-slate-800/60">
            <div className="flex items-center gap-2 font-medium text-indigo-300">
              <Sprout className="w-4 h-4" />
              <span>Pork & Beef Yields</span>
            </div>
            <p>
              Livestock requires fresh forage and reliable freshwater. When atoll droughts occur, feed and water supplies plummet, pressing the pork production index to <span className="text-indigo-400 font-semibold font-mono">{currentData.yieldPork}</span> pt.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
