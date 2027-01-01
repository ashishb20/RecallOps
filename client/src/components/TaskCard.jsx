import Icon from './Icon';
import RevisionTimeline from './RevisionTimeline';
import { formatShortDate, getDueInfo, isReviewDue } from '../utils/revision';

const toneStyles = {
  gold: 'border-gold/30 bg-gold/10 text-gold',
  sage: 'border-sage/30 bg-sage/10 text-sage',
  rose: 'border-rose/30 bg-rose/10 text-rose',
  blue: 'border-blue/30 bg-blue/10 text-blue',
};

const TaskCard = ({
  task,
  onEdit,
  onDelete,
  onReview,
  variant = 'card',
}) => {
  const due = getDueInfo(task);
  const canReview = !task.completed && isReviewDue(task);
  const tone = toneStyles[due.tone] || toneStyles.blue;

  const footerCopy = task.completed
    ? task.lastReviewedAt
      ? `Mastered ${formatShortDate(task.lastReviewedAt)}`
      : 'All reviews complete'
    : task.nextReviewDate
      ? `${canReview ? 'Scheduled' : 'Next review'} ${formatShortDate(task.nextReviewDate)}`
      : 'Not scheduled';

  return (
    <article
      className={
        variant === 'row'
          ? 'p-5 sm:p-6'
          : 'panel p-5 transition-colors duration-150 hover:border-line-strong'
      }
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${tone}`}
          >
            {due.label}
          </span>
          <span className="inline-flex max-w-full items-center truncate rounded-full border border-line bg-raised px-2.5 py-0.5 text-[11px] text-ink-secondary">
            {task.category || 'General'}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          {onEdit && (
            <button
              type="button"
              onClick={() => onEdit(task)}
              className="icon-button h-8 w-8"
              aria-label={`Edit ${task.title}`}
              title="Edit card"
            >
              <Icon name="edit" size={15} />
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(task._id)}
              className="icon-button h-8 w-8 hover:text-rose"
              aria-label={`Delete ${task.title}`}
              title="Delete card"
            >
              <Icon name="trash" size={15} />
            </button>
          )}
        </div>
      </div>

      <h3 className="mt-3 break-words font-display text-[22px] leading-snug text-ink">
        {task.title}
      </h3>

      {task.description && (
        <p className="mt-2 line-clamp-2 break-words text-sm leading-relaxed text-ink-secondary">
          {task.description}
        </p>
      )}

      <div className="mt-5">
        <RevisionTimeline task={task} size="compact" />
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
        <p className="font-mono text-[11px] text-ink-muted">{footerCopy}</p>
        {canReview && onReview && (
          <button
            type="button"
            onClick={() => onReview(task)}
            className="btn-gold px-3.5 py-2 text-xs"
          >
            Review now
            <Icon name="arrowRight" size={14} />
          </button>
        )}
      </div>
    </article>
  );
};

export default TaskCard;
