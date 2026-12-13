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
        rx="9"
        fill="#0D162B"
        stroke="url(#kenoLogoBorder)"
        strokeWidth="1.5"
      />
      {/* Combinatorial matrix grid */}
      <path
        d="M11 11H25M11 18H25M11 25H25M11 11V25M18 11V25M25 11V25"
        stroke="rgba(148, 163, 184, 0.25)"
        strokeWidth="1.1"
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
      <circle cx="11" cy="25" r="2.3" fill="#2DD4BF" />
      <circle cx="18" cy="18" r="2.5" fill="#E5C158" />
      <circle cx="25" cy="11" r="2.3" fill="#2DD4BF" />
      <circle cx="11" cy="11" r="1.4" fill="rgba(229, 193, 88, 0.7)" />
      <circle cx="25" cy="25" r="1.4" fill="rgba(45, 212, 191, 0.7)" />
      <defs>
        <linearGradient id="kenoLogoBorder" x1="2" y1="2" x2="34" y2="34" gradientUnits="userSpaceOnUse">
          <stop stopColor="#2DD4BF" stopOpacity="0.55" />
          <stop offset="1" stopColor="#D4AF37" stopOpacity="0.55" />
        </linearGradient>
        <linearGradient id="kenoLogoAccent" x1="11" y1="25" x2="25" y2="11" gradientUnits="userSpaceOnUse">
          <stop stopColor="#2DD4BF" />
          <stop offset="0.5" stopColor="#E5C158" />
          <stop offset="1" stopColor="#2DD4BF" />
        </linearGradient>
      </defs>
    </svg>
  );
};
