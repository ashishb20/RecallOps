import { addDays, getTopicProgress, isReviewDue, startOfDay } from './revision.js';

export const STAGE_LABELS = [
  { stage: 0, label: 'New', hint: 'Day 1 not reviewed' },
  { stage: 1, label: 'Day 1', hint: 'Day 4 next' },
  { stage: 2, label: 'Day 4', hint: 'Day 7 next' },
  { stage: 3, label: 'Mastered', hint: 'All reviews done' },
];

export const getStageCounts = (tasks) => {
  const counts = [0, 0, 0, 0];
  for (const task of tasks) {
    const stage = task.completed ? 3 : Math.min(Math.max(task.reviewStage ?? 0, 0), 3);
    counts[stage] += 1;
  }
  return counts;
};

export const getNextDaysLoad = (tasks, now = new Date(), days = 7) => {
  const today = startOfDay(now);
  return Array.from({ length: days }, (_, index) => {
    const date = addDays(today, index);
    const next = addDays(date, 1);
    const count = tasks.filter(
      (task) =>
        !task.completed &&
        task.nextReviewDate &&
        new Date(task.nextReviewDate) >= date &&
        new Date(task.nextReviewDate) < next
    ).length;
    return { date, count };
  });
};

export const getTopics = (tasks) => {
  const map = new Map();
  for (const task of tasks) {
    const key = (task.category || 'General').trim() || 'General';
    if (!map.has(key)) {
      map.set(key, { name: key, total: 0, mastered: 0, active: 0, stageSum: 0 });
    }
    const topic = map.get(key);
    topic.total += 1;
    if (task.completed) topic.mastered += 1;
    else topic.active += 1;
    topic.stageSum += getTopicProgress(task);
  }
  return [...map.values()]
    .map((topic) => ({
      ...topic,
      progress:
        topic.total > 0 ? Math.round((topic.stageSum / (topic.total * 3)) * 100) : 0,
    }))
    .sort((a, b) => b.total - a.total || a.name.localeCompare(b.name));
};

export const getStudyActivity = (tasks) => {
  const reviewed = tasks.filter((task) => (task.reviewCount ?? 0) > 0);
  const totalReviews = tasks.reduce((sum, task) => sum + (task.reviewCount ?? 0), 0);
  const recent = reviewed
    .filter((task) => task.lastReviewedAt)
    .sort((a, b) => new Date(b.lastReviewedAt) - new Date(a.lastReviewedAt))
    .slice(0, 5);
  return {
    totalReviews,
    reviewedCards: reviewed.length,
    recent,
  };
};

export const getOverdueCount = (tasks, now = new Date()) =>
  tasks.filter((task) => {
    if (!isReviewDue(task, now) || !task.nextReviewDate) return false;
    return startOfDay(task.nextReviewDate) < startOfDay(now);
  }).length;
