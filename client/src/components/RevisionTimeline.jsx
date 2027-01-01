import { formatShortDate, getRevisionSteps } from '../utils/revision';

const stateStyles = {
  done: {
    dot: 'border-sage bg-sage',
    label: 'text-ink-secondary',
    date: 'text-ink-muted',
    line: 'bg-sage/50',
  },
  active: {
    dot: 'border-gold bg-gold',
    label: 'text-gold',
    date: 'text-ink-secondary',
    line: 'bg-line-strong',
  },
  overdue: {
    dot: 'border-rose bg-rose',
    label: 'text-rose',
    date: 'text-ink-secondary',
    line: 'bg-line-strong',
  },
  pending: {
    dot: 'border-line-strong bg-canvas',
    label: 'text-ink-muted',
    date: 'text-ink-muted',
    line: 'bg-line',
  },
};

const stateWord = {
  done: 'completed',
  active: 'next review',
  overdue: 'overdue',
  pending: 'pending',
};

const RevisionTimeline = ({ task, size = 'default' }) => {
  const steps = getRevisionSteps(task);
  const compact = size === 'compact';

  return (
    <ol className="grid grid-cols-3" aria-label="1–4–7 revision schedule">
      {steps.map((step, index) => {
        const style = stateStyles[step.state] || stateStyles.pending;
        return (
          <li
            key={step.day}
            className="relative"
            aria-label={`${step.label}, ${formatShortDate(step.date)}, ${stateWord[step.state]}`}
          >
            {index < steps.length - 1 && (
              <span
                aria-hidden="true"
                className={`absolute left-[6px] right-[-6px] top-[6px] h-px -translate-y-1/2 ${style.line}`}
              />
            )}
            <span
              aria-hidden="true"
              className={`relative z-10 block h-3 w-3 rounded-full border ${style.dot}`}
            />
            <div className={compact ? 'mt-1.5 pr-2' : 'mt-2 pr-3'}>
              <p
                className={`text-[11px] font-medium leading-none ${style.label}`}
              >
                Day {step.day}
              </p>
              <p
                className={`mt-1.5 font-mono text-[10px] leading-none tabular ${style.date}`}
              >
                {formatShortDate(step.date)}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
};

export default RevisionTimeline;
