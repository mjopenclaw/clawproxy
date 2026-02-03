import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

export const requests = sqliteTable("requests", {
  id: text("id").primaryKey(),
  type: text("type", { enum: ["approval", "choice", "text"] }).notNull(),
  content: text("content").notNull(),
  options: text("options", { mode: "json" }).$type<string[] | null>(),
  requiredResponses: integer("required_responses").notNull().default(1),
  deadline: integer("deadline", { mode: "timestamp" }),
  status: text("status", { enum: ["open", "closed", "expired"] }).notNull().default("open"),
  finalAnswer: text("final_answer"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

export const responses = sqliteTable("responses", {
  id: text("id").primaryKey(),
  requestId: text("request_id").notNull().references(() => requests.id),
  answer: text("answer").notNull(),
  respondedAt: integer("responded_at", { mode: "timestamp" }).notNull(),
});

export type Request = typeof requests.$inferSelect;
export type NewRequest = typeof requests.$inferInsert;
export type Response = typeof responses.$inferSelect;
export type NewResponse = typeof responses.$inferInsert;
