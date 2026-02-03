import { pgTable, text, integer, timestamp, uuid, json } from "drizzle-orm/pg-core";

export const requests = pgTable("requests", {
  id: uuid("id").primaryKey().defaultRandom(),
  type: text("type", { enum: ["approval", "choice", "text"] }).notNull(),
  content: text("content").notNull(),
  options: json("options").$type<string[] | null>(),
  requiredResponses: integer("required_responses").notNull().default(1),
  deadline: timestamp("deadline"),
  status: text("status", { enum: ["open", "closed", "expired"] }).notNull().default("open"),
  finalAnswer: text("final_answer"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const responses = pgTable("responses", {
  id: uuid("id").primaryKey().defaultRandom(),
  requestId: uuid("request_id").notNull().references(() => requests.id),
  answer: text("answer").notNull(),
  respondedAt: timestamp("responded_at").notNull().defaultNow(),
});
