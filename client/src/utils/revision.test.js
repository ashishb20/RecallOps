import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addDays,
  getDashboardStats,
  getDueInfo,
  getRevisionSteps,
  getTasksDueQueue,
  isReviewDue,
  startOfDay,
} from './revision.js';
import {
  getNextDaysLoad,
  getStageCounts,
  getTopics,
} from './insights.js';

const now = new Date('2026-06-10T12:00:00');
const makeTask = (overrides = {}) => ({
  _id: 't1',
  title: 'Q',
  category: 'General',
  createdAt: addDays(now, -2).toISOString(),
  reviewStage: 0,
  reviewCount: 0,
  completed: false,
  nextReviewDate: startOfDay(now).toISOString(),
  ...overrides,
});

test('due info classifies overdue, due today, future, and mastered', () => {
  assert.equal(getDueInfo(makeTask({ nextReviewDate: addDays(now, -2).toISOString() }), now).state, 'overdue');
  assert.equal(getDueInfo(makeTask(), now).state, 'due');
  assert.equal(getDueInfo(makeTask({ nextReviewDate: addDays(now, 2).toISOString() }), now).state, 'upcoming');
  assert.equal(getDueInfo(makeTask({ completed: true }), now).state, 'mastered');
});

test('due queue includes overdue cards and excludes future or completed', () => {
  const tasks = [
    makeTask({ _id: 'overdue', nextReviewDate: addDays(now, -3).toISOString() }),
    makeTask({ _id: 'today' }),
    makeTask({ _id: 'future', nextReviewDate: addDays(now, 2).toISOString() }),
    makeTask({ _id: 'done', completed: true }),
  ];
  const queue = getTasksDueQueue(tasks, now);
  assert.deepEqual(queue.map((task) => task._id), ['overdue', 'today']);
  assert.equal(isReviewDue(tasks[2], now), false);
});

test('revision steps mark done, active, overdue, pending', () => {
  const overdue = makeTask({ reviewStage: 1, nextReviewDate: addDays(now, -1).toISOString() });
  const steps = getRevisionSteps(overdue, now);
  assert.deepEqual(steps.map((step) => step.state), ['done', 'overdue', 'pending']);
  const completed = getRevisionSteps(makeTask({ completed: true, reviewStage: 3 }), now);
  assert.deepEqual(completed.map((step) => step.state), ['done', 'done', 'done']);
});

test('dashboard stats and stage counts use actual task state', () => {
  const tasks = [
    makeTask({ _id: 'a', nextReviewDate: addDays(now, -1).toISOString() }),
    makeTask({ _id: 'b', nextReviewDate: addDays(now, 3).toISOString() }),
    makeTask({ _id: 'c', completed: true, reviewStage: 3 }),
  ];
  const stats = getDashboardStats(tasks, now);
  assert.equal(stats.total, 3);
  assert.equal(stats.mastered, 1);
  assert.equal(stats.active, 2);
  assert.equal(stats.dueToday, 1);
  assert.equal(stats.completion, 33);
  assert.deepEqual(getStageCounts(tasks), [2, 0, 0, 1]);
});

test('next 7 days load starts today with actual scheduled counts', () => {
  const tasks = [
    makeTask({ _id: 'a', nextReviewDate: addDays(now, 0).toISOString() }),
    makeTask({ _id: 'b', nextReviewDate: addDays(now, 0).toISOString() }),
    makeTask({ _id: 'c', nextReviewDate: addDays(now, 3).toISOString() }),
    makeTask({ _id: 'd', nextReviewDate: addDays(now, 9).toISOString() }),
  ];
  const load = getNextDaysLoad(tasks, now, 7);
  assert.equal(load.length, 7);
  assert.equal(load[0].count, 2);
  assert.equal(load[3].count, 1);
  assert.equal(load.reduce((sum, day) => sum + day.count, 0), 3);
});

test('topics aggregate progress by review stage', () => {
  const topics = getTopics([
    makeTask({ _id: 'a', category: 'Math', reviewStage: 0 }),
    makeTask({ _id: 'b', category: 'Math', completed: true, reviewStage: 3 }),
    makeTask({ _id: 'c', category: 'Code', reviewStage: 1 }),
  ]);
  const math = topics.find((topic) => topic.name === 'Math');
  assert.equal(math.total, 2);
  assert.equal(math.mastered, 1);
  assert.equal(math.progress, 50);
  assert.equal(topics[0].name, 'Math');
});
