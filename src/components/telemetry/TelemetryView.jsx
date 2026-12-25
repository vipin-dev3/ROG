import React, { useState, useEffect, useMemo } from 'react';
import {
  Activity,
  Cpu,
  Thermometer,
  Zap,
  Gauge,
  Fan,
  Pause,
  Play,
  TrendingUp,
  BarChart2,
  ShieldCheck,
  HardDrive
} from 'lucide-react';
import { useRog } from '../../context/useRog';
import RogSlashes from '../common/RogSlashes';
import { playUiClick } from '../../utils/soundEffects';

/**
 * Generates smooth cubic-bezier SVG path coordinates from a numeric series.
 */
function buildSmoothPath(points, width, height) {
  if (!points.length) return '';
  const coords = points.map((val, idx) => ({
    x: (idx / Math.max(1, points.length - 1)) * width,
    y: height - (Math.min(100, Math.max(0, val)) / 100) * height
  }));

  if (coords.length === 1) return `M ${coords[0].x} ${coords[0].y}`;

  let d = `M ${coords[0].x.toFixed(2)} ${coords[0].y.toFixed(2)}`;
  for (let i = 0; i < coords.length - 1; i++) {
    const p0 = coords[i];
    const p1 = coords[i + 1];
    const cx = ((p0.x + p1.x) / 2).toFixed(2);
    d += ` C ${cx} ${p0.y.toFixed(2)}, ${cx} ${p1.y.toFixed(2)}, ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`;
  }
  return d;
}

/**
 * Circular radial telemetry gauge for top hero metrics.
 */
function RadialGauge({ value, max = 100, color, trackColor, size = 56, strokeWidth = 5 }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const pct = Math.min(1, Math.max(0, value / max));
  const offset = circumference * (1 - pct);

  return (
    <svg width={size} height={size} className="-rotate-90 flex-shrink-0">
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke={trackColor}
        strokeWidth={strokeWidth}
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        className="transition-all duration-700 ease-out"
        style={{ filter: `drop-shadow(0 0 6px ${color}66)` }}
      />
    </svg>
  );
}

