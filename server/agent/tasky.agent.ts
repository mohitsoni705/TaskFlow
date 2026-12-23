import { createAgent } from "langchain";
import { ChatGroq } from "@langchain/groq";
import { z } from "zod";
import { createBoardTool, listMyBoards, listMyTasks , createTaskTool } from "../Tools/agentTools.ts";

const contextSchema = z.object({
  userId: z.string(),
});

export const taskyAgent = createAgent({
  model: new ChatGroq({
    model: "openai/gpt-oss-20b",
    apiKey: process.env.GROQ_API_KEY,
    temperature: 0.2,
  }),
  tools: [listMyTasks, listMyBoards, createBoardTool, createTaskTool],
  contextSchema,
  systemPrompt:
    "You are Tasky, a practical productivity assistant. Use the user's task and board data when relevant. Be concise and suggest clear next steps. Only create a task when the user explicitly asks. If they do not name a board, call list_my_boards: use the only board if exactly one exists, ask them to choose if multiple exist, and offer to create a board if none exist. Never claim a task changed unless a tool confirms it.",
});

