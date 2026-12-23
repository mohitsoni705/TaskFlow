import mongoose from "mongoose";
import {tool} from "langchain";
import {TaskModel} from "../models/task.model.ts";
import z from "zod"
import { BoardModel } from "../models/board.model.ts";

export const listMyTasks = tool(
  async ({ status }, runtime) => {
    const owner = new mongoose.Types.ObjectId(runtime.context.userId);

    const filter: Record<string, unknown> = { owner };
    if (status) filter.status = status;

    return TaskModel.find(filter)
      .select({
        _id: 0,
        title: 1,
        description: 1,
        status: 1,
        priority: 1,
        dueDate: 1,
        estimatedEffort: 1,
      })
      .sort({ dueDate: 1 })
      .limit(50)
      .lean();
  },
  {
    name: "list_my_tasks",
    description: "List the signed-in user's tasks, optionally filtered by status.",
    schema: z.object({
      status: z.enum(["todo", "in-progress", "done"]).optional(),
    }),
  }
);


export const listMyBoards = tool(
  async (_, runtime) => {
    const owner = new mongoose.Types.ObjectId(runtime.context.userId);

    return BoardModel.find({ owner })
      .select({
        _id: 0,
        title: 1,
        description: 1,
        createdAt: 1,
        updatedAt: 1,
      })
      .sort({ updatedAt: -1 })
      .limit(50)
      .lean();
  },
  {
    name: "list_my_boards",
    description: "List the signed-in user's boards.",
    schema: z.object({}),
  }
);

export const createTaskTool = tool(
  async ({ title, description, dueDate, status, priority, boardName }, runtime) => {
    const owner = new mongoose.Types.ObjectId(runtime.context.userId);
    const normalizedBoardName = boardName.trim();
    const escapedBoardName = normalizedBoardName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const matchingBoards = await BoardModel.find({
      owner,
      title: { $regex: `^${escapedBoardName}$`, $options: "i" },
    }).select("_id title").limit(2).lean();

    if (matchingBoards.length === 0) {
      return {
        success: false,
        reason: "board_not_found",
        message: `There is no board named "${normalizedBoardName}". Ask the user which existing board to use, or offer to create one.`,
      };
    }

    if (matchingBoards.length > 1) {
      return {
        success: false,
        reason: "board_name_ambiguous",
        message: `More than one board matches "${normalizedBoardName}". Ask the user to choose the intended board.`,
      };
    }
    const board = matchingBoards[0];
    if (!board) {
      return {
        success: false,
        reason: "board_not_found",
        message: "The selected board could not be found. Ask the user to choose an existing board.",
      };
    }

    let parsedDueDate: Date | undefined;
    if (dueDate) {
      parsedDueDate = new Date(`${dueDate}T00:00:00.000Z`);
      if (Number.isNaN(parsedDueDate.getTime()) || parsedDueDate.toISOString().slice(0, 10) !== dueDate) {
        return {
          success: false,
          reason: "invalid_due_date",
          message: "The due date must be a valid date in YYYY-MM-DD format.",
        };
      }
    }

    const task = await TaskModel.create({
      owner,
      board: board._id,
      title,
      description: description ?? "",
      dueDate: parsedDueDate,
      status,
      priority,
    });

    return {
      success: true,
      message: `Created task "${task.title}" on board "${board.title}".`,
      task: {
        title: task.title,
        description: task.description,
        dueDate: task.dueDate?.toISOString().slice(0, 10) ?? null,
        status: task.status,
        priority: task.priority,
      },
    };
  },
  {
    name: "create_task",
    description: "Create a task on one of the signed-in user's boards. Only call this when the user explicitly asks to create a task and the intended board is known.",
    schema: z.object({
      title: z.string().trim().min(1).max(200).describe("The task title"),
      description: z.string().trim().max(2000).optional().describe("Optional details about the task"),
      boardName: z.string().trim().min(1).describe("Exact name of the existing board to add the task to"),
      dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().describe("Due date in YYYY-MM-DD format; omit if the user did not give or request one"),
      status: z.enum(["todo", "in-progress", "done"]).optional().describe("Task status; defaults to todo"),
      priority: z.enum(["low", "medium", "high"]).optional().describe("Task priority; defaults to medium"),
    }),
  }
);

export const createBoardTool = tool(
  async ({ title, description }, runtime) => {
    const owner = new mongoose.Types.ObjectId(runtime.context.userId);

    const board = await BoardModel.create({
      owner,
      title,
      description,
    });

    return {
      success: true,
      title: board.title,
      description: board.description,
    };
  },
  {
    name: "create_board",
    description:
      "Create a board for the signed-in user. Infer a concise title and a helpful one-sentence description from the user's request. Preserve a title the user explicitly gives. Only call this when the user explicitly asks to create a board.",
    schema: z.object({
      title: z.string().trim().min(1).max(100)
        .describe("A concise board title based on the user's request"),
      description: z.string().trim().min(1).max(1000)
        .describe("A one-sentence summary of what the board is for"),
    }),
  }
);



