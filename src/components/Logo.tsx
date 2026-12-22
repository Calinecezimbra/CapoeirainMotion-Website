export function LogoMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <path
        d="M8 22.2 24 8.5 40 22.2V39.2H29.4L24 45.2 18.6 39.2H8V22.2Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M20.2 39.2V28.4h7.6v10.8" stroke="#00A8FF" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  );
}

export function Wordmark({ compact = false }: { compact?: boolean }) {
  return (
    <span className={`wordmark ${compact ? "wordmark-compact" : ""}`}>
      <LogoMark className="logo-mark" />
      <span className="wordmark-text">
        <span className="wordmark-name">
          Rooms <span className="wordmark-two">2</span> Rent
        </span>
        <span className="wordmark-city">London</span>
      </span>
    </span>
  );
}
