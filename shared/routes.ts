import { z } from 'zod';
import {
  insertClassSchema,
  insertSubjectSchema,
  insertChapterSchema,
  insertQuestionSchema,
  insertNoteSchema,
  classes, subjects, chapters, questions, notes
} from './schema';

export const errorSchemas = {
  validation: z.object({ message: z.string(), field: z.string().optional() }),
  notFound: z.object({ message: z.string() }),
  unauthorized: z.object({ message: z.string() }),
  internal: z.object({ message: z.string() }),
};

export const api = {
  auth: {
    login: {
      method: 'POST' as const,
      path: '/api/auth/login' as const,
      input: z.object({ username: z.string(), password: z.string() }),
      responses: {
        200: z.object({ message: z.string(), user: z.object({ id: z.number(), username: z.string() }) }),
        401: errorSchemas.unauthorized,
      },
    },
    logout: {
      method: 'POST' as const,
      path: '/api/auth/logout' as const,
      responses: {
        200: z.object({ message: z.string() }),
      },
    },
    me: {
      method: 'GET' as const,
      path: '/api/auth/me' as const,
      responses: {
        200: z.object({ id: z.number(), username: z.string() }),
        401: errorSchemas.unauthorized,
      },
    },
    userLogin: {
      method: 'POST' as const,
      path: '/api/auth/user/login' as const,
      input: z.object({ username: z.string(), password: z.string() }),
      responses: {
        200: z.object({ message: z.string(), user: z.object({ id: z.number(), username: z.string() }) }),
        401: errorSchemas.unauthorized,
      },
    },
    userSignup: {
      method: 'POST' as const,
      path: '/api/auth/user/signup' as const,
      input: z.object({ username: z.string(), password: z.string() }),
      responses: {
        201: z.object({ message: z.string(), user: z.object({ id: z.number(), username: z.string() }) }),
        400: errorSchemas.validation,
      },
    },
  },
  classes: {
    list: {
      method: 'GET' as const,
      path: '/api/classes' as const,
      responses: {
        200: z.array(z.custom<typeof classes.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/classes' as const,
      input: insertClassSchema,
      responses: {
        201: z.custom<typeof classes.$inferSelect>(),
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/classes/:id' as const,
      responses: {
        204: z.void(),
      },
    }
  },
  subjects: {
    list: {
      method: 'GET' as const,
      path: '/api/classes/:classId/subjects' as const,
      responses: {
        200: z.array(z.custom<typeof subjects.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/classes/:classId/subjects' as const,
      input: insertSubjectSchema.omit({ classId: true }),
      responses: {
        201: z.custom<typeof subjects.$inferSelect>(),
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/subjects/:id' as const,
      responses: {
        204: z.void(),
      },
    }
  },
  chapters: {
    list: {
      method: 'GET' as const,
      path: '/api/subjects/:subjectId/chapters' as const,
      responses: {
        200: z.array(z.custom<typeof chapters.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/chapters/:id' as const,
      responses: {
        200: z.custom<typeof chapters.$inferSelect>(),
        404: errorSchemas.notFound,
      }
    },
    create: {
      method: 'POST' as const,
      path: '/api/subjects/:subjectId/chapters' as const,
      input: insertChapterSchema.omit({ subjectId: true }),
      responses: {
        201: z.custom<typeof chapters.$inferSelect>(),
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/chapters/:id' as const,
      responses: {
        204: z.void(),
      },
    }
  },
  questions: {
    list: {
      method: 'GET' as const,
      path: '/api/chapters/:chapterId/questions' as const,
      responses: {
        200: z.array(z.custom<typeof questions.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/chapters/:chapterId/questions' as const,
      input: insertQuestionSchema.omit({ chapterId: true }),
      responses: {
        201: z.custom<typeof questions.$inferSelect>(),
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/questions/:id' as const,
      responses: {
        204: z.void(),
      },
    }
  },
  notes: {
    list: {
      method: 'GET' as const,
      path: '/api/chapters/:chapterId/notes' as const,
      responses: {
        200: z.array(z.custom<typeof notes.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/chapters/:chapterId/notes' as const,
      input: insertNoteSchema.omit({ chapterId: true }),
      responses: {
        201: z.custom<typeof notes.$inferSelect>(),
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/notes/:id' as const,
      responses: {
        204: z.void(),
      },
    }
  },
  ai: {
    generateContent: {
      method: 'POST' as const,
      path: '/api/ai/generate' as const,
      input: z.object({ chapterId: z.coerce.number(), type: z.string(), prompt: z.string().optional() }),
      responses: {
        200: z.object({ generatedText: z.string() }),
      }
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
