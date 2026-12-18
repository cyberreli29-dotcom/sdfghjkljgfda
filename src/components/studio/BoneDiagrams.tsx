import React from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, XCircle } from 'lucide-react';
import type { DiagramLabelTask } from '../../types';

interface BoneDiagramsProps {
  task: DiagramLabelTask;
  answers: Record<string, string>;
  activePinId: string | null;
  hoveredPinId?: string | null;
  onSelectPin: (pinId: string) => void;
  showResults: boolean;
}

export function BoneDiagramCanvas({
  task,
  answers,
  activePinId,
  hoveredPinId = null,
  onSelectPin,
  showResults,
}: BoneDiagramsProps) {
  const isLongSection =
    task.diagram === 'long_bone' || task.diagram === 'bone_layers';
  const isClassification = task.diagram === 'connective_classification';
  const isCartilage = task.diagram === 'cartilage_types';
  const isConnectiveFibers = task.diagram === 'connective_fibers';
  const isCirculationVasa = task.diagram === 'circulation_vasa';
  const isVesselLayers = task.diagram === 'vessel_layers';
  const isCapillaryTypes = task.diagram === 'capillary_types';
  const isOscPendulum = task.diagram === 'oscillation_pendulum';
  const isOscSineCurve = task.diagram === 'oscillation_sine_curve';
  const isOscPendulumTypes = task.diagram === 'oscillation_pendulum_types';
  const isHeartLayersChambers = task.diagram === 'heart_layers_chambers';
  const isHeartVessels = task.diagram === 'heart_vessels';
  const isHeartValves = task.diagram === 'heart_valves';
  const isHeartConduction = task.diagram === 'heart_conduction';
  const isHeartCoronaryCycle = task.diagram === 'heart_coronary_cycle';

  return (
    <div className="relative w-full bg-[#f8fafc] border border-slate-200 rounded-2xl overflow-hidden select-none">
      {isLongSection ? (
        <svg
          viewBox="0 0 400 500"
          className="w-full max-h-[430px] mx-auto block"
          role="img"
          aria-label={
            task.diagram === 'bone_layers'
              ? 'Feinbau und Schichten des Röhrenknochens'
              : 'Längsschnitt und Zonen eines Röhrenknochens'
          }
        >
          <defs>
            <linearGradient id="boneOuterGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#e2d9c8" />
              <stop offset="50%" stopColor="#f5efe2" />
              <stop offset="100%" stopColor="#dcd2be" />
            </linearGradient>
            <linearGradient id="yellowMarrowGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#eab308" stopOpacity="0.72" />
            </linearGradient>
            <linearGradient id="redMarrowGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#dc2626" stopOpacity="0.78" />
              <stop offset="100%" stopColor="#b91c1c" stopOpacity="0.58" />
            </linearGradient>
            <pattern
              id="spongiosaMesh"
              width="10"
              height="10"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 0 5 Q 2.5 0 5 5 T 10 5 M 5 0 Q 10 2.5 5 5 T 5 10"
                fill="none"
                stroke="#b49a78"
                strokeWidth="1.2"
                strokeOpacity="0.7"
              />
            </pattern>
          </defs>

          {/* Subtle medical coordinate grid */}
          <g stroke="#e2e8f0" strokeWidth="0.6" opacity="0.55">
            <line x1="80" y1="0" x2="80" y2="500" />
            <line x1="200" y1="0" x2="200" y2="500" />
            <line x1="320" y1="0" x2="320" y2="500" />
            <line x1="0" y1="125" x2="400" y2="125" />
            <line x1="0" y1="250" x2="400" y2="250" />
            <line x1="0" y1="375" x2="400" y2="375" />
          </g>

          {/* Outer Periost highlight when in bone_layers mode */}
          {task.diagram === 'bone_layers' && (
            <path
              d="M 148 162 L 148 342"
              stroke="#0d9488"
              strokeWidth="4.5"
              strokeLinecap="round"
              opacity="0.85"
            />
          )}

          {/* Outer bone silhouette */}
          <path
            d="M 150 42
               C 122 42, 108 64, 114 92
               C 120 116, 146 132, 152 162
               L 152 342
               C 146 372, 120 388, 115 412
               C 110 440, 128 462, 160 462
               C 178 462, 188 450, 200 450
               C 212 450, 222 462, 240 462
               C 272 462, 290 440, 285 412
               C 280 388, 254 372, 248 342
               L 248 162
               C 254 132, 280 116, 286 92
               C 292 64, 278 42, 250 42
               C 230 42, 218 52, 200 52
               C 182 52, 170 42, 150 42 Z"
            fill="url(#boneOuterGrad)"
            stroke="#64748b"
            strokeWidth="2.4"
          />

          {/* Hyaliner Knorpel top & bottom */}
          <path
            d="M 136 45 C 154 34, 174 34, 200 42 C 226 34, 246 34, 264 45 C 246 53, 226 57, 200 56 C 174 57, 154 53, 136 45 Z"
            fill="#bae6fd"
            stroke="#0284c7"
            strokeWidth="1.6"
          />
          <path
            d="M 142 460 C 160 467, 180 467, 200 458 C 220 467, 240 467, 258 460 C 242 453, 222 450, 200 451 C 178 450, 158 453, 142 460 Z"
            fill="#bae6fd"
            stroke="#0284c7"
            strokeWidth="1.4"
          />

          {/* Spongiosa top & bottom */}
          <path
            d="M 128 70 C 138 56, 172 56, 200 60 C 228 56, 262 56, 272 70 C 274 96, 252 120, 240 144 L 160 144 C 148 120, 126 96, 128 70 Z"
            fill="url(#redMarrowGrad)"
            opacity="0.25"
          />
          <path
            d="M 128 70 C 138 56, 172 56, 200 60 C 228 56, 262 56, 272 70 C 274 96, 252 120, 240 144 L 160 144 C 148 120, 126 96, 128 70 Z"
            fill="url(#spongiosaMesh)"
            stroke="#c2a986"
            strokeWidth="1"
          />
          <path
            d="M 160 360 L 240 360 C 252 384, 274 406, 270 432 C 260 448, 226 448, 200 443 C 174 448, 140 448, 130 432 C 126 406, 148 384, 160 360 Z"
            fill="url(#spongiosaMesh)"
            stroke="#c2a986"
            strokeWidth="1"
          />

          {/* Epiphysenfuge */}
          <path
            d="M 146 138 Q 200 146 254 138"
            fill="none"
            stroke="#0d9488"
            strokeWidth="4"
            strokeDasharray="6 3"
            strokeLinecap="round"
          />

          {/* Kompakta cortical walls */}
          <path
            d="M 154 152 L 176 156 L 176 350 L 154 354 Z"
            fill="#d6ccb8"
            stroke="#8b7e6a"
            strokeWidth="1.2"
          />
          <path
            d="M 246 152 L 224 156 L 224 350 L 246 354 Z"
            fill="#d6ccb8"
            stroke="#8b7e6a"
            strokeWidth="1.2"
          />

          {/* Markhöhle mit Gelbem Knochenmark */}
          <rect
            x="178"
            y="162"
            width="44"
            height="184"
            rx="16"
            fill="url(#yellowMarrowGrad)"
            stroke="#b45309"
            strokeOpacity="0.45"
            strokeWidth="1.2"
          />

          {/* Endost inner lining */}
          <rect
            x="176"
            y="160"
            width="48"
            height="188"
            rx="17"
            fill="none"
            stroke={task.diagram === 'bone_layers' ? '#0b2545' : '#94a3b8'}
            strokeWidth={task.diagram === 'bone_layers' ? '2' : '1'}
            strokeDasharray={task.diagram === 'bone_layers' ? '4 2' : undefined}
          />

          {/* Arterie entering shaft */}
          <path
            d="M 278 308 Q 252 308 232 292 T 206 270 M 232 292 Q 218 320 202 332"
            fill="none"
            stroke="#dc2626"
            strokeWidth="2.8"
            strokeLinecap="round"
          />

          {task.diagram === 'long_bone' ? (
            <>
              {/* Proximal Epiphyse bracket on left top */}
              <path
                d="M 102 44 L 86 44 L 86 122 L 102 122"
                fill="none"
                stroke="#0b2545"
                strokeWidth="2"
                strokeLinecap="round"
              />
              {/* Metaphyse bracket on right upper */}
              <path
                d="M 272 114 L 288 114 L 288 148 L 272 148"
                fill="none"
                stroke="#0d9488"
                strokeWidth="2"
                strokeLinecap="round"
              />
              {/* Diaphyse bracket on right shaft */}
              <path
                d="M 288 158 L 304 158 L 304 348 L 288 348"
                fill="none"
                stroke="#0b2545"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <line x1="304" y1="253" x2="314" y2="253" stroke="#0b2545" strokeWidth="2.2" />
              {/* Leader lines to Kompakta & Spongiosa */}
              <line x1="162" y1="260" x2="112" y2="260" stroke="#0b2545" strokeWidth="1.5" strokeDasharray="3 2" />
              <line x1="168" y1="95" x2="138" y2="95" stroke="#0b2545" strokeWidth="1.5" strokeDasharray="3 2" />
            </>
          ) : (
            <>
              {/* Distal Epiphyse bracket on left bottom */}
              <path
                d="M 102 380 L 86 380 L 86 460 L 102 460"
                fill="none"
                stroke="#0b2545"
                strokeWidth="2"
                strokeLinecap="round"
              />
              {/* Leader lines for Periost, Endost, Arterie */}
              <line x1="148" y1="280" x2="108" y2="280" stroke="#0d9488" strokeWidth="1.8" strokeDasharray="3 2" />
              <line x1="176" y1="220" x2="166" y2="220" stroke="#0b2545" strokeWidth="1.8" />
            </>
          )}
        </svg>
      ) : isClassification ? (
        <svg
          viewBox="0 0 600 340"
          className="w-full h-auto block"
          role="img"
          aria-label="Schematische Einteilung des Binde-, Fett- und Stützgewebes"
        >
          {/* Header pill */}
          <rect x="170" y="12" width="260" height="30" rx="10" fill="#0b2545" />
          <text x="300" y="31" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#ffffff">
            EINTEILUNG BINDE- &amp; STÜTZGEWEBE
          </text>

          {/* Branch lines */}
          <path d="M 300 42 L 300 54 M 108 54 L 492 54 M 108 54 L 108 62 M 300 54 L 300 62 M 492 54 L 492 62" stroke="#94a3b8" strokeWidth="2" fill="none" />
          <line x1="108" y1="118" x2="108" y2="244" stroke="#f59e0b" strokeWidth="2" strokeDasharray="4 3" />
          <line x1="492" y1="118" x2="492" y2="244" stroke="#0d9488" strokeWidth="2" strokeDasharray="4 3" />

          {/* Left Column: Fettgewebe (Ast A) */}
          <rect x="28" y="62" width="160" height="56" rx="12" fill="#fef3c7" stroke="#d97706" strokeWidth="1.8" />
          <circle cx="52" cy="90" r="10" fill="#fde047" stroke="#b45309" strokeWidth="1.4" />
          <circle cx="70" cy="84" r="7.5" fill="#fef08a" stroke="#b45309" strokeWidth="1.4" />
          <text x="158" y="94" textAnchor="middle" fontSize="10" fontWeight="700" fill="#92400e">Ast A</text>

          <rect x="28" y="156" width="160" height="58" rx="12" fill="#fffbeb" stroke="#f59e0b" strokeWidth="1.6" />
          <circle cx="54" cy="185" r="11" fill="#ffffff" stroke="#d97706" strokeWidth="1.5" />
          <circle cx="54" cy="185" r="7" fill="#fef08a" />
          <text x="158" y="189" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#b45309">Typ 1</text>

          <rect x="28" y="244" width="160" height="58" rx="12" fill="#ffedd5" stroke="#ea580c" strokeWidth="1.6" />
          <circle cx="54" cy="273" r="11" fill="#fed7aa" stroke="#c2410c" strokeWidth="1.5" />
          <circle cx="50" cy="269" r="2.2" fill="#9a3412" />
          <circle cx="58" cy="276" r="2.2" fill="#9a3412" />
          <circle cx="50" cy="277" r="2" fill="#9a3412" />
          <text x="158" y="277" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#c2410c">Typ 2</text>

          {/* Center Column: Stützgewebe + Interzellularsubstanz (Ast B) */}
          <rect x="216" y="62" width="168" height="56" rx="12" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1.8" />
          <rect x="238" y="79" width="24" height="22" rx="6" fill="#bae6fd" stroke="#0369a1" strokeWidth="1.4" />
          <text x="352" y="94" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0369a1">Ast B</text>

          <rect x="206" y="168" width="188" height="134" rx="14" fill="#f1f5f9" stroke="#475569" strokeWidth="1.8" />
          <text x="300" y="190" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0b2545">Interzellularsubstanz</text>
          {/* Steel-concrete bar graphic centered around (300, 238) */}
          <rect x="224" y="210" width="152" height="56" rx="10" fill="#cbd5e1" stroke="#64748b" strokeWidth="1.2" />
          <line x1="234" y1="224" x2="366" y2="224" stroke="#0f172a" strokeWidth="2.4" strokeDasharray="8 4" />
          <line x1="234" y1="252" x2="366" y2="252" stroke="#0f172a" strokeWidth="2.4" strokeDasharray="8 4" />
          <text x="300" y="286" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#475569">Stahlbeton-Prinzip (Abb. 1)</text>

          {/* Right Column: Bindegewebe (Ast C) */}
          <rect x="412" y="62" width="160" height="56" rx="12" fill="#ccfbf1" stroke="#0d9488" strokeWidth="1.8" />
          <line x1="432" y1="84" x2="466" y2="79" stroke="#0f766e" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="432" y1="95" x2="466" y2="91" stroke="#0f766e" strokeWidth="2.2" strokeLinecap="round" />
          <text x="544" y="94" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0f766e">Ast C</text>

          <rect x="412" y="156" width="160" height="58" rx="12" fill="#ecfdf5" stroke="#10b981" strokeWidth="1.6" />
          <path d="M 430 180 Q 448 174 464 182 M 430 190 Q 448 184 464 192" stroke="#047857" strokeWidth="1.8" fill="none" />
          <text x="542" y="189" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#065f46">Unterast 1</text>

          <rect x="412" y="244" width="160" height="58" rx="12" fill="#eef2ff" stroke="#4f46e5" strokeWidth="1.6" />
          <path d="M 432 266 L 456 280 M 456 266 L 432 280 M 444 263 L 444 283" stroke="#4338ca" strokeWidth="1.5" />
          <text x="542" y="277" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#312e81">Unterast 2</text>
        </svg>
      ) : isCartilage ? (
        <svg
          viewBox="0 0 600 280"
          className="w-full h-auto block"
          role="img"
          aria-label="Vergleich der 3 Knorpeltypen und Regenerationsregel"
        >
          {/* Column dividers */}
          <rect x="18" y="18" width="180" height="184" rx="14" fill="#fff1f2" stroke="#e11d48" strokeWidth="1.6" />
          <rect x="210" y="18" width="180" height="184" rx="14" fill="#fefce8" stroke="#ca8a04" strokeWidth="1.6" />
          <rect x="402" y="18" width="180" height="184" rx="14" fill="#eff6ff" stroke="#0284c7" strokeWidth="1.6" />

          {/* Histology patterns top */}
          {/* 1. Faserknorpel: dense thick collagen waves */}
          <g stroke="#fb7185" strokeWidth="2.6" fill="none" opacity="0.8">
            <path d="M 34 52 Q 108 40 182 54" />
            <path d="M 34 64 Q 108 52 182 66" />
            <path d="M 34 76 Q 108 64 182 78" />
            <path d="M 34 88 Q 108 76 182 90" />
          </g>
          <circle cx="80" cy="68" r="7" fill="#ffffff" stroke="#be123c" strokeWidth="1.6" />
          <circle cx="136" cy="74" r="7" fill="#ffffff" stroke="#be123c" strokeWidth="1.6" />

          {/* 2. Elastischer Knorpel: dark branching elastic mesh */}
          <g stroke="#475569" strokeWidth="1.5" fill="none" opacity="0.75">
            <path d="M 228 48 Q 270 84 370 50" />
            <path d="M 228 84 Q 300 44 372 86" />
            <path d="M 250 42 L 340 94" />
            <path d="M 350 42 L 250 94" />
          </g>
          <circle cx="272" cy="68" r="8" fill="#ffffff" stroke="#a16207" strokeWidth="1.6" />
          <circle cx="330" cy="70" r="8" fill="#ffffff" stroke="#a16207" strokeWidth="1.6" />

          {/* 3. Hyaliner Knorpel: smooth sparse-fiber matrix with cell pairs */}
          <rect x="418" y="40" width="148" height="58" rx="10" fill="#dbeafe" stroke="#93c5fd" strokeWidth="1" />
          <g fill="#ffffff" stroke="#0369a1" strokeWidth="1.5">
            <circle cx="456" cy="66" r="6" />
            <circle cx="468" cy="68" r="6" />
            <circle cx="522" cy="66" r="6" />
            <circle cx="534" cy="72" r="6" />
          </g>

          {/* Bottom anatomical icons (labels sit well above/below pin center y=162) */}
          <text x="108" y="122" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#9f1239">Knorpeltyp A</text>
          <path d="M 68 162 Q 108 144 148 162 Q 108 178 68 162 Z" fill="#fda4af" stroke="#be123c" strokeWidth="1.4" />

          <text x="300" y="122" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#854d0e">Knorpeltyp B</text>
          <path d="M 262 146 C 250 146, 250 180, 268 180 C 280 180, 278 160, 278 160" fill="none" stroke="#a16207" strokeWidth="2.4" strokeLinecap="round" />
          <rect x="328" y="148" width="16" height="30" rx="4" fill="#fef08a" stroke="#a16207" strokeWidth="1.5" />

          <text x="492" y="122" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#075985">Knorpeltyp C</text>
          <path d="M 468 150 L 492 146 L 516 150 L 510 182 L 474 182 Z" fill="#bfdbfe" stroke="#0284c7" strokeWidth="1.5" />

          {/* Very Important To Know Bottom Banner */}
          <rect x="24" y="216" width="552" height="48" rx="12" fill="#0b2545" />
          <text x="128" y="244" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#5eead4">
            VERY IMPORTANT TO KNOW:
          </text>
          <text x="464" y="244" textAnchor="middle" fontSize="10" fontWeight="600" fill="#e2e8f0">
            Diffusion statt Durchblutung
          </text>
        </svg>
      ) : isConnectiveFibers ? (
        <svg
          viewBox="0 0 600 280"
          className="w-full h-auto block"
          role="img"
          aria-label="Histologischer Vergleich der 4 Bindegewebsarten"
        >
          {/* 4 Quadrants */}
          <rect x="18" y="16" width="268" height="114" rx="14" fill="#fdf2f8" stroke="#db2777" strokeWidth="1.6" />
          <rect x="314" y="16" width="268" height="114" rx="14" fill="#fdf2f8" stroke="#be185d" strokeWidth="1.6" />
          <rect x="18" y="150" width="268" height="114" rx="14" fill="#f8fafc" stroke="#0d9488" strokeWidth="1.6" />
          <rect x="314" y="150" width="268" height="114" rx="14" fill="#eef2ff" stroke="#4f46e5" strokeWidth="1.6" />

          {/* Q1: Parallelfaserig (parallel wavy lines + flat nuclei) */}
          <g stroke="#f472b6" strokeWidth="3" fill="none">
            <path d="M 36 42 Q 150 34 268 44" />
            <path d="M 36 58 Q 150 50 268 60" />
            <path d="M 36 74 Q 150 66 268 76" />
            <path d="M 36 90 Q 150 82 268 92" />
            <path d="M 36 106 Q 150 98 268 108" />
          </g>
          <ellipse cx="90" cy="54" rx="9" ry="2.5" fill="#4c1d95" />
          <ellipse cx="205" cy="86" rx="9" ry="2.5" fill="#4c1d95" />

          {/* Q2: Geflechtartig (criss-crossing bundles) */}
          <g stroke="#ec4899" strokeWidth="4.2" strokeLinecap="round" opacity="0.7" fill="none">
            <path d="M 332 42 L 420 108" />
            <path d="M 470 36 L 560 110" />
            <path d="M 340 106 L 448 40" />
            <path d="M 450 112 L 566 44" />
            <path d="M 380 74 L 520 74" />
          </g>

          {/* Q3: Lockeres Bindegewebe (sparse fibers, lots of light ground substance) */}
          <g stroke="#f472b6" strokeWidth="1.5" opacity="0.7" fill="none">
            <path d="M 38 176 Q 90 198 140 172" />
            <path d="M 160 220 Q 210 185 262 232" />
            <path d="M 48 242 Q 112 215 190 245" />
          </g>
          <circle cx="84" cy="196" r="4" fill="#6b21a8" />
          <circle cx="212" cy="186" r="4" fill="#6b21a8" />
          <circle cx="110" cy="236" r="4" fill="#6b21a8" />

          {/* Q4: Retikuläres Bindegewebe (fine honeycomb/reticulum mesh) */}
          <g stroke="#818cf8" strokeWidth="1.4" fill="none">
            <path d="M 340 180 L 400 205 L 460 178 L 530 205 L 560 178" />
            <path d="M 335 235 L 400 205 L 465 240 L 530 205 L 565 240" />
            <path d="M 400 165 L 400 250 M 460 165 L 465 250 M 530 165 L 530 250" />
          </g>
          <circle cx="400" cy="205" r="4.5" fill="#312e81" />
          <circle cx="530" cy="205" r="4.5" fill="#312e81" />

          {/* Center Matrix Hub */}
          <rect x="220" y="124" width="160" height="32" rx="16" fill="#0b2545" stroke="#0d9488" strokeWidth="2" />
        </svg>
      ) : isCirculationVasa ? (
        <svg
          viewBox="0 0 600 340"
          className="w-full h-auto block"
          role="img"
          aria-label="Schematische Darstellung von Kreisläufen, Gefäßschaltungen und Vasa Vasorum"
        >
          {/* 3 Panel Frames */}
          <rect x="14" y="14" width="204" height="312" rx="14" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
          <rect x="230" y="14" width="176" height="312" rx="14" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
          <rect x="418" y="14" width="168" height="312" rx="14" fill="#fff1f2" stroke="#fda4af" strokeWidth="1.5" />

          {/* Left: Pulmonary + Heart + Systemic Circulation */}
          <text x="116" y="34" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0b2545">KREISLÄUFE (FOLIE 1)</text>
          {/* Upper Lung Loop */}
          <ellipse cx="120" cy="60" rx="46" ry="20" fill="#eff6ff" stroke="#93c5fd" strokeWidth="1.6" />
          <path d="M 86 60 Q 120 44 154 60 M 86 60 Q 120 76 154 60" stroke="#dc2626" strokeWidth="1.6" fill="none" />
          <path d="M 96 150 L 96 76" stroke="#2563eb" strokeWidth="4" strokeLinecap="round" />
          <path d="M 144 76 L 144 150" stroke="#dc2626" strokeWidth="4" strokeLinecap="round" />

          {/* Central Heart Schematic */}
          <rect x="78" y="142" width="42" height="58" rx="10" fill="#dbeafe" stroke="#1d4ed8" strokeWidth="2" />
          <rect x="120" y="142" width="42" height="58" rx="10" fill="#fee2e2" stroke="#dc2626" strokeWidth="2" />
          <text x="99" y="175" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#1e3a8a">Rechts</text>
          <text x="141" y="175" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#991b1b">Links</text>

          {/* Lower Systemic Loop */}
          <path d="M 144 200 L 144 274" stroke="#dc2626" strokeWidth="4.2" strokeLinecap="round" />
          <path d="M 96 274 L 96 200" stroke="#2563eb" strokeWidth="4.2" strokeLinecap="round" />
          <ellipse cx="120" cy="285" rx="54" ry="22" fill="#f8fafc" stroke="#64748b" strokeWidth="1.6" />
          <path d="M 78 285 Q 120 268 162 285 M 78 285 Q 120 302 162 285" stroke="#0d9488" strokeWidth="1.6" fill="none" />

          {/* Middle: Pfortadersystem (top) vs AV-Anastomose (bottom) */}
          <text x="318" y="34" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0b2545">SCHALTUNG (FOLIE 2)</text>
          {/* Top strip: 2 capillary beds in series */}
          <path d="M 248 85 L 274 85" stroke="#dc2626" strokeWidth="4" />
          <ellipse cx="294" cy="85" rx="22" ry="15" fill="#fee2e2" stroke="#dc2626" strokeWidth="1.5" />
          <path d="M 316 85 L 330 85" stroke="#7c3aed" strokeWidth="3.5" />
          <ellipse cx="350" cy="85" rx="22" ry="15" fill="#dbeafe" stroke="#2563eb" strokeWidth="1.5" />
          <path d="M 372 85 L 392 85" stroke="#2563eb" strokeWidth="4" />
          <text x="318" y="120" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#475569">2 Kapillarnetze in Serie</text>

          <line x1="246" y1="168" x2="390" y2="168" stroke="#e2e8f0" strokeWidth="1.5" strokeDasharray="4 4" />

          {/* Bottom strip: AV Anastomosis bypass */}
          <path d="M 248 245 L 284 245" stroke="#dc2626" strokeWidth="4" />
          <ellipse cx="318" cy="212" rx="34" ry="15" fill="#f1f5f9" stroke="#64748b" strokeWidth="1.4" />
          <path d="M 284 245 Q 318 266 352 245" stroke="#0d9488" strokeWidth="4.5" fill="none" />
          <path d="M 352 245 L 392 245" stroke="#2563eb" strokeWidth="4" />
          <text x="318" y="286" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#0f766e">Direkt-Kurzschluss</text>

          {/* Right: Vasa Vasorum (Folie 9) */}
          <text x="502" y="34" textAnchor="middle" fontSize="10" fontWeight="700" fill="#9f1239">VASA VASORUM (FOLIE 9)</text>
          {/* Large Artery Wall & Lumen */}
          <rect x="444" y="54" width="66" height="244" rx="12" fill="#fda4af" stroke="#e11d48" strokeWidth="1.8" />
          <rect x="462" y="54" width="30" height="244" fill="#dc2626" />
          {/* VVI branching out of lumen into wall */}
          <path d="M 488 92 L 502 92 M 502 92 L 508 78 M 502 92 L 508 106" stroke="#7f1d1d" strokeWidth="2.4" fill="none" />
          {/* VVE entering from outside */}
          <path d="M 544 166 L 502 166 M 502 166 L 498 152 M 502 166 L 498 182" stroke="#be123c" strokeWidth="2.6" fill="none" />
          {/* Accompanying Blue Vein & VVV */}
          <rect x="538" y="198" width="22" height="100" rx="8" fill="#3b82f6" stroke="#1d4ed8" strokeWidth="1.6" />
          <path d="M 502 245 L 542 245 M 502 245 L 494 232 M 502 245 L 494 258" stroke="#1d4ed8" strokeWidth="2.4" fill="none" />
        </svg>
      ) : isVesselLayers ? (
        <svg
          viewBox="0 0 600 320"
          className="w-full h-auto block"
          role="img"
          aria-label="Wandschichten von Arterie und Vene sowie Windkessel und Muskelpumpe"
        >
          {/* Left Panel: Arterie vs Vene 3-Schichten */}
          <rect x="14" y="14" width="286" height="292" rx="14" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
          <text x="157" y="34" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0b2545">WANDBAU: ARTERIE VS. VENE (FOLIE 3)</text>

          {/* Layered cross-section strips at left (x: 22..172) */}
          <rect x="22" y="56" width="150" height="58" rx="10" fill="#fee2e2" stroke="#dc2626" strokeWidth="1.8" />
          <text x="30" y="88" textAnchor="start" fontSize="9.5" fontWeight="700" fill="#991b1b">Endothel</text>
          <circle cx="144" cy="85" r="14" fill="#ffffff" fillOpacity="0.55" stroke="#dc2626" strokeWidth="1.2" strokeDasharray="3 2" />

          <rect x="22" y="128" width="150" height="78" rx="10" fill="#fecdd3" stroke="#be123c" strokeWidth="2" />
          <text x="30" y="170" textAnchor="start" fontSize="9.5" fontWeight="700" fill="#881337">Muskulatur</text>
          <circle cx="144" cy="166" r="14" fill="#ffffff" fillOpacity="0.55" stroke="#be123c" strokeWidth="1.2" strokeDasharray="3 2" />

          <rect x="22" y="220" width="150" height="66" rx="10" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.8" />
          <text x="30" y="256" textAnchor="start" fontSize="9.5" fontWeight="700" fill="#334155">Bindegewebe</text>
          <circle cx="144" cy="253" r="14" fill="#ffffff" fillOpacity="0.6" stroke="#64748b" strokeWidth="1.2" strokeDasharray="3 2" />

          {/* Vene with Venenklappe */}
          <rect x="196" y="64" width="84" height="218" rx="14" fill="#dbeafe" stroke="#2563eb" strokeWidth="2" />
          <rect x="214" y="64" width="48" height="218" fill="#60a5fa" fillOpacity="0.45" />
          {/* Valve cusps pointing up */}
          <path d="M 214 168 Q 230 144 236 132 M 262 168 Q 246 144 240 132" stroke="#0b2545" strokeWidth="3.2" fill="none" strokeLinecap="round" />
          <text x="238" y="268" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#1e3a8a">Vene</text>

          {/* Top Right Panel: Windkessel */}
          <rect x="314" y="14" width="272" height="138" rx="14" fill="#fff1f2" stroke="#fda4af" strokeWidth="1.5" />
          <text x="450" y="34" textAnchor="middle" fontSize="10" fontWeight="700" fill="#9f1239">ELASTISCHER DRUCKSPEICHER (FOLIE 4)</text>
          <path d="M 350 86 Q 400 50 456 80 Q 512 110 560 80" stroke="#dc2626" strokeWidth="14" strokeLinecap="round" fill="none" strokeOpacity="0.35" />
          <path d="M 350 86 Q 400 50 456 80 Q 512 110 560 80" stroke="#dc2626" strokeWidth="5" strokeLinecap="round" fill="none" />
          <text x="450" y="132" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#881337">Systole dehnt · Diastole treibt voran</text>

          {/* Bottom Right Panel: Muskelpumpe */}
          <rect x="314" y="166" width="272" height="140" rx="14" fill="#eff6ff" stroke="#93c5fd" strokeWidth="1.5" />
          <text x="450" y="186" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1e3a8a">RÜCKTRANSPORT (FOLIEN 5–6)</text>
          {/* Left/Right squeezing muscles around vein */}
          <ellipse cx="388" cy="238" rx="22" ry="38" fill="#fca5a5" stroke="#b91c1c" strokeWidth="1.6" />
          <ellipse cx="524" cy="238" rx="22" ry="38" fill="#fca5a5" stroke="#b91c1c" strokeWidth="1.6" />
          <rect x="434" y="198" width="44" height="84" rx="10" fill="#60a5fa" stroke="#1d4ed8" strokeWidth="1.8" />
          <path d="M 412 238 L 430 238 M 500 238 L 482 238" stroke="#0b2545" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      ) : isCapillaryTypes ? (
        <svg
          viewBox="0 0 600 320"
          className="w-full h-auto block"
          role="img"
          aria-label="Kapillarbett und Vergleich der 3 Kapillartypen A, B, C"
        >
          {/* Top Panel: Kapillarbett */}
          <rect x="16" y="12" width="568" height="118" rx="14" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
          <path d="M 60 74 L 180 74 Q 300 44 420 74 L 540 74" stroke="#e11d48" strokeWidth="5" fill="none" />
          <path d="M 180 74 Q 300 104 420 74" stroke="#2563eb" strokeWidth="5" fill="none" />
          <path d="M 380 74 L 540 74" stroke="#2563eb" strokeWidth="7" fill="none" />
          <path d="M 60 74 L 180 74" stroke="#dc2626" strokeWidth="7" fill="none" />
          {/* Smooth muscle rings on arteriole */}
          <g stroke="#0b2545" strokeWidth="2.4">
            <line x1="88" y1="64" x2="88" y2="84" />
            <line x1="116" y1="64" x2="116" y2="84" />
          </g>
          {/* Pericyte wrapping center capillary */}
          <ellipse cx="300" cy="52" rx="28" ry="12" fill="#fef3c7" stroke="#d97706" strokeWidth="1.8" />

          {/* Bottom 3 Columns: A, B, C */}
          {/* A: Kontinuierlich */}
          <rect x="16" y="144" width="180" height="162" rx="14" fill="#ecfdf5" stroke="#0d9488" strokeWidth="1.6" />
          <text x="106" y="166" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#065f46">TYP A</text>
          <circle cx="108" cy="230" r="36" fill="none" stroke="#0f766e" strokeWidth="5" />
          <circle cx="108" cy="230" r="28" fill="#fee2e2" stroke="#dc2626" strokeWidth="4" />

          {/* B: Fenestriert */}
          <rect x="210" y="144" width="180" height="162" rx="14" fill="#fffbeb" stroke="#d97706" strokeWidth="1.6" />
          <text x="300" y="166" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#92400e">TYP B</text>
          <circle cx="300" cy="230" r="36" fill="none" stroke="#b45309" strokeWidth="5" />
          <circle cx="300" cy="230" r="28" fill="#fee2e2" stroke="#dc2626" strokeWidth="4" strokeDasharray="5 4" />

          {/* C: Diskontinuierlich */}
          <rect x="404" y="144" width="180" height="162" rx="14" fill="#eef2ff" stroke="#4f46e5" strokeWidth="1.6" />
          <text x="494" y="166" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#312e81">TYP C</text>
          <circle cx="492" cy="230" r="36" fill="none" stroke="#4338ca" strokeWidth="4.5" strokeDasharray="10 8" />
          <circle cx="492" cy="230" r="26" fill="#fee2e2" stroke="#dc2626" strokeWidth="4" strokeDasharray="9 9" />
        </svg>
      ) : isOscPendulum ? (
        <svg
          viewBox="0 0 600 320"
          className="w-full h-auto block"
          role="img"
          aria-label="Schematische Darstellung des Fadenpendels mit Umkehrpunkten, Ruhelage, Amplitude und Rückstellkraft"
        >
          {/* Drafting Grid */}
          <g stroke="#e2e8f0" strokeWidth="0.7">
            <line x1="150" y1="0" x2="150" y2="320" />
            <line x1="300" y1="0" x2="300" y2="320" />
            <line x1="450" y1="0" x2="450" y2="320" />
            <line x1="0" y1="100" x2="600" y2="100" />
            <line x1="0" y1="220" x2="600" y2="220" />
          </g>

          {/* Ceiling Support */}
          <rect x="210" y="18" width="180" height="14" rx="5" fill="#0b2545" />
          <circle cx="300" cy="34" r="5" fill="#d97706" />

          {/* Vertical Equilibrium Axis */}
          <line x1="300" y1="34" x2="300" y2="262" stroke="#64748b" strokeWidth="1.8" strokeDasharray="6 4" />
          <circle cx="300" cy="232" r="20" fill="#e2e8f0" fillOpacity="0.6" stroke="#64748b" strokeWidth="1.5" strokeDasharray="3 3" />

          {/* Left Turning Point */}
          <line x1="300" y1="34" x2="128" y2="206" stroke="#94a3b8" strokeWidth="2" strokeDasharray="5 4" />
          <circle cx="128" cy="206" r="22" fill="#f1f5f9" stroke="#64748b" strokeWidth="2" strokeDasharray="4 3" />

          {/* Right Turning Point (Active Bob) */}
          <line x1="300" y1="34" x2="472" y2="206" stroke="#0b2545" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="472" cy="206" r="22" fill="#0d9488" stroke="#0b2545" strokeWidth="2.5" />

          {/* Swing Arc */}
          <path d="M 128 206 Q 300 282 472 206" fill="none" stroke="#94a3b8" strokeWidth="1.8" strokeDasharray="4 4" />

          {/* Length Brace on Left */}
          <line x1="286" y1="42" x2="216" y2="114" stroke="#0284c7" strokeWidth="2.5" />

          {/* Amplitude Bracket */}
          <line x1="300" y1="282" x2="472" y2="282" stroke="#d97706" strokeWidth="2.8" />
          <polygon points="472,277 482,282 472,287" fill="#d97706" />

          {/* Restoring Force Arrow back toward equilibrium */}
          <line x1="454" y1="224" x2="404" y2="246" stroke="#dc2626" strokeWidth="3.2" strokeLinecap="round" />
          <polygon points="402,240 392,250 406,251" fill="#dc2626" />
        </svg>
      ) : isOscSineCurve ? (
        <svg
          viewBox="0 0 600 320"
          className="w-full h-auto block"
          role="img"
          aria-label="Harmonisches Auslenkungs-Zeit-Diagramm s(t) mit Amplitude, Periodendauer und Extremwerten"
        >
          <rect x="20" y="16" width="560" height="288" rx="14" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
          {/* Axes */}
          <line x1="76" y1="44" x2="76" y2="284" stroke="#0b2545" strokeWidth="2" />
          <line x1="76" y1="166" x2="554" y2="166" stroke="#0b2545" strokeWidth="2" />
          <polygon points="554,161 564,166 554,171" fill="#0b2545" />
          <text x="556" y="184" textAnchor="end" fontSize="11" fontWeight="700" fill="#0b2545">t</text>
          <text x="64" y="48" textAnchor="end" fontSize="11" fontWeight="700" fill="#0b2545">s(t)</text>

          {/* Guide Lines +ŝ and -ŝ */}
          <line x1="76" y1="70" x2="540" y2="70" stroke="#e2e8f0" strokeWidth="1.3" strokeDasharray="4 4" />
          <line x1="76" y1="262" x2="540" y2="262" stroke="#e2e8f0" strokeWidth="1.3" strokeDasharray="4 4" />
          <text x="68" y="74" textAnchor="end" fontSize="10.5" fontWeight="700" fill="#0d9488">+ŝ</text>
          <text x="68" y="266" textAnchor="end" fontSize="10.5" fontWeight="700" fill="#d97706">-ŝ</text>

          {/* Period T span bracket top */}
          <line x1="90" y1="38" x2="466" y2="38" stroke="#0284c7" strokeWidth="2.4" />
          <line x1="90" y1="32" x2="90" y2="166" stroke="#94a3b8" strokeWidth="1.2" strokeDasharray="3 3" />
          <line x1="466" y1="32" x2="466" y2="166" stroke="#94a3b8" strokeWidth="1.2" strokeDasharray="3 3" />

          {/* Clean Sine Curve from x=90 (t=0) over one period of 376px (ends x=466), continuing to x=530 */}
          <path
            d="M 90 166 C 122 166, 152 70, 184 70 C 216 70, 246 166, 278 166 C 310 166, 340 262, 372 262 C 404 262, 434 166, 466 166 C 490 166, 514 96, 534 74"
            fill="none"
            stroke="#0d9488"
            strokeWidth="3.8"
            strokeLinecap="round"
          />

          {/* Amplitude vertical arrow at T/4 (x=184) */}
          <line x1="184" y1="166" x2="184" y2="74" stroke="#d97706" strokeWidth="2.2" strokeDasharray="3 2" />
        </svg>
      ) : isOscPendulumTypes ? (
        <svg
          viewBox="0 0 600 320"
          className="w-full h-auto block"
          role="img"
          aria-label="Vergleich von Federpendel, Fadenpendel und mechanischer Seilwelle"
        >
          {/* 3 Panels */}
          <rect x="16" y="16" width="180" height="288" rx="14" fill="#ecfdf5" stroke="#0d9488" strokeWidth="1.6" />
          <rect x="210" y="16" width="180" height="288" rx="14" fill="#fffbeb" stroke="#d97706" strokeWidth="1.6" />
          <rect x="404" y="16" width="180" height="288" rx="14" fill="#eff6ff" stroke="#0284c7" strokeWidth="1.6" />

          <text x="106" y="38" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#065f46">FEDERPENDEL</text>
          <text x="300" y="38" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#92400e">FADENPENDEL</text>
          <text x="494" y="38" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#075985">SEILWELLE</text>

          {/* Panel 1: Spring Pendulum */}
          <rect x="66" y="56" width="80" height="10" rx="3" fill="#0b2545" />
          <path
            d="M 106 66 L 106 78 L 122 86 L 90 98 L 122 110 L 90 122 L 122 134 L 90 146 L 106 156 L 106 178"
            fill="none"
            stroke="#0b2545"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <rect x="78" y="178" width="56" height="54" rx="10" fill="#0d9488" stroke="#0b2545" strokeWidth="2.2" />
          <text x="106" y="278" textAnchor="middle" fontSize="10" fontWeight="700" fill="#065f46">T = 2π·√(m/D)</text>

          {/* Panel 2: Thread Pendulum */}
          <rect x="260" y="56" width="80" height="10" rx="3" fill="#0b2545" />
          <line x1="300" y1="66" x2="300" y2="210" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="4 4" />
          <line x1="300" y1="66" x2="346" y2="200" stroke="#0b2545" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="346" cy="212" r="20" fill="#d97706" stroke="#0b2545" strokeWidth="2.2" />
          <text x="300" y="278" textAnchor="middle" fontSize="10" fontWeight="700" fill="#92400e">T = 2π·√(l/g)</text>

          {/* Panel 3: Rope Wave */}
          <line x1="422" y1="168" x2="568" y2="168" stroke="#94a3b8" strokeWidth="1.4" strokeDasharray="4 4" />
          <path d="M 432 80 L 552 80" stroke="#0284c7" strokeWidth="2.4" />
          <polygon points="552,75 562,80 552,85" fill="#0284c7" />
          <path
            d="M 422 168 Q 458 112 494 168 T 566 168"
            fill="none"
            stroke="#0b2545"
            strokeWidth="3"
          />
          <line x1="494" y1="126" x2="494" y2="232" stroke="#d97706" strokeWidth="2" strokeDasharray="3 3" />
          <circle cx="494" cy="204" r="9" fill="#d97706" stroke="#0b2545" strokeWidth="2" />
          <text x="494" y="278" textAnchor="middle" fontSize="10" fontWeight="700" fill="#075985">Energie ≠ Materie</text>
        </svg>
      ) : isHeartLayersChambers ? (
        <svg
          viewBox="0 0 600 380"
          className="w-full h-auto block"
          role="img"
          aria-label="Herzwandschichten und vier Herzhöhlen mit Septum"
        >
          {/* Left Panel: Coronal 4-Chamber Cross-Section */}
          <text x="210" y="26" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#0b2545">
            HERZHÖHLEN &amp; SEPTUM (LÄNGSSCHNITT)
          </text>
          {/* Pericardial sac outline */}
          <path
            d="M 104 92 C 74 148, 86 254, 174 320 C 234 364, 336 364, 378 292 C 414 232, 398 118, 342 82 C 284 44, 152 46, 104 92 Z"
            fill="#fef3c7"
            fillOpacity="0.45"
            stroke="#0d9488"
            strokeWidth="2.4"
            strokeDasharray="6 3"
          />
          {/* Muscular Heart Myocardium Silhouette (clearly thicker on left side) */}
          <path
            d="M 118 102 C 92 152, 102 246, 182 308 C 236 350, 326 348, 364 284 C 394 230, 382 126, 334 94 C 282 58, 160 60, 118 102 Z"
            fill="#fda4af"
            stroke="#9f1239"
            strokeWidth="2.5"
          />
          {/* Right Atrium (viewer's left top) */}
          <path
            d="M 136 108 C 122 132, 130 162, 176 164 C 208 164, 224 144, 218 116 C 212 90, 156 84, 136 108 Z"
            fill="#dbeafe"
            stroke="#1d4ed8"
            strokeWidth="2"
          />
          {/* Right Ventricle (viewer's left bottom - thinner myocardium) */}
          <path
            d="M 142 184 C 132 232, 168 286, 222 306 C 244 314, 256 296, 254 252 L 246 184 Z"
            fill="#bfdbfe"
            stroke="#1d4ed8"
            strokeWidth="2"
          />
          {/* Septum muscular band */}
          <path
            d="M 248 160 L 288 160 L 296 312 C 276 324, 258 318, 256 294 Z"
            fill="#f43f5e"
            fillOpacity="0.65"
            stroke="#881337"
            strokeWidth="1.8"
          />
          {/* Left Atrium (viewer's right top) */}
          <path
            d="M 294 108 C 288 140, 304 162, 336 162 C 368 162, 376 132, 360 104 C 344 82, 302 84, 294 108 Z"
            fill="#fee2e2"
            stroke="#dc2626"
            strokeWidth="2"
          />
          {/* Left Ventricle (viewer's right bottom - thick outer wall!) */}
          <path
            d="M 296 182 L 352 182 C 360 238, 340 294, 302 306 L 298 250 Z"
            fill="#fecaca"
            stroke="#dc2626"
            strokeWidth="2.2"
          />
          <text x="122" y="352" fontSize="9.5" fontWeight="700" fill="#1d4ed8">Rechte Seite (O₂-arm)</text>
          <text x="278" y="352" fontSize="9.5" fontWeight="700" fill="#be123c">Linke Seite (O₂-reich · dickes Myokard)</text>

          {/* Right Panel: Herzwandschichten Zoom Strip (innen -> außen) */}
          <rect x="424" y="42" width="160" height="296" rx="14" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.6" />
          <text x="504" y="62" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#0b2545">HERZWAND (INNEN → AUSSEN)</text>
          <rect x="442" y="74" width="124" height="42" rx="8" fill="#ffe4e6" stroke="#e11d48" strokeWidth="1.8" />
          <text x="504" y="133" textAnchor="middle" fontSize="9" fontWeight="700" fill="#881337">Innenhaut am Blut</text>

          <rect x="442" y="156" width="124" height="44" rx="8" fill="#fda4af" stroke="#be123c" strokeWidth="2" />
          <text x="504" y="217" textAnchor="middle" fontSize="9" fontWeight="700" fill="#881337">Kräftige Muskelschicht</text>

          <rect x="442" y="240" width="124" height="44" rx="8" fill="#fef3c7" stroke="#0d9488" strokeWidth="1.8" />
          <text x="504" y="301" textAnchor="middle" fontSize="9" fontWeight="700" fill="#065f46">Außenhaut &amp; Herzbeutel</text>
        </svg>
      ) : isHeartVessels ? (
        <svg
          viewBox="0 0 600 380"
          className="w-full h-auto block"
          role="img"
          aria-label="Große Herzgefäße: Hohlvenen, Aorta, Pulmonalarterien und Pulmonalvenen"
        >
          {/* Vena cava superior & inferior (O2-arm, blue) */}
          <path d="M 168 38 L 204 38 L 204 148 L 168 148 Z" fill="#3b82f6" stroke="#1e3a8a" strokeWidth="2" />
          <path d="M 168 258 L 204 258 L 204 352 L 168 352 Z" fill="#2563eb" stroke="#1e3a8a" strokeWidth="2" />

          {/* Aorta arch + branches + descending abdominal aorta (O2-reich, crimson) */}
          <path d="M 272 28 L 292 28 L 292 66 L 272 66 Z" fill="#dc2626" stroke="#7f1d1d" strokeWidth="1.8" />
          <path d="M 308 22 L 328 22 L 328 62 L 308 62 Z" fill="#dc2626" stroke="#7f1d1d" strokeWidth="1.8" />
          <path d="M 346 28 L 366 28 L 366 68 L 346 68 Z" fill="#dc2626" stroke="#7f1d1d" strokeWidth="1.8" />
          <path
            d="M 254 164 C 254 62, 362 56, 366 130 L 366 356 L 326 356 L 326 136 C 324 102, 294 102, 294 164 Z"
            fill="#ef4444"
            stroke="#7f1d1d"
            strokeWidth="2.2"
          />

          {/* Heart Muscle Body */}
          <path
            d="M 162 142 C 138 196, 154 274, 232 318 C 294 354, 384 334, 404 256 C 418 196, 386 136, 326 128 C 254 120, 186 116, 162 142 Z"
            fill="#fecdd3"
            stroke="#9f1239"
            strokeWidth="2.4"
          />

          {/* Pulmonary Artery Trunk & Left/Right branches (purple-blue) */}
          <path
            d="M 264 202 L 264 134 L 116 134 L 116 156 L 242 156 L 468 156 L 468 134 L 296 134 L 296 202 Z"
            fill="#7c3aed"
            fillOpacity="0.82"
            stroke="#4c1d95"
            strokeWidth="2"
          />

          {/* Right & Left Pulmonary Veins (oxygenated red) */}
          <path d="M 96 196 L 166 196 L 166 216 L 96 216 Z" fill="#dc2626" stroke="#7f1d1d" strokeWidth="1.8" />
          <path d="M 392 198 L 486 198 L 486 220 L 392 220 Z" fill="#dc2626" stroke="#7f1d1d" strokeWidth="1.8" />

          {/* Legend */}
          <rect x="24" y="24" width="12" height="12" rx="3" fill="#2563eb" />
          <text x="42" y="34" fontSize="10" fontWeight="700" fill="#1e3a8a">O₂-armes Blut</text>
          <rect x="24" y="44" width="12" height="12" rx="3" fill="#dc2626" />
          <text x="42" y="54" fontSize="10" fontWeight="700" fill="#7f1d1d">O₂-reiches Blut</text>
        </svg>
      ) : isHeartValves ? (
        <svg
          viewBox="0 0 600 380"
          className="w-full h-auto block"
          role="img"
          aria-label="Die vier Herzklappen in Aufsicht sowie Segelklappe mit Sehnenfäden und Papillarmuskeln"
        >
          {/* Left Panel: Valve Plane (Aufsicht) */}
          <rect x="16" y="18" width="320" height="344" rx="16" fill="#fff7ed" stroke="#fed7aa" strokeWidth="1.6" />
          <text x="176" y="40" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#0b2545">
            KLAPPENEBENE (AUFSICHT)
          </text>
          <ellipse cx="176" cy="202" rx="136" ry="136" fill="#fecdd3" stroke="#9f1239" strokeWidth="2.4" />

          {/* Pulmonal valve (left anterior) */}
          <circle cx="114" cy="156" r="32" fill="#fef3c7" stroke="#1e3a8a" strokeWidth="2.2" />
          <path d="M 114 124 L 114 156 M 114 156 L 86 172 M 114 156 L 142 172" stroke="#78350f" strokeWidth="2" />

          {/* Aortic valve (central semilunar) */}
          <circle cx="186" cy="178" r="34" fill="#fef3c7" stroke="#991b1b" strokeWidth="2.2" />
          <path d="M 186 144 L 186 178 M 186 178 L 158 196 M 186 178 L 214 196" stroke="#78350f" strokeWidth="2" />

          {/* Tricuspid valve (3 cusps, upper right) */}
          <ellipse cx="222" cy="100" rx="48" ry="34" fill="#fef9c3" stroke="#1e3a8a" strokeWidth="2.2" />
          <path d="M 178 96 Q 214 106 266 96 M 222 66 L 222 100" stroke="#78350f" strokeWidth="2" fill="none" />

          {/* Mitral valve (2 cusps, lower right) */}
          <ellipse cx="248" cy="264" rx="46" ry="38" fill="#fef9c3" stroke="#991b1b" strokeWidth="2.2" />
          <path d="M 206 254 Q 248 278 290 256" stroke="#78350f" strokeWidth="2.2" fill="none" />

          {/* Right Panel: AV Valve Mechanics (Sehnenfäden & Papillarmuskel) */}
          <rect x="352" y="18" width="232" height="344" rx="16" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.6" />
          <text x="468" y="40" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#0b2545">
            SEGELKLAPPEN-MECHANIK
          </text>
          {/* Ventricle walls */}
          <path d="M 382 88 L 382 328 L 554 328 L 554 88" fill="#ffe4e6" stroke="#9f1239" strokeWidth="3" />
          {/* Closed / taut AV leaflets */}
          <path d="M 384 114 Q 442 78 468 124 Q 494 78 552 114" fill="#fb7185" stroke="#881337" strokeWidth="2.4" />
          {/* Chordae tendineae */}
          <g stroke="#0b2545" strokeWidth="1.8">
            <line x1="422" y1="112" x2="438" y2="254" />
            <line x1="444" y1="118" x2="444" y2="254" />
            <line x1="464" y1="124" x2="452" y2="254" />
            <line x1="478" y1="122" x2="492" y2="254" />
            <line x1="504" y1="116" x2="500" y2="254" />
            <line x1="526" y1="112" x2="508" y2="254" />
          </g>
          {/* Papillary muscles */}
          <path d="M 418 328 L 434 252 Q 446 244 456 254 L 468 328 Z" fill="#e11d48" stroke="#881337" strokeWidth="2" />
          <path d="M 480 328 L 490 254 Q 500 244 512 252 L 528 328 Z" fill="#e11d48" stroke="#881337" strokeWidth="2" />
        </svg>
      ) : isHeartConduction ? (
        <svg
          viewBox="0 0 600 380"
          className="w-full h-auto block"
          role="img"
          aria-label="Erregungsleitungssystem des Herzens: Sinusknoten bis Purkinje-Fasern"
        >
          {/* Heart outline */}
          <path
            d="M 160 88 C 120 144, 134 260, 224 316 C 288 356, 396 344, 424 262 C 446 196, 420 100, 356 76 C 296 52, 198 54, 160 88 Z"
            fill="#fff1f2"
            stroke="#9f1239"
            strokeWidth="2.5"
          />
          {/* Right & Left chambers subtle backdrop */}
          <path d="M 178 96 C 162 130, 174 166, 224 164 L 244 102 Z" fill="#dbeafe" fillOpacity="0.85" />
          <path d="M 176 184 C 164 238, 206 292, 266 308 L 274 184 Z" fill="#bfdbfe" fillOpacity="0.85" />
          <path d="M 326 184 L 386 184 C 394 244, 366 298, 326 308 Z" fill="#fecaca" fillOpacity="0.85" />

          {/* Sinoatrial (Sinus) Node */}
          <circle cx="204" cy="102" r="22" fill="#facc15" stroke="#92400e" strokeWidth="2.5" />
          {/* Internodal tracts -> AV Node */}
          <path d="M 218 118 Q 232 142 246 154" fill="none" stroke="#eab308" strokeWidth="3.5" strokeDasharray="5 3" />
          {/* AV Node */}
          <ellipse cx="252" cy="160" rx="14" ry="18" fill="#facc15" stroke="#92400e" strokeWidth="2.4" />
          {/* Bundle of His */}
          <path d="M 264 164 L 306 174" fill="none" stroke="#eab308" strokeWidth="6" strokeLinecap="round" />
          {/* Right Bundle Branch */}
          <path d="M 304 174 Q 266 216 246 250 T 274 316" fill="none" stroke="#eab308" strokeWidth="4.2" strokeLinecap="round" />
          {/* Left Bundle Branch */}
          <path d="M 306 174 Q 338 214 354 246 T 326 318" fill="none" stroke="#eab308" strokeWidth="4.5" strokeLinecap="round" />
          {/* Purkinje Fibers outer walls */}
          <path d="M 274 316 Q 210 306 176 232 M 326 318 Q 378 302 396 226" fill="none" stroke="#d97706" strokeWidth="3" strokeDasharray="4 3" />
          <text x="300" y="360" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#92400e">
            Reizweiterleitung: Sinusknoten → AV-Knoten → His-Bündel → Kammerschenkel → Purkinje-Fasern
          </text>
        </svg>
      ) : isHeartCoronaryCycle ? (
        <svg
          viewBox="0 0 600 380"
          className="w-full h-auto block"
          role="img"
          aria-label="Herzkranzgefäße und Koronarvenensinus von vorn und hinten"
        >
          {/* Left Panel: Anterior Coronary Arteries */}
          <rect x="14" y="16" width="276" height="348" rx="16" fill="#fff5f5" stroke="#fecdd3" strokeWidth="1.6" />
          <text x="152" y="38" textAnchor="middle" fontSize="10" fontWeight="800" fill="#881337">
            VORDERANSICHT (KORONARARTERIEN)
          </text>
          <path
            d="M 90 120 C 72 178, 92 276, 198 320 C 244 336, 266 272, 254 206 C 244 150, 212 106, 152 102 C 118 100, 98 106, 90 120 Z"
            fill="#fda4af"
            stroke="#9f1239"
            strokeWidth="2.2"
          />
          {/* Aorta stub */}
          <path d="M 142 62 L 178 62 L 178 106 L 142 106 Z" fill="#dc2626" stroke="#7f1d1d" strokeWidth="1.8" />
          {/* Right Coronary Artery */}
          <path d="M 144 108 Q 108 128 96 156 T 118 242" fill="none" stroke="#dc2626" strokeWidth="4" strokeLinecap="round" />
          {/* Left Coronary Artery + branches */}
          <path d="M 176 108 Q 204 122 216 140 L 204 260 M 216 140 L 244 204" fill="none" stroke="#dc2626" strokeWidth="4" strokeLinecap="round" />

          {/* Right Panel: Posterior Coronary Veins & Sinus Coronarius */}
          <rect x="310" y="16" width="276" height="348" rx="16" fill="#eff6ff" stroke="#bfdbfe" strokeWidth="1.6" />
          <text x="448" y="38" textAnchor="middle" fontSize="10" fontWeight="800" fill="#1e3a8a">
            HINTERANSICHT (HERZVENEN &amp; SINUS)
          </text>
          <path
            d="M 358 118 C 344 176, 366 276, 444 318 C 510 342, 548 264, 536 196 C 526 142, 492 104, 428 102 C 388 100, 368 106, 358 118 Z"
            fill="#fecaca"
            stroke="#9f1239"
            strokeWidth="2.2"
          />
          {/* Sinus coronarius wide blue band */}
          <path d="M 366 186 Q 430 218 506 198" fill="none" stroke="#1d4ed8" strokeWidth="9" strokeLinecap="round" />
          {/* V. cardiaca magna */}
          <path d="M 372 178 Q 368 148 394 122 M 372 178 L 412 272" fill="none" stroke="#2563eb" strokeWidth="4.2" strokeLinecap="round" />
          {/* V. cardiaca media & parva */}
          <path d="M 454 208 L 444 304 M 498 202 L 516 276" fill="none" stroke="#2563eb" strokeWidth="3.8" strokeLinecap="round" />
        </svg>
      ) : (
        <svg
          viewBox="0 0 600 260"
          className="w-full max-h-[300px] mx-auto block"
          role="img"
          aria-label="Schematische Darstellung der fünf Knochentypen"
        >
          {[120, 240, 360, 480].map((x) => (
            <line
              key={x}
              x1={x}
              y1="20"
              x2={x}
              y2="240"
              stroke="#e2e8f0"
              strokeWidth="1"
              strokeDasharray="4 4"
            />
          ))}

          {/* 1. Röhrenknochen */}
          <g transform="translate(65, 130)">
            <path
              d="M -14 -72 C -26 -72, -30 -56, -20 -46 L -10 -34 L -10 42 L -22 56 C -30 66, -22 78, -8 76 C -2 75, 2 75, 8 76 C 22 78, 30 66, 22 56 L 10 42 L 10 -34 L 20 -46 C 30 -56, 26 -72, 14 -72 C 6 -72, 2 -65, -4 -66 C -8 -68, -10 -72, -14 -72 Z"
              fill="#f1e9d8"
              stroke="#475569"
              strokeWidth="2.2"
            />
          </g>

          {/* 2. Kurze Knochen */}
          <g transform="translate(180, 130)">
            <rect x="-32" y="-34" width="28" height="24" rx="7" fill="#f1e9d8" stroke="#475569" strokeWidth="2" />
            <rect x="2" y="-36" width="28" height="26" rx="7" fill="#e8dec9" stroke="#475569" strokeWidth="2" />
            <rect x="-34" y="-4" width="30" height="26" rx="7" fill="#e8dec9" stroke="#475569" strokeWidth="2" />
            <rect x="2" y="-2" width="30" height="28" rx="7" fill="#f1e9d8" stroke="#475569" strokeWidth="2" />
          </g>

          {/* 3. Flacher Knochen (Sternum) */}
          <g transform="translate(300, 130)">
            <path
              d="M -24 -64 L 24 -64 L 30 -34 L 15 -24 L 18 46 L 0 74 L -18 46 L -15 -24 L -30 -34 Z"
              fill="#f1e9d8"
              stroke="#475569"
              strokeWidth="2.2"
            />
            <line x1="-15" y1="-24" x2="15" y2="-24" stroke="#94a3b8" strokeWidth="1.5" />
          </g>

          {/* 4. Irregulärer Knochen (Wirbel) */}
          <g transform="translate(420, 130)">
            <path
              d="M -26 -24 C -26 -42, 26 -42, 26 -24 C 26 -10, 18 0, 28 8 L 50 10 L 46 24 L 20 18 L 8 64 L -8 64 L -20 18 L -46 24 L -50 10 L -28 8 C -18 0, -26 -10, -26 -24 Z"
              fill="#f1e9d8"
              stroke="#475569"
              strokeWidth="2.2"
            />
            <ellipse cx="0" cy="4" rx="11" ry="9" fill="#ffffff" stroke="#64748b" strokeWidth="1.8" />
          </g>

          {/* 5. Sesambein (Patella in Sehne) */}
          <g transform="translate(534, 130)">
            <path
              d="M -14 -72 Q 0 -30 -18 0 Q -20 35 -12 72 L 12 72 Q 20 35 18 0 Q 0 -30 14 -72 Z"
              fill="#cbd5e1"
              fillOpacity="0.55"
              stroke="#64748b"
              strokeWidth="1.8"
              strokeDasharray="4 3"
            />
            <path
              d="M -22 -14 C -22 -30, 22 -30, 22 -14 C 22 6, 10 26, 0 28 C -10 26, -22 6, -22 -14 Z"
              fill="#f1e9d8"
              stroke="#0b2545"
              strokeWidth="2.4"
            />
          </g>
        </svg>
      )}

      {/* Interactive Pin Markers */}
      {task.pins.map((pin) => {
        const assigned = answers[pin.id];
        const isActive = activePinId === pin.id;
        const isHoveredDrop = hoveredPinId === pin.id;
        const isCorrect = assigned === pin.correctLabel;

        let markerStyle =
          'bg-[#0b2545] text-white border-white hover:scale-110';
        if (showResults) {
          markerStyle = isCorrect
            ? 'bg-emerald-600 text-white border-white'
            : 'bg-red-600 text-white border-white';
        } else if (isHoveredDrop) {
          markerStyle =
            'bg-[#0d9488] text-white border-white ring-4 ring-emerald-400/60 scale-125 shadow-lg';
        } else if (isActive) {
          markerStyle =
            'bg-[#0d9488] text-white border-white ring-4 ring-[#0d9488]/30 scale-110';
        } else if (assigned) {
          markerStyle = 'bg-emerald-700 text-white border-white';
        }

        return (
          <motion.button
            key={`${pin.id}-${assigned || 'empty'}`}
            type="button"
            data-drop-task={task.id}
            data-drop-pin={pin.id}
            onClick={() => onSelectPin(pin.id)}
            initial={assigned && !showResults ? { scale: 1.25 } : false}
            animate={{ scale: isHoveredDrop ? 1.25 : isActive ? 1.1 : 1 }}
            whileTap={{ scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 420, damping: 22 }}
            style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
            aria-label={`Punkt ${pin.number}${assigned ? `: ${assigned}` : ''}`}
            className={`absolute -translate-x-1/2 -translate-y-1/2 w-8 h-8 sm:w-10 sm:h-10 rounded-full border-2 font-mono text-xs sm:text-sm font-bold shadow-md flex items-center justify-center cursor-pointer transition-colors ${markerStyle}`}
          >
            {showResults ? (
              isCorrect ? (
                <CheckCircle2 className="w-4 h-4" />
              ) : (
                <XCircle className="w-4 h-4" />
              )
            ) : (
              pin.number
            )}
          </motion.button>
        );
      })}
    </div>
  );
}
