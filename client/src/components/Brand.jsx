const Brand = ({ compact = false }) => (
  <div className="flex items-center gap-3">
    <span className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-line-strong bg-surface text-gold">
      <svg width="20" height="10" viewBox="0 0 20 10" aria-hidden="true">
        <path d="M2 5h16" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1" />
        <circle cx="2" cy="5" r="2" fill="currentColor" />
        <circle cx="10" cy="5" r="2" fill="currentColor" fillOpacity="0.65" />
        <circle cx="18" cy="5" r="2" fill="currentColor" fillOpacity="0.35" />
      </svg>
    </span>
    <div className="min-w-0">
      <p className="font-display text-[23px] leading-none tracking-[-0.01em] text-ink">
        RecallOps
      </p>
      {!compact && (
        <p className="mt-1.5 text-[10px] font-medium uppercase tracking-[0.18em] text-ink-muted">
          1–4–7 method
        </p>
      )}
    </div>
  </div>
);

export default Brand;
