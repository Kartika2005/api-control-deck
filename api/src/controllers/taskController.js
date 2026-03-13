const { z } = require("zod");
const Task = require("../models/Task");
const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");
const sendResponse = require("../utils/response");

const createTaskSchema = z.object({
  title: z.string().trim().min(2).max(120),
  description: z.string().trim().max(500).optional(),
  status: z.enum(["todo", "in_progress", "done"]).optional()
});

const updateTaskSchema = z.object({
  title: z.string().trim().min(2).max(120).optional(),
  description: z.string().trim().max(500).optional(),
  status: z.enum(["todo", "in_progress", "done"]).optional()
});

const createTask = asyncHandler(async (req, res) => {
  const parsed = createTaskSchema.safeParse(req.body);
  if (!parsed.success) {
    const details = parsed.error.issues.map((issue) => issue.message).join(", ");
    throw new ApiError(400, `Validation failed: ${details}`);
  }

  const task = await Task.create({
    ...parsed.data,
    owner: req.user._id
  });

  return sendResponse(res, 201, "Task created", task);
});

const getTasks = asyncHandler(async (req, res) => {
  let tasks;
  if (req.user.role === "admin") {
    tasks = await Task.find().populate("owner", "name email role").sort({ createdAt: -1 });
  } else {
    tasks = await Task.find({ owner: req.user._id }).sort({ createdAt: -1 });
  }

  return sendResponse(res, 200, "Tasks fetched", tasks);
});

const getTaskById = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id).populate("owner", "name email role");

  if (!task) {
    throw new ApiError(404, "Task not found");
  }

  const isOwner = task.owner._id.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== "admin") {
    throw new ApiError(403, "Forbidden: cannot access this task");
  }

  return sendResponse(res, 200, "Task fetched", task);
});

const updateTask = asyncHandler(async (req, res) => {
  const parsed = updateTaskSchema.safeParse(req.body);
  if (!parsed.success) {
    const details = parsed.error.issues.map((issue) => issue.message).join(", ");
    throw new ApiError(400, `Validation failed: ${details}`);
  }

  const task = await Task.findById(req.params.id);

  if (!task) {
    throw new ApiError(404, "Task not found");
  }

  const isOwner = task.owner.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== "admin") {
    throw new ApiError(403, "Forbidden: cannot update this task");
  }

  Object.assign(task, parsed.data);
  const updatedTask = await task.save();

  return sendResponse(res, 200, "Task updated", updatedTask);
});

const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);

  if (!task) {
    throw new ApiError(404, "Task not found");
  }

  const isOwner = task.owner.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== "admin") {
    throw new ApiError(403, "Forbidden: cannot delete this task");
  }

  await task.deleteOne();

  return sendResponse(res, 200, "Task deleted", null);
});

module.exports = {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask
};
