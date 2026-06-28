import React from 'react';
import { motion } from 'motion/react';
import {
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
import { Thermometer, Waves, HelpCircle, ArrowUpRight, Compass } from 'lucide-react';
import { CountryData, ClimateYearData } from '../data';

interface ClimateSignalsProps {
  selectedCountry: CountryData;
  activeYear: number;
  onYearSelect: (year: number) => void;
}

export default function ClimateSignals({ selectedCountry, activeYear, onYearSelect }: ClimateSignalsProps) {
  // Format data for Recharts
  const chartData = selectedCountry.history.map((h) => ({
    ...h,
    "SST Anomaly (°C)": parseFloat(h.sstAnomaly.toFixed(2)),
    "Sea Level Rise (mm)": parseFloat(h.seaLevelRise.toFixed(1)),
    "Surface Temp Anomaly (°C)": parseFloat(h.surfaceTempAnomaly.toFixed(2)),
  }));

  // Find active year's specific items
  const currentData = selectedCountry.history.find((h) => h.year === activeYear) || selectedCountry.history[0];

  // Custom tooltip for Recharts
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload as ClimateYearData;
      return (
        <div className="bg-slate-950/95 border border-slate-800 p-3 rounded-xl shadow-2xl font-sans text-xs space-y-1.5">
          <p className="font-bold text-slate-200 font-mono">Year {label}</p>
          {payload.map((entry: any, index: number) => (
            <div key={index} className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
              <span className="text-slate-400">{entry.name}:</span>
              <span className="font-bold font-mono" style={{ color: entry.color }}>
                {entry.value} {entry.name.includes('Rise') ? 'mm' : '°C'}
              </span>
            </div>
          ))}
          {data.event && (
            <div className="mt-2 pt-1.5 border-t border-slate-800 text-[10px] text-rose-400 font-medium">
              ⚠️ {data.event}
            </div>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Overview & Dual Axis Line Chart Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart Panel (2/3 width) */}
        <div className="lg:col-span-2 bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 relative">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-3">
            <div>
              <h3 className="text-lg font-semibold font-display text-slate-100 flex items-center gap-2">
                <Compass className="w-5 h-5 text-sky-400" />
                Sea Surface Temp vs Sea Level Rise
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Visualizing the direct correlation between ocean warming and sea level rise.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 text-xs">
              <div className="flex items-center space-x-1.5 bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800">
                <span className="w-2.5 h-2.5 rounded-full bg-orange-400" />
                <span className="text-slate-300">SST Anomaly</span>
              </div>
              <div className="flex items-center space-x-1.5 bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800">
                <span className="w-2.5 h-2.5 rounded-full bg-sky-400" />
                <span className="text-slate-300">Sea Level Rise</span>
              </div>
            </div>
          </div>

          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={chartData}
                margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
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
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  dy={10}
                />
                {/* Left Y Axis for SST Anomaly */}
                <YAxis
                  yAxisId="left"
                  stroke="#fb923c"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(val) => `+${val}°C`}
                  dx={-5}
                />
                {/* Right Y Axis for Sea Level Rise */}
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  stroke="#38bdf8"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(val) => `${val}mm`}
                  dx={5}
                />
                <Tooltip content={<CustomTooltip />} />
                
                {/* Highlight line for the selected activeYear */}
                <ReferenceLine
                  x={activeYear}
                  stroke="#f43f5e"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                  yAxisId="left"
                  label={{ 
                    value: `Year ${activeYear}`, 
                    position: 'top', 
                    fill: '#f43f5e', 
                    fontSize: 10,
                    fontWeight: 'bold',
                    fontFamily: 'JetBrains Mono'
                  }}
                />

                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="SST Anomaly (°C)"
                  stroke="#fb923c"
                  strokeWidth={3}
                  dot={{ r: 1 }}
                  activeDot={{ r: 6, strokeWidth: 0 }}
                  name="SST Anomaly"
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="Sea Level Rise (mm)"
                  stroke="#38bdf8"
                  strokeWidth={3}
                  dot={{ r: 1 }}
                  activeDot={{ r: 6, strokeWidth: 0 }}
                  name="Sea Level Rise"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 text-center text-[11px] text-slate-500 italic font-mono">
            * Click on any point on the chart to select that year
          </div>
        </div>

        {/* Narrative & Insights Panel */}
        <div className="space-y-6">
          {/* Storytelling box */}
          <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 relative overflow-hidden flex flex-col justify-between h-full">
            <div className="absolute top-0 right-0 p-4 opacity-5">
              <Waves className="w-32 h-32 text-orange-400" />
            </div>
            
            <div className="space-y-4">
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-1 bg-sky-500/10 text-sky-400 rounded-md inline-block">
                Ecosystem Physics Link
              </span>
              <h4 className="text-base font-semibold font-display text-slate-200">
                How are Ocean Temp & Sea Level Connected?
              </h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                In the Tropical Pacific region, warming <strong className="text-orange-300">Sea Surface Temperature (SST)</strong> triggers water's thermal expansion. Water molecules expand and occupy more volume, driving significant <strong className="text-sky-300 font-medium">Sea Level Rise</strong>.
              </p>
              <p className="text-xs text-slate-400 leading-relaxed">
                This process is exacerbated by melting polar glaciers and ice sheets. The cumulative sea level rise in {selectedCountry.name} has currently reached <span className="text-sky-300 font-mono font-semibold">+{currentData.seaLevelRise.toFixed(1)} mm</span> in {activeYear}, inundating low-lying coastlines.
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-800/80 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">Regional Anomaly Ratio</span>
                <span className="text-slate-200 font-mono font-semibold">
                  {(currentData.seaLevelRise / (currentData.sstAnomaly || 0.1)).toFixed(1)} mm/°C
                </span>
              </div>
              <div className="w-full bg-slate-950 rounded-full h-1.5 overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-orange-400 to-sky-400 h-full rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, (currentData.seaLevelRise / 200) * 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Surface Temp vs Marine Heatwaves Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Surface Temp Anomaly */}
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 flex flex-col md:flex-row items-center gap-6">
          <div className="p-4 bg-orange-500/10 text-orange-400 rounded-2xl">
            <Thermometer className="w-8 h-8" />
          </div>
          <div className="space-y-1.5 flex-1">
            <span className="text-[10px] font-mono text-orange-400 uppercase tracking-wider">Source: climate_signals_cleaned.csv (Atmospheric)</span>
            <h4 className="text-sm font-semibold text-slate-200">
              Land Surface Temp Anomaly ({activeYear})
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Global land surface temperature has warmed by <span className="text-orange-400 font-semibold font-mono">+{currentData.surfaceTempAnomaly.toFixed(2)}°C</span> relative to the baseline. This drives faster soil evaporation, compounding local drought issues.
            </p>
          </div>
        </div>

        {/* Marine Temp Anomaly */}
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 flex flex-col md:flex-row items-center gap-6">
          <div className="p-4 bg-sky-500/10 text-sky-400 rounded-2xl">
            <Waves className="w-8 h-8" />
          </div>
          <div className="space-y-1.5 flex-1">
            <span className="text-[10px] font-mono text-sky-400 uppercase tracking-wider">Source: climate_signals_cleaned.csv (Marine)</span>
            <h4 className="text-sm font-semibold text-slate-200">
              Upper Ocean Layer Conditions ({activeYear})
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Upper ocean temperatures have warmed by <span className="text-sky-400 font-semibold font-mono">+{currentData.sstAnomaly.toFixed(2)}°C</span>. Prolonged anomalies above +1.0°C trigger severe coral bleaching, destroying the natural breakwaters of islands.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
