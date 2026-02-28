import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import session from "express-session";
import createMemoryStore from "memorystore";
import bcrypt from "bcryptjs";

const MemoryStore = createMemoryStore(session);

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Session setup
  app.use(session({
    cookie: { maxAge: 86400000 },
    store: new MemoryStore({
      checkPeriod: 86400000
    }),
    resave: false,
    saveUninitialized: false,
    secret: process.env.SESSION_SECRET || 'supersecret'
  }));

  app.post(api.auth.login.path, async (req, res) => {
    try {
      const input = api.auth.login.input.parse(req.body);
      let adminUser = await storage.getAdminByUsername(input.username);
      
      // If no admin exists, create one (first run setup)
      if (!adminUser) {
        const hashedPassword = bcrypt.hashSync(input.password, 10);
        adminUser = await storage.createAdmin({ username: input.username, password: hashedPassword });
        console.log("Created initial admin user");
      }

      const isValid = bcrypt.compareSync(input.password, adminUser.password);
      if (!isValid) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      (req.session as any).userId = adminUser.id;
      (req.session as any).isAdmin = true;
      res.status(200).json({ message: "Logged in", user: { id: adminUser.id, username: adminUser.username } });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post(api.auth.logout.path, (req, res) => {
    req.session.destroy(() => {
      res.status(200).json({ message: "Logged out" });
    });
  });

  app.get(api.auth.me.path, async (req, res) => {
    if (!(req.session as any).userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    const userId = (req.session as any).userId;
    const isAdmin = (req.session as any).isAdmin;

    if (isAdmin) {
      const adminUser = await storage.getAdminByUsername("admin");
      if (!adminUser) return res.status(401).json({ message: "Unauthorized" });
      return res.status(200).json({ id: adminUser.id, username: adminUser.username });
    } else {
      // Logic for regular user if needed, but for now we focus on admin control
      res.status(200).json({ id: userId, username: "student" });
    }
  });

  app.post(api.auth.userLogin.path, async (req, res) => {
    try {
      const input = api.auth.userLogin.input.parse(req.body);
      const user = await storage.getUserByUsername(input.username);
      if (!user || !bcrypt.compareSync(input.password, user.password)) {
        return res.status(401).json({ message: "Invalid credentials" });
      }
      (req.session as any).userId = user.id;
      (req.session as any).isAdmin = false;
      res.status(200).json({ message: "Logged in", user: { id: user.id, username: user.username } });
    } catch (e: any) { res.status(400).json({ message: e.message }); }
  });

  app.post(api.auth.userSignup.path, async (req, res) => {
    try {
      const input = api.auth.userSignup.input.parse(req.body);
      const existing = await storage.getUserByUsername(input.username);
      if (existing) return res.status(400).json({ message: "Username exists" });
      const hashedPassword = bcrypt.hashSync(input.password, 10);
      const user = await storage.createUser({ username: input.username, password: hashedPassword });
      res.status(201).json({ message: "Created", user: { id: user.id, username: user.username } });
    } catch (e: any) { res.status(400).json({ message: e.message }); }
  });

  // Auth Middleware
  const requireAuth = (req: any, res: any, next: any) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    next();
  };

  const requireAdmin = (req: any, res: any, next: any) => {
    if (!req.session.userId || !req.session.isAdmin) {
      return res.status(401).json({ message: "Admin access required" });
    }
    next();
  };

  // API Endpoints
  app.get(api.classes.list.path, async (req, res) => {
    const data = await storage.getClasses();
    res.json(data);
  });

  app.post(api.classes.create.path, requireAdmin, async (req, res) => {
    try {
      const input = api.classes.create.input.parse(req.body);
      const data = await storage.createClass(input);
      res.status(201).json(data);
    } catch (e: any) { res.status(400).json({ message: e.message }); }
  });

  app.delete(api.classes.delete.path, requireAdmin, async (req, res) => {
    await storage.deleteClass(Number(req.params.id));
    res.status(204).end();
  });

  app.get(api.subjects.list.path, async (req, res) => {
    const data = await storage.getSubjectsByClass(Number(req.params.classId));
    res.json(data);
  });

  app.post(api.subjects.create.path, requireAdmin, async (req, res) => {
    try {
      const input = api.subjects.create.input.parse(req.body);
      const data = await storage.createSubject({ ...input, classId: Number(req.params.classId) });
      res.status(201).json(data);
    } catch (e: any) { res.status(400).json({ message: e.message }); }
  });

  app.delete(api.subjects.delete.path, requireAdmin, async (req, res) => {
    await storage.deleteSubject(Number(req.params.id));
    res.status(204).end();
  });

  app.get(api.chapters.list.path, async (req, res) => {
    const data = await storage.getChaptersBySubject(Number(req.params.subjectId));
    res.json(data);
  });

  app.get(api.chapters.get.path, async (req, res) => {
    const data = await storage.getChapter(Number(req.params.id));
    if (!data) return res.status(404).json({ message: "Not found" });
    res.json(data);
  });

  app.post(api.chapters.create.path, requireAdmin, async (req, res) => {
    try {
      const input = api.chapters.create.input.parse(req.body);
      const data = await storage.createChapter({ ...input, subjectId: Number(req.params.subjectId) });
      res.status(201).json(data);
    } catch (e: any) { res.status(400).json({ message: e.message }); }
  });

  app.delete(api.chapters.delete.path, requireAdmin, async (req, res) => {
    await storage.deleteChapter(Number(req.params.id));
    res.status(204).end();
  });

  app.get(api.questions.list.path, async (req, res) => {
    const data = await storage.getQuestionsByChapter(Number(req.params.chapterId));
    res.json(data);
  });

  app.post(api.questions.create.path, requireAdmin, async (req, res) => {
    try {
      const input = api.questions.create.input.parse(req.body);
      const data = await storage.createQuestion({ ...input, chapterId: Number(req.params.chapterId) });
      res.status(201).json(data);
    } catch (e: any) { res.status(400).json({ message: e.message }); }
  });

  app.delete(api.questions.delete.path, requireAdmin, async (req, res) => {
    await storage.deleteQuestion(Number(req.params.id));
    res.status(204).end();
  });

  app.get(api.notes.list.path, async (req, res) => {
    const data = await storage.getNotesByChapter(Number(req.params.chapterId));
    res.json(data);
  });

  app.post(api.notes.create.path, requireAdmin, async (req, res) => {
    try {
      const input = api.notes.create.input.parse(req.body);
      const data = await storage.createNote({ ...input, chapterId: Number(req.params.chapterId) });
      res.status(201).json(data);
    } catch (e: any) { res.status(400).json({ message: e.message }); }
  });

  app.delete(api.notes.delete.path, requireAdmin, async (req, res) => {
    await storage.deleteNote(Number(req.params.id));
    res.status(204).end();
  });

  // AI Content Generator Placeholder
  app.post(api.ai.generateContent.path, requireAuth, async (req, res) => {
    try {
      const input = api.ai.generateContent.input.parse(req.body);
      const placeholderText = `AI Generated Content for Chapter ${input.chapterId}\n\nType: ${input.type}\nPrompt: ${input.prompt || 'None'}\n\nHere are some key points:\n1. This is a placeholder.\n2. In the future, this will connect to OpenAI or Anthropic.\n3. Verify the information before saving.`;
      res.json({ generatedText: placeholderText });
    } catch (e: any) {
      res.status(400).json({ message: e.message });
    }
  });

  // Call Seed Script
  await seedDatabase();

  return httpServer;
}

async function seedDatabase() {
  const existingClasses = await storage.getClasses();
  if (existingClasses.length === 0) {
    const c10 = await storage.createClass({ name: "Class 10", order: 10 });
    const sMath = await storage.createSubject({ classId: c10.id, name: "Mathematics" });
    const sSci = await storage.createSubject({ classId: c10.id, name: "Science" });

    const ch1 = await storage.createChapter({ subjectId: sMath.id, name: "Real Numbers", overview: "Introduction to Real Numbers", order: 1 });
    await storage.createChapter({ subjectId: sSci.id, name: "Chemical Reactions and Equations", overview: "Understanding chemical changes.", order: 1 });

    await storage.createNote({ chapterId: ch1.id, title: "Euclid's Division Lemma", content: "Given positive integers a and b, there exist unique integers q and r satisfying a = bq + r, 0 ≤ r < b." });
    await storage.createQuestion({ chapterId: ch1.id, type: "important", questionText: "Use Euclid's division algorithm to find the HCF of 135 and 225.", answerText: "HCF is 45.", stepByStep: "Step 1: 225 = 135 x 1 + 90\nStep 2: 135 = 90 x 1 + 45\nStep 3: 90 = 45 x 2 + 0" });
  }
}
