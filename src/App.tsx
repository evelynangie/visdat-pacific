import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Play, 
  Pause, 
  Globe, 
  Calendar, 
  MapPin, 
  Users, 
  AlertTriangle, 
  RefreshCw, 
  Info, 
  BookOpen,
  Compass,
  TrendingUp,
  Shield,
  HelpCircle
} from 'lucide-react';

import { PACIFIC_COUNTRIES, CountryData } from './data';
import KpiCards from './components/KpiCards';
import ClimateSignals from './components/ClimateSignals';
import HumanEconomicToll from './components/HumanEconomicToll';
import ResilienceStrategy from './components/ResilienceStrategy';

export default function App() {
  const [selectedCountryId, setSelectedCountryId] = useState<string>('samoa');
  const [selectedYear, setSelectedYear] = useState<number>(2023);
  const [activeTab, setActiveTab] = useState<'signals' | 'toll' | 'resilience'>('signals');
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  // Find selected country object
  const selectedCountry = useMemo(() => {
    return PACIFIC_COUNTRIES.find((c) => c.id === selectedCountryId) || PACIFIC_COUNTRIES[0];
  }, [selectedCountryId]);

  // Find active year data
  const activeYearData = useMemo(() => {
    return selectedCountry.history.find((h) => h.year === selectedYear) || selectedCountry.history[0];
  }, [selectedCountry, selectedYear]);

  // Find previous year data for KPI comparison
  const previousYearData = useMemo(() => {
    return selectedCountry.history.find((h) => h.year === selectedYear - 1);
  }, [selectedCountry, selectedYear]);

  // Extract all recorded events for the timeline
  const disasterEvents = useMemo(() => {
    return selectedCountry.history.filter((h) => h.event !== undefined);
  }, [selectedCountry]);

  // Handle auto-playing year slider
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isPlaying) {
      interval = setInterval(() => {
        setSelectedYear((prevYear) => {
          if (prevYear >= 2025) {
            return 1990; // loop back to start
          }
          return prevYear + 1;
        });
      }, 1500);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPlaying]);

  // Reset play state if user interacts manually
  const handleYearChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setIsPlaying(false);
    setSelectedYear(Number(e.target.value));
  };

  const togglePlayback = () => {
    setIsPlaying(!isPlaying);
  };

  const handleCountryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedCountryId(e.target.value);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
      {/* HEADER SECTION */}
      <header className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="text-2xl font-black font-display tracking-wider bg-gradient-to-r from-sky-400 via-teal-400 to-orange-400 bg-clip-text text-transparent">
              VAKASTRA
            </span>
            <span className="text-[10px] uppercase font-mono font-bold tracking-widest bg-sky-500/10 text-sky-300 px-2 py-0.5 rounded border border-sky-500/20">
              Pacific Hub
            </span>
          </div>
          <h1 className="text-xl font-bold font-display text-slate-100 mt-1">
            Pacific Climate & Resilience Dashboard
          </h1>
          <p className="text-xs text-slate-400 mt-0.5 max-w-xl">
            Navigating the future of Pacific islands through climate metrics, socio-economic impacts, and green energy resilience strategy visualizations.
          </p>
        </div>

        {/* Selected Country Metadata Overview */}
        <div className="bg-slate-900/50 border border-slate-800 rounded-2xl px-4 py-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
          <div className="flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-sky-400" />
            <div className="flex flex-col">
              <span className="text-[10px] text-slate-500 font-mono uppercase">Capital</span>
              <span className="text-slate-200 font-medium">{selectedCountry.capital}</span>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <Users className="w-4 h-4 text-teal-400" />
            <div className="flex flex-col">
              <span className="text-[10px] text-slate-500 font-mono uppercase">Population (2025)</span>
              <span className="text-slate-200 font-medium">{selectedCountry.population2025}</span>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 text-rose-400" />
            <div className="flex flex-col">
              <span className="text-[10px] text-slate-500 font-mono uppercase">Vulnerability</span>
              <span className="text-rose-400 font-bold font-mono">{selectedCountry.vulnerabilityScore}/100</span>
            </div>
          </div>
        </div>
      </header>

      {/* GLOBAL CONTROLS PANEL */}
      <section className="bg-slate-900/50 backdrop-blur-md border border-slate-800 rounded-2xl p-5 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          
          {/* Global Country Selector */}
          <div className="md:col-span-4 space-y-2">
            <label htmlFor="country-selector" className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
              <Globe className="w-4 h-4 text-sky-400" />
              1. Select Region / Country
            </label>
            <div className="relative">
              <select
                id="country-selector"
                value={selectedCountryId}
                onChange={handleCountryChange}
                className="w-full h-11 bg-slate-950 border border-slate-800 rounded-xl px-4 pr-10 text-sm font-medium text-slate-200 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition-all appearance-none cursor-pointer"
              >
                {PACIFIC_COUNTRIES.map((country) => (
                  <option key={country.id} value={country.id}>
                    {country.name}
                  </option>
                ))}
              </select>
              <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 text-xs">
                ▼
              </div>
            </div>
          </div>

          {/* Time-Slider with Playback Control */}
          <div className="md:col-span-8 space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="year-slider" className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-orange-400" />
                2. Interactive Timeline (Year)
              </label>
              <div className="flex items-center space-x-2">
                <button
                  onClick={togglePlayback}
                  className={`flex items-center gap-1 px-3 py-1 rounded-lg text-[11px] font-mono font-bold tracking-wide uppercase transition-all duration-300 border h-7 ${
                    isPlaying 
                      ? 'bg-orange-500/15 border-orange-500/40 text-orange-400 hover:bg-orange-500/25' 
                      : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  {isPlaying ? (
                    <>
                      <Pause className="w-3.5 h-3.5 fill-current" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>Auto Play</span>
                    </>
                  )}
                </button>
                <div className="text-xs font-mono font-bold bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800 text-slate-300">
                  {selectedYear}
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <span className="text-[10px] font-mono text-slate-500">1990</span>
              <input
                id="year-slider"
                type="range"
                min="1990"
                max="2025"
                value={selectedYear}
                onChange={handleYearChange}
                className="flex-1 h-2 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-orange-400 focus:outline-none"
              />
              <span className="text-[10px] font-mono text-slate-500">2025</span>
            </div>
          </div>

        </div>

        {/* Profile Description Box */}
        <div className="mt-4 pt-4 border-t border-slate-800/60 flex items-start gap-3">
          <div className="p-1.5 bg-sky-500/10 text-sky-400 rounded-lg mt-0.5 shrink-0">
            <Info className="w-4 h-4" />
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            <strong className="text-slate-200">Region Profile:</strong> {selectedCountry.description}
          </p>
        </div>
      </section>

      {/* KPI METRIC CARDS */}
      <KpiCards 
        selectedCountry={selectedCountry}
        activeYearData={activeYearData}
        previousYearData={previousYearData}
      />

      {/* INTERACTIVE NAVIGATION TABS */}
      <div className="flex space-x-1 border-b border-slate-800 mb-6 bg-slate-900/20 p-1 rounded-xl">
        <button
          onClick={() => setActiveTab('signals')}
          className={`flex-1 py-3 text-xs font-bold font-display rounded-lg transition-all duration-300 flex items-center justify-center gap-2 relative ${
            activeTab === 'signals' 
              ? 'text-sky-400 bg-slate-900/60 shadow-sm border-t border-sky-500/20' 
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/10'
          }`}
        >
          <Compass className="w-4 h-4" />
          <span>Climate Signals (Temp & Sea)</span>
          {activeTab === 'signals' && (
            <motion.div 
              layoutId="active-tab-indicator"
              className="absolute bottom-0 left-4 right-4 h-0.5 bg-sky-400 rounded-full"
            />
          )}
        </button>

        <button
          onClick={() => setActiveTab('toll')}
          className={`flex-1 py-3 text-xs font-bold font-display rounded-lg transition-all duration-300 flex items-center justify-center gap-2 relative ${
            activeTab === 'toll' 
              ? 'text-rose-400 bg-slate-900/60 shadow-sm border-t border-rose-500/20' 
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/10'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>Social & Economic Impact</span>
          {activeTab === 'toll' && (
            <motion.div 
              layoutId="active-tab-indicator"
              className="absolute bottom-0 left-4 right-4 h-0.5 bg-rose-400 rounded-full"
            />
          )}
        </button>

        <button
          onClick={() => setActiveTab('resilience')}
          className={`flex-1 py-3 text-xs font-bold font-display rounded-lg transition-all duration-300 flex items-center justify-center gap-2 relative ${
            activeTab === 'resilience' 
              ? 'text-emerald-400 bg-slate-900/60 shadow-sm border-t border-emerald-500/20' 
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/10'
          }`}
        >
          <Shield className="w-4 h-4" />
          <span>Resilience Strategy (SDG)</span>
          {activeTab === 'resilience' && (
            <motion.div 
              layoutId="active-tab-indicator"
              className="absolute bottom-0 left-4 right-4 h-0.5 bg-emerald-400 rounded-full"
            />
          )}
        </button>
      </div>

      {/* ACTIVE TAB VISUALIZATION PORT */}
      <main className="mb-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${activeTab}-${selectedCountryId}`}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.3 }}
          >
            {activeTab === 'signals' && (
              <ClimateSignals 
                selectedCountry={selectedCountry}
                activeYear={selectedYear}
                onYearSelect={setSelectedYear}
              />
            )}
            {activeTab === 'toll' && (
              <HumanEconomicToll 
                selectedCountry={selectedCountry}
                activeYear={selectedYear}
                onYearSelect={setSelectedYear}
              />
            )}
            {activeTab === 'resilience' && (
              <ResilienceStrategy 
                selectedCountry={selectedCountry}
                activeYear={selectedYear}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* STORYTELLING TIMELINE: Recorded disaster events for this country */}
      {disasterEvents.length > 0 && (
        <section className="bg-slate-900/25 border border-slate-800/80 rounded-2xl p-6 mb-8">
          <h3 className="text-sm font-bold font-display text-slate-200 mb-4 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-orange-400" />
            Chronology of Historical Extreme Events in {selectedCountry.name}
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {disasterEvents.map((eventYear) => (
              <button
                key={eventYear.year}
                onClick={() => {
                  setSelectedYear(eventYear.year);
                  setIsPlaying(false);
                }}
                className={`p-3 rounded-xl border text-left transition-all duration-300 ${
                  selectedYear === eventYear.year
                    ? 'bg-rose-500/10 border-rose-500/40'
                    : 'bg-slate-950/40 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex justify-between items-center mb-1">
                  <span className="text-[10px] font-mono text-slate-500">Year</span>
                  <span className={`text-xs font-mono font-bold ${selectedYear === eventYear.year ? 'text-rose-400' : 'text-slate-300'}`}>
                    {eventYear.year}
                  </span>
                </div>
                <p className="text-[11px] font-medium text-slate-200 line-clamp-1">
                  {eventYear.event}
                </p>
                <p className="text-[9px] text-slate-500 mt-0.5 italic">
                  Click to explore
                </p>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* TEAM SECTION & FOOTER */}
      <section className="mt-12 pt-8 border-t border-slate-800/80">
        <h4 className="text-center text-xs font-bold font-display text-slate-400 tracking-wider uppercase mb-6">
          Research & Development Team
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl mx-auto mb-8">
          <div className="bg-slate-900/30 border border-slate-800/50 rounded-xl p-4 text-center">
            <div className="w-10 h-10 bg-sky-500/10 text-sky-400 rounded-full flex items-center justify-center font-bold font-display mx-auto mb-2 text-sm">
              T1
            </div>
            <h5 className="text-xs font-bold text-slate-200">[Team Member 1]</h5>
            <p className="text-[10px] text-slate-500 font-mono mt-0.5">Lead Climatologist</p>
          </div>
          <div className="bg-slate-900/30 border border-slate-800/50 rounded-xl p-4 text-center">
            <div className="w-10 h-10 bg-teal-500/10 text-teal-400 rounded-full flex items-center justify-center font-bold font-display mx-auto mb-2 text-sm">
              T2
            </div>
            <h5 className="text-xs font-bold text-slate-200">[Team Member 2]</h5>
            <p className="text-[10px] text-slate-500 font-mono mt-0.5">Data Engineer</p>
          </div>
          <div className="bg-slate-900/30 border border-slate-800/50 rounded-xl p-4 text-center">
            <div className="w-10 h-10 bg-orange-500/10 text-orange-400 rounded-full flex items-center justify-center font-bold font-display mx-auto mb-2 text-sm">
              T3
            </div>
            <h5 className="text-xs font-bold text-slate-200">[Team Member 3]</h5>
            <p className="text-[10px] text-slate-500 font-mono mt-0.5">Resilience Architect</p>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="text-center text-[10px] text-slate-600 font-mono py-6 border-t border-slate-900">
        VAKASTRA: Pacific Climate & Resilience Dashboard © 2026 • Connecting climate metrics and human stories.
      </footer>
    </div>
  );
}
