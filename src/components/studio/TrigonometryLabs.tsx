import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  RotateCcw,
  Sliders,
  XCircle,
} from 'lucide-react';
import {
  type DomainMode,
  SPECIAL_ANGLES,
  type TrigFunctionId,
  computeGeneralSine,
  computeGeneralSineMetrics,
  computeUnitCircleState,
  degToRad,
  formatTrigNumber,
  solveGoniometricEquationInDomain,
} from '../../utils/trigonometry';
import { BlockMath, InlineMath, RichMathText } from './MathDisplay';

/* -------------------------------------------------------------------------- */
/* 1. Einheitskreis-Labor (Kapitel 01: Grad, Radiant, sin, cos, tan)          */
/* -------------------------------------------------------------------------- */

const QUICK_ANGLES = [0, 30, 45, 60, 90, 120, 135, 180, 225, 270, 300];

export function TrigUnitCircleLab() {
  const [angleDeg, setAngleDeg] = useState<number>(45);
  const state = useMemo(() => computeUnitCircleState(angleDeg), [angleDeg]);

  const cx = 175;
  const cy = 165;
  const r = 112;
  const px = cx + r * state.cosValue;
  const py = cy - r * state.sinValue;

  // Arc path for angle indicator
  const arcR = 32;
  const arcEndX = cx + arcR * state.cosValue;
  const arcEndY = cy - arcR * state.sinValue;
  const largeArc = state.angleDeg > 180 ? 1 : 0;

  // Tangent line segment at x = cx + r (only drawn if |tan| <= 2.4 so it stays inside SVG)
  const showTanSegment =
    state.tanValue !== null && Math.abs(state.tanValue) <= 2.4;
  const tanY =
    state.tanValue !== null ? cy - r * state.tanValue : cy;

  return (
    <div
      data-no-studio-swipe="true"
      className="rounded-2xl border border-slate-200 bg-slate-50/75 p-4 sm:p-5 space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div>
          <p className="text-xs font-semibold text-[#0d9488]">
            Interaktives Labor · Einheitskreis (r = 1)
          </p>
          <h5 className="font-display text-base sm:text-lg font-bold text-[#0b2545] mt-0.5">
            P(cos α | sin α), Bogenmaß &amp; Quadranten live erkunden
          </h5>
        </div>

        <button
          type="button"
          onClick={() => setAngleDeg(45)}
          className="inline-flex items-center gap-1.5 px-3 min-h-[38px] rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold text-[#0b2545] cursor-pointer self-start sm:self-auto"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>45° Reset</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        {/* Left: Interactive Unit Circle SVG */}
        <div className="lg:col-span-6 bg-white rounded-xl border border-slate-200 p-3">
          <svg
            viewBox="0 0 380 330"
            className="w-full max-w-[380px] mx-auto h-auto"
            role="img"
            aria-label={`Einheitskreis bei ${state.angleDeg} Grad`}
          >
            {/* Quadrant hints */}
            <text x="275" y="42" fontSize="11" fontWeight="700" fill="#94a3b8">
              I (+/+)
            </text>
            <text x="42" y="42" fontSize="11" fontWeight="700" fill="#94a3b8">
              II (−/+)
            </text>
            <text x="42" y="295" fontSize="11" fontWeight="700" fill="#94a3b8">
              III (−/−)
            </text>
            <text x="270" y="295" fontSize="11" fontWeight="700" fill="#94a3b8">
              IV (+/−)
            </text>

            {/* Coordinate Axes */}
            <line x1="25" y1={cy} x2="345" y2={cy} stroke="#cbd5e1" strokeWidth="1.5" />
            <line x1={cx} y1="20" x2={cx} y2="310" stroke="#cbd5e1" strokeWidth="1.5" />

            {/* Unit circle */}
            <circle
              cx={cx}
              cy={cy}
              r={r}
              fill="none"
              stroke="#0b2545"
              strokeWidth="2.2"
            />

            {/* Tangent guide line at x = +1 */}
            <line
              x1={cx + r}
              y1="25"
              x2={cx + r}
              y2="305"
              stroke="#e2e8f0"
              strokeWidth="1.4"
              strokeDasharray="4 4"
            />

            {/* Angle arc */}
            {state.angleDeg > 0 && state.angleDeg < 360 && (
              <path
                d={`M ${cx} ${cy} L ${cx + arcR} ${cy} A ${arcR} ${arcR} 0 ${largeArc} 0 ${arcEndX} ${arcEndY} Z`}
                fill="#0d9488"
                fillOpacity="0.16"
              />
            )}
            {state.angleDeg > 0 && state.angleDeg < 360 && (
              <path
                d={`M ${cx + arcR} ${cy} A ${arcR} ${arcR} 0 ${largeArc} 0 ${arcEndX} ${arcEndY}`}
                fill="none"
                stroke="#0d9488"
                strokeWidth="2"
              />
            )}

            {/* Cosine projection on x-axis */}
            <line
              x1={cx}
              y1={cy}
              x2={px}
              y2={cy}
              stroke="#0284c7"
              strokeWidth="4.5"
              strokeLinecap="round"
            />

            {/* Sine vertical leg */}
            <line
              x1={px}
              y1={cy}
              x2={px}
              y2={py}
              stroke="#0d9488"
              strokeWidth="4.5"
              strokeLinecap="round"
            />

            {/* Tangent segment */}
            {showTanSegment && (
              <>
                <line
                  x1={cx}
                  y1={cy}
                  x2={cx + r}
                  y2={tanY}
                  stroke="#d97706"
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                />
                <line
                  x1={cx + r}
                  y1={cy}
                  x2={cx + r}
                  y2={tanY}
                  stroke="#d97706"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </>
            )}

            {/* Radius vector */}
            <line
              x1={cx}
              y1={cy}
              x2={px}
              y2={py}
              stroke="#0b2545"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <circle
              cx={px}
              cy={py}
              r="6"
              fill="#0d9488"
              stroke="#ffffff"
              strokeWidth="2"
            />

            {/* Axis Labels */}
            <text x={cx + r + 5} y={cy + 15} fontSize="11" fill="#475569">
              1
            </text>
            <text x={cx - r - 15} y={cy + 15} fontSize="11" fill="#475569">
              −1
            </text>
            <text x={cx + 6} y={cy - r - 6} fontSize="11" fill="#475569">
              1
            </text>
            <text x={cx + 6} y={cy + r + 14} fontSize="11" fill="#475569">
              −1
            </text>
          </svg>
        </div>

        {/* Right: Controls & Readouts */}
        <div className="lg:col-span-6 space-y-3.5">
          <div className="bg-white rounded-xl border border-slate-200 p-3.5 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-semibold text-[#0b2545]">
              <label htmlFor="trig-angle-slider">Winkel α einstellen</label>
              <span className="font-mono text-[#0d9488] tabular-nums">
                {state.angleDeg}° {state.exactRadLabel ? `(${state.exactRadLabel})` : `(${formatTrigNumber(state.angleRad, 2)} rad)`}
              </span>
            </div>
            <input
              id="trig-angle-slider"
              type="range"
              min={0}
              max={360}
              step={1}
              value={angleDeg}
              onChange={(e) => setAngleDeg(Number(e.target.value))}
              className="w-full accent-[#0d9488] cursor-pointer"
            />

            <div className="flex flex-wrap gap-1.5 pt-1">
              {QUICK_ANGLES.map((deg) => (
                <button
                  key={deg}
                  type="button"
                  onClick={() => setAngleDeg(deg)}
                  className={`px-2 py-1 rounded-lg border text-[11px] font-mono font-semibold cursor-pointer tabular-nums ${
                    angleDeg === deg
                      ? 'bg-[#0b2545] text-white border-[#0b2545]'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-[#0d9488]'
                  }`}
                >
                  {deg}°
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-3">
              <div className="text-[11px] font-semibold text-sky-900">
                x_P = cos(α)
              </div>
              <div className="font-mono text-base font-bold text-[#0b2545] tabular-nums mt-0.5">
                {formatTrigNumber(state.cosValue, 3)}
              </div>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3">
              <div className="text-[11px] font-semibold text-emerald-900">
                y_P = sin(α)
              </div>
              <div className="font-mono text-base font-bold text-[#0b2545] tabular-nums mt-0.5">
                {formatTrigNumber(state.sinValue, 3)}
              </div>
            </div>
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3">
              <div className="text-[11px] font-semibold text-amber-900">
                <InlineMath latex="\tan(\alpha) = \frac{\sin(\alpha)}{\cos(\alpha)}" />
              </div>
              <div className="font-mono text-base font-bold text-[#0b2545] tabular-nums mt-0.5">
                {state.tanValue === null
                  ? 'nicht definiert'
                  : formatTrigNumber(state.tanValue, 3)}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-3">
              <div className="text-[11px] font-semibold text-slate-500">
                Bogenmaß (rad)
              </div>
              <div className="font-mono text-base font-bold text-[#0b2545] tabular-nums mt-0.5">
                {formatTrigNumber(state.angleRad, 3)} rad
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-700">
            <strong>Quadrant {state.quadrant}:</strong>{' '}
            {state.axisNote
              ? state.axisNote
              : `sin(α) ist ${state.sinValue >= 0 ? 'positiv (+)' : 'negativ (−)'}, cos(α) ist ${
                  state.cosValue >= 0 ? 'positiv (+)' : 'negativ (−)'
                }.`}
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Graphen-Vergleich: sin(x), cos(x), tan(x) (Kapitel 02)                  */
/* -------------------------------------------------------------------------- */

export function TrigGraphsLab() {
  const [showSin, setShowSin] = useState(true);
  const [showCos, setShowCos] = useState(true);
  const [showTan, setShowTan] = useState(false);
  const [probeX, setProbeX] = useState<number>(Math.PI / 6);
  const [showLineY, setShowLineY] = useState(false);
  const [lineY, setLineY] = useState<number>(0.5);

  const xMin = -Math.PI / 2;
  const xMax = 2.5 * Math.PI;
  const yMin = -2.2;
  const yMax = 2.2;
  const svgW = 560;
  const svgH = 240;
  const padL = 36;
  const padR = 16;
  const padT = 16;
  const padB = 28;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;

  const toX = (x: number) => padL + ((x - xMin) / (xMax - xMin)) * plotW;
  const toY = (y: number) => padT + ((yMax - y) / (yMax - yMin)) * plotH;

  const buildCurve = (fn: (x: number) => number) => {
    const pts: string[] = [];
    const steps = 180;
    for (let i = 0; i <= steps; i += 1) {
      const x = xMin + (i / steps) * (xMax - xMin);
      const y = fn(x);
      pts.push(`${i === 0 ? 'M' : 'L'} ${toX(x).toFixed(1)} ${toY(y).toFixed(1)}`);
    }
    return pts.join(' ');
  };

  // Tangent branches separated by vertical asymptotes at -pi/2, pi/2, 3pi/2, 5pi/2
  const tanBranches = useMemo(() => {
    const intervals: [number, number][] = [
      [-Math.PI / 2 + 0.08, Math.PI / 2 - 0.08],
      [Math.PI / 2 + 0.08, (3 * Math.PI) / 2 - 0.08],
      [(3 * Math.PI) / 2 + 0.08, (5 * Math.PI) / 2 - 0.08],
    ];
    return intervals.map(([a, b]) => {
      const cmds: string[] = [];
      const steps = 60;
      let started = false;
      for (let i = 0; i <= steps; i += 1) {
        const x = a + (i / steps) * (b - a);
        const y = Math.tan(x);
        if (Math.abs(y) > yMax) {
          started = false;
          continue;
        }
        cmds.push(`${started ? 'L' : 'M'} ${toX(x).toFixed(1)} ${toY(y).toFixed(1)}`);
        started = true;
      }
      return cmds.join(' ');
    });
  }, []);

  const sinPath = useMemo(() => buildCurve(Math.sin), []);
  const cosPath = useMemo(() => buildCurve(Math.cos), []);

  const tanVal = Math.abs(Math.cos(probeX)) < 0.02 ? null : Math.tan(probeX);

  return (
    <div
      data-no-studio-swipe="true"
      className="rounded-2xl border border-slate-200 bg-slate-50/75 p-4 sm:p-5 space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div>
          <p className="text-xs font-semibold text-[#0d9488]">
            Interaktiver Funktions-Plotter · Graphen im Vergleich
          </p>
          <h5 className="font-display text-base sm:text-lg font-bold text-[#0b2545] mt-0.5">
            sin(x), cos(x) &amp; tan(x) mit Polstellen und Schnittgerade y = c
          </h5>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowSin((v) => !v)}
            className={`px-3 min-h-[36px] rounded-lg border text-xs font-bold cursor-pointer ${
              showSin
                ? 'bg-[#0d9488] text-white border-[#0d9488]'
                : 'bg-white text-slate-600 border-slate-200'
            }`}
          >
            sin(x)
          </button>
          <button
            type="button"
            onClick={() => setShowCos((v) => !v)}
            className={`px-3 min-h-[36px] rounded-lg border text-xs font-bold cursor-pointer ${
              showCos
                ? 'bg-[#0284c7] text-white border-[#0284c7]'
                : 'bg-white text-slate-600 border-slate-200'
            }`}
          >
            cos(x)
          </button>
          <button
            type="button"
            onClick={() => setShowTan((v) => !v)}
            className={`px-3 min-h-[36px] rounded-lg border text-xs font-bold cursor-pointer ${
              showTan
                ? 'bg-[#d97706] text-white border-[#d97706]'
                : 'bg-white text-slate-600 border-slate-200'
            }`}
          >
            tan(x)
          </button>
          <button
            type="button"
            onClick={() => setShowLineY((v) => !v)}
            className={`px-3 min-h-[36px] rounded-lg border text-xs font-bold cursor-pointer ${
              showLineY
                ? 'bg-[#0b2545] text-white border-[#0b2545]'
                : 'bg-white text-slate-600 border-slate-200'
            }`}
          >
            Gerade y = c
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-3">
        <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-auto" role="img" aria-label="Graphen der Winkelfunktionen">
          {/* y = ±1 guide lines */}
          <line x1={padL} y1={toY(1)} x2={svgW - padR} y2={toY(1)} stroke="#e2e8f0" strokeDasharray="4 4" />
          <line x1={padL} y1={toY(-1)} x2={svgW - padR} y2={toY(-1)} stroke="#e2e8f0" strokeDasharray="4 4" />
          {/* x and y axes */}
          <line x1={padL} y1={toY(0)} x2={svgW - padR} y2={toY(0)} stroke="#0b2545" strokeWidth="1.5" />
          <line x1={toX(0)} y1={padT} x2={toX(0)} y2={svgH - padB} stroke="#0b2545" strokeWidth="1.5" />

          {/* Pi tick marks */}
          {[
            { val: 0, label: '0' },
            { val: Math.PI / 2, label: 'π/2' },
            { val: Math.PI, label: 'π' },
            { val: (3 * Math.PI) / 2, label: '3π/2' },
            { val: 2 * Math.PI, label: '2π' },
          ].map((tick) => (
            <g key={tick.label}>
              <line
                x1={toX(tick.val)}
                y1={padT}
                x2={toX(tick.val)}
                y2={svgH - padB}
                stroke={showTan && (tick.label === 'π/2' || tick.label === '3π/2') ? '#f59e0b' : '#f1f5f9'}
                strokeDasharray={showTan && (tick.label === 'π/2' || tick.label === '3π/2') ? '4 4' : undefined}
              />
              <text
                x={toX(tick.val)}
                y={svgH - 8}
                textAnchor="middle"
                fontSize="10.5"
                fontWeight="600"
                fill="#475569"
              >
                {tick.label}
              </text>
            </g>
          ))}

          <text x={padL - 12} y={toY(1) + 4} textAnchor="end" fontSize="10.5" fill="#475569">1</text>
          <text x={padL - 12} y={toY(-1) + 4} textAnchor="end" fontSize="10.5" fill="#475569">−1</text>

          {showTan &&
            tanBranches.map((d, idx) => (
              <path key={idx} d={d} fill="none" stroke="#d97706" strokeWidth="2.4" />
            ))}
          {showCos && <path d={cosPath} fill="none" stroke="#0284c7" strokeWidth="2.5" />}
          {showSin && <path d={sinPath} fill="none" stroke="#0d9488" strokeWidth="3" />}

          {showLineY && (
            <line
              x1={padL}
              y1={toY(lineY)}
              x2={svgW - padR}
              y2={toY(lineY)}
              stroke="#dc2626"
              strokeWidth="1.8"
              strokeDasharray="6 3"
            />
          )}

          {/* Probe x line */}
          <line
            x1={toX(probeX)}
            y1={padT}
            x2={toX(probeX)}
            y2={svgH - padB}
            stroke="#0b2545"
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />
          {showSin && (
            <circle cx={toX(probeX)} cy={toY(Math.sin(probeX))} r="4.5" fill="#0d9488" stroke="#fff" strokeWidth="1.5" />
          )}
          {showCos && (
            <circle cx={toX(probeX)} cy={toY(Math.cos(probeX))} r="4.5" fill="#0284c7" stroke="#fff" strokeWidth="1.5" />
          )}
        </svg>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="bg-white rounded-xl border border-slate-200 p-3 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#0b2545]">
            <label htmlFor="trig-graph-x">x-Position abfahren</label>
            <span className="font-mono text-[#0d9488] tabular-nums">
              x = {formatTrigNumber(probeX, 2)} rad ({Math.round((probeX * 180) / Math.PI)}°)
            </span>
          </div>
          <input
            id="trig-graph-x"
            type="range"
            min={0}
            max={Number((2 * Math.PI).toFixed(2))}
            step={0.05}
            value={probeX}
            onChange={(e) => setProbeX(Number(e.target.value))}
            className="w-full accent-[#0d9488] cursor-pointer"
          />
          <div className="flex flex-wrap gap-3 text-xs font-mono tabular-nums pt-1 text-slate-700">
            <span>sin = {formatTrigNumber(Math.sin(probeX), 2)}</span>
            <span>cos = {formatTrigNumber(Math.cos(probeX), 2)}</span>
            <span>tan = {tanVal === null ? 'Polstelle' : formatTrigNumber(tanVal, 2)}</span>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-3 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#0b2545]">
            <label htmlFor="trig-line-y">Schnittgerade y = c {showLineY ? '(aktiv)' : '(klick oben)'}</label>
            <span className="font-mono text-rose-700 tabular-nums">
              c = {formatTrigNumber(lineY, 2)}
            </span>
          </div>
          <input
            id="trig-line-y"
            type="range"
            min={-1.5}
            max={1.5}
            step={0.1}
            value={lineY}
            onChange={(e) => {
              setShowLineY(true);
              setLineY(Number(e.target.value));
            }}
            className="w-full accent-rose-600 cursor-pointer"
          />
          <p className="text-[11px] text-slate-600">
            {Math.abs(lineY) > 1
              ? 'Für |c| > 1 hat nur tan(x) = c Schnittpunkte — sin(x) und cos(x) erreichen maximal ±1!'
              : 'Beobachte: In einer Periode 2π gibt es bis zu 2 Schnittpunkte (Symmetrie!).'}
          </p>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Allgemeine Sinusfunktion y = a·sin(b·x + c) + d & High Roller (Kap. 03) */
/* -------------------------------------------------------------------------- */

export function TrigWaveParamsLab() {
  const [a, setA] = useState(2);
  const [b, setB] = useState(1);
  const [c, setC] = useState(0);
  const [d, setD] = useState(0);
  const [highRollerPreset, setHighRollerPreset] = useState(false);

  const metrics = useMemo(() => computeGeneralSineMetrics(a, b, c, d), [a, b, c, d]);

  const svgW = 540;
  const svgH = 210;
  const padL = 38;
  const padR = 16;
  const padT = 16;
  const padB = 26;
  const xMin = 0;
  const xMax = highRollerPreset ? 1800 : 2 * Math.PI;
  const yAbs = highRollerPreset ? 600 : Math.max(3.2, Math.abs(d) + Math.abs(a) + 0.5);
  const yMin = highRollerPreset ? 0 : -yAbs;
  const yMax = highRollerPreset ? 600 : yAbs;

  const toX = (x: number) => padL + ((x - xMin) / (xMax - xMin)) * (svgW - padL - padR);
  const toY = (y: number) => padT + ((yMax - y) / (yMax - yMin)) * (svgH - padT - padB);

  const pathD = useMemo(() => {
    const cmds: string[] = [];
    const steps = 160;
    for (let i = 0; i <= steps; i += 1) {
      const x = xMin + (i / steps) * (xMax - xMin);
      const y = highRollerPreset
        ? computeGeneralSine(x, 260, Math.PI / 900, -Math.PI / 2, 290)
        : computeGeneralSine(x, a, b, c, d);
      cmds.push(`${i === 0 ? 'M' : 'L'} ${toX(x).toFixed(1)} ${toY(y).toFixed(1)}`);
    }
    return cmds.join(' ');
  }, [a, b, c, d, highRollerPreset, xMax]);

  const applyPreset = (kind: 'std' | 'double' | 'roller') => {
    if (kind === 'std') {
      setHighRollerPreset(false);
      setA(1);
      setB(1);
      setC(0);
      setD(0);
    } else if (kind === 'double') {
      setHighRollerPreset(false);
      setA(2);
      setB(2);
      setC(-Math.PI / 2);
      setD(0.5);
    } else {
      setHighRollerPreset(true);
    }
  };

  return (
    <div
      data-no-studio-swipe="true"
      className="rounded-2xl border border-slate-200 bg-slate-50/75 p-4 sm:p-5 space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div>
          <p className="text-xs font-semibold text-[#0d9488]">
            Interaktives Parameter-Labor · y = a · sin(b·x + c) + d
          </p>
          <h5 className="font-display text-base sm:text-lg font-bold text-[#0b2545] mt-0.5">
            Amplitude, Periode, Verschiebung &amp; Riesenrad „High Roller“
          </h5>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => applyPreset('std')}
            className="px-2.5 min-h-[36px] rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold text-[#0b2545] cursor-pointer"
          >
            sin(x)
          </button>
          <button
            type="button"
            onClick={() => applyPreset('double')}
            className="px-2.5 min-h-[36px] rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold text-[#0b2545] cursor-pointer"
          >
            2·sin(2x − π/2) + 0,5
          </button>
          <button
            type="button"
            onClick={() => applyPreset('roller')}
            className={`px-2.5 min-h-[36px] rounded-lg border text-xs font-bold cursor-pointer ${
              highRollerPreset
                ? 'bg-[#0b2545] text-white border-[#0b2545]'
                : 'bg-emerald-50 text-[#0f766e] border-emerald-200 hover:bg-emerald-100'
            }`}
          >
            High Roller (5.101)
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-3">
        <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-auto" role="img" aria-label="Allgemeine Sinusfunktion">
          <line x1={padL} y1={toY(highRollerPreset ? 290 : d)} x2={svgW - padR} y2={toY(highRollerPreset ? 290 : d)} stroke="#cbd5e1" strokeDasharray="4 4" />
          <line x1={padL} y1={toY(0)} x2={svgW - padR} y2={toY(0)} stroke="#0b2545" strokeWidth="1.4" />
          <line x1={padL} y1={padT} x2={padL} y2={svgH - padB} stroke="#0b2545" strokeWidth="1.4" />
          <path d={pathD} fill="none" stroke="#0d9488" strokeWidth="3" />
          {highRollerPreset ? (
            <>
              <text x={toX(0)} y={svgH - 8} fontSize="10" fill="#475569">0 s</text>
              <text x={toX(600)} y={svgH - 8} textAnchor="middle" fontSize="10" fill="#475569">600 s (10 min)</text>
              <text x={toX(900)} y={svgH - 8} textAnchor="middle" fontSize="10" fill="#0d9488" fontWeight="700">900 s (Max 550 ft)</text>
              <text x={toX(1200)} y={svgH - 8} textAnchor="middle" fontSize="10" fill="#475569">1200 s</text>
              <text x={toX(1800) - 6} y={svgH - 8} textAnchor="end" fontSize="10" fill="#475569">1800 s</text>
              <circle cx={toX(600)} cy={toY(420)} r="4.5" fill="#d97706" />
              <circle cx={toX(1200)} cy={toY(420)} r="4.5" fill="#d97706" />
            </>
          ) : (
            <>
              <text x={toX(Math.PI)} y={svgH - 8} textAnchor="middle" fontSize="10.5" fill="#475569">π</text>
              <text x={toX(2 * Math.PI) - 4} y={svgH - 8} textAnchor="end" fontSize="10.5" fill="#475569">2π</text>
            </>
          )}
        </svg>
      </div>

      {!highRollerPreset ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {[
            { id: 'param-a', label: 'a (Amplitude)', val: a, set: setA, min: -3, max: 3, step: 0.5 },
            { id: 'param-b', label: 'b (Frequenzfaktor)', val: b, set: setB, min: 0.5, max: 4, step: 0.5 },
            { id: 'param-c', label: 'c (Phase)', val: c, set: setC, min: -3, max: 3, step: 0.5 },
            { id: 'param-d', label: 'd (Höhe)', val: d, set: setD, min: -2, max: 2, step: 0.5 },
          ].map((ctrl) => (
            <div key={ctrl.id} className="bg-white rounded-xl border border-slate-200 p-2.5 space-y-1">
              <div className="flex items-center justify-between text-[11px] font-semibold text-[#0b2545]">
                <label htmlFor={ctrl.id}>{ctrl.label}</label>
                <span className="font-mono text-[#0d9488] tabular-nums">{formatTrigNumber(ctrl.val, 1)}</span>
              </div>
              <input
                id={ctrl.id}
                type="range"
                min={ctrl.min}
                max={ctrl.max}
                step={ctrl.step}
                value={ctrl.val}
                onChange={(e) => ctrl.set(Number(e.target.value))}
                className="w-full accent-[#0d9488] cursor-pointer"
              />
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs text-emerald-950 space-y-2">
          <div className="font-bold">
            High Roller Riesenrad:{' '}
            <InlineMath latex="h(t) = 260 \cdot \sin\!\left(\frac{\pi}{900} \cdot t - \frac{\pi}{2}\right) + 290" />
          </div>
          <p className="leading-relaxed">
            Durchmesser <InlineMath latex="= 2 \cdot 260 = 520\,\text{ft}" /> · Umlaufzeit{' '}
            <InlineMath latex="T = \frac{2\pi}{\frac{\pi}{900}} = 1800\,\text{s} = 30\,\text{min}" /> · Die
            markierten Punkte zeigen <InlineMath latex="t_1 = 600\,\text{s}\;(10\,\text{min})" /> und den
            symmetrischen Punkt beim Hinunterfahren <InlineMath latex="t_2 = 1200\,\text{s}\;(20\,\text{min})" />.
          </p>
        </div>
      )}

      {!highRollerPreset && (
        <div className="grid grid-cols-3 gap-2.5 text-xs">
          <div className="bg-white rounded-xl border border-slate-200 p-2.5">
            <div className="text-slate-500">
              Periode <InlineMath latex="p = \frac{2\pi}{|b|}" />
            </div>
            <div className="font-mono font-bold text-[#0b2545] tabular-nums mt-0.5">
              {formatTrigNumber(metrics.period, 2)} rad
            </div>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-2.5">
            <div className="text-slate-500">Wertebereich W_f</div>
            <div className="font-mono font-bold text-[#0b2545] tabular-nums mt-0.5">
              [{formatTrigNumber(metrics.minY, 1)}; {formatTrigNumber(metrics.maxY, 1)}]
            </div>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-2.5">
            <div className="text-slate-500">Nullstelle (bei d=0)</div>
            <div className="font-mono font-bold text-[#0b2545] tabular-nums mt-0.5">
              {metrics.primaryZero === null ? 'verschoben' : `${formatTrigNumber(metrics.primaryZero, 2)} rad`}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. Arcusfunktionen-Labor (Kapitel 04: Spiegelung an y = x & Werte-Tester)  */
/* -------------------------------------------------------------------------- */

export function TrigArcusLab() {
  const [arcFn, setArcFn] = useState<'arcsin' | 'arccos' | 'arctan'>('arcsin');
  const [inputVal, setInputVal] = useState<number>(0.5);

  const clampedInput =
    arcFn === 'arctan' ? inputVal : Math.max(-1, Math.min(1, inputVal));
  const outputRad =
    arcFn === 'arcsin'
      ? Math.asin(clampedInput)
      : arcFn === 'arccos'
      ? Math.acos(clampedInput)
      : Math.atan(clampedInput);
  const outputDeg = (outputRad * 180) / Math.PI;

  const meta =
    arcFn === 'arcsin'
      ? {
          titleLatex: 'y = \\arcsin(x)',
          domainLatex: 'D_f = [-1;\\; 1]',
          rangeLatex: 'W_f = \\left[-\\frac{\\pi}{2};\\; \\frac{\\pi}{2}\\right]',
          rangeDeg: '(-90° bis +90°)',
          restrictedLatex: '\\sin(x)\\text{ eingeschränkt auf }\\left[-\\frac{\\pi}{2};\\; \\frac{\\pi}{2}\\right]',
        }
      : arcFn === 'arccos'
      ? {
          titleLatex: 'y = \\arccos(x)',
          domainLatex: 'D_f = [-1;\\; 1]',
          rangeLatex: 'W_f = [0;\\; \\pi]',
          rangeDeg: '(0° bis 180°)',
          restrictedLatex: '\\cos(x)\\text{ eingeschränkt auf }[0;\\; \\pi]',
        }
      : {
          titleLatex: 'y = \\arctan(x)',
          domainLatex: 'D_f = \\mathbb{R}',
          rangeLatex: 'W_f = \\left]-\\frac{\\pi}{2};\\; \\frac{\\pi}{2}\\right[',
          rangeDeg: '(offenes Intervall -90° bis +90°)',
          restrictedLatex: '\\tan(x)\\text{ eingeschränkt auf }\\left]-\\frac{\\pi}{2};\\; \\frac{\\pi}{2}\\right[',
        };

  return (
    <div
      data-no-studio-swipe="true"
      className="rounded-2xl border border-slate-200 bg-slate-50/75 p-4 sm:p-5 space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div>
          <p className="text-xs font-semibold text-[#0d9488]">
            Interaktives Umkehrfunktions-Labor · Arcusfunktionen
          </p>
          <h5 className="font-display text-base sm:text-lg font-bold text-[#0b2545] mt-0.5">
            Winkel aus Funktionswert eindeutig berechnen
          </h5>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(['arcsin', 'arccos', 'arctan'] as const).map((fn) => (
            <button
              key={fn}
              type="button"
              onClick={() => setArcFn(fn)}
              className={`px-3 min-h-[36px] rounded-lg border text-xs font-mono font-bold cursor-pointer ${
                arcFn === fn
                  ? 'bg-[#0b2545] text-white border-[#0b2545]'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-[#0d9488]'
              }`}
            >
              {fn}(x)
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-2.5">
          <div className="text-base font-bold text-[#0b2545]">
            <InlineMath latex={meta.titleLatex} />
          </div>
          <div className="text-xs text-slate-700 space-y-1.5">
            <div>
              <InlineMath latex={meta.restrictedLatex} />
            </div>
            <div>
              <strong>Definitionsbereich:</strong>{' '}
              <InlineMath latex={meta.domainLatex} />
            </div>
            <div>
              <strong>Wertebereich:</strong>{' '}
              <InlineMath latex={meta.rangeLatex} />{' '}
              <span className="text-slate-500">{meta.rangeDeg}</span>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold text-[#0b2545]">
              <label htmlFor="trig-arcus-input">Eingabewert x testen</label>
              <span className="font-mono text-[#0d9488] tabular-nums">
                x = {formatTrigNumber(clampedInput, 2)}
              </span>
            </div>
            <input
              id="trig-arcus-input"
              type="range"
              min={arcFn === 'arctan' ? -3 : -1}
              max={arcFn === 'arctan' ? 3 : 1}
              step={0.05}
              value={clampedInput}
              onChange={(e) => setInputVal(Number(e.target.value))}
              className="w-full accent-[#0d9488] cursor-pointer"
            />
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col justify-between gap-3">
          <div>
            <div className="text-xs font-semibold text-slate-500">
              Eindeutiger Rückgabewinkel
            </div>
            <div className="font-mono text-2xl font-extrabold text-[#0b2545] tabular-nums mt-1">
              {formatTrigNumber(outputRad, 3)} rad
            </div>
            <div className="font-mono text-sm font-bold text-[#0d9488] tabular-nums">
              ≈ {formatTrigNumber(outputDeg, 1)}°
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[
              { label: '−1', val: -1 },
              { label: '−0,5', val: -0.5 },
              { label: '0', val: 0 },
              { label: '0,5', val: 0.5 },
              { label: '√2/2', val: Math.SQRT1_2 },
              { label: '1', val: 1 },
            ].map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => setInputVal(Number(p.val.toFixed(3)))}
                className="px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50 hover:border-[#0d9488] text-xs font-mono font-semibold text-[#0b2545] cursor-pointer"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. Summensätze & Termumformungs-Trainer (Kapitel 05)                       */
/* -------------------------------------------------------------------------- */

interface IdentityWorkedCase {
  id: string;
  labelLatex: string;
  task: string;
  steps: { rule: string; latex: string }[];
}

const IDENTITY_CASES: readonly IdentityWorkedCase[] = [
  {
    id: 'eq599c',
    labelLatex: '2\\sin^2(x)=3\\cos(x)+3',
    task: 'Gleichung mit Pythagoras lösen (Buch 5.99c in $G = [0; 2\\pi[$):',
    steps: [
      {
        rule: 'Pythagoras $\\sin^2(x) = 1 - \\cos^2(x)$ einsetzen',
        latex: '2 \\cdot (1 - \\cos^2(x)) = 3\\cos(x) + 3',
      },
      {
        rule: 'Klammer auflösen & auf eine Seite bringen',
        latex: '2\\cos^2(x) + 3\\cos(x) + 1 = 0',
      },
      {
        rule: 'Substitution $z = \\cos(x)$ (Mitternachtsformel)',
        latex: 'z_{1,2} = \\frac{-3 \\pm \\sqrt{9 - 8}}{4} \\;\\Rightarrow\\; z_1 = -1,\\; z_2 = -\\frac{1}{2}',
      },
      {
        rule: 'Rücksubstitution liefert alle Winkel in $[0; 2\\pi[$',
        latex: '\\mathbb{L} = \\left\\{\\frac{2\\pi}{3};\\; \\pi;\\; \\frac{4\\pi}{3}\\right\\}',
      },
    ],
  },
  {
    id: 'eq599a',
    labelLatex: '\\cos^2(x)-\\sin^2(x)=0{,}5',
    task: 'Gleichung mit Doppelwinkelformel lösen (Buch 5.99a in $G = [0; 2\\pi[$):',
    steps: [
      {
        rule: 'Beziehung $\\cos^2(x) - \\sin^2(x) = \\cos(2x)$ erkennen',
        latex: '\\cos(2x) = 0{,}5',
      },
      {
        rule: 'Basiswinkel & Symmetrie für $2x$ ($2\\pi - u_1$)',
        latex: '2x_1 = \\frac{\\pi}{3} + k \\cdot 2\\pi \\quad\\lor\\quad 2x_2 = \\frac{5\\pi}{3} + k \\cdot 2\\pi',
      },
      {
        rule: 'Durch 2 teilen ($\\mid : 2$, Periode halbiert sich auf $\\pi$)',
        latex: 'x_1 = \\frac{\\pi}{6} + k\\pi \\quad\\lor\\quad x_2 = \\frac{5\\pi}{6} + k\\pi',
      },
      {
        rule: 'Für $k = 0$ und $k = 1$ entstehen 4 Lösungen',
        latex: '\\mathbb{L} = \\left\\{\\frac{\\pi}{6};\\; \\frac{5\\pi}{6};\\; \\frac{7\\pi}{6};\\; \\frac{11\\pi}{6}\\right\\}',
      },
    ],
  },
  {
    id: 'sin75',
    labelLatex: '\\sin(75^\\circ)',
    task: 'Berechne $\\sin(75^\\circ)$ exakt ohne Taschenrechner (Buch 5.40b):',
    steps: [
      { rule: 'Winkel in Sonderwinkel zerlegen', latex: '\\sin(75^\\circ) = \\sin(45^\\circ + 30^\\circ)' },
      { rule: '1. Summensatz („Si-Co-Co-Si“)', latex: '= \\sin(45^\\circ)\\cdot\\cos(30^\\circ) + \\cos(45^\\circ)\\cdot\\sin(30^\\circ)' },
      { rule: 'Exakte Brüche einsetzen', latex: '= \\frac{\\sqrt{2}}{2} \\cdot \\frac{\\sqrt{3}}{2} + \\frac{\\sqrt{2}}{2} \\cdot \\frac{1}{2}' },
      { rule: 'Auf einen Bruchstrich zusammenfassen', latex: '= \\frac{\\sqrt{6} + \\sqrt{2}}{4} \\approx 0{,}966' },
    ],
  },
  {
    id: 'cos165',
    labelLatex: '\\cos(165^\\circ)',
    task: 'Berechne $\\cos(165^\\circ)$ exakt mit dem 1. Summensatz (Buch 5.40a):',
    steps: [
      { rule: 'Winkel zerlegen', latex: '\\cos(165^\\circ) = \\cos(120^\\circ + 45^\\circ)' },
      { rule: '1. Summensatz („Co-Co-Si-Si“, Minus!)', latex: '= \\cos(120^\\circ)\\cdot\\cos(45^\\circ) - \\sin(120^\\circ)\\cdot\\sin(45^\\circ)' },
      { rule: 'Werte (2. Quadrant beachten!)', latex: '= \\left(-\\frac{1}{2}\\right)\\cdot\\frac{\\sqrt{2}}{2} - \\frac{\\sqrt{3}}{2}\\cdot\\frac{\\sqrt{2}}{2}' },
      { rule: 'Ergebnis als sauberer Bruch', latex: '= -\\frac{\\sqrt{2} + \\sqrt{6}}{4} \\approx -0{,}966' },
    ],
  },
  {
    id: 'quadsum',
    labelLatex: '(\\sin\\alpha + \\cos\\alpha)^2',
    task: 'Vereinfache $(\\sin(\\alpha) + \\cos(\\alpha))^2$ vollständig (Buch 5.46b):',
    steps: [
      { rule: 'Binomische Formel $(a + b)^2$', latex: '= \\sin^2(\\alpha) + 2\\cdot\\sin(\\alpha)\\cdot\\cos(\\alpha) + \\cos^2(\\alpha)' },
      { rule: 'Pythagoras $\\sin^2(\\alpha) + \\cos^2(\\alpha) = 1$', latex: '= 1 + 2\\cdot\\sin(\\alpha)\\cdot\\cos(\\alpha)' },
      { rule: 'Doppelwinkel $2\\sin(\\alpha)\\cos(\\alpha) = \\sin(2\\alpha)$', latex: '= 1 + \\sin(2\\alpha)' },
    ],
  },
];

export function TrigIdentityExplorer() {
  const [caseId, setCaseId] = useState<string>(IDENTITY_CASES[0].id);
  const [visibleSteps, setVisibleSteps] = useState<number>(2);

  const activeCase =
    IDENTITY_CASES.find((c) => c.id === caseId) || IDENTITY_CASES[0];

  const handleSelectCase = (id: string) => {
    setCaseId(id);
    setVisibleSteps(1);
  };

  return (
    <div
      data-no-studio-swipe="true"
      className="rounded-2xl border border-slate-200 bg-slate-50/75 p-4 sm:p-5 space-y-4"
    >
      <div className="flex flex-col gap-3">
        <div>
          <p className="text-xs font-semibold text-[#0d9488]">
            Schritt-für-Schritt-Schulrechner · Summensätze &amp; Goniometrische Gleichungen
          </p>
          <h5 className="font-display text-base sm:text-lg font-bold text-[#0b2545] mt-0.5">
            <RichMathText text={activeCase.task} />
          </h5>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {IDENTITY_CASES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => handleSelectCase(c.id)}
              className={`px-3 min-h-[38px] rounded-lg border text-xs font-bold cursor-pointer transition-colors ${
                c.id === activeCase.id
                  ? 'bg-[#0b2545] text-white border-[#0b2545]'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-[#0d9488]'
              }`}
            >
              <InlineMath latex={c.labelLatex} />
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2.5">
        {activeCase.steps.slice(0, visibleSteps).map((st, idx) => (
          <div
            key={st.rule}
            className="bg-white rounded-xl border border-slate-200 px-4 py-3 space-y-1.5"
          >
            <div className="text-xs font-semibold text-[#0d9488]">
              Schritt {idx + 1}: <RichMathText text={st.rule} />
            </div>
            <div className="text-[#0b2545] overflow-x-auto">
              <BlockMath latex={st.latex} />
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() =>
            setVisibleSteps((v) => Math.min(activeCase.steps.length, v + 1))
          }
          disabled={visibleSteps >= activeCase.steps.length}
          className="inline-flex items-center gap-1.5 px-3.5 min-h-[38px] rounded-xl bg-[#0d9488] hover:bg-[#0f766e] disabled:opacity-40 text-white text-xs font-semibold cursor-pointer disabled:cursor-not-allowed"
        >
          <span>Nächster Rechenschritt</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => setVisibleSteps(activeCase.steps.length)}
          className="px-3 min-h-[38px] rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold text-[#0b2545] cursor-pointer"
        >
          Alle Schritte zeigen
        </button>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 6. Goniometrischer Gleichungslöser (Kapitel 06)                            */
/* -------------------------------------------------------------------------- */

export function TrigEquationSolverLab() {
  const [fn, setFn] = useState<TrigFunctionId>('sin');
  const [k, setK] = useState<number>(2);
  const [target, setTarget] = useState<number>(0.3);
  const [domainMode, setDomainMode] = useState<DomainMode>('deg');

  const solution = useMemo(
    () => solveGoniometricEquationInDomain(fn, k, target, domainMode),
    [fn, k, target, domainMode]
  );

  const svgW = 540;
  const svgH = 190;
  const padL = 36;
  const padR = 16;
  const padT = 16;
  const padB = 26;
  const xMaxRad = 2 * Math.PI;
  const yMax = Math.max(1.5, Math.min(3.5, Math.abs(target) + 0.5));
  const yMin = -yMax;

  const toX = (xRad: number) =>
    padL + (xRad / xMaxRad) * (svgW - padL - padR);
  const toY = (y: number) =>
    padT + ((yMax - y) / (yMax - yMin)) * (svgH - padT - padB);

  const curvePath = useMemo(() => {
    const cmds: string[] = [];
    const steps = 200;
    let penDown = false;
    for (let i = 0; i <= steps; i += 1) {
      const x = (i / steps) * xMaxRad;
      const arg = k * x;
      const y =
        fn === 'sin'
          ? Math.sin(arg)
          : fn === 'cos'
          ? Math.cos(arg)
          : Math.tan(arg);
      if (!Number.isFinite(y) || Math.abs(y) > yMax) {
        penDown = false;
        continue;
      }
      cmds.push(`${penDown ? 'L' : 'M'} ${toX(x).toFixed(1)} ${toY(y).toFixed(1)}`);
      penDown = true;
    }
    return cmds.join(' ');
  }, [fn, k, yMax]);

  const applyPreset = (
    pFn: TrigFunctionId,
    pK: number,
    pTarget: number,
    pDomain: DomainMode
  ) => {
    setFn(pFn);
    setK(pK);
    setTarget(pTarget);
    setDomainMode(pDomain);
  };

  return (
    <div
      data-no-studio-swipe="true"
      className="rounded-2xl border border-slate-200 bg-slate-50/75 p-4 sm:p-5 space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div>
          <p className="text-xs font-semibold text-[#0d9488]">
            Interaktiver Gleichungs-Löser · {fn}({k === 1 ? 'x' : `${k}x`}) ={' '}
            {formatTrigNumber(target, 2)}
          </p>
          <h5 className="font-display text-base sm:text-lg font-bold text-[#0b2545] mt-0.5">
            Alle Lösungen im Grundbereich{' '}
            {domainMode === 'deg' ? 'G = [0; 360°[' : 'G = [0; 2π['}
          </h5>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => applyPreset('sin', 2, 0.3, 'deg')}
            className="px-2.5 min-h-[34px] rounded-lg border border-slate-200 bg-white hover:border-[#0d9488] text-[11px] font-mono font-semibold cursor-pointer"
          >
            5.93a: sin(2x)=0,3
          </button>
          <button
            type="button"
            onClick={() => applyPreset('sin', 2, 3, 'rad')}
            className="px-2.5 min-h-[34px] rounded-lg border border-slate-200 bg-white hover:border-[#0d9488] text-[11px] font-mono font-semibold cursor-pointer"
          >
            5.95a: sin(2x)=3
          </button>
          <button
            type="button"
            onClick={() => applyPreset('cos', 3, -0.2, 'rad')}
            className="px-2.5 min-h-[34px] rounded-lg border border-slate-200 bg-white hover:border-[#0d9488] text-[11px] font-mono font-semibold cursor-pointer"
          >
            5.95c: cos(3x)=−0,2
          </button>
          <button
            type="button"
            onClick={() => applyPreset('tan', 1, 1.5, 'rad')}
            className="px-2.5 min-h-[34px] rounded-lg border border-slate-200 bg-white hover:border-[#0d9488] text-[11px] font-mono font-semibold cursor-pointer"
          >
            5.35b: tan(x)=1,5
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
        <div className="bg-white rounded-xl border border-slate-200 p-2.5 flex items-center justify-between gap-1">
          {(['sin', 'cos', 'tan'] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFn(f)}
              className={`flex-1 py-1.5 rounded-lg text-xs font-mono font-bold cursor-pointer ${
                fn === f
                  ? 'bg-[#0b2545] text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-2.5 space-y-1">
          <div className="flex justify-between text-[11px] font-semibold">
            <label htmlFor="eq-k">Faktor k</label>
            <span className="font-mono text-[#0d9488]">{k}</span>
          </div>
          <input
            id="eq-k"
            type="range"
            min={0.5}
            max={4}
            step={0.5}
            value={k}
            onChange={(e) => setK(Number(e.target.value))}
            className="w-full accent-[#0d9488] cursor-pointer"
          />
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-2.5 space-y-1">
          <div className="flex justify-between text-[11px] font-semibold">
            <label htmlFor="eq-target">Zielwert c</label>
            <span className="font-mono text-[#0d9488]">{formatTrigNumber(target, 1)}</span>
          </div>
          <input
            id="eq-target"
            type="range"
            min={-1.5}
            max={3}
            step={0.1}
            value={target}
            onChange={(e) => setTarget(Number(e.target.value))}
            className="w-full accent-[#0d9488] cursor-pointer"
          />
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-2.5 flex items-center justify-between gap-1">
          {(
            [
              { id: 'deg', label: 'DEG [0; 360°[' },
              { id: 'rad', label: 'RAD [0; 2π[' },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setDomainMode(m.id)}
              className={`flex-1 py-1.5 rounded-lg text-[11px] font-mono font-bold cursor-pointer ${
                domainMode === m.id
                  ? 'bg-[#0d9488] text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-3">
        <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-auto" role="img" aria-label="Schnittpunkte der goniometrischen Gleichung">
          <line x1={padL} y1={toY(0)} x2={svgW - padR} y2={toY(0)} stroke="#0b2545" strokeWidth="1.4" />
          <line x1={padL} y1={padT} x2={padL} y2={svgH - padB} stroke="#0b2545" strokeWidth="1.4" />
          <path d={curvePath} fill="none" stroke="#0d9488" strokeWidth="2.6" />
          {target >= yMin && target <= yMax && (
            <line
              x1={padL}
              y1={toY(target)}
              x2={svgW - padR}
              y2={toY(target)}
              stroke="#dc2626"
              strokeWidth="1.8"
              strokeDasharray="5 3"
            />
          )}
          {solution.solutionsInDomain.map((sol, idx) => {
            const rad = domainMode === 'deg' ? degToRad(sol) : sol;
            return (
              <circle
                key={idx}
                cx={toX(rad)}
                cy={toY(target)}
                r="4.5"
                fill="#0b2545"
                stroke="#ffffff"
                strokeWidth="1.5"
              />
            );
          })}
          <text x={padL} y={svgH - 8} fontSize="10" fill="#475569">0</text>
          <text x={toX(Math.PI)} y={svgH - 8} textAnchor="middle" fontSize="10" fill="#475569">
            {domainMode === 'deg' ? '180°' : 'π'}
          </text>
          <text x={toX(2 * Math.PI) - 4} y={svgH - 8} textAnchor="end" fontSize="10" fill="#475569">
            {domainMode === 'deg' ? '360°' : '2π'}
          </text>
        </svg>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-3.5 space-y-2 text-xs">
        <div className="font-semibold text-[#0d9488]">{solution.symmetryRuleText}</div>
        {!solution.hasSolutions ? (
          <div className="font-bold text-rose-700">{solution.reasonIfNone}</div>
        ) : (
          <div>
            <span className="font-semibold text-slate-600">
              Gefundene Lösungen ({solution.solutionsInDomain.length}):{' '}
            </span>
            <span className="font-mono font-bold text-[#0b2545] tabular-nums">
              {solution.solutionsInDomain
                .map((s) =>
                  domainMode === 'deg'
                    ? `${formatTrigNumber(s, 2)}°`
                    : `${formatTrigNumber(s, 3)}`
                )
                .join('  |  ')}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 7. Kompakte Formelsammlung & Selbsttest (Kapitel 08)                       */
/* -------------------------------------------------------------------------- */

const TRIG_SELF_TEST = [
  {
    id: 'tq-1',
    prompt: 'Welche Umformung hilft bei $\\cos^2(x) - \\sin^2(x) = 0{,}5$ am schnellsten?',
    options: [
      'Doppelwinkelformel $\\cos^2(x) - \\sin^2(x) = \\cos(2x)$',
      'Einfach $\\cos(x) - \\sin(x) = 0{,}5$ ziehen',
      'Durch $\\sin(x)$ teilen',
      'Die Gleichung hat nie Lösungen',
    ],
    correctIndex: 0,
    explanation:
      'Aus dem 1. Summensatz folgt $\\cos(2x) = \\cos^2(x) - \\sin^2(x) = 0{,}5$, woraus sofort $2x = \\frac{\\pi}{3}$ bzw. $\\frac{5\\pi}{3}$ folgt.',
  },
  {
    id: 'tq-2',
    prompt: 'Welchen exakten Wert hat $\\arcsin(-0{,}5)$ im Bogenmaß?',
    options: [
      '$-\\frac{\\pi}{6}\\;(-30^\\circ)$',
      '$\\frac{5\\pi}{6}\\;(150^\\circ)$',
      '$-\\frac{\\pi}{3}\\;(-60^\\circ)$',
      '$\\frac{\\pi}{6}\\;(30^\\circ)$',
    ],
    correctIndex: 0,
    explanation:
      'Der Wertebereich von $\\arcsin(x)$ ist $\\left[-\\frac{\\pi}{2};\\; \\frac{\\pi}{2}\\right]$. Wegen $\\sin\\left(\\frac{\\pi}{6}\\right) = 0{,}5$ gilt $\\arcsin(-0{,}5) = -\\frac{\\pi}{6}$.',
  },
  {
    id: 'tq-3',
    prompt: 'Wie viele Lösungen hat $\\sin(2x) = 3$ im Bereich $G = [0; 2\\pi[$?',
    options: [
      'Keine Lösung ($\\mathbb{L} = \\{\\;\\}$)',
      'Genau 2 Lösungen',
      'Genau 4 Lösungen',
      'Unendlich viele Lösungen',
    ],
    correctIndex: 0,
    explanation:
      'Der Wertebereich der Sinusfunktion ist $W_f = [-1; 1]$. Der Wert $3$ wird nie erreicht — daher $\\mathbb{L} = \\{\\;\\}$.',
  },
  {
    id: 'tq-4',
    prompt: 'Welche Periode $p$ hat die allgemeine Sinusfunktion $y = 3 \\cdot \\sin(4x - \\pi)$?',
    options: [
      '$p = \\frac{\\pi}{2}$',
      '$p = 2\\pi$',
      '$p = 4\\pi$',
      '$p = \\frac{\\pi}{4}$',
    ],
    correctIndex: 0,
    explanation:
      'Mit $p = \\frac{2\\pi}{b}$ und $b = 4$ ergibt sich $p = \\frac{2\\pi}{4} = \\frac{\\pi}{2}$.',
  },
];

const SPECIAL_ANGLE_LATEX_ROWS = [
  { deg: '0°', rad: '0', sin: '0', cos: '1', tan: '0' },
  { deg: '30°', rad: '\\frac{\\pi}{6}', sin: '\\frac{1}{2}', cos: '\\frac{\\sqrt{3}}{2}', tan: '\\frac{\\sqrt{3}}{3}' },
  { deg: '45°', rad: '\\frac{\\pi}{4}', sin: '\\frac{\\sqrt{2}}{2}', cos: '\\frac{\\sqrt{2}}{2}', tan: '1' },
  { deg: '60°', rad: '\\frac{\\pi}{3}', sin: '\\frac{\\sqrt{3}}{2}', cos: '\\frac{1}{2}', tan: '\\sqrt{3}' },
  { deg: '90°', rad: '\\frac{\\pi}{2}', sin: '1', cos: '0', tan: '\\text{n. def.}' },
  { deg: '120°', rad: '\\frac{2\\pi}{3}', sin: '\\frac{\\sqrt{3}}{2}', cos: '-\\frac{1}{2}', tan: '-\\sqrt{3}' },
  { deg: '180°', rad: '\\pi', sin: '0', cos: '-1', tan: '0' },
  { deg: '270°', rad: '\\frac{3\\pi}{2}', sin: '-1', cos: '0', tan: '\\text{n. def.}' },
  { deg: '360°', rad: '2\\pi', sin: '0', cos: '1', tan: '0' },
] as const;

export function TrigFormulaAndSelfTestWidget() {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [checked, setChecked] = useState(false);

  const score = TRIG_SELF_TEST.filter(
    (q) => answers[q.id] === q.correctIndex
  ).length;

  return (
    <div
      data-no-studio-swipe="true"
      className="rounded-2xl border border-slate-200 bg-slate-50/75 p-4 sm:p-5 space-y-5"
    >
      {/* Sonderwinkel-Tabelle mit echten Bruchstrichen */}
      <div className="bg-white rounded-xl border border-slate-200 p-3.5 sm:p-4 space-y-2.5">
        <div className="flex items-center gap-2 text-xs font-bold text-[#0d9488]">
          <Sliders className="w-4 h-4" />
          <span>Wichtige Sonderwinkel (exakte Brüche &amp; Wurzeln)</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm tabular-nums">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2 pr-3">Grad</th>
                <th className="py-2 px-3">Radiant</th>
                <th className="py-2 px-3">
                  <InlineMath latex="\sin(\alpha)" />
                </th>
                <th className="py-2 px-3">
                  <InlineMath latex="\cos(\alpha)" />
                </th>
                <th className="py-2 pl-3">
                  <InlineMath latex="\tan(\alpha)" />
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-[#0b2545]">
              {SPECIAL_ANGLE_LATEX_ROWS.map((row) => (
                <tr key={row.deg}>
                  <td className="py-2 pr-3 font-mono font-bold">{row.deg}</td>
                  <td className="py-2 px-3 text-[#0d9488] font-bold">
                    <InlineMath latex={row.rad} />
                  </td>
                  <td className="py-2 px-3">
                    <InlineMath latex={row.sin} />
                  </td>
                  <td className="py-2 px-3">
                    <InlineMath latex={row.cos} />
                  </td>
                  <td className="py-2 pl-3">
                    <InlineMath latex={row.tan} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 4-Fragen-Selbsttest */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h5 className="font-display text-base font-bold text-[#0b2545]">
            Schneller 4-Fragen-Selbsttest (Theorie &amp; Rechnen)
          </h5>
          {checked && (
            <span className="font-mono text-xs font-bold text-[#0d9488] tabular-nums">
              {score} / {TRIG_SELF_TEST.length} richtig
            </span>
          )}
        </div>

        <div className="space-y-3">
          {TRIG_SELF_TEST.map((q, qIdx) => {
            const picked = answers[q.id];
            return (
              <div
                key={q.id}
                className="bg-white rounded-xl border border-slate-200 p-3.5 space-y-2.5"
              >
                <div className="text-sm font-bold text-[#0b2545]">
                  {qIdx + 1}. <RichMathText text={q.prompt} />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.options.map((opt, idx) => {
                    const isPicked = picked === idx;
                    const isCorrect = idx === q.correctIndex;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() =>
                          setAnswers((prev) => ({ ...prev, [q.id]: idx }))
                        }
                        className={`text-left px-3 py-2 rounded-lg border text-xs font-semibold cursor-pointer flex items-center gap-2 ${
                          checked && isCorrect
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                            : checked && isPicked && !isCorrect
                            ? 'bg-rose-50 border-rose-300 text-rose-950'
                            : isPicked
                            ? 'bg-[#0b2545] border-[#0b2545] text-white'
                            : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-[#0d9488]'
                        }`}
                      >
                        {checked && isCorrect && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        )}
                        {checked && isPicked && !isCorrect && (
                          <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                        )}
                        <span>
                          <RichMathText text={opt} />
                        </span>
                      </button>
                    );
                  })}
                </div>
                {checked && (
                  <p className="text-xs text-slate-600 pt-1.5 border-t border-slate-100 leading-relaxed">
                    <RichMathText text={q.explanation} />
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setChecked(true)}
            className="inline-flex items-center gap-1.5 px-4 min-h-[40px] rounded-xl bg-[#0d9488] hover:bg-[#0f766e] text-white text-xs font-semibold cursor-pointer"
          >
            <span>Selbsttest auswerten</span>
            <ArrowLeft className="w-3.5 h-3.5 rotate-180" />
          </button>
          {checked && (
            <button
              type="button"
              onClick={() => {
                setAnswers({});
                setChecked(false);
              }}
              className="px-3.5 min-h-[40px] rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold text-[#0b2545] cursor-pointer"
            >
              Zurücksetzen
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
