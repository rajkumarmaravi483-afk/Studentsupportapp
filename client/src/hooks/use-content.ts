import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type InsertQuestion, type InsertNote } from "@shared/routes";

export function useQuestions(chapterId: number) {
  return useQuery({
    queryKey: [api.questions.list.path, chapterId],
    queryFn: async () => {
      const url = buildUrl(api.questions.list.path, { chapterId });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch questions");
      return api.questions.list.responses[200].parse(await res.json());
    },
    enabled: !!chapterId,
  });
}

export function useCreateQuestion(chapterId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: Omit<InsertQuestion, "chapterId">) => {
      const url = buildUrl(api.questions.create.path, { chapterId });
      const res = await fetch(url, {
        method: api.questions.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create question");
      return api.questions.create.responses[201].parse(await res.json());
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.questions.list.path, chapterId] }),
  });
}

export function useDeleteQuestion(chapterId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.questions.delete.path, { id });
      const res = await fetch(url, { method: api.questions.delete.method, credentials: "include" });
      if (!res.ok) throw new Error("Failed to delete question");
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.questions.list.path, chapterId] }),
  });
}

export function useNotes(chapterId: number) {
  return useQuery({
    queryKey: [api.notes.list.path, chapterId],
    queryFn: async () => {
      const url = buildUrl(api.notes.list.path, { chapterId });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch notes");
      return api.notes.list.responses[200].parse(await res.json());
    },
    enabled: !!chapterId,
  });
}

export function useCreateNote(chapterId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: Omit<InsertNote, "chapterId">) => {
      const url = buildUrl(api.notes.create.path, { chapterId });
      const res = await fetch(url, {
        method: api.notes.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create note");
      return api.notes.create.responses[201].parse(await res.json());
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.notes.list.path, chapterId] }),
  });
}

export function useDeleteNote(chapterId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.notes.delete.path, { id });
      const res = await fetch(url, { method: api.notes.delete.method, credentials: "include" });
      if (!res.ok) throw new Error("Failed to delete note");
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.notes.list.path, chapterId] }),
  });
}

export function useAiGenerate() {
  return useMutation({
    mutationFn: async (data: { chapterId: number; type: string; prompt?: string }) => {
      const res = await fetch(api.ai.generateContent.path, {
        method: api.ai.generateContent.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to generate AI content");
      return api.ai.generateContent.responses[200].parse(await res.json());
    },
  });
}
