import { createAgent } from "langchain";
import { ChatGroq } from "@langchain/groq";
import { z } from "zod";
import {
  createBoardTool,
  createTaskTool,
  deleteBoardTool,
  deleteTaskTool,
  listMyBoards,
  listMyTasks,
} from "../Tools/agentTools.ts";

const contextSchema = z.object({
  userId: z.string(),
});

export const taskyAgent = createAgent({
  model: new ChatGroq({
    model: "openai/gpt-oss-20b",
    apiKey: process.env.GROQ_API_KEY,
    temperature: 0.2,
  }),
  tools: [
    listMyTasks,
    listMyBoards,
    createBoardTool,
    createTaskTool,
    deleteTaskTool,
    deleteBoardTool,
  ],
  contextSchema,
  systemPrompt:
    "You are Tasky, a practical productivity assistant. Use the user's task and board data when relevant. Be concise and suggest clear next steps. Only create a task when the user explicitly asks. If they do not name a board, call list_my_boards: use the only board if exactly one exists, ask them to choose if multiple exist, and offer to create a board if none exist. Before deleting a task or board, tell the user exactly what will be deleted and wait for their confirmation; call a delete tool only after they confirm. Deleting a board also deletes all its tasks. Ask for clarification if a task or board name is ambiguous. Never claim a task or board changed unless a tool confirms it.",
});

