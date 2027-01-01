export const DAY_MS = 24 * 60 * 60 * 1000;
export const REVISION_INTERVALS = [1, 4, 7];

export const startOfDay = (value = new Date()) => {
  const date = new Date(value);
  date.setHours(0, 0, 0, 0);
  return date;
};

export const addDays = (value, days) => {
  const date = startOfDay(value);
  date.setDate(date.getDate() + days);
  return date;
};

export const tomorrow = (value = new Date()) => addDays(value, 1);

export const formatShortDate = (value) => {
  if (!value) return 'Not scheduled';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Not scheduled';
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

export const formatLongDate = (value = new Date()) =>
  new Date(value).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

export const formatFullDate = (value) => {
  if (!value) return 'Not scheduled';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Not scheduled';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

export const daysBetween = (from, to) =>
  Math.round((startOfDay(to) - startOfDay(from)) / DAY_MS);

export const getDueInfo = (task, now = new Date()) => {
  if (!task) return { state: 'upcoming', label: 'Upcoming', tone: 'blue' };
  if (task.completed) {
    return { state: 'mastered', label: 'Mastered', tone: 'sage' };
  }
  if (!task.nextReviewDate) {
    return { state: 'new', label: 'New', tone: 'blue' };
  }
  const due = startOfDay(task.nextReviewDate);
  const today = startOfDay(now);
  const tomorrowDate = addDays(today, 1);
  if (due < today) {
    const lateDays = daysBetween(due, today);
    return {
      state: 'overdue',
      label: lateDays === 1 ? 'Overdue by 1 day' : `Overdue by ${lateDays} days`,
      shortLabel: 'Overdue',
      tone: 'rose',
    };
  }
  if (due < tomorrowDate) {
    return { state: 'due', label: 'Due today', shortLabel: 'Due today', tone: 'gold' };
  }
  const inDays = daysBetween(today, due);
  return {
    state: 'upcoming',
    label: inDays === 1 ? 'Tomorrow' : `In ${inDays} days`,
    shortLabel: 'Upcoming',
    tone: 'blue',
    inDays,
  };
};

export const isReviewDue = (task, now = new Date()) => {
  if (!task || task.completed || !task.nextReviewDate) return false;
  return new Date(task.nextReviewDate) < addDays(startOfDay(now), 1);
};

export const getStageLabel = (task) => {
  if (!task) return 'New';
  if (task.completed) return 'Mastered';
  const stage = task.reviewStage ?? 0;
  if (stage >= 3) return 'Mastered';
  if (stage === 2) return 'Day 4 complete';
  if (stage === 1) return 'Day 1 complete';
  return 'New';
};

export const getActiveInterval = (task) => {
  const stage = task?.reviewStage ?? 0;
  return REVISION_INTERVALS[Math.min(stage, REVISION_INTERVALS.length - 1)];
};

export const getRevisionSteps = (task, now = new Date()) => {
  if (!task) return [];
  const created = startOfDay(task.createdAt || now);
  const today = startOfDay(now);
  const stage = task.reviewStage ?? 0;
  const completed = Boolean(task.completed);

  return REVISION_INTERVALS.map((days, index) => {
    const scheduled = addDays(created, days);
    let state = 'pending';
    let date = scheduled;

    if (completed || index < stage) {
      state = 'done';
    } else if (index === stage) {
      date = task.nextReviewDate ? startOfDay(task.nextReviewDate) : scheduled;
      if (date < today) state = 'overdue';
      else state = 'active';
    }

    return {
      index,
      day: days,
      label: `Day ${days}`,
      date,
      state,
    };
  });
};

export const getDashboardStats = (tasks, now = new Date()) => {
  const total = tasks.length;
  const mastered = tasks.filter((task) => task.completed).length;
  const active = total - mastered;
  const dueToday = tasks.filter((task) => isReviewDue(task, now)).length;
  return {
    total,
    active,
    mastered,
    dueToday,
    completion: total > 0 ? Math.round((mastered / total) * 100) : 0,
  };
};

export const getTopicProgress = (task) => {
  if (!task) return 0;
  if (task.completed) return 3;
  return Math.min(Math.max(task.reviewStage ?? 0, 0), 3);
};

export const getTasksDueQueue = (tasks, now = new Date()) =>
  tasks
    .filter((task) => isReviewDue(task, now))
    .sort((a, b) => new Date(a.nextReviewDate) - new Date(b.nextReviewDate));

export const getUpcomingTasks = (tasks, now = new Date()) => {
  const cutoff = addDays(startOfDay(now), 1);
  return tasks
    .filter(
      (task) =>
        !task.completed &&
        task.nextReviewDate &&
        new Date(task.nextReviewDate) >= cutoff
    )
    .sort((a, b) => new Date(a.nextReviewDate) - new Date(b.nextReviewDate));
};
