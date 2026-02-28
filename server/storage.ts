import { db } from "./db";
import {
  admin, classes, subjects, chapters, questions, notes,
  type Admin, type InsertAdmin,
  type Class, type InsertClass,
  type Subject, type InsertSubject,
  type Chapter, type InsertChapter,
  type Question, type InsertQuestion,
  type Note, type InsertNote,
} from "@shared/schema";
import { eq } from "drizzle-orm";

export interface IStorage {
  // Admin
  getAdminByUsername(username: string): Promise<Admin | undefined>;
  createAdmin(user: InsertAdmin): Promise<Admin>;

  // Users
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Classes
  getClasses(): Promise<Class[]>;
  createClass(cls: InsertClass): Promise<Class>;
  deleteClass(id: number): Promise<void>;
  
  // Subjects
  getSubjectsByClass(classId: number): Promise<Subject[]>;
  createSubject(subject: InsertSubject): Promise<Subject>;
  deleteSubject(id: number): Promise<void>;
  
  // Chapters
  getChaptersBySubject(subjectId: number): Promise<Chapter[]>;
  getChapter(id: number): Promise<Chapter | undefined>;
  createChapter(chapter: InsertChapter): Promise<Chapter>;
  deleteChapter(id: number): Promise<void>;
  
  // Questions
  getQuestionsByChapter(chapterId: number): Promise<Question[]>;
  createQuestion(question: InsertQuestion): Promise<Question>;
  deleteQuestion(id: number): Promise<void>;
  
  // Notes
  getNotesByChapter(chapterId: number): Promise<Note[]>;
  createNote(note: InsertNote): Promise<Note>;
  deleteNote(id: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getAdminByUsername(username: string): Promise<Admin | undefined> {
    const [user] = await db.select().from(admin).where(eq(admin.username, username));
    return user;
  }
  async createAdmin(user: InsertAdmin): Promise<Admin> {
    const [created] = await db.insert(admin).values(user).returning();
    return created;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }
  async createUser(user: InsertUser): Promise<User> {
    const [created] = await db.insert(users).values(user).returning();
    return created;
  }
  
  async getClasses(): Promise<Class[]> {
    return await db.select().from(classes).orderBy(classes.order);
  }
  async createClass(cls: InsertClass): Promise<Class> {
    const [created] = await db.insert(classes).values(cls).returning();
    return created;
  }
  async deleteClass(id: number): Promise<void> {
    await db.delete(classes).where(eq(classes.id, id));
  }

  async getSubjectsByClass(classId: number): Promise<Subject[]> {
    return await db.select().from(subjects).where(eq(subjects.classId, classId));
  }
  async createSubject(subject: InsertSubject): Promise<Subject> {
    const [created] = await db.insert(subjects).values(subject).returning();
    return created;
  }
  async deleteSubject(id: number): Promise<void> {
    await db.delete(subjects).where(eq(subjects.id, id));
  }

  async getChaptersBySubject(subjectId: number): Promise<Chapter[]> {
    return await db.select().from(chapters).where(eq(chapters.subjectId, subjectId)).orderBy(chapters.order);
  }
  async getChapter(id: number): Promise<Chapter | undefined> {
    const [chapter] = await db.select().from(chapters).where(eq(chapters.id, id));
    return chapter;
  }
  async createChapter(chapter: InsertChapter): Promise<Chapter> {
    const [created] = await db.insert(chapters).values(chapter).returning();
    return created;
  }
  async deleteChapter(id: number): Promise<void> {
    await db.delete(chapters).where(eq(chapters.id, id));
  }

  async getQuestionsByChapter(chapterId: number): Promise<Question[]> {
    return await db.select().from(questions).where(eq(questions.chapterId, chapterId));
  }
  async createQuestion(question: InsertQuestion): Promise<Question> {
    const [created] = await db.insert(questions).values(question).returning();
    return created;
  }
  async deleteQuestion(id: number): Promise<void> {
    await db.delete(questions).where(eq(questions.id, id));
  }

  async getNotesByChapter(chapterId: number): Promise<Note[]> {
    return await db.select().from(notes).where(eq(notes.chapterId, chapterId));
  }
  async createNote(note: InsertNote): Promise<Note> {
    const [created] = await db.insert(notes).values(note).returning();
    return created;
  }
  async deleteNote(id: number): Promise<void> {
    await db.delete(notes).where(eq(notes.id, id));
  }
}

export const storage = new DatabaseStorage();
