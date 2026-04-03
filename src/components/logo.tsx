import React from 'react';

export function Logo({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="CodeFixer Logo"
    >
      <rect x="3" y="3" width="18" height="18" rx="4" className="fill-primary/10 stroke-primary" strokeWidth="1.5" />
      <path
        d="M7 8L10 12L7 16"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13 16H17"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="18" cy="6" r="1.5" className="fill-accent" />
    </svg>
  );
}
