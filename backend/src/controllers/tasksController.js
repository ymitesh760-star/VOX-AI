import { store } from '../utils/store.js';
import { AppError } from '../middleware/errorHandler.js';

const VALID_PRIORITIES = new Set(['High', 'Medium', 'Low']);
const VALID_STATUSES = new Set(['Pending', 'In Progress', 'Completed']);

export function listTasks(req, res) {
  const { status, priority, recordingId } = req.query;
  let result = store.tasks;

  if (status) result = result.filter((t) => t.status === status);
  if (priority) result = result.filter((t) => t.priority === priority);
  if (recordingId) result = result.filter((t) => t.recordingId === recordingId);

  return res.json({
    success: true,
    count: result.length,
    data: result
  });
}

export function createTask(req, res, next) {
  const { title, description, assignedTo, deadline, priority, status, recordingId } = req.body || {};

  if (!title || !String(title).trim()) {
    return next(new AppError('Task title is required.', 400));
  }
  if (priority && !VALID_PRIORITIES.has(priority)) {
    return next(new AppError('Invalid priority. Must be High, Medium, or Low.', 400));
  }
  if (status && !VALID_STATUSES.has(status)) {
    return next(new AppError('Invalid status. Must be Pending, In Progress, or Completed.', 400));
  }

  const task = {
    id: `task-${Date.now()}`,
    title: String(title).trim(),
    description: description ? String(description).trim() : '',
    assignedTo: assignedTo ? String(assignedTo).trim() : 'Unassigned (TBD)',
    deadline: deadline ? String(deadline).trim() : 'Not specified',
    priority: priority || 'Medium',
    status: status || 'Pending',
    recordingId: recordingId || null,
    createdAt: new Date().toISOString(),
    isDemo: true
  };

  store.tasks.unshift(task);

  return res.status(201).json({
    success: true,
    data: task
  });
}

export function getTaskById(req, res, next) {
  const task = store.tasks.find((t) => t.id === req.params.id);
  if (!task) {
    return next(new AppError(`Task not found: ${req.params.id}`, 404));
  }
  return res.json({ success: true, data: task });
}

export function updateTask(req, res, next) {
  const task = store.tasks.find((t) => t.id === req.params.id);
  if (!task) {
    return next(new AppError(`Task not found: ${req.params.id}`, 404));
  }

  const { title, description, assignedTo, deadline, priority, status, recordingId } = req.body || {};

  if (title !== undefined && !String(title).trim()) {
    return next(new AppError('Task title cannot be empty.', 400));
  }
  if (priority !== undefined && !VALID_PRIORITIES.has(priority)) {
    return next(new AppError('Invalid priority. Must be High, Medium, or Low.', 400));
  }
  if (status !== undefined && !VALID_STATUSES.has(status)) {
    return next(new AppError('Invalid status. Must be Pending, In Progress, or Completed.', 400));
  }

  if (title !== undefined) task.title = String(title).trim();
  if (description !== undefined) task.description = String(description).trim();
  if (assignedTo !== undefined) task.assignedTo = String(assignedTo).trim() || 'Unassigned (TBD)';
  if (deadline !== undefined) task.deadline = String(deadline).trim() || 'Not specified';
  if (priority !== undefined) task.priority = priority;
  if (status !== undefined) task.status = status;
  if (recordingId !== undefined) task.recordingId = recordingId;

  return res.json({ success: true, data: task });
}

export function updateTaskStatus(req, res, next) {
  const task = store.tasks.find((t) => t.id === req.params.id);
  if (!task) {
    return next(new AppError(`Task not found: ${req.params.id}`, 404));
  }

  const { status } = req.body || {};
  if (!status || !VALID_STATUSES.has(status)) {
    return next(new AppError('Invalid status. Must be Pending, In Progress, or Completed.', 400));
  }

  task.status = status;
  return res.json({ success: true, data: task });
}

export function deleteTask(req, res, next) {
  const idx = store.tasks.findIndex((t) => t.id === req.params.id);
  if (idx === -1) {
    return next(new AppError(`Task not found: ${req.params.id}`, 404));
  }

  const [removed] = store.tasks.splice(idx, 1);
  return res.json({
    success: true,
    message: 'Task deleted successfully.',
    data: { id: removed.id }
  });
}
