import React, { useId } from 'react';
import type { GlowStyleId } from '../types';
import {
  formatPlayerTitleDisplayText,
  isCustomCrestTitleStyle,
  isCyberCreatorTitleStyle,
} from '../utils/playerTitle';

interface PlayerTitleBadgeProps {
  text: string;
  glow?: GlowStyleId | string | null;
  size?: 'sm' | 'md';
  className?: string;
}

export function PlayerTitleBadge({
  text,
  glow,
  size = 'md',
  className = '',
}: PlayerTitleBadgeProps) {
  const cleanText = formatPlayerTitleDisplayText(text || '');
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');

  if (!cleanText) return null;

  if (isCyberCreatorTitleStyle(glow)) {
    const isSmall = size === 'sm';
    const hudGradId = `cyber-hud-grad-${uid}`;
    const hudGlowId = `cyber-hud-glow-${uid}`;
    const traceGradId = `cyber-trace-grad-${uid}`;

    return (
      <span
        data-testid="player-title-cyber-creator-badge"
        data-size={size}
        className={`player-title-cyber-root ${
          isSmall ? 'py-[2px] px-[3px]' : 'py-[3px] px-[4px]'
        } ${className}`.trim()}
        aria-label={cleanText}
      >
        {/* Sculpted Matte Obsidian Outer HUD Frame + Green-to-Cyan Stepped Neon Bezel */}
        <svg
          aria-hidden="true"
          viewBox="0 0 260 66"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 w-full h-full z-10 overflow-visible"
          fill="none"
        >
          <defs>
            <linearGradient
              id={hudGradId}
              x1="6"
              y1="33"
              x2="254"
              y2="33"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#12ff6d" />
              <stop offset="42%" stopColor="#10e898" />
              <stop offset="68%" stopColor="#06d6f0" />
              <stop offset="100%" stopColor="#00f2ff" />
            </linearGradient>
            <linearGradient
              id={traceGradId}
              x1="16"
              y1="33"
              x2="244"
              y2="33"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#16f572" />
              <stop offset="50%" stopColor="#08d9c8" />
              <stop offset="100%" stopColor="#00eeff" />
            </linearGradient>
            <filter
              id={hudGlowId}
              x="-20%"
              y="-30%"
              width="140%"
              height="160%"
            >
              <feGaussianBlur stdDeviation="1.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Top-right angled cyber fin matching artwork */}
          <path
            d="M226 5 L238 5 L245 12 L241 16 L229 9 Z"
            fill="#03090c"
            stroke="#00eeff"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <path
            d="M229 7.5 L236.5 7.5 L241 12 L238 14 L231 9.5 Z"
            fill="#14f180"
          />

          {/* Top-left & bottom-left/right outer corner tech notches */}
          <path
            d="M12 16 L21 7 L31 7 L24 14 Z"
            fill="#03090c"
            stroke="#14f180"
            strokeWidth="1.1"
          />
          <path
            d="M11 49 L19 57 L29 57 L23 51 Z"
            fill="#03090c"
            stroke="#12ff6d"
            strokeWidth="1.1"
          />
          <path
            d="M249 49 L241 57 L231 57 L237 51 Z"
            fill="#03090c"
            stroke="#00eeff"
            strokeWidth="1.1"
          />

          {/* Primary neon green-to-cyan stepped double HUD frame */}
          <path
            d="M35 8 L88 8 L96 14 L164 14 L172 8 L224 8 C242 8 252 19 252 33 C252 47 242 58 224 58 L172 58 L164 52 L96 52 L88 58 L35 58 C18 58 8 47 8 33 C8 19 18 8 35 8 Z"
            stroke={`url(#${hudGradId})`}
            strokeWidth="2.5"
            strokeLinejoin="round"
            filter={`url(#${hudGlowId})`}
          />
          {/* Inner precision hairline bezel */}
          <path
            d="M37 12.5 L86 12.5 L94 18 L166 18 L174 12.5 L222 12.5 C237 12.5 245 21 245 33 C245 45 237 53.5 222 53.5 L174 53.5 L166 48 L94 48 L86 53.5 L37 53.5 C23 53.5 15 45 15 33 C15 21 23 12.5 37 12.5 Z"
            stroke={`url(#${hudGradId})`}
            strokeWidth="1.0"
            opacity="0.82"
          />

          {/* Left & Right curved outer armor brackets */}
          <path
            d="M11 19 C3 25 3 41 11 47"
            stroke="#12ff6d"
            strokeWidth="2.0"
            strokeLinecap="round"
          />
          <path
            d="M249 19 C257 25 257 41 249 47"
            stroke="#00f2ff"
            strokeWidth="2.0"
            strokeLinecap="round"
          />

          {/* Animated energy pulses traveling along the cyber HUD rim */}
          <path
            d="M35 8 L88 8 L96 14 L164 14 L172 8 L224 8 C242 8 252 19 252 33 C252 47 242 58 224 58 L172 58 L164 52 L96 52 L88 58 L35 58 C18 58 8 47 8 33 C8 19 18 8 35 8 Z"
            pathLength={100}
            stroke="#eaffff"
            strokeWidth="1.8"
            strokeLinecap="round"
            className="cyber-rim-pulse-a"
          />
          <path
            d="M35 8 L88 8 L96 14 L164 14 L172 8 L224 8 C242 8 252 19 252 33 C252 47 242 58 224 58 L172 58 L164 52 L96 52 L88 58 L35 58 C18 58 8 47 8 33 C8 19 18 8 35 8 Z"
            pathLength={100}
            stroke="#34d399"
            strokeWidth="2.2"
            strokeLinecap="round"
            className="cyber-rim-pulse-b"
          />

          {/* Signature diagonal hash-ticks on outer & inner bevel notches */}
          <g className="cyber-ticks-pulse">
            <path
              d="M44 4 L47 7 M49 4 L52 7 M54 4 L57 7 M59 4 L62 7"
              stroke="#12ff6d"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <path
              d="M198 4 L201 7 M203 4 L206 7 M208 4 L211 7 M213 4 L216 7"
              stroke="#14f180"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <path
              d="M44 59 L47 62 M49 59 L52 62 M54 59 L57 62 M59 59 L62 62"
              stroke="#00e5ff"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <path
              d="M198 59 L201 62 M203 59 L206 62 M208 59 L211 62 M213 59 L216 62"
              stroke="#12ff6d"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            {/* Inner right & bottom accent bars */}
            <path
              d="M180 15.5 L183 18.5 M185 15.5 L188 18.5 M190 15.5 L193 18.5 M195 15.5 L198 18.5"
              stroke="#00f2ff"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <path
              d="M174 47.5 L177 50.5 M179 47.5 L182 50.5 M184 47.5 L187 50.5 M189 47.5 L192 50.5"
              stroke="#12ff6d"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </g>
        </svg>

        {/* Deep Obsidian-Teal PCB Circuit Core */}
        <span
          className={`player-title-cyber-core ${
            isSmall ? 'px-4 py-[4px]' : 'px-6 py-[7px]'
          }`}
        >
          {/* Etched & Animated PCB Circuit Board Traces */}
          <svg
            aria-hidden="true"
            viewBox="0 0 240 48"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 w-full h-full z-[1]"
            fill="none"
          >
            {/* Subtle dark etched background PCB lines */}
            <path
              d="M12 18 L34 18 L44 10 L76 10 M16 26 L42 26 L54 16 L88 16 M228 18 L204 18 L192 11 L160 11"
              stroke="#114b54"
              strokeWidth="0.9"
            />
            <path
              d="M16 36 L44 36 L56 42 L94 42 M226 30 L198 30 L186 40 L146 40 M224 38 L194 38 L182 44 L152 44"
              stroke="#114b54"
              strokeWidth="0.9"
            />
            {/* Active glowing circuit lines with circular terminal nodes */}
            <path
              d="M226 20 L194 20 L184 25 L164 25"
              stroke="#12ff6d"
              strokeWidth="1.0"
              opacity="0.8"
            />
            <circle cx="163" cy="25" r="2" stroke="#12ff6d" strokeWidth="1" fill="#041014" />
            <path
              d="M14 28 L38 28 L48 34 L72 34"
              stroke="#00e5ff"
              strokeWidth="0.95"
              opacity="0.65"
            />
            <circle cx="73" cy="34" r="1.8" stroke="#00e5ff" strokeWidth="0.95" fill="#041014" />

            {/* Moving data signal pulses along PCB traces */}
            <path
              d="M12 18 L34 18 L44 10 L86 10 M16 36 L44 36 L56 42 L104 42"
              pathLength={100}
              stroke={`url(#${traceGradId})`}
              strokeWidth="1.4"
              strokeLinecap="round"
              className="cyber-trace-flow"
            />
            <path
              d="M226 20 L194 20 L184 25 L154 25 M226 32 L196 32 L184 41 L142 41"
              pathLength={100}
              stroke="#00f2ff"
              strokeWidth="1.35"
              strokeLinecap="round"
              className="cyber-trace-flow-reverse"
            />
          </svg>

          {/* Crisp Bold White Title + Subtle Cyber Scan Highlight */}
          <span
            className={`relative z-[4] block ${
              isSmall ? 'text-[10.5px]' : 'text-[13.5px]'
            }`}
          >
            <span className="player-title-cyber-text-base">{cleanText}</span>
            <span aria-hidden="true" className="player-title-cyber-text-wave">
              {cleanText}
            </span>
          </span>
        </span>
      </span>
    );
  }

  if (!isCustomCrestTitleStyle(glow)) {
    const sizeClasses = size === 'sm' ? 'text-[10px] py-0.5 px-2' : '';
    return (
      <span
        className={`player-title ${sizeClasses} ${glow || 'glow-cyber'} ${className}`.trim()}
      >
        {cleanText}
      </span>
    );
  }

  const isSmall = size === 'sm';
  const wingWidth = isSmall ? 28 : 42;
  const wingHeight = isSmall ? 30 : 44;
  const rubyWidth = isSmall ? 26 : 36;
  const rubyHeight = isSmall ? 24 : 32;

  const goldWingGradId = `gold-wing-${uid}`;
  const goldWingDeepId = `gold-wing-deep-${uid}`;
  const goldMountId = `gold-mount-${uid}`;
  const rubyBaseId = `ruby-base-${uid}`;
  const rubyAuraId = `ruby-aura-${uid}`;
  const rubyClipId = `ruby-clip-${uid}`;
  const boltGlowId = `bolt-glow-${uid}`;

  return (
    <span
      data-testid="player-title-royal-badge"
      data-size={size}
      className={`player-title-royal-root ${
        isSmall ? 'mt-[7px] mb-[2px]' : 'mt-[11px] mb-[3px]'
      } ${className}`.trim()}
      aria-label={cleanText}
    >
      {/* Left Golden Wing + Moving Forked Lightning Beside & Over Feathers */}
      <span
        aria-hidden="true"
        className={`relative z-0 shrink-0 pointer-events-none ${
          isSmall ? '-mr-[8px]' : '-mr-[12px]'
        }`}
        style={{ width: wingWidth, height: wingHeight }}
      >
        <svg
          viewBox="0 0 50 48"
          className="w-full h-full overflow-visible"
          fill="none"
        >
          <defs>
            <linearGradient
              id={goldWingGradId}
              x1="2"
              y1="4"
              x2="48"
              y2="42"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#fff8c9" />
              <stop offset="35%" stopColor="#f5c23b" />
              <stop offset="76%" stopColor="#c98515" />
              <stop offset="100%" stopColor="#7a4604" />
            </linearGradient>
            <linearGradient
              id={goldWingDeepId}
              x1="8"
              y1="14"
              x2="46"
              y2="42"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#f2c44d" />
              <stop offset="55%" stopColor="#b57412" />
              <stop offset="100%" stopColor="#5e3403" />
            </linearGradient>
            <filter
              id={boltGlowId}
              x="-60%"
              y="-60%"
              width="220%"
              height="220%"
            >
              <feGaussianBlur stdDeviation="1.7" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Back wing accent plume */}
          <path
            d="M48 27 C36 24 25 17 15 7 C22 17 31 25 46 30 Z"
            fill={`url(#${goldWingDeepId})`}
            stroke="#382004"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          {/* 4 sculpted golden feathers matching reference crest */}
          <path
            d="M49 20 C35 17 20 10 3 2 C11 13 25 20 46 23 Z"
            fill={`url(#${goldWingGradId})`}
            stroke="#382004"
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <path
            d="M48 24 C34 22 21 18 8 11 C15 20 27 25 46 27 Z"
            fill={`url(#${goldWingGradId})`}
            stroke="#382004"
            strokeWidth="1.25"
            strokeLinejoin="round"
          />
          <path
            d="M47 28 C35 27 23 25 12 21 C20 28 30 31 46 31 Z"
            fill={`url(#${goldWingGradId})`}
            stroke="#382004"
            strokeWidth="1.25"
            strokeLinejoin="round"
          />
          <path
            d="M46 32 C36 33 27 33 19 31 C25 36 35 38 47 36 Z"
            fill={`url(#${goldWingDeepId})`}
            stroke="#382004"
            strokeWidth="1.25"
            strokeLinejoin="round"
          />

          {/* Primary moving lightning bolt racing along the upper wing contour */}
          <path
            d="M1 3 L9 8 L6 12 L16 14 L13 19 L24 21 L22 26 L34 27 L32 31 L46 32"
            pathLength={100}
            stroke="#38bdf8"
            strokeWidth="3.0"
            strokeLinecap="round"
            strokeLinejoin="round"
            filter={`url(#${boltGlowId})`}
            className="royal-lightning-flow-a"
          />
          <path
            d="M1 3 L9 8 L6 12 L16 14 L13 19 L24 21 L22 26 L34 27 L32 31 L46 32"
            pathLength={100}
            stroke="#f0f9ff"
            strokeWidth="1.15"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="royal-lightning-flow-a"
          />
          {/* Outer crackling side-discharge lightning arcing beside the wingtip */}
          <path
            d="M-5 10 L3 13 L0 18 L9 20 L6 25 L16 28 L13 33 L24 35 L22 39 L35 40"
            pathLength={100}
            stroke="#60a5fa"
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
            filter={`url(#${boltGlowId})`}
            className="royal-lightning-wing-fork"
          />
          <path
            d="M-5 10 L3 13 L0 18 L9 20 L6 25 L16 28 L13 33 L24 35 L22 39 L35 40"
            pathLength={100}
            stroke="#ffffff"
            strokeWidth="0.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="royal-lightning-wing-fork"
          />
          {/* Sharp branch spur */}
          <path
            d="M6 12 L2 16 L6 19 M16 28 L10 31 L12 35"
            pathLength={100}
            stroke="#bae6fd"
            strokeWidth="1.3"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="royal-lightning-wing-fork"
          />
        </svg>
      </span>

      {/* Double-Bevel Golden Capsule + Royal Indigo Interior + Moving Lightning Across Rim & Text + Gleaming Red Ruby */}
      <span
        className={`player-title-royal-bezel z-10 ${
          isSmall ? 'p-[2.5px]' : 'p-[3.5px]'
        }`}
      >
        {/* Outer Top & Bottom Bezel Flowing Lightning Aura */}
        <svg
          aria-hidden="true"
          viewBox="0 0 240 50"
          preserveAspectRatio="none"
          className="pointer-events-none absolute -inset-x-[7px] -inset-y-[7px] w-[calc(100%+14px)] h-[calc(100%+14px)] z-20 overflow-visible"
          fill="none"
        >
          {/* Top rim forked lightning bolts */}
          <path
            d="M8 14 L26 8 L31 12 L52 6 L60 11 L82 6 L90 10 L106 6 M134 6 L152 10 L162 6 L184 11 L194 6 L214 12 L232 14"
            pathLength={100}
            stroke="#38bdf8"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="royal-lightning-flow-a"
          />
          <path
            d="M8 14 L26 8 L31 12 L52 6 L60 11 L82 6 L90 10 L106 6 M134 6 L152 10 L162 6 L184 11 L194 6 L214 12 L232 14"
            pathLength={100}
            stroke="#f0f9ff"
            strokeWidth="1.0"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="royal-lightning-flow-a"
          />
          {/* Bottom rim counter-flowing lightning bolts */}
          <path
            d="M232 36 L210 43 L202 38 L178 44 L170 39 L144 44 L134 39 L106 44 L96 39 L70 44 L62 39 L38 43 L28 38 L8 36"
            pathLength={100}
            stroke="#38bdf8"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="royal-lightning-flow-b"
          />
          <path
            d="M232 36 L210 43 L202 38 L178 44 L170 39 L144 44 L134 39 L106 44 L96 39 L70 44 L62 39 L38 43 L28 38 L8 36"
            pathLength={100}
            stroke="#ffffff"
            strokeWidth="0.95"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="royal-lightning-flow-b"
          />
        </svg>

        {/* Deep Royal-Indigo Chamber */}
        <span
          className={`player-title-royal-core ${
            isSmall ? 'px-3 py-[3px]' : 'px-5 py-[5.5px]'
          }`}
        >
          {/* Background Electric Lightning Weaving Behind & Along Text Edges (Keeps Letters 100% Crisp) */}
          <svg
            aria-hidden="true"
            viewBox="0 0 220 34"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 w-full h-full z-[1]"
            fill="none"
          >
            {/* Upper edge electric arc skimming above/into lettering */}
            <path
              d="M2 8 L22 5 L28 9 L50 4 L58 9 L82 4 L90 9 L116 4 L124 9 L150 4 L158 9 L184 5 L192 9 L218 6"
              pathLength={100}
              stroke="#38bdf8"
              strokeWidth="2.0"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={0.78}
              className="royal-lightning-text-bolt"
            />
            <path
              d="M2 8 L22 5 L28 9 L50 4 L58 9 L82 4 L90 9 L116 4 L124 9 L150 4 L158 9 L184 5 L192 9 L218 6"
              pathLength={100}
              stroke="#e0f2fe"
              strokeWidth="0.85"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={0.9}
              className="royal-lightning-text-bolt"
            />
            {/* Lower edge electric arc */}
            <path
              d="M218 27 L194 30 L186 25 L160 30 L150 25 L122 30 L114 25 L86 30 L76 25 L48 30 L38 25 L14 29 L2 26"
              pathLength={100}
              stroke="#38bdf8"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={0.75}
              className="royal-lightning-text-bolt-b"
            />
            <path
              d="M218 27 L194 30 L186 25 L160 30 L150 25 L122 30 L114 25 L86 30 L76 25 L48 30 L38 25 L14 29 L2 26"
              pathLength={100}
              stroke="#ffffff"
              strokeWidth="0.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={0.85}
              className="royal-lightning-text-bolt-b"
            />
            {/* Subtle diagonal mid-chamber spark passing behind the crisp white letters */}
            <path
              d="M4 21 L28 15 L36 19 L66 13 L74 18 L108 13 L116 19 L148 13 L156 18 L188 14 L216 18"
              pathLength={100}
              stroke="#38bdf8"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={0.55}
              className="royal-lightning-flow-a"
            />
          </svg>

          {/* Crisp, High-Contrast White Display Text + Electric Current Sweep Inside Letters */}
          <span
            className={`relative z-[4] block ${
              isSmall ? 'text-[11px]' : 'text-[13.5px]'
            }`}
          >
            <span className="player-title-royal-text-base">{cleanText}</span>
            <span aria-hidden="true" className="player-title-royal-text-wave">
              {cleanText}
            </span>
          </span>

          {/* Razor-thin translucent lightning glint skimming lightly over the top of letters */}
          <svg
            aria-hidden="true"
            viewBox="0 0 220 34"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 w-full h-full z-[6]"
            fill="none"
          >
            <path
              d="M6 12 L34 15 L42 11 L74 16 L84 11 L118 16 L128 11 L162 16 L172 11 L214 14"
              pathLength={100}
              stroke="#7dd3fc"
              strokeWidth="1.05"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={0.52}
              className="royal-lightning-text-bolt"
            />
          </svg>
        </span>

        {/* Top-Center Ornate Gold Crown Mount & Luminous Gleaming Red Ruby */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute left-1/2 -translate-x-1/2 z-30 ${
            isSmall ? '-top-[10px]' : '-top-[13px]'
          }`}
          style={{ width: rubyWidth, height: rubyHeight }}
        >
          <svg
            viewBox="0 0 40 36"
            className="w-full h-full overflow-visible"
            fill="none"
          >
            <defs>
              <radialGradient id={rubyAuraId} cx="50%" cy="46%" r="52%">
                <stop offset="0%" stopColor="#ff3b5c" stopOpacity="0.65" />
                <stop offset="55%" stopColor="#e11d48" stopOpacity="0.32" />
                <stop offset="100%" stopColor="#e11d48" stopOpacity="0" />
              </radialGradient>
              <linearGradient
                id={goldMountId}
                x1="4"
                y1="2"
                x2="36"
                y2="34"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#fff7c2" />
                <stop offset="42%" stopColor="#ebb029" />
                <stop offset="100%" stopColor="#7a4504" />
              </linearGradient>
              <linearGradient
                id={rubyBaseId}
                x1="11"
                y1="4"
                x2="29"
                y2="27"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#ff8ca3" />
                <stop offset="28%" stopColor="#ff1f45" />
                <stop offset="68%" stopColor="#c40827" />
                <stop offset="100%" stopColor="#5e0211" />
              </linearGradient>
              <clipPath id={rubyClipId}>
                <polygon points="20,4.5 28.5,10.2 28.5,21.2 20,27.2 11.5,21.2 11.5,10.2" />
              </clipPath>
            </defs>

            {/* Soft crimson glow halo behind the crown & ruby */}
            <circle
              cx="20"
              cy="15.5"
              r="16"
              fill={`url(#${rubyAuraId})`}
              className="royal-ruby-halo"
            />

            {/* Ornate Golden Crown & Scroll Setting */}
            <path
              d="M2.5 20 C6.2 15.2 9 11.8 11.8 9.4 L20 1.4 L28.2 9.4 C31 11.8 33.8 15.2 37.5 20 C32 21.2 28.2 25 20 32.8 C11.8 25 8 21.2 2.5 20 Z"
              fill={`url(#${goldMountId})`}
              stroke="#382004"
              strokeWidth="1.45"
              strokeLinejoin="round"
            />
            <path
              d="M11.8 9.4 L20 3.0 L28.2 9.4"
              stroke="#fff6c4"
              strokeWidth="0.95"
              strokeLinecap="round"
              opacity="0.78"
            />

            {/* Faceted Crimson Ruby Gem with Red Jewel Aura */}
            <g className="royal-ruby-glow">
              <polygon
                points="20,4.5 28.5,10.2 28.5,21.2 20,27.2 11.5,21.2 11.5,10.2"
                fill={`url(#${rubyBaseId})`}
                stroke="#4d020f"
                strokeWidth="1.05"
              />
              {/* Crisp Jewel Facets */}
              <polygon
                points="20,4.5 28.5,10.2 24,13 16,13 11.5,10.2"
                fill="#ff96ab"
                opacity="0.72"
              />
              <polygon
                points="20,10.2 24,13 24,18.4 20,21.2 16,18.4 16,13"
                fill="#f41638"
                opacity="0.95"
              />
              <polygon
                points="16,13 20,10.2 20,21.2 16,18.4"
                fill="#ff4769"
                opacity="0.62"
              />
              <polygon
                points="16,18.4 20,21.2 20,27.2 11.5,21.2"
                fill="#700315"
                opacity="0.82"
              />
              <polygon
                points="24,18.4 28.5,21.2 20,27.2 20,21.2"
                fill="#96071f"
                opacity="0.85"
              />

              {/* Glossy Crimson-White Reflection Sweep Clipped to Ruby */}
              <g clipPath={`url(#${rubyClipId})`}>
                <rect
                  x="0"
                  y="0"
                  width="11"
                  height="32"
                  transform="rotate(24 20 16)"
                  fill="rgba(255, 240, 244, 0.86)"
                  className="royal-ruby-sheen"
                />
              </g>
            </g>

            {/* Twin 4-Point White Starlight Glints Matching Artwork */}
            <path
              d="M15 4.8 L16 8 L19.2 9 L16 10 L15 13.2 L14 10 L10.8 9 L14 8 Z"
              fill="#ffffff"
              className="royal-ruby-glint-a"
            />
            <path
              d="M25.2 18.2 L26 20.6 L28.4 21.4 L26 22.2 L25.2 24.6 L24.4 22.2 L22 21.4 L24.4 20.6 Z"
              fill="#ffe4ea"
              className="royal-ruby-glint-b"
            />
          </svg>
        </span>
      </span>

      {/* Right Golden Wing (Mirrored) + Moving Forked Lightning Beside & Over Feathers */}
      <span
        aria-hidden="true"
        className={`relative z-0 shrink-0 pointer-events-none ${
          isSmall ? '-ml-[8px]' : '-ml-[12px]'
        }`}
        style={{ width: wingWidth, height: wingHeight }}
      >
        <svg
          viewBox="0 0 50 48"
          className="w-full h-full overflow-visible scale-x-[-1]"
          fill="none"
        >
          <path
            d="M48 27 C36 24 25 17 15 7 C22 17 31 25 46 30 Z"
            fill={`url(#${goldWingDeepId})`}
            stroke="#382004"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <path
            d="M49 20 C35 17 20 10 3 2 C11 13 25 20 46 23 Z"
            fill={`url(#${goldWingGradId})`}
            stroke="#382004"
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <path
            d="M48 24 C34 22 21 18 8 11 C15 20 27 25 46 27 Z"
            fill={`url(#${goldWingGradId})`}
            stroke="#382004"
            strokeWidth="1.25"
            strokeLinejoin="round"
          />
          <path
            d="M47 28 C35 27 23 25 12 21 C20 28 30 31 46 31 Z"
            fill={`url(#${goldWingGradId})`}
            stroke="#382004"
            strokeWidth="1.25"
            strokeLinejoin="round"
          />
          <path
            d="M46 32 C36 33 27 33 19 31 C25 36 35 38 47 36 Z"
            fill={`url(#${goldWingDeepId})`}
            stroke="#382004"
            strokeWidth="1.25"
            strokeLinejoin="round"
          />

          <path
            d="M1 3 L9 8 L6 12 L16 14 L13 19 L24 21 L22 26 L34 27 L32 31 L46 32"
            pathLength={100}
            stroke="#38bdf8"
            strokeWidth="3.0"
            strokeLinecap="round"
            strokeLinejoin="round"
            filter={`url(#${boltGlowId})`}
            className="royal-lightning-flow-b"
          />
          <path
            d="M1 3 L9 8 L6 12 L16 14 L13 19 L24 21 L22 26 L34 27 L32 31 L46 32"
            pathLength={100}
            stroke="#f0f9ff"
            strokeWidth="1.15"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="royal-lightning-flow-b"
          />
          <path
            d="M-5 10 L3 13 L0 18 L9 20 L6 25 L16 28 L13 33 L24 35 L22 39 L35 40"
            pathLength={100}
            stroke="#60a5fa"
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
            filter={`url(#${boltGlowId})`}
            className="royal-lightning-wing-fork-b"
          />
          <path
            d="M-5 10 L3 13 L0 18 L9 20 L6 25 L16 28 L13 33 L24 35 L22 39 L35 40"
            pathLength={100}
            stroke="#ffffff"
            strokeWidth="0.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="royal-lightning-wing-fork-b"
          />
          <path
            d="M6 12 L2 16 L6 19 M16 28 L10 31 L12 35"
            pathLength={100}
            stroke="#bae6fd"
            strokeWidth="1.3"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="royal-lightning-wing-fork-b"
          />
        </svg>
      </span>
    </span>
  );
}
