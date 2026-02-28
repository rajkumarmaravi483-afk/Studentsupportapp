import { pgTable, text, serial, integer } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Tables
export const admin = pgTable("admin", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const classes = pgTable("classes", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(), 
  order: integer("order").notNull(),
});

export const subjects = pgTable("subjects", {
  id: serial("id").primaryKey(),
  classId: integer("class_id").references(() => classes.id, { onDelete: "cascade" }).notNull(),
  name: text("name").notNull(), 
});

export const chapters = pgTable("chapters", {
  id: serial("id").primaryKey(),
  subjectId: integer("subject_id").references(() => subjects.id, { onDelete: "cascade" }).notNull(),
  name: text("name").notNull(),
  overview: text("overview"),
  order: integer("order").notNull().default(0),
});

export const questions = pgTable("questions", {
  id: serial("id").primaryKey(),
  chapterId: integer("chapter_id").references(() => chapters.id, { onDelete: "cascade" }).notNull(),
  type: text("type").notNull(), // "important" | "practice"
  questionText: text("question_text").notNull(),
  answerText: text("answer_text").notNull(),
  stepByStep: text("step_by_step"), 
});

export const notes = pgTable("notes", {
  id: serial("id").primaryKey(),
  chapterId: integer("chapter_id").references(() => chapters.id, { onDelete: "cascade" }).notNull(),
  title: text("title").notNull(),
  content: text("content").notNull(),
});

// Relations
export const classesRelations = relations(classes, ({ many }) => ({
  subjects: many(subjects),
}));

export const subjectsRelations = relations(subjects, ({ one, many }) => ({
  class: one(classes, {
    fields: [subjects.classId],
    references: [classes.id],
  }),
  chapters: many(chapters),
}));

export const chaptersRelations = relations(chapters, ({ one, many }) => ({
  subject: one(subjects, {
    fields: [chapters.subjectId],
    references: [subjects.id],
  }),
  questions: many(questions),
  notes: many(notes),
}));

export const questionsRelations = relations(questions, ({ one }) => ({
  chapter: one(chapters, {
    fields: [questions.chapterId],
    references: [chapters.id],
  }),
}));

export const notesRelations = relations(notes, ({ one }) => ({
  chapter: one(chapters, {
    fields: [notes.chapterId],
    references: [chapters.id],
  }),
}));

// Schemas
export const insertAdminSchema = createInsertSchema(admin).omit({ id: true });
export const insertUserSchema = createInsertSchema(users).omit({ id: true });
export const insertClassSchema = createInsertSchema(classes).omit({ id: true });
export const insertSubjectSchema = createInsertSchema(subjects).omit({ id: true });
export const insertChapterSchema = createInsertSchema(chapters).omit({ id: true });
export const insertQuestionSchema = createInsertSchema(questions).omit({ id: true });
export const insertNoteSchema = createInsertSchema(notes).omit({ id: true });

// Types
export type Admin = typeof admin.$inferSelect;
export type User = typeof users.$inferSelect;
export type Class = typeof classes.$inferSelect;
export type Subject = typeof subjects.$inferSelect;
export type Chapter = typeof chapters.$inferSelect;
export type Question = typeof questions.$inferSelect;
export type Note = typeof notes.$inferSelect;

export type InsertAdmin = z.infer<typeof insertAdminSchema>;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertClass = z.infer<typeof insertClassSchema>;
export type InsertSubject = z.infer<typeof insertSubjectSchema>;
export type InsertChapter = z.infer<typeof insertChapterSchema>;
export type InsertQuestion = z.infer<typeof insertQuestionSchema>;
export type InsertNote = z.infer<typeof insertNoteSchema>;
