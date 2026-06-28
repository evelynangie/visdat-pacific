import { useEffect, useMemo, useState, type ChangeEvent, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Activity,
  AlertTriangle,
  Droplets,
  Leaf,
  MapPin,
  ShieldCheck,
  Sparkles,
  Waves,
  Zap,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import climateData from '../public/data/climate_signals_cleaned.json';
import impactData from '../public/data/impact_cleaned.json';
import energyData from '../public/data/sdg_energy_cleaned.json';
import agricultureData from '../public/data/agriculture_cleaned.json';
import ecosystemData from '../public/data/ecosystem_dashboard.json';

type TabKey = 'climate' | 'impact' | 'energy';

type ClimateRow = {
  country: string;
  year: number;
  sst_anomaly?: number;
  surface_temp_anomaly?: number;
  sea_level_anomaly?: number;
};

type ImpactRow = {
  country: string;
  year: number;
  economic_loss_usd?: number;
  affected_people?: number;
};

type EnergyRow = {
  country: string;
  year: number;
  renewable_share_pct?: number;
};

type AgricultureRow = {
  country: string;
  year: number;
  value?: number;
  product?: string;
};

type EcosystemRow = {
  country: string;
  year: number;
  sst_anomaly?: number;
  surface_temp_anomaly?: number;
  sea_level_anomaly?: number;
  economic_loss_usd?: number;
  affected_people?: number;
  renewable_share_pct?: number;
  agriculture_value_mean?: number;
  agriculture_value_sum?: number;
  agriculture_products?: string;
};

const climate = climateData as ClimateRow[];
const impact = impactData as ImpactRow[];
const energy = energyData as EnergyRow[];
const agriculture = agricultureData as AgricultureRow[];
const ecosystem = ecosystemData as EcosystemRow[];

const formatNumber = (value: number | undefined) => {
  if (value == null || Number.isNaN(value)) return 'N/A';
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(value);
};

const formatCompactNumber = (value: number | undefined) => {
  if (value == null || Number.isNaN(value)) return 'N/A';
  return new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(value);
};

const formatPercent = (value: number | undefined) => {
  if (value == null || Number.isNaN(value)) return 'N/A';
  return `${value.toFixed(2)}%`;
};

const formatDelta = (current: number | undefined, previous: number | undefined, unit: string) => {
  if (current == null || previous == null || !Number.isFinite(current) || !Number.isFinite(previous)) return 'Data unavailable';
  const delta = current - previous;
  const sign = delta > 0 ? '↑' : delta < 0 ? '↓' : '→';
  return `${sign} ${Math.abs(delta).toFixed(2)} ${unit} from previous year`;
};

const formatCurrencyCompact = (value: number | undefined) => {
  if (value == null || !Number.isFinite(value)) return 'N/A';
  return `$${new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(value)}`;
};

const formatPeopleCompact = (value: number | undefined) => {
  if (value == null || !Number.isFinite(value)) return 'N/A';
  return new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(value);
};

const formatDisplayValue = (value: number | undefined, unit: string) => {
  if (value == null || !Number.isFinite(value)) return 'Data unavailable';
  return `${formatNumber(value)}${unit}`;
};

const buildContinuousSeries = (rows: Array<Record<string, unknown>>, keys: string[]) => {
  const sorted = [...rows]
    .filter((row) => Number.isFinite(Number(row.year)))
    .sort((a, b) => Number(a.year) - Number(b.year));

  if (sorted.length === 0) return [] as Array<Record<string, unknown>>;

  const start = Number(sorted[0].year);
  const end = Number(sorted[sorted.length - 1].year);
  const output: Array<Record<string, unknown>> = [];

  for (let year = start; year <= end; year += 1) {
    const row = sorted.find((record) => Number(record.year) === year);
    const entry: Record<string, unknown> = { year };

    keys.forEach((key) => {
      const currentValue = row ? Number(row[key] ?? NaN) : NaN;
      entry[key] = Number.isFinite(currentValue) ? currentValue : NaN;
    });

    output.push(entry);
  }

  keys.forEach((key) => {
    let lastValue: number | null = null;
    for (let index = 0; index < output.length; index += 1) {
      const raw = output[index][key];
      const numeric = typeof raw === 'number' ? raw : Number(raw);
      if (Number.isFinite(numeric)) {
        lastValue = numeric;
      } else if (lastValue !== null) {
        output[index][key] = lastValue;
      }
    }

    let nextValue: number | null = null;
    for (let index = output.length - 1; index >= 0; index -= 1) {
      const raw = output[index][key];
      const numeric = typeof raw === 'number' ? raw : Number(raw);
      if (Number.isFinite(numeric)) {
        nextValue = numeric;
      } else if (nextValue !== null) {
        output[index][key] = nextValue;
      } else {
        output[index][key] = NaN;
      }
    }
  });

  return output;
};

const getSeriesValue = (rows: Array<Record<string, unknown>>, year: number, key: string) => {
  const match = rows.find((row) => Number(row.year) === year);
  if (!match) return NaN;
  const value = Number(match[key]);
  return Number.isFinite(value) ? value : NaN;
};

const getCountryProfile = (country: string) => {
  const profiles: Record<string, { population: string; vulnerability: string; narrative: string; highlight: string }> = {
    Samoa: {
      population: '209,000',
      vulnerability: '78/100',
      narrative: 'Samoa is highly exposed to tropical cyclones and coastal flooding while advancing resilient energy systems.',
      highlight: 'Coastal resilience with expanding clean energy',
    },
    Fiji: {
      population: '936,000',
      vulnerability: '82/100',
      narrative: 'Fiji combines major coral reef systems, cyclone exposure, and strong adaptation investment in water and energy resilience.',
      highlight: 'Island adaptation hub for the region',
    },
    'Papua New Guinea': {
      population: '10.1M',
      vulnerability: '74/100',
      narrative: 'Papua New Guinea faces seismic and climate stress while balancing a large rural population and adaptation needs.',
      highlight: 'Complex exposure with strong rural adaptation needs',
    },
  };
  return profiles[country] ?? {
    population: '—',
    vulnerability: '—',
    narrative: 'This island nation shows strong climate sensitivity and increasing investment in adaptation and resilience.',
    highlight: 'Regional climate resilience in motion',
  };
};

export default function App() {
  const [selectedCountry, setSelectedCountry] = useState('Samoa');
  const [selectedYear, setSelectedYear] = useState(2023);
  const [activeTab, setActiveTab] = useState<TabKey>('climate');
  const [isPlaying, setIsPlaying] = useState(false);

  const countries = useMemo(() => {
    const names = Array.from(new Set(ecosystem.map((item) => item.country).filter(Boolean))) as string[];
    return ['All', ...names.sort()];
  }, []);

  const selectedProfile = useMemo(() => getCountryProfile(selectedCountry === 'All' ? 'Samoa' : selectedCountry), [selectedCountry]);

  const climateSeries = useMemo(() => {
    const rows = selectedCountry === 'All' ? climate : climate.filter((item) => item.country === selectedCountry);
    const bucket = new Map<number, { year: number; sst_anomaly: number; surface_temp_anomaly: number; sea_level_anomaly: number; count: number }>();

    rows.forEach((item) => {
      const year = Number(item.year);
      if (!Number.isFinite(year)) return;

      const entry = bucket.get(year) ?? { year, sst_anomaly: 0, surface_temp_anomaly: 0, sea_level_anomaly: 0, count: 0 };
      entry.sst_anomaly += Number(item.sst_anomaly ?? 0);
      entry.surface_temp_anomaly += Number(item.surface_temp_anomaly ?? 0);
      entry.sea_level_anomaly += Number(item.sea_level_anomaly ?? 0);
      entry.count += 1;
      bucket.set(year, entry);
    });

    return buildContinuousSeries(
      Array.from(bucket.values()).map((entry) => ({
        year: entry.year,
        sst_anomaly: entry.count > 0 ? entry.sst_anomaly / entry.count : 0,
        surface_temp_anomaly: entry.count > 0 ? entry.surface_temp_anomaly / entry.count : 0,
        sea_level_anomaly: entry.count > 0 ? entry.sea_level_anomaly / entry.count : 0,
      })),
      ['sst_anomaly', 'surface_temp_anomaly', 'sea_level_anomaly'],
    ) as Array<{ year: number; sst_anomaly: number; surface_temp_anomaly: number; sea_level_anomaly: number }>;
  }, [selectedCountry]);

  const impactSeries = useMemo(() => {
    const rows = selectedCountry === 'All' ? impact : impact.filter((item) => item.country === selectedCountry);
    const bucket = new Map<number, { year: number; lossSum: number; lossCount: number; affectedSum: number; affectedCount: number }>();

    rows.forEach((item) => {
      const year = Number(item.year);
      if (!Number.isFinite(year)) return;

      const entry = bucket.get(year) ?? { year, lossSum: 0, lossCount: 0, affectedSum: 0, affectedCount: 0 };
      if (item.economic_loss_usd != null && Number.isFinite(Number(item.economic_loss_usd))) {
        entry.lossSum += Number(item.economic_loss_usd);
        entry.lossCount += 1;
      }
      if (item.affected_people != null && Number.isFinite(Number(item.affected_people))) {
        entry.affectedSum += Number(item.affected_people);
        entry.affectedCount += 1;
      }
      bucket.set(year, entry);
    });

    return Array.from(bucket.values())
      .sort((a, b) => a.year - b.year)
      .map((entry) => ({
        year: entry.year,
        economic_loss_usd: entry.lossCount > 0 ? entry.lossSum / entry.lossCount : NaN,
        affected_people: entry.affectedCount > 0 ? entry.affectedSum / entry.affectedCount : NaN,
      })) as Array<{ year: number; economic_loss_usd: number; affected_people: number }>;
  }, [selectedCountry]);

  const energySeriesRaw = useMemo(() => {
    const rows = selectedCountry === 'All' ? energy : energy.filter((item) => item.country === selectedCountry);
    const bucket = new Map<number, { year: number; renewable_share_pct: number; count: number }>();

    rows.forEach((item) => {
      const year = Number(item.year);
      if (!Number.isFinite(year)) return;

      const entry = bucket.get(year) ?? { year, renewable_share_pct: 0, count: 0 };
      entry.renewable_share_pct += Number(item.renewable_share_pct ?? 0);
      entry.count += 1;
      bucket.set(year, entry);
    });

    return Array.from(bucket.values())
      .sort((a, b) => a.year - b.year)
      .map((entry) => ({
        year: entry.year,
        renewable_share_pct: entry.count > 0 ? entry.renewable_share_pct / entry.count : NaN,
      })) as Array<{ year: number; renewable_share_pct: number }>;
  }, [selectedCountry]);

  const energySeries = useMemo(() => {
    return buildContinuousSeries(
      energySeriesRaw.map((entry) => ({
        year: entry.year,
        renewable_share_pct: entry.renewable_share_pct,
      })),
      ['renewable_share_pct'],
    ) as Array<{ year: number; renewable_share_pct: number }>;
  }, [energySeriesRaw]);

  const agricultureSeries = useMemo(() => {
    const rows = selectedCountry === 'All' ? agriculture : agriculture.filter((item) => item.country === selectedCountry);
    const bucket = new Map<number, { year: number; value: number }>();

    rows.forEach((item) => {
      const year = Number(item.year);
      if (!Number.isFinite(year)) return;

      const entry = bucket.get(year) ?? { year, value: 0 };
      entry.value += Number(item.value ?? 0);
      bucket.set(year, entry);
    });

    return buildContinuousSeries(
      Array.from(bucket.values()).map((entry) => ({ year: entry.year, value: entry.value })),
      ['value'],
    ) as Array<{ year: number; value: number }>;
  }, [selectedCountry]);

  const combinedSeries = useMemo(() => {
    const years = new Set<number>();
    climateSeries.forEach((item) => years.add(Number(item.year)));
    impactSeries.forEach((item) => years.add(Number(item.year)));
    energySeries.forEach((item) => years.add(Number(item.year)));
    agricultureSeries.forEach((item) => years.add(Number(item.year)));

    return Array.from(years)
      .sort((a, b) => a - b)
      .map((year) => ({
        year,
        sst_anomaly: getSeriesValue(climateSeries as Array<Record<string, unknown>>, year, 'sst_anomaly'),
        surface_temp_anomaly: getSeriesValue(climateSeries as Array<Record<string, unknown>>, year, 'surface_temp_anomaly'),
        sea_level_anomaly: getSeriesValue(climateSeries as Array<Record<string, unknown>>, year, 'sea_level_anomaly'),
        economic_loss_usd: getSeriesValue(impactSeries as Array<Record<string, unknown>>, year, 'economic_loss_usd'),
        affected_people: getSeriesValue(impactSeries as Array<Record<string, unknown>>, year, 'affected_people'),
        renewable_share_pct: getSeriesValue(energySeries as Array<Record<string, unknown>>, year, 'renewable_share_pct'),
        agriculture_value: getSeriesValue(agricultureSeries as Array<Record<string, unknown>>, year, 'value'),
      }));
  }, [agricultureSeries, climateSeries, energySeries, impactSeries]);

  const climateTrend = useMemo(() => {
    return climateSeries.map((item) => ({
      year: Number(item.year),
      sst_anomaly: Number(item.sst_anomaly ?? 0),
      sea_level_anomaly: Number(item.sea_level_anomaly ?? 0),
      surface_temp_anomaly: Number(item.surface_temp_anomaly ?? 0),
    }));
  }, [climateSeries]);

  const impactChart = useMemo(() => {
    return impactSeries.map((item) => ({
      year: Number(item.year),
      economic_loss_usd: Number.isFinite(Number(item.economic_loss_usd)) ? Number(item.economic_loss_usd) : null,
      affected_people: Number.isFinite(Number(item.affected_people)) ? Number(item.affected_people) : null,
    }));
  }, [impactSeries]);

  const energyChart = useMemo(() => {
    return energySeries.map((item) => ({
      year: Number(item.year),
      renewable_share_pct: Number(item.renewable_share_pct ?? 0),
    }));
  }, [energySeries]);

  const agricultureChart = useMemo(() => {
    return agricultureSeries.map((item) => ({
      year: Number(item.year),
      value: Number(item.value ?? 0),
    }));
  }, [agricultureSeries]);

  const agricultureProductivityChart = useMemo(() => {
    const rows = selectedCountry === 'All' ? agriculture : agriculture.filter((item) => item.country === selectedCountry);
    const products = ['Coconuts, in shell', 'Bananas', 'Other vegetables, fresh n.e.c.', 'Meat of pig with the bone, fresh or chilled', 'Beef and Buffalo Meat, primary'];
    const years = Array.from(new Set(rows.map((item) => Number(item.year)).filter((year) => Number.isFinite(year)))).sort((a, b) => a - b);

    const baseValues = products.reduce<Record<string, number>>((acc, product) => {
      const productRows = rows.filter((item) => item.product === product && Number(item.year) === 1990);
      const baseRow = productRows[0] ?? rows.filter((item) => item.product === product).sort((a, b) => Number(a.year) - Number(b.year))[0];
      const baseValue = baseRow ? Number(baseRow.value ?? 0) : 0;
      acc[product] = Number.isFinite(baseValue) && baseValue > 0 ? baseValue : 0;
      return acc;
    }, {});

    return years.map((year) => {
      const point: Record<string, number | string> = { year };
      products.forEach((product) => {
        const productRows = rows.filter((item) => item.product === product && Number(item.year) === year);
        const value = productRows.length > 0 ? Number(productRows[0].value ?? 0) : 0;
        const base = baseValues[product];
        point[product] = base > 0 ? (value / base) * 100 : 0;
      });
      return point;
    });
  }, [agriculture, selectedCountry]);

  const timelineYears = useMemo(() => {
    const merged = new Set<number>();
    combinedSeries.forEach((item) => {
      const year = Number(item.year);
      if (Number.isFinite(year)) merged.add(year);
    });
    return Array.from(merged).sort((a, b) => a - b);
  }, [combinedSeries]);

  const latestYear = combinedSeries[combinedSeries.length - 1]?.year ?? 2024;
  const latestPoint = combinedSeries.find((item) => Number(item.year) === latestYear) ?? combinedSeries[combinedSeries.length - 1];
  const selectedYearSafe = timelineYears.includes(selectedYear) ? selectedYear : timelineYears[timelineYears.length - 1] ?? selectedYear;
  const selectedPoint = combinedSeries.find((item) => Number(item.year) === selectedYearSafe) ?? combinedSeries[combinedSeries.length - 1];
  const selectedClimatePoint = climateSeries.find((item) => Number(item.year) === selectedYearSafe);
  const selectedEnergyPoint = energySeriesRaw.find((item) => Number(item.year) === selectedYearSafe);
  const selectedRenewableShare = Number.isFinite(Number(selectedEnergyPoint?.renewable_share_pct ?? NaN)) ? Number(selectedEnergyPoint?.renewable_share_pct) : NaN;
  const selectedImpactPoint = impactSeries.find((item) => Number(item.year) === selectedYearSafe);
  const selectedLoss = Number.isFinite(Number(selectedImpactPoint?.economic_loss_usd ?? NaN)) ? Number(selectedImpactPoint?.economic_loss_usd) : NaN;
  const selectedAffected = Number.isFinite(Number(selectedImpactPoint?.affected_people ?? NaN)) ? Number(selectedImpactPoint?.affected_people) : NaN;
  const selectedAgriculturePoint = agricultureProductivityChart.find((item) => Number(item.year) === selectedYearSafe) ?? agricultureProductivityChart[agricultureProductivityChart.length - 1] ?? { year: selectedYearSafe };
  const selectedSurfaceTemp = Number.isFinite(Number(selectedClimatePoint?.surface_temp_anomaly ?? NaN)) ? Number(selectedClimatePoint?.surface_temp_anomaly) : NaN;
  const selectedSeaLevel = Number.isFinite(Number(selectedClimatePoint?.sea_level_anomaly ?? NaN)) ? Number(selectedClimatePoint?.sea_level_anomaly) : NaN;
  const previousClimateYearPoint = climateSeries.find((item) => Number(item.year) === selectedYearSafe - 1);
  const previousSurfaceTemp = Number.isFinite(Number(previousClimateYearPoint?.surface_temp_anomaly ?? NaN)) ? Number(previousClimateYearPoint?.surface_temp_anomaly) : NaN;
  const previousSeaLevel = Number.isFinite(Number(previousClimateYearPoint?.sea_level_anomaly ?? NaN)) ? Number(previousClimateYearPoint?.sea_level_anomaly) : NaN;

  const impactChartWithSelectedYear = useMemo(() => {
    if (impactChart.some((item) => Number(item.year) === selectedYearSafe)) return impactChart;
    return [...impactChart, { year: selectedYearSafe, economic_loss_usd: null, affected_people: null }].sort((a, b) => Number(a.year) - Number(b.year));
  }, [impactChart, selectedYearSafe]);

  const selectedTempDeltaText = formatDelta(selectedSurfaceTemp, previousSurfaceTemp, '°C');
  const selectedSeaLevelDeltaText = formatDelta(selectedSeaLevel, previousSeaLevel, 'mm');
  const selectedRenewableText = Number.isFinite(selectedRenewableShare)
    ? `Renewable Energy Share ${formatNumber(selectedRenewableShare)}% of energy mix`
    : 'Renewable share data unavailable';
  const selectedImpactSummaryText = Number.isFinite(selectedLoss) || Number.isFinite(selectedAffected)
    ? `Socio-Economic Impact ${Number.isFinite(selectedLoss) ? formatCurrencyCompact(selectedLoss) : 'Loss N/A'} (${selectedYearSafe}) Affected:${Number.isFinite(selectedAffected) ? formatPeopleCompact(selectedAffected) : 'N/A'} people`
    : `Socio-Economic Impact data unavailable for ${selectedYearSafe}.`;

  const formatYieldValue = (value: unknown) => {
    const numeric = Number(value);
    return Number.isFinite(numeric) ? `${Math.round(numeric)} pt in ${selectedYearSafe}` : 'Data unavailable';
  };

  useEffect(() => {
    if (!isPlaying) return;
    const interval = window.setInterval(() => {
      setSelectedYear((prevYear) => {
        if (prevYear >= latestYear) return timelineYears[0] ?? 1990;
        return prevYear + 1;
      });
    }, 1400);
    return () => window.clearInterval(interval);
  }, [isPlaying, latestYear, timelineYears]);

  const anomalyRatio = Number.isFinite(selectedSeaLevel) && Number.isFinite(selectedSurfaceTemp)
    ? (selectedSeaLevel / Math.max(selectedSurfaceTemp, 0.001)).toFixed(1)
    : '—';

  const vulnerabilityScore = useMemo(() => {
    const seaLevel = selectedSeaLevel;
    const sst = selectedSurfaceTemp;
    const loss = Number.isFinite(selectedLoss) ? selectedLoss : 0;
    const affected = Number.isFinite(selectedAffected) ? selectedAffected : 0;
    const renewable = Number.isFinite(selectedRenewableShare) ? selectedRenewableShare : 0;

    const climateRisk = Math.min(100, Math.max(0, 42 + (sst + 0.4) * 9 + Math.min(18, seaLevel * 2.8)));
    const impactPressure = Math.min(100, Math.max(0, 24 + Math.min(24, affected / 12000) * 24 + Math.min(24, loss / 70000000) * 24));
    const resilienceBuffer = Math.min(100, Math.max(0, 100 - renewable * 1.1));

    return Math.round(climateRisk * 0.4 + impactPressure * 0.35 + resilienceBuffer * 0.25);
  }, [selectedSurfaceTemp, selectedSeaLevel, selectedLoss, selectedAffected, selectedRenewableShare]);

  const economicNarrative = useMemo(() => {
    const loss = selectedLoss;
    const affected = selectedAffected;
    if (Number.isFinite(loss) || Number.isFinite(affected)) {
      const lossText = Number.isFinite(loss) ? `${formatCompactNumber(loss)} USD in economic loss` : 'No recorded economic loss data';
      const affectedText = Number.isFinite(affected) ? `${formatCompactNumber(affected)} people affected` : 'No recorded affected population';
      return `At ${selectedYearSafe}, the selected impact profile shows ${lossText} and ${affectedText}.`;
    }
    return `No documented loss or affected population data is available for ${selectedYearSafe}; impact records remain sparse.`;
  }, [selectedLoss, selectedAffected, selectedYearSafe]);

  const handleCountryChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setSelectedCountry(event.target.value);
    setSelectedYear(2024);
    setActiveTab('climate');
    setIsPlaying(false);
  };

  const handleYearChange = (event: ChangeEvent<HTMLInputElement>) => {
    setIsPlaying(false);
    setSelectedYear(Number(event.target.value));
  };

  const togglePlayback = () => {
    setIsPlaying((prev) => !prev);
  };

  const panelStyle = {
    background: 'rgba(8, 20, 35, 0.92)',
    border: '1px solid rgba(118, 199, 255, 0.16)',
    borderRadius: '20px',
    padding: '20px',
    boxShadow: '0 20px 45px rgba(2, 8, 23, 0.28)',
  } as const;

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #07111f 0%, #10253f 100%)', color: '#f8fbff', fontFamily: 'Inter, Arial, sans-serif' }}>
      <div style={{ maxWidth: '1320px', margin: '0 auto', padding: '24px' }}>
        <header style={{ marginBottom: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
            <div>
              <p style={{ margin: 0, textTransform: 'uppercase', letterSpacing: '0.28em', color: '#76c7ff', fontSize: '0.82rem' }}>Pacific Climate Dashboard</p>
              <h1 style={{ margin: '8px 0 0', fontSize: '2.2rem', lineHeight: 1.15 }}>Pacific Climate & Resilience Dashboard</h1>
              <p style={{ margin: '8px 0 0', maxWidth: '860px', color: '#cfe4f7', fontSize: '1rem' }}>
                Climate signals, impacts, and resilience indicators across Pacific island countries.
              </p>
            </div>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <select value={selectedCountry} onChange={handleCountryChange} style={{ padding: '10px 12px', minWidth: '180px', borderRadius: '999px', border: '1px solid #2d4b6b', background: '#0f2137', color: '#fff' }}>
                {countries.map((country) => <option key={country} value={country}>{country}</option>)}
              </select>
            </div>
          </div>
        </header>

        <section style={{ display: 'grid', gap: '20px', gridTemplateColumns: '1.2fr 0.8fr', marginBottom: '24px' }}>
          <div style={{ ...panelStyle, padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
              <div>
                <p style={{ margin: 0, color: '#76c7ff', textTransform: 'uppercase', letterSpacing: '0.24em', fontSize: '0.78rem' }}>VAKASTRA Pacific Hub</p>
                <h2 style={{ margin: '8px 0 0', fontSize: '1.6rem', lineHeight: 1.2 }}>Pacific Climate & Resilience Dashboard</h2>
                <p style={{ margin: '10px 0 0', maxWidth: '760px', color: '#cfe4f7', lineHeight: 1.7 }}>
                  Navigating the future of Pacific islands through climate metrics, socio-economic impacts, and green energy resilience strategy visualizations.
                </p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ color: '#8fb0cb', fontSize: '0.9rem' }}>Population (2025)</div>
                <div style={{ fontSize: '1.35rem', fontWeight: 700 }}>{selectedProfile.population}</div>
              </div>
            </div>
            <div style={{ display: 'grid', gap: '12px', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', marginTop: '16px' }}>
              <InfoPill label="Vulnerability" value={`${vulnerabilityScore}/100`} icon={<ShieldCheck size={16} />} />
              <InfoPill label="Latest climate year" value={latestYear.toString()} icon={<Sparkles size={16} />} />
              <InfoPill label="Selected year" value={selectedYearSafe.toString()} icon={<Activity size={16} />} />
            </div>
            <div style={{ marginTop: '16px', padding: '14px 16px', borderRadius: '14px', background: 'rgba(64, 196, 255, 0.08)', border: '1px solid rgba(64, 196, 255, 0.16)' }}>
              <div style={{ color: '#76c7ff', fontSize: '0.84rem', textTransform: 'uppercase', letterSpacing: '0.2em', marginBottom: '6px' }}>Region Profile</div>
              <div style={{ color: '#f8fbff', fontWeight: 600, marginBottom: '4px' }}>{selectedProfile.highlight}</div>
              <div style={{ color: '#d7e8f3', lineHeight: 1.6 }}>{selectedProfile.narrative}</div>
            </div>
          </div>

          <div style={{ ...panelStyle, padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <p style={{ margin: 0, color: '#76c7ff', textTransform: 'uppercase', letterSpacing: '0.2em', fontSize: '0.8rem' }}>Interactive Timeline</p>
                <h3 style={{ margin: '8px 0 0', fontSize: '1.2rem' }}>Year {selectedYearSafe}</h3>
              </div>
              <button onClick={togglePlayback} style={{ border: '1px solid rgba(64,196,255,0.24)', background: isPlaying ? 'rgba(64,196,255,0.16)' : 'rgba(255,255,255,0.05)', color: '#fff', padding: '8px 12px', borderRadius: '999px', cursor: 'pointer' }}>
                {isPlaying ? 'Pause' : 'Play'}
              </button>
            </div>
            <input type="range" min={timelineYears[0] ?? 1850} max={timelineYears[timelineYears.length - 1] ?? 2025} step={1} value={selectedYearSafe} onChange={handleYearChange} style={{ width: '100%', marginTop: '18px', accentColor: '#40c4ff' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#8fb0cb', fontSize: '0.85rem', marginTop: '8px' }}>{timelineYears[0] ?? 1850} {timelineYears[timelineYears.length - 1] ?? 2025}</div>
            <div style={{ display: 'grid', gap: '10px', marginTop: '16px' }}>
              <MiniStat label="Surface Temp Anomaly" value={formatDisplayValue(selectedSurfaceTemp, '°C')} icon={<Waves size={16} />} />
              <MiniStat label="Sea Level Rise" value={formatDisplayValue(selectedSeaLevel, ' mm')} icon={<Droplets size={16} />} />
              <MiniStat label="Renewable Share" value={Number.isFinite(selectedRenewableShare) ? selectedRenewableText : 'Data unavailable'} icon={<Zap size={16} />} />
            </div>
            <div style={{ marginTop: '14px', padding: '12px 14px', borderRadius: '12px', background: 'rgba(64, 196, 255, 0.1)', border: '1px solid rgba(64, 196, 255, 0.2)', color: '#d7e8f3', fontSize: '0.95rem', lineHeight: 1.6 }}>
              {selectedImpactSummaryText}
            </div>
          </div>
        </section>

        <section style={{ display: 'grid', gap: '16px', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', marginBottom: '24px' }}>
          <MetricCard icon={<Activity size={20} />} title="Selected year" value={selectedYearSafe.toString()} subtitle="Timeline selection" />
          <MetricCard icon={<Waves size={20} />} title="Surface temp anomaly" value={Number.isFinite(selectedSurfaceTemp) ? `${formatNumber(selectedSurfaceTemp)}°C` : 'N/A'} subtitle="Climate signal" />
          <MetricCard icon={<AlertTriangle size={20} />} title="Economic loss" value={Number.isFinite(selectedLoss) ? formatCurrencyCompact(selectedLoss) : 'N/A'} subtitle="USD" />
          <MetricCard icon={<Leaf size={20} />} title="Renewable share" value={Number.isFinite(selectedRenewableShare) ? formatPercent(selectedRenewableShare) : 'N/A'} subtitle="Energy adaptation" />
        </section>
        <section style={{ display: 'flex', gap: '8px', borderBottom: '1px solid rgba(255,255,255,0.12)', marginBottom: '20px', paddingBottom: '6px' }}>
          <TabButton label="Climate Signals" active={activeTab === 'climate'} onClick={() => setActiveTab('climate')} accent="#76c7ff" />
          <TabButton label="Socio-Economic Impact" active={activeTab === 'impact'} onClick={() => setActiveTab('impact')} accent="#f87171" />
          <TabButton label="Energy & Agriculture" active={activeTab === 'energy'} onClick={() => setActiveTab('energy')} accent="#34d399" />
        </section>

        <main style={{ marginBottom: '24px' }}>
          <AnimatePresence mode="wait">
            <motion.div key={activeTab} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.25 }}>
              {activeTab === 'climate' && (
                <div style={{ display: 'grid', gap: '16px' }}>
                  <div style={{ display: 'grid', gap: '16px', gridTemplateColumns: '1.25fr 0.75fr' }}>
                    <Panel title="Sea Surface Temperature vs Sea Level Rise" subtitle="Visualizing the direct correlation between ocean warming and sea level rise.">
                      <div style={{ height: '320px' }}>
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={climateTrend}>
                            <CartesianGrid stroke="#21415b" strokeDasharray="3 3" />
                            <XAxis dataKey="year" tick={{ fill: '#cfe4f7' }} />
                            <YAxis yAxisId="left" tick={{ fill: '#cfe4f7' }} />
                            <YAxis yAxisId="right" orientation="right" tick={{ fill: '#cfe4f7' }} />
                            <Tooltip />
                            <Legend />
                            <ReferenceLine x={selectedYearSafe} stroke="#f59e0b" strokeDasharray="4 4" />
                            <Line yAxisId="left" type="monotone" dataKey="sst_anomaly" stroke="#40c4ff" strokeWidth={3} name="SST anomaly" />
                            <Line yAxisId="right" type="monotone" dataKey="sea_level_anomaly" stroke="#34d399" strokeWidth={3} name="Sea level rise" />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                      <div style={{ marginTop: '10px', color: '#8fb0cb', fontSize: '0.92rem' }}>Click on any point on the chart to select that year.</div>
                    </Panel>
                    <div style={{ display: 'grid', gap: '16px' }}>
                      <Panel title="Climate Snapshot" subtitle="Selected year values">
                        <div style={{ display: 'grid', gap: '10px' }}>
                          <MiniStat label="Surface temp anomaly" value={`${formatNumber(Number(selectedPoint?.surface_temp_anomaly ?? 0))}°C`} icon={<Waves size={14} />} />
                          <MiniStat label="Sea level rise" value={`${formatNumber(Number(selectedPoint?.sea_level_anomaly ?? 0))} mm`} icon={<Droplets size={14} />} />
                          <MiniStat label="Anomaly ratio" value={`${anomalyRatio} mm/°C`} icon={<Sparkles size={14} />} />
                        </div>
                      </Panel>
                      <Panel title="Ecosystem Physics Link" subtitle="How are ocean temperature and sea level connected?">
                        <p style={{ margin: 0, color: '#d7e8f3', lineHeight: 1.7 }}>
                          In the Tropical Pacific region, warming sea surface temperature triggers thermal expansion. Water molecules expand and occupy more volume, driving significant sea level rise. This process is compounded by melting ice sheets and glaciers.
                        </p>
                      </Panel>
                    </div>
                  </div>
                  <Panel title="Climate Narrative" subtitle="Context for the selected profile">
                    <div style={{ display: 'grid', gap: '12px', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
                      <div style={{ padding: '14px', borderRadius: '14px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                        <div style={{ color: '#76c7ff', fontSize: '0.83rem', textTransform: 'uppercase', letterSpacing: '0.2em', marginBottom: '6px' }}>Surface Temp Anomaly</div>
                        <div style={{ fontSize: '1.2rem', fontWeight: 700 }}>{formatDisplayValue(selectedSurfaceTemp, '°C')} vs baseline</div>
                        <div style={{ color: '#8fb0cb', marginTop: '4px' }}>{selectedTempDeltaText}</div>
                      </div>
                      <div style={{ padding: '14px', borderRadius: '14px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                        <div style={{ color: '#76c7ff', fontSize: '0.83rem', textTransform: 'uppercase', letterSpacing: '0.2em', marginBottom: '6px' }}>Sea Level Rise</div>
                        <div style={{ fontSize: '1.2rem', fontWeight: 700 }}>{formatDisplayValue(selectedSeaLevel, ' mm')} since 1990</div>
                        <div style={{ color: '#8fb0cb', marginTop: '4px' }}>{selectedSeaLevelDeltaText}</div>
                      </div>
                      <div style={{ padding: '14px', borderRadius: '14px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                        <div style={{ color: '#76c7ff', fontSize: '0.83rem', textTransform: 'uppercase', letterSpacing: '0.2em', marginBottom: '6px' }}>Regional Anomaly Ratio</div>
                        <div style={{ fontSize: '1.2rem', fontWeight: 700 }}>{anomalyRatio} mm/°C</div>
                        <div style={{ color: '#8fb0cb', marginTop: '4px' }}>A concise indicator of marine exposure and warming response.</div>
                      </div>
                    </div>
                  </Panel>
                </div>
              )}

              {activeTab === 'impact' && (
                <div style={{ display: 'grid', gap: '16px' }}>
                  <div style={{ display: 'grid', gap: '16px', gridTemplateColumns: '1.2fr 0.8fr' }}>
                    <Panel title="Financial Loss & Human Impact" subtitle="Tracking economic losses versus total affected population.">
                      <div style={{ height: '320px' }}>
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={impactChartWithSelectedYear}>
                            <CartesianGrid stroke="#21415b" strokeDasharray="3 3" />
                            <XAxis dataKey="year" tick={{ fill: '#cfe4f7' }} />
                            <YAxis yAxisId="left" tick={{ fill: '#cfe4f7' }} />
                            <YAxis yAxisId="right" orientation="right" tick={{ fill: '#cfe4f7' }} />
                            <Tooltip />
                            <Legend />
                            <ReferenceLine x={selectedYearSafe} stroke="#f59e0b" strokeDasharray="4 4" />
                            <Bar yAxisId="left" dataKey="economic_loss_usd" fill="#ef4444" name="Economic loss" />
                            <Bar yAxisId="right" dataKey="affected_people" fill="#f59e0b" name="Affected people" />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                      <div style={{ marginTop: '10px', color: '#8fb0cb', fontSize: '0.92rem' }}>Spikes coincide with severe cyclones or extreme natural disasters.</div>
                    </Panel>
                    <div style={{ display: 'grid', gap: '16px' }}>
                      <Panel title="Selected Year" subtitle="Impact summary">
                        <div style={{ display: 'grid', gap: '10px' }}>
                          <MiniStat label="Economic loss" value={formatCompactNumber(Number.isFinite(selectedLoss) ? selectedLoss : NaN)} icon={<AlertTriangle size={14} />} />
                          <MiniStat label="Affected people" value={formatCompactNumber(Number.isFinite(selectedAffected) ? selectedAffected : NaN)} icon={<MapPin size={14} />} />
                          <MiniStat label="Vulnerability score" value={`${vulnerabilityScore}/100`} icon={<ShieldCheck size={14} />} />
                        </div>
                      </Panel>
                      <Panel title="Extreme Climate Event Detected" subtitle="King Tides in 2023">
                        <p style={{ margin: 0, color: '#d7e8f3', lineHeight: 1.7 }}>
                          {Number.isFinite(selectedLoss) || Number.isFinite(selectedAffected)
                            ? `The year ${selectedYearSafe} shows ${Number.isFinite(selectedAffected) ? `${formatCompactNumber(selectedAffected)} people affected` : 'no recorded affected population data'} with ${Number.isFinite(selectedLoss) ? `${formatCompactNumber(selectedLoss)} USD in economic loss` : 'no recorded economic loss data'}.`
                            : `Impact records are sparse for ${selectedYearSafe}; no documented loss or affected population data is available for this year.`}
                        </p>
                      </Panel>
                    </div>
                  </div>
                  <Panel title="Agricultural Sector Productivity Trends" subtitle="Measuring coconut, banana, vegetable, pork, and beef yield indices (1990 = 100 base).">
                    <div style={{ height: '320px' }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={agricultureProductivityChart}>
                          <CartesianGrid stroke="#21415b" strokeDasharray="3 3" />
                          <XAxis dataKey="year" tick={{ fill: '#cfe4f7' }} />
                          <YAxis tick={{ fill: '#cfe4f7' }} />
                          <Tooltip />
                          <Legend />
                          <ReferenceLine x={selectedYearSafe} stroke="#f59e0b" strokeDasharray="4 4" />
                          <Line type="monotone" dataKey="Coconuts, in shell" stroke="#38bdf8" strokeWidth={2} name="Coconut yield" />
                          <Line type="monotone" dataKey="Bananas" stroke="#f59e0b" strokeWidth={2} name="Banana yield" />
                          <Line type="monotone" dataKey="Other vegetables, fresh n.e.c." stroke="#34d399" strokeWidth={2} name="Vegetable yield" />
                          <Line type="monotone" dataKey="Meat of pig with the bone, fresh or chilled" stroke="#a78bfa" strokeWidth={2} name="Pork yield" />
                          <Line type="monotone" dataKey="Beef and Buffalo Meat, primary" stroke="#f472b6" strokeWidth={2} name="Beef yield" />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                    <div style={{ marginTop: '10px', color: '#8fb0cb', fontSize: '0.92rem' }}>Declines in productivity coincide with years of extreme temperature anomalies.</div>
                  </Panel>
                  <Panel title="Storytelling Correlation: Extreme Climate Hits the Dinner Plate" subtitle="Agricultural productivity shocks follow climate stress.">
                    <div style={{ display: 'grid', gap: '12px', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
                      <div style={{ padding: '14px', borderRadius: '14px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                        <div style={{ color: '#76c7ff', fontSize: '0.83rem', textTransform: 'uppercase', letterSpacing: '0.2em', marginBottom: '6px' }}>Coconut Yield</div>
                        <div style={{ fontSize: '1.2rem', fontWeight: 700 }}>{formatYieldValue(selectedAgriculturePoint['Coconuts, in shell'])}</div>
                        <div style={{ color: '#8fb0cb', marginTop: '4px' }}>Primary staple and export remain highly sensitive to drought, salinity, and coastal warming.</div>
                      </div>
                      <div style={{ padding: '14px', borderRadius: '14px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                        <div style={{ color: '#76c7ff', fontSize: '0.83rem', textTransform: 'uppercase', letterSpacing: '0.2em', marginBottom: '6px' }}>Bananas & Vegetables</div>
                        <div style={{ fontSize: '1.2rem', fontWeight: 700 }}>{formatYieldValue((Number(selectedAgriculturePoint['Bananas']) + Number(selectedAgriculturePoint['Other vegetables, fresh n.e.c.'])) / 2)}</div>
                        <div style={{ color: '#8fb0cb', marginTop: '4px' }}>Saltwater intrusion and extreme precipitation events reduce root-zone moisture and crop productivity.</div>
                      </div>
                      <div style={{ padding: '14px', borderRadius: '14px', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.08)' }}>
                        <div style={{ color: '#76c7ff', fontSize: '0.83rem', textTransform: 'uppercase', letterSpacing: '0.2em', marginBottom: '6px' }}>Pork & Beef Yields</div>
                        <div style={{ fontSize: '1.2rem', fontWeight: 700 }}>{formatYieldValue((Number(selectedAgriculturePoint['Meat of pig with the bone, fresh or chilled']) + Number(selectedAgriculturePoint['Beef and Buffalo Meat, primary'])) / 2)}</div>
                        <div style={{ color: '#8fb0cb', marginTop: '4px' }}>Livestock yields weaken when forage, freshwater, and pasture health are stressed by heat and floods.</div>
                      </div>
                    </div>
                  </Panel>
                </div>
              )}

              {activeTab === 'energy' && (
                <div style={{ display: 'grid', gap: '16px' }}>
                  <div style={{ display: 'grid', gap: '16px', gridTemplateColumns: '1fr 1fr' }}>
                    <Panel title="Renewable Energy Share" subtitle="Energy resilience">
                      <div style={{ height: '260px' }}>
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={energyChart}>
                            <CartesianGrid stroke="#21415b" strokeDasharray="3 3" />
                            <XAxis dataKey="year" tick={{ fill: '#cfe4f7' }} />
                            <YAxis tick={{ fill: '#cfe4f7' }} />
                            <Tooltip />
                            <ReferenceLine x={selectedYearSafe} stroke="#f59e0b" strokeDasharray="4 4" />
                            <Area type="monotone" dataKey="renewable_share_pct" stroke="#34d399" fill="#34d399" fillOpacity={0.24} name="Renewable share" />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    </Panel>
                    <Panel title="Agriculture Production" subtitle="Food and livelihood resilience">
                      <div style={{ height: '260px' }}>
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={agricultureChart}>
                            <CartesianGrid stroke="#21415b" strokeDasharray="3 3" />
                            <XAxis dataKey="year" tick={{ fill: '#cfe4f7' }} />
                            <YAxis tick={{ fill: '#cfe4f7' }} />
                            <Tooltip />
                            <ReferenceLine x={selectedYearSafe} stroke="#f59e0b" strokeDasharray="4 4" />
                            <Bar dataKey="value" fill="#a78bfa" name="Production value" />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </Panel>
                  </div>
                  <Panel title="Adaptation Direction" subtitle="Strategy note">
                    <p style={{ margin: 0, color: '#d7e8f3', lineHeight: 1.7 }}>
                      Resilience planning combines renewable energy expansion, agricultural stability, and stronger infrastructure for recurring climate shocks.
                    </p>
                  </Panel>
                  <div style={{ display: 'grid', gap: '16px', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))' }}>
                    <Panel title="Renewable Adoption Ranking" subtitle="Priority actions for clean energy transition">
                      <ol style={{ margin: 0, paddingLeft: '18px', color: '#d7e8f3', lineHeight: 1.75 }}>
                        <li>Grow distributed solar plus battery storage for island energy security.</li>
                        <li>Boost hydro and hybrid microgrid capacity for climate-resilient supply.</li>
                        <li>Accelerate energy efficiency to reduce peak demand and import dependence.</li>
                      </ol>
                    </Panel>
                    <Panel title="Climate Readiness Matrix" subtitle="Resilience capabilities scored by sector">
                      <div style={{ display: 'grid', gap: '10px' }}>
                        <div><strong>Early warning</strong> — Expand monitoring, alerts, and coastal forecasting.</div>
                        <div><strong>Infrastructure</strong> — Reinforce roads, water systems, and power grids.</div>
                        <div><strong>Finance</strong> — Mobilize green investment and climate risk insurance.</div>
                        <div><strong>Community</strong> — Strengthen coastal protection, agriculture, and food security.</div>
                      </div>
                    </Panel>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        <section style={{ ...panelStyle, marginBottom: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
            <Sparkles size={16} color="#fbbf24" />
            <h3 style={{ margin: 0, fontSize: '1rem' }}>Chronology of Historical Extreme Events</h3>
          </div>
          <div style={{ display: 'grid', gap: '12px', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))' }}>
            <TimelineChip year={1997} label="El Niño drought" />
            <TimelineChip year={2009} label="Cyclone recovery pressure" />
            <TimelineChip year={2015} label="Marine heatwave" />
            <TimelineChip year={2020} label="Rapid adaptation investment" />
          </div>
        </section>

        <section style={{ ...panelStyle }}>
          <h4 style={{ textAlign: 'center', margin: '0 0 16px', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.25em', color: '#8fb0cb' }}>Research & Development Team</h4>
          <div style={{ display: 'grid', gap: '12px', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
            <TeamCard name="Evelyna Angie" role="Lead Data Designer" />
            <TeamCard name="Ivana Gabby Lauretta" role="Climate Analytics Lead" />
            <TeamCard name="Cindy Natasa" role="Resilience Storyteller" />
          </div>
          <div style={{ marginTop: '14px', textAlign: 'center', color: '#8fb0cb', fontSize: '0.8rem' }}>VAKASTRA: Pacific Climate & Resilience Dashboard © 2026</div>
        </section>
      </div>
    </div>
  );
}

function MetricCard({ icon, title, value, subtitle }: { icon: ReactNode; title: string; value: string; subtitle: string }) {
  return (
    <div style={{ background: 'rgba(8, 20, 35, 0.92)', border: '1px solid rgba(118, 199, 255, 0.16)', borderRadius: '16px', padding: '16px', boxShadow: '0 12px 30px rgba(2, 8, 23, 0.28)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#76c7ff' }}>{icon}<strong>{title}</strong></div>
      <div style={{ fontSize: '1.45rem', fontWeight: 700, marginTop: '10px' }}>{value}</div>
      <div style={{ color: '#8fb0cb', marginTop: '4px', fontSize: '0.95rem' }}>{subtitle}</div>
    </div>
  );
}

function Panel({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div style={{ background: 'rgba(8, 20, 35, 0.92)', border: '1px solid rgba(118, 199, 255, 0.16)', borderRadius: '18px', padding: '16px 18px', boxShadow: '0 16px 40px rgba(2, 8, 23, 0.28)' }}>
      <h3 style={{ margin: '0 0 4px', fontSize: '1rem' }}>{title}</h3>
      <p style={{ margin: '0 0 12px', color: '#8fb0cb', fontSize: '0.9rem' }}>{subtitle}</p>
      {children}
    </div>
  );
}

function InfoPill({ label, value, icon }: { label: string; value: string; icon: ReactNode }) {
  return (
    <div style={{ padding: '10px 12px', borderRadius: '14px', background: 'rgba(64, 196, 255, 0.08)', border: '1px solid rgba(64, 196, 255, 0.16)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#76c7ff', fontSize: '0.82rem' }}>{icon}{label}</div>
      <div style={{ marginTop: '6px', fontWeight: 700 }}>{value}</div>
    </div>
  );
}

function MiniStat({ label, value, icon }: { label: string; value: string; icon: ReactNode }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', borderRadius: '12px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#cfe4f7' }}>{icon}{label}</div>
      <strong>{value}</strong>
    </div>
  );
}

function TabButton({ label, active, onClick, accent }: { label: string; active: boolean; onClick: () => void; accent: string }) {
  return (
    <button onClick={onClick} style={{ flex: 1, padding: '10px 12px', borderRadius: '12px', border: active ? `1px solid ${accent}` : '1px solid rgba(255,255,255,0.08)', background: active ? 'rgba(255,255,255,0.06)' : 'transparent', color: active ? '#fff' : '#8fb0cb', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', cursor: 'pointer' }}>
      <span style={{ fontSize: '0.9rem' }}>{label}</span>
    </button>
  );
}

function TimelineChip({ year, label }: { year: number; label: string }) {
  return (
    <div style={{ padding: '12px 14px', borderRadius: '12px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
      <div style={{ color: '#76c7ff', fontSize: '0.75rem', marginBottom: '6px' }}>Year {year}</div>
      <div style={{ fontWeight: 700 }}>{label}</div>
    </div>
  );
}

function TeamCard({ name, role }: { name: string; role: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 14px', borderRadius: '14px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
      <div style={{ width: '42px', height: '42px', borderRadius: '999px', background: 'linear-gradient(135deg, #40c4ff, #34d399)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>T</div>
      <div>
        <div style={{ fontWeight: 700 }}>{name}</div>
        <div style={{ color: '#8fb0cb', fontSize: '0.9rem' }}>{role}</div>
      </div>
    </div>
  );
}