export default function TelemetryView() {
  const { telemetry, systemSpecs, operatingMode, currentModeConfig, theme } = useRog();
  const isLight = theme === 'light';

  const [isPaused, setIsPaused] = useState(false);
  const [chartMode, setChartMode] = useState('wave'); // 'wave' | 'bars'
  const [hoverIdx, setHoverIdx] = useState(null);

  // Simulated live graph history (18 points representing last ~30 seconds)
  const [history, setHistory] = useState(() =>
    Array.from({ length: 18 }, (_, i) => ({
      id: i,
      cpu: Math.floor(Math.random() * 24 + Math.max(12, telemetry.cpuUsage - 10)),
      gpu: Math.floor(Math.random() * 24 + Math.max(10, telemetry.gpuUsage - 10)),
      temp: Math.floor(Math.random() * 8 + Math.max(45, telemetry.cpuTemp - 4)),
      timeOffset: `-${(17 - i) * 2}s`
    }))
  );

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setHistory(prev => {
        const next = prev.slice(1).map((pt, idx) => ({
          ...pt,
          timeOffset: `-${(17 - idx) * 2}s`
        }));
        next.push({
          id: Date.now(),
          cpu: telemetry.cpuUsage,
          gpu: telemetry.gpuUsage,
          temp: telemetry.cpuTemp,
          timeOffset: 'LIVE'
        });
        return next;
      });
    }, 1800);
    return () => clearInterval(timer);
  }, [telemetry, isPaused]);

  const stats = useMemo(() => {
    const cpuVals = history.map(h => h.cpu);
    const gpuVals = history.map(h => h.gpu);
    return {
      cpuAvg: Math.round(cpuVals.reduce((a, b) => a + b, 0) / cpuVals.length),
      cpuPeak: Math.max(...cpuVals),
      gpuAvg: Math.round(gpuVals.reduce((a, b) => a + b, 0) / gpuVals.length),
      gpuPeak: Math.max(...gpuVals),
      tempPeak: Math.max(...history.map(h => h.temp))
    };
  }, [history]);

  // SVG Wave Geometry
  const svgW = 800;
  const svgH = 210;
  const cpuLinePath = useMemo(() => buildSmoothPath(history.map(h => h.cpu), svgW, svgH), [history]);
  const gpuLinePath = useMemo(() => buildSmoothPath(history.map(h => h.gpu), svgW, svgH), [history]);
  const cpuAreaPath = `${cpuLinePath} L ${svgW} ${svgH} L 0 ${svgH} Z`;
  const gpuAreaPath = `${gpuLinePath} L ${svgW} ${svgH} L 0 ${svgH} Z`;

  // Palette Tokens
  const cpuColor = '#ff0033';
  const gpuColor = isLight ? '#0284c7' : '#00f0ff';
  const cardSurface = isLight
    ? 'bg-white border-slate-200 shadow-sm'
    : 'bg-[#101016]/95 border-[#1e1e2c] shadow-[0_0_25px_rgba(0,0,0,0.45)]';
  const insetSurface = isLight
    ? 'bg-slate-50 border-slate-200'
    : 'bg-[#090b10] border-[#1b2030]';
  const trackColor = isLight ? '#e2e8f0' : '#1d2232';
  const dividerClass = isLight ? 'border-slate-100' : 'border-[#181824]';
  const mutedText = isLight ? 'text-slate-500' : 'text-gray-400';
  const strongText = isLight ? 'text-slate-900' : 'text-white';

  const activePoint = hoverIdx !== null ? history[hoverIdx] : history[history.length - 1];

  const getThermalColor = (temp) => {
    if (temp >= 82) return '#ff0033';
    if (temp >= 68) return '#f59e0b';
    return isLight ? '#059669' : '#10b981';
  };

  return (
    <div className="p-4 md:p-6 max-w-[1600px] mx-auto space-y-5 select-none">
      {/* Header Bar */}
      <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b ${isLight ? 'border-slate-200' : 'border-[#1f1f2e]'} pb-4`}>
        <div>
          <div className={`flex items-center text-xl sm:text-2xl font-bold font-sans tracking-wide ${strongText}`}>
            <RogSlashes count={3} />
            <span>SYSTEM USAGE & HARDWARE TELEMETRY</span>
          </div>
          <div className={`text-xs font-mono mt-1 flex flex-wrap items-center gap-2 ${mutedText}`}>
            <span>REAL-TIME SENSORS</span>
            <span>//</span>
            <span>
              ACTIVE PROFILE:{' '}
              <span
                className="font-bold uppercase px-1.5 py-0.5 rounded"
                style={{
                  color: currentModeConfig.accentColor,
                  backgroundColor: isLight ? 'rgba(15,23,42,0.06)' : 'rgba(255,255,255,0.06)'
                }}
              >
                {operatingMode}
              </span>
            </span>
            <span className="hidden md:inline">//</span>
            <span className="hidden md:inline">{systemSpecs.modelName}</span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => {
              playUiClick();
              setIsPaused(!isPaused);
            }}
            className={`min-h-[44px] sm:min-h-[36px] flex items-center space-x-1.5 text-xs font-mono font-bold px-3.5 py-2 rounded-lg border transition-colors ${
              isLight
                ? 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100'
                : 'bg-[#14141e] border-[#252536] text-gray-300 hover:text-white hover:border-gray-600'
            }`}
          >
            {isPaused ? <Play className="w-3.5 h-3.5 text-rog-red" /> : <Pause className="w-3.5 h-3.5" />}
            <span>{isPaused ? 'RESUME' : 'FREEZE'}</span>
          </button>

          <div
            className={`min-h-[44px] sm:min-h-[36px] flex items-center space-x-2 text-xs font-mono font-bold px-3 py-2 rounded-lg border ${
              isPaused
                ? (isLight ? 'bg-amber-50 border-amber-300 text-amber-700' : 'bg-amber-500/10 border-amber-500/30 text-amber-400')
                : (isLight ? 'bg-emerald-50 border-emerald-300 text-emerald-700' : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400')
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${isPaused ? 'bg-amber-500' : 'bg-emerald-500 animate-ping'}`} />
            <span>{isPaused ? 'PAUSED' : 'POLLING AT 1000Hz'}</span>
          </div>
        </div>
      </div>

      {/* Top 4 Radial Telemetry Hero Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* CPU Card */}
        <div className={`rounded-2xl border p-4 flex items-center justify-between transition-all ${cardSurface}`}>
          <div className="space-y-1">
            <div className={`text-[11px] font-mono uppercase tracking-wider flex items-center gap-1.5 ${mutedText}`}>
              <Cpu className="w-3.5 h-3.5 text-rog-red" />
              <span>CPU Utilization</span>
            </div>
            <div className={`text-2xl font-bold font-mono ${strongText}`}>
              {telemetry.cpuUsage}%
            </div>
            <div className={`text-[11px] font-mono ${mutedText}`}>
              {telemetry.cpuClock} MHz • <span className="text-rog-red font-bold">{telemetry.cpuTemp}°C</span>
            </div>
          </div>
          <RadialGauge value={telemetry.cpuUsage} color={cpuColor} trackColor={trackColor} />
        </div>

        {/* GPU Card */}
        <div className={`rounded-2xl border p-4 flex items-center justify-between transition-all ${cardSurface}`}>
          <div className="space-y-1">
            <div className={`text-[11px] font-mono uppercase tracking-wider flex items-center gap-1.5 ${mutedText}`}>
              <Gauge className="w-3.5 h-3.5" style={{ color: gpuColor }} />
              <span>GPU Core Load</span>
            </div>
            <div className={`text-2xl font-bold font-mono ${strongText}`}>
              {telemetry.gpuUsage}%
            </div>
            <div className={`text-[11px] font-mono ${mutedText}`}>
              {telemetry.gpuClock} MHz • <span className="font-bold" style={{ color: gpuColor }}>{telemetry.gpuTgp}W TGP</span>
            </div>
          </div>
          <RadialGauge value={telemetry.gpuUsage} color={gpuColor} trackColor={trackColor} />
        </div>

        {/* Memory Card */}
        <div className={`rounded-2xl border p-4 flex items-center justify-between transition-all ${cardSurface}`}>
          <div className="space-y-1">
            <div className={`text-[11px] font-mono uppercase tracking-wider flex items-center gap-1.5 ${mutedText}`}>
              <HardDrive className={`w-3.5 h-3.5 ${isLight ? 'text-indigo-600' : 'text-indigo-400'}`} />
              <span>DDR5 Memory</span>
            </div>
            <div className={`text-2xl font-bold font-mono ${strongText}`}>
              {telemetry.ramUsedGb} <span className="text-xs font-normal opacity-70">GB</span>
            </div>
            <div className={`text-[11px] font-mono ${mutedText}`}>
              of {telemetry.ramTotalGb} GB • 4800 MHz
            </div>
          </div>
          <RadialGauge
            value={telemetry.ramUsedGb}
            max={telemetry.ramTotalGb}
            color={isLight ? '#4f46e5' : '#818cf8'}
            trackColor={trackColor}
          />
        </div>

        {/* Cooling & Acoustics Card */}
        <div className={`rounded-2xl border p-4 flex items-center justify-between transition-all ${cardSurface}`}>
          <div className="space-y-1">
            <div className={`text-[11px] font-mono uppercase tracking-wider flex items-center gap-1.5 ${mutedText}`}>
              <Fan className={`w-3.5 h-3.5 ${isLight ? 'text-emerald-600' : 'text-emerald-400'} ${!isPaused ? 'animate-spin' : ''}`} style={{ animationDuration: '3s' }} />
              <span>Cooling Acoustics</span>
            </div>
            <div className={`text-2xl font-bold font-mono ${strongText}`}>
              {telemetry.fanDba}
            </div>
            <div className={`text-[11px] font-mono ${mutedText}`}>
              CPU {telemetry.fanCpuRpm} • GPU {telemetry.fanGpuRpm} RPM
            </div>
          </div>
          <RadialGauge
            value={telemetry.fanCpuRpm}
            max={6000}
            color={isLight ? '#059669' : '#10b981'}
            trackColor={trackColor}
          />
        </div>
      </div>

      {/* Real-time Dual-Channel Hardware Oscilloscope Graph */}
      <div className={`rounded-2xl border p-5 space-y-4 transition-all ${cardSurface}`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-4 text-xs font-mono">
            <span className={`font-bold flex items-center gap-2 ${strongText}`}>
              <span className="w-3 h-3 rounded-full shadow-[0_0_8px_#ff0033]" style={{ backgroundColor: cpuColor }} />
              <span>CPU Utilization ({activePoint.cpu}%)</span>
            </span>
            <span className={`font-bold flex items-center gap-2 ${strongText}`}>
              <span className="w-3 h-3 rounded-full" style={{ backgroundColor: gpuColor, boxShadow: `0 0 8px ${gpuColor}` }} />
              <span>GPU Load ({activePoint.gpu}%)</span>
            </span>
            <span className={`hidden sm:inline-flex items-center gap-1.5 px-2 py-0.5 rounded border text-[11px] ${
              isLight ? 'bg-slate-100 border-slate-200 text-slate-600' : 'bg-[#161822] border-[#252a3d] text-gray-300'
            }`}>
              <Activity className="w-3 h-3 text-rog-red" />
              <span>{hoverIdx !== null ? `SAMPLE @ ${activePoint.timeOffset}` : 'HISTORY // LAST 30 SECONDS'}</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Summary Metrics */}
            <div className={`hidden xl:flex items-center gap-3 text-[11px] font-mono mr-2 px-3 py-1 rounded-lg border ${insetSurface} ${mutedText}`}>
              <span>CPU PEAK: <strong className="text-rog-red">{stats.cpuPeak}%</strong></span>
              <span>•</span>
              <span>GPU PEAK: <strong style={{ color: gpuColor }}>{stats.gpuPeak}%</strong></span>
              <span>•</span>
              <span>AVG LOAD: <strong className={strongText}>{stats.cpuAvg}% / {stats.gpuAvg}%</strong></span>
            </div>

            {/* Chart Style Toggle */}
            <div className={`flex items-center p-0.5 rounded-lg border ${insetSurface}`}>
              <button
                onClick={() => {
                  playUiClick();
                  setChartMode('wave');
                }}
                className={`min-h-[44px] sm:min-h-[32px] px-3 py-1.5 rounded-md text-xs sm:text-[11px] font-mono font-bold flex items-center gap-1.5 transition-all ${
                  chartMode === 'wave'
                    ? 'bg-rog-red text-white shadow-sm'
                    : `${mutedText} hover:opacity-80`
                }`}
              >
                <TrendingUp className="w-3.5 h-3.5" />
                <span>Waveform</span>
              </button>
              <button
                onClick={() => {
                  playUiClick();
                  setChartMode('bars');
                }}
                className={`min-h-[44px] sm:min-h-[32px] px-3 py-1.5 rounded-md text-xs sm:text-[11px] font-mono font-bold flex items-center gap-1.5 transition-all ${
                  chartMode === 'bars'
                    ? 'bg-rog-red text-white shadow-sm'
                    : `${mutedText} hover:opacity-80`
                }`}
              >
                <BarChart2 className="w-3.5 h-3.5" />
                <span>Spectrum</span>
              </button>
            </div>
          </div>
        </div>

        {/* Chart Canvas */}
        <div
          className={`relative h-56 sm:h-60 w-full rounded-xl border p-3 sm:p-4 pl-10 sm:pl-11 pb-7 overflow-hidden transition-colors tabular-nums ${insetSurface}`}
          onMouseLeave={() => setHoverIdx(null)}
        >
          {/* Y-Axis Labels & Horizontal Reference Grid */}
          <div className="absolute inset-y-4 left-2 right-4 flex flex-col justify-between pointer-events-none pb-3">
            {[100, 75, 50, 25, 0].map((tick) => (
              <div key={tick} className="flex items-center w-full">
                <span className={`w-8 text-[10px] font-mono text-right pr-2 ${mutedText}`}>
                  {tick}%
                </span>
                <div className={`flex-1 border-b border-dashed ${isLight ? 'border-slate-200' : 'border-[#1d2334]'}`} />
              </div>
            ))}
          </div>

          {chartMode === 'wave' ? (
            /* Smooth Dual-Channel SVG Waveform */
            <div className="relative w-full h-full">
              <svg
                viewBox={`0 0 ${svgW} ${svgH}`}
                preserveAspectRatio="none"
                className="w-full h-full overflow-visible"
              >
                <defs>
                  <linearGradient id="rogCpuAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={cpuColor} stopOpacity={isLight ? 0.25 : 0.4} />
                    <stop offset="100%" stopColor={cpuColor} stopOpacity="0.0" />
                  </linearGradient>
                  <linearGradient id="rogGpuAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={gpuColor} stopOpacity={isLight ? 0.22 : 0.35} />
                    <stop offset="100%" stopColor={gpuColor} stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {/* GPU Fill & Line */}
                <path d={gpuAreaPath} fill="url(#rogGpuAreaGrad)" />
                <path
                  d={gpuLinePath}
                  fill="none"
                  stroke={gpuColor}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  style={{ filter: isLight ? 'none' : `drop-shadow(0 0 6px ${gpuColor})` }}
                />

                {/* CPU Fill & Line */}
                <path d={cpuAreaPath} fill="url(#rogCpuAreaGrad)" />
                <path
                  d={cpuLinePath}
                  fill="none"
                  stroke={cpuColor}
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  style={{ filter: isLight ? 'none' : 'drop-shadow(0 0 8px rgba(255,0,51,0.75))' }}
                />

                {/* Active Hover Crosshair & Nodes */}
                {hoverIdx !== null && (() => {
                  const pt = history[hoverIdx];
                  const cx = (hoverIdx / Math.max(1, history.length - 1)) * svgW;
                  const cyCpu = svgH - (pt.cpu / 100) * svgH;
                  const cyGpu = svgH - (pt.gpu / 100) * svgH;
                  return (
                    <g>
                      <line
                        x1={cx}
                        y1={0}
                        x2={cx}
                        y2={svgH}
                        stroke={isLight ? '#64748b' : '#94a3b8'}
                        strokeWidth="1"
                        strokeDasharray="4,4"
                      />
                      <circle cx={cx} cy={cyGpu} r="5" fill={gpuColor} stroke={isLight ? '#ffffff' : '#090b10'} strokeWidth="2" />
                      <circle cx={cx} cy={cyCpu} r="5.5" fill={cpuColor} stroke={isLight ? '#ffffff' : '#090b10'} strokeWidth="2" />
                    </g>
                  );
                })()}
              </svg>

              {/* Invisible interactive scrub columns (tap or hover) */}
              <div className="absolute inset-0 flex z-10">
                {history.map((pt, idx) => (
                  <div
                    key={pt.id}
                    className="flex-1 h-full cursor-crosshair"
                    onMouseEnter={() => setHoverIdx(idx)}
                    onClick={() => setHoverIdx(idx)}
                  />
                ))}
              </div>
            </div>
          ) : (
            /* Sleek Side-by-Side Neon Spectrum Bars */
            <div className="relative w-full h-full flex items-end justify-between gap-1.5 z-10">
              {history.map((point, idx) => {
                const isHovered = hoverIdx === idx;
                return (
                  <div
                    key={point.id}
                    onMouseEnter={() => setHoverIdx(idx)}
                    onClick={() => setHoverIdx(idx)}
                    className={`flex-1 h-full flex items-end justify-center gap-0.5 px-0.5 rounded-t transition-colors cursor-crosshair ${
                      isHovered ? (isLight ? 'bg-slate-200/60' : 'bg-white/5') : ''
                    }`}
                  >
                    <div
                      className="w-1/2 rounded-t transition-all duration-300"
                      style={{
                        height: `${Math.max(4, point.cpu)}%`,
                        background: `linear-gradient(to top, #b30024, ${cpuColor})`,
                        boxShadow: isHovered ? `0 0 12px ${cpuColor}` : 'none'
                      }}
                    />
                    <div
                      className="w-1/2 rounded-t transition-all duration-300"
                      style={{
                        height: `${Math.max(4, point.gpu)}%`,
                        background: isLight
                          ? 'linear-gradient(to top, #0369a1, #0ea5e9)'
                          : 'linear-gradient(to top, #0284c7, #00f0ff)',
                        boxShadow: isHovered ? `0 0 12px ${gpuColor}` : 'none'
                      }}
                    />
                  </div>
                );
              })}
            </div>
          )}

          {/* Hover Floating Readout Badge */}
          {hoverIdx !== null && (
            <div
              className={`absolute top-3 right-4 z-20 px-3 py-1.5 rounded-lg border backdrop-blur-md text-[11px] font-mono flex items-center gap-3 shadow-lg pointer-events-none ${
                isLight ? 'bg-white/95 border-slate-300 text-slate-800' : 'bg-[#0e121c]/95 border-[#2a334a] text-white'
              }`}
            >
              <span className={mutedText}>{activePoint.timeOffset}</span>
              <span className="font-bold text-rog-red">CPU {activePoint.cpu}%</span>
              <span className="font-bold" style={{ color: gpuColor }}>GPU {activePoint.gpu}%</span>
              <span className={mutedText}>{activePoint.temp}°C</span>
            </div>
          )}

          {/* X-Axis Timeline Labels */}
          <div className={`absolute bottom-1.5 left-11 right-4 flex justify-between text-[10px] font-mono ${mutedText}`}>
            <span>-30s</span>
            <span>-20s</span>
            <span>-10s</span>
            <span className="text-rog-red font-bold">LIVE</span>
          </div>
        </div>
      </div>

      {/* Sensor Deep Dive Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Thermal Overview */}
        <div className={`rounded-2xl border p-5 space-y-4 transition-all ${cardSurface}`}>
          <div className={`flex items-center justify-between border-b ${dividerClass} pb-3`}>
            <div className={`flex items-center space-x-2 font-sans font-bold ${strongText}`}>
              <Thermometer className="w-5 h-5 text-rog-red" />
              <span>THERMAL SENSORS</span>
            </div>
            <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
              isLight ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
            }`}>
              OPTIMAL
            </span>
          </div>

          <div className="space-y-3.5 text-xs font-mono">
            {[
              { label: 'CPU Package', temp: telemetry.cpuTemp, max: 100 },
              { label: 'GPU Core', temp: telemetry.gpuTemp, max: 95 },
              { label: 'GPU Hot Spot', temp: telemetry.gpuTemp + 9, max: 105 },
              { label: 'M.2 SSD Gen4', temp: 42, max: 85 }
            ].map((item) => {
              const barColor = getThermalColor(item.temp);
              return (
                <div key={item.label} className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <span className={mutedText}>{item.label}:</span>
                    <span className="font-bold" style={{ color: barColor }}>{item.temp} °C</span>
                  </div>
                  <div className={`w-full h-1.5 rounded-full overflow-hidden ${isLight ? 'bg-slate-200' : 'bg-[#181822]'}`}>
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${Math.min(100, (item.temp / item.max) * 100)}%`, backgroundColor: barColor }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ROG Intelligent Cooling */}
        <div className={`rounded-2xl border p-5 space-y-4 transition-all ${cardSurface}`}>
          <div className={`flex items-center justify-between border-b ${dividerClass} pb-3`}>
            <div className={`flex items-center space-x-2 font-sans font-bold ${strongText}`}>
              <Fan className="w-5 h-5" style={{ color: gpuColor }} />
              <span>FAN ACOUSTICS & SPEED</span>
            </div>
            <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
              isLight ? 'bg-sky-50 border-sky-200 text-sky-700' : 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400'
            }`}>
              ARC FLOW
            </span>
          </div>

          <div className="space-y-3.5 text-xs font-mono">
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <span className={mutedText}>CPU Arc Flow Fan:</span>
                <span className="font-bold" style={{ color: gpuColor }}>{telemetry.fanCpuRpm} RPM</span>
              </div>
              <div className={`w-full h-1.5 rounded-full overflow-hidden ${isLight ? 'bg-slate-200' : 'bg-[#181822]'}`}>
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{ width: `${Math.min(100, (telemetry.fanCpuRpm / 6000) * 100)}%`, backgroundColor: gpuColor }}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <span className={mutedText}>GPU Arc Flow Fan:</span>
                <span className="font-bold" style={{ color: gpuColor }}>{telemetry.fanGpuRpm} RPM</span>
              </div>
              <div className={`w-full h-1.5 rounded-full overflow-hidden ${isLight ? 'bg-slate-200' : 'bg-[#181822]'}`}>
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{ width: `${Math.min(100, (telemetry.fanGpuRpm / 6000) * 100)}%`, backgroundColor: gpuColor }}
                />
              </div>
            </div>

            <div className={`flex justify-between items-center border-b ${dividerClass} pb-2 pt-1`}>
              <span className={mutedText}>Sound Pressure:</span>
              <span className={`font-bold ${strongText}`}>{telemetry.fanDba}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className={mutedText}>Cooling Matrix:</span>
              <span className={`font-bold flex items-center gap-1 ${isLight ? 'text-emerald-700' : 'text-emerald-400'}`}>
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Vapor Chamber Active</span>
              </span>
            </div>
          </div>
        </div>

        {/* Power & Frequency */}
        <div className={`rounded-2xl border p-5 space-y-4 transition-all ${cardSurface}`}>
          <div className={`flex items-center justify-between border-b ${dividerClass} pb-3`}>
            <div className={`flex items-center space-x-2 font-sans font-bold ${strongText}`}>
              <Zap className={`w-5 h-5 ${isLight ? 'text-amber-600' : 'text-amber-400'}`} />
              <span>POWER DELIVERY</span>
            </div>
            <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
              isLight ? 'bg-amber-50 border-amber-200 text-amber-700' : 'bg-amber-500/10 border-amber-500/30 text-amber-400'
            }`}>
              330W AC
            </span>
          </div>

          <div className="space-y-3 text-xs font-mono">
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <span className={mutedText}>GPU Dynamic TGP Draw:</span>
                <span className={`font-bold ${isLight ? 'text-amber-700' : 'text-amber-400'}`}>{telemetry.gpuTgp} W / 175 W</span>
              </div>
              <div className={`w-full h-1.5 rounded-full overflow-hidden ${isLight ? 'bg-slate-200' : 'bg-[#181822]'}`}>
                <div
                  className="h-full rounded-full rog-telemetry-bar-amber transition-all duration-700"
                  style={{ width: `${Math.min(100, (telemetry.gpuTgp / 175) * 100)}%` }}
                />
              </div>
            </div>

            <div className={`flex justify-between items-center border-b ${dividerClass} pb-2`}>
              <span className={mutedText}>CPU Core Voltage:</span>
              <span className={`font-bold ${strongText}`}>{telemetry.cpuVoltage} mV</span>
            </div>
            <div className={`flex justify-between items-center border-b ${dividerClass} pb-2`}>
              <span className={mutedText}>GPU Memory Voltage:</span>
              <span className={`font-bold ${strongText}`}>{telemetry.gpuVoltage} mV</span>
            </div>
            <div className="flex justify-between items-center">
              <span className={mutedText}>Battery Status:</span>
              <span className={`font-bold ${isLight ? 'text-emerald-700' : 'text-emerald-400'}`}>100% (Bypass Charging)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
