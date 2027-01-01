const accents = {
  gold: 'text-gold',
  blue: 'text-blue',
  sage: 'text-sage',
  rose: 'text-rose',
  ink: 'text-ink',
};

const MetricCard = ({ label, value, accent = 'ink', suffix = '' }) => (
  <div className="rounded-card border border-line bg-surface p-5">
    <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-ink-muted">
      {label}
    </p>
    <p
      className={`mt-4 text-[34px] font-medium leading-none tracking-[-0.02em] tabular ${
        accents[accent] || accents.ink
      }`}
    >
      {value}
      {suffix && <span className="ml-0.5 text-[22px]">{suffix}</span>}
    </p>
  </div>
);

export default MetricCard;
