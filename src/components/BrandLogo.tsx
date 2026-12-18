import React from 'react';

interface BrandLogoProps {
  compact?: boolean;
  className?: string;
}

export function BrandLogo({ compact = false, className = '' }: BrandLogoProps) {
  if (compact) {
    return (
      <svg
        width="42"
        height="42"
        viewBox="25 18 190 164"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="btNavGradMain" x1="15%" y1="75%" x2="85%" y2="25%">
            <stop offset="0%" stopColor="#0b2545" />
            <stop offset="50%" stopColor="#0d9488" />
            <stop offset="100%" stopColor="#52d12c" />
          </linearGradient>
          <linearGradient id="btNavGradLeaf" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#0d9488" />
            <stop offset="100%" stopColor="#65d82f" />
          </linearGradient>
        </defs>
        <path d="M 58.9 129.8 A 68 68 0 0 1 156.0 42.3" fill="none" stroke="url(#btNavGradMain)" strokeWidth="10" />
        <path d="M 181.1 70.2 A 68 68 0 0 1 84.0 157.7" fill="none" stroke="url(#btNavGradMain)" strokeWidth="10" />
        <g transform="translate(120, 100) rotate(-42)">
          <line x1="-73" y1="-15" x2="-73" y2="15" stroke="#0b2545" strokeWidth="5.5" strokeLinecap="round" />
          <line x1="-59" y1="-11" x2="-59" y2="11" stroke="#0d7a7e" strokeWidth="5.5" strokeLinecap="round" />
          <line x1="-17" y1="-17" x2="-17" y2="17" stroke="#0e6e78" strokeWidth="5.5" strokeLinecap="round" />
          <line x1="0" y1="-20" x2="0" y2="20" stroke="#0d9488" strokeWidth="5.5" strokeLinecap="round" />
          <line x1="17" y1="-17" x2="17" y2="17" stroke="#18a876" strokeWidth="5.5" strokeLinecap="round" />
          <line x1="59" y1="-11" x2="59" y2="11" stroke="#36c243" strokeWidth="5.5" strokeLinecap="round" />
          <line x1="73" y1="-15" x2="73" y2="15" stroke="#52d12c" strokeWidth="5.5" strokeLinecap="round" />
          <path
            d="M -82 17 C -68 19, -56 11, -44 0 C -26 -17, -14 -22, 0 -22 C 14 -22, 26 -17, 44 0 C 56 11, 68 19, 82 17"
            fill="none"
            stroke="url(#btNavGradMain)"
            strokeWidth="9"
            strokeLinecap="round"
          />
          <path
            d="M -82 -17 C -68 -19, -56 -11, -44 0 C -26 17, -14 22, 0 22 C 14 22, 26 17, 44 0 C 56 -11, 68 -19, 82 -17"
            fill="none"
            stroke="#ffffff"
            strokeWidth="14"
            strokeLinecap="round"
          />
          <path
            d="M -82 -17 C -68 -19, -56 -11, -44 0 C -26 17, -14 22, 0 22 C 14 22, 26 17, 44 0 C 56 -11, 68 -19, 82 -17"
            fill="none"
            stroke="url(#btNavGradMain)"
            strokeWidth="9"
            strokeLinecap="round"
          />
        </g>
        <path d="M 103 83 C 99 74, 96 67, 94 61" fill="none" stroke="#0d9488" strokeWidth="4.5" strokeLinecap="round" />
        <path d="M 96 68 C 80 65, 72 52, 74 37 C 89 41, 99 52, 97 68 Z" fill="url(#btNavGradLeaf)" />
        <path d="M 98 64 C 98 51, 108 42, 121 41 C 121 54, 112 63, 98 64 Z" fill="url(#btNavGradLeaf)" />
        <line x1="142" y1="127" x2="124" y2="136" stroke="#0d9488" strokeWidth="4.2" strokeLinecap="round" />
        <line x1="142" y1="127" x2="153" y2="145" stroke="#16a34a" strokeWidth="4.2" strokeLinecap="round" />
        <line x1="142" y1="127" x2="156" y2="110" stroke="#32be45" strokeWidth="4.2" strokeLinecap="round" />
        <circle cx="142" cy="127" r="7.5" fill="#16a34a" />
        <circle cx="124" cy="136" r="5" fill="#0d9488" />
        <circle cx="153" cy="145" r="4.8" fill="#32be45" />
        <circle cx="156" cy="110" r="5.5" fill="#52d12c" />
      </svg>
    );
  }

  return (
    <svg
      width="136"
      height="148"
      viewBox="0 0 240 260"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="3BT1 Logo"
    >
      <defs>
        <linearGradient id="btGradMain" x1="15%" y1="75%" x2="85%" y2="25%">
          <stop offset="0%" stopColor="#0b2545" />
          <stop offset="50%" stopColor="#0d9488" />
          <stop offset="100%" stopColor="#52d12c" />
        </linearGradient>
        <linearGradient id="btGradLeaf" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#0d9488" />
          <stop offset="100%" stopColor="#65d82f" />
        </linearGradient>
      </defs>
      <path d="M 58.9 129.8 A 68 68 0 0 1 156.0 42.3" fill="none" stroke="url(#btGradMain)" strokeWidth="10" />
      <path d="M 181.1 70.2 A 68 68 0 0 1 84.0 157.7" fill="none" stroke="url(#btGradMain)" strokeWidth="10" />
      <g transform="translate(120, 100) rotate(-42)">
        <line x1="-73" y1="-15" x2="-73" y2="15" stroke="#0b2545" strokeWidth="5.5" strokeLinecap="round" />
        <line x1="-59" y1="-11" x2="-59" y2="11" stroke="#0d7a7e" strokeWidth="5.5" strokeLinecap="round" />
        <line x1="-17" y1="-17" x2="-17" y2="17" stroke="#0e6e78" strokeWidth="5.5" strokeLinecap="round" />
        <line x1="0" y1="-20" x2="0" y2="20" stroke="#0d9488" strokeWidth="5.5" strokeLinecap="round" />
        <line x1="17" y1="-17" x2="17" y2="17" stroke="#18a876" strokeWidth="5.5" strokeLinecap="round" />
        <line x1="59" y1="-11" x2="59" y2="11" stroke="#36c243" strokeWidth="5.5" strokeLinecap="round" />
        <line x1="73" y1="-15" x2="73" y2="15" stroke="#52d12c" strokeWidth="5.5" strokeLinecap="round" />
        <path
          d="M -82 17 C -68 19, -56 11, -44 0 C -26 -17, -14 -22, 0 -22 C 14 -22, 26 -17, 44 0 C 56 11, 68 19, 82 17"
          fill="none"
          stroke="url(#btGradMain)"
          strokeWidth="9"
          strokeLinecap="round"
        />
        <path
          d="M -82 -17 C -68 -19, -56 -11, -44 0 C -26 17, -14 22, 0 22 C 14 22, 26 17, 44 0 C 56 -11, 68 -19, 82 -17"
          fill="none"
          stroke="#ffffff"
          strokeWidth="14"
          strokeLinecap="round"
        />
        <path
          d="M -82 -17 C -68 -19, -56 -11, -44 0 C -26 17, -14 22, 0 22 C 14 22, 26 17, 44 0 C 56 -11, 68 -19, 82 -17"
          fill="none"
          stroke="url(#btGradMain)"
          strokeWidth="9"
          strokeLinecap="round"
        />
      </g>
      <path d="M 103 83 C 99 74, 96 67, 94 61" fill="none" stroke="#0d9488" strokeWidth="4.5" strokeLinecap="round" />
      <path d="M 96 68 C 80 65, 72 52, 74 37 C 89 41, 99 52, 97 68 Z" fill="url(#btGradLeaf)" />
      <path d="M 98 64 C 98 51, 108 42, 121 41 C 121 54, 112 63, 98 64 Z" fill="url(#btGradLeaf)" />
      <line x1="142" y1="127" x2="124" y2="136" stroke="#0d9488" strokeWidth="4.2" strokeLinecap="round" />
      <line x1="142" y1="127" x2="153" y2="145" stroke="#16a34a" strokeWidth="4.2" strokeLinecap="round" />
      <line x1="142" y1="127" x2="156" y2="110" stroke="#32be45" strokeWidth="4.2" strokeLinecap="round" />
      <circle cx="142" cy="127" r="7.5" fill="#16a34a" />
      <circle cx="124" cy="136" r="5" fill="#0d9488" />
      <circle cx="153" cy="145" r="4.8" fill="#32be45" />
      <circle cx="156" cy="110" r="5.5" fill="#52d12c" />
      <text
        x="120"
        y="232"
        textAnchor="middle"
        fontFamily="'Plus Jakarta Sans', 'Segoe UI', sans-serif"
        fontWeight="800"
        fontSize="56"
        fill="#0b2545"
        letterSpacing="6"
      >
        3BT1
      </text>
    </svg>
  );
}
