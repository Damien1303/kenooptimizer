import React from 'react';

export const Logo: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="2"
        y="2"
        width="32"
        height="32"
        rx="10"
        fill="url(#kenoLogoBg)"
        stroke="url(#kenoLogoBorder)"
        strokeWidth="1.2"
      />
      {/* Top specular glass glint */}
      <path
        d="M10 3.5H26"
        stroke="rgba(255, 255, 255, 0.35)"
        strokeWidth="0.9"
        strokeLinecap="round"
      />
      {/* Combinatorial matrix grid */}
      <path
        d="M11 11H25M11 18H25M11 25H25M11 11V25M18 11V25M25 11V25"
        stroke="rgba(154, 168, 184, 0.25)"
        strokeWidth="1.05"
        strokeLinecap="round"
      />
      {/* Geometric optimization path linking nodes */}
      <path
        d="M11 25L18 18L25 11"
        stroke="url(#kenoLogoAccent)"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="11" cy="25" r="2.3" fill="#36D6D0" />
      <circle cx="18" cy="18" r="2.5" fill="#D8BD83" />
      <circle cx="25" cy="11" r="2.3" fill="#36D6D0" />
      <circle cx="11" cy="11" r="1.35" fill="rgba(216, 189, 131, 0.78)" />
      <circle cx="25" cy="25" r="1.35" fill="rgba(54, 214, 208, 0.78)" />
      <defs>
        <linearGradient id="kenoLogoBg" x1="2" y1="2" x2="34" y2="34" gradientUnits="userSpaceOnUse">
          <stop stopColor="#17263A" />
          <stop offset="1" stopColor="#080B12" />
        </linearGradient>
        <linearGradient id="kenoLogoBorder" x1="2" y1="2" x2="34" y2="34" gradientUnits="userSpaceOnUse">
          <stop stopColor="#36D6D0" stopOpacity="0.65" />
          <stop offset="0.5" stopColor="#FFFFFF" stopOpacity="0.28" />
          <stop offset="1" stopColor="#D8BD83" stopOpacity="0.65" />
        </linearGradient>
        <linearGradient id="kenoLogoAccent" x1="11" y1="25" x2="25" y2="11" gradientUnits="userSpaceOnUse">
          <stop stopColor="#36D6D0" />
          <stop offset="0.5" stopColor="#D8BD83" />
          <stop offset="1" stopColor="#36D6D0" />
        </linearGradient>
      </defs>
    </svg>
  );
};
