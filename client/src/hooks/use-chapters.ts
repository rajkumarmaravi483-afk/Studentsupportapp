import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type InsertChapter } from "@shared/routes";

export function useChapters(subjectId: number) {
  return useQuery({
    queryKey: [api.chapters.list.path, subjectId],
    queryFn: async () => {
      const url = buildUrl(api.chapters.list.path, { subjectId });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch chapters");
      return api.chapters.list.responses[200].parse(await res.json());
    },
    enabled: !!subjectId,
  });
}

export function useChapter(id: number) {
  return useQuery({
    queryKey: [api.chapters.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.chapters.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch chapter");
      return api.chapters.get.responses[200].parse(await res.json());
    },
    enabled: !!id,
  });
}

export function useCreateChapter(subjectId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: Omit<InsertChapter, "subjectId">) => {
      const url = buildUrl(api.chapters.create.path, { subjectId });
      const res = await fetch(url, {
        method: api.chapters.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create chapter");
      return api.chapters.create.responses[201].parse(await res.json());
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.chapters.list.path, subjectId] }),
  });
}

export function useDeleteChapter(subjectId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.chapters.delete.path, { id });
      const res = await fetch(url, { method: api.chapters.delete.method, credentials: "include" });
      if (!res.ok) throw new Error("Failed to delete chapter");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.chapters.list.path, subjectId] });
      queryClient.invalidateQueries({ queryKey: [api.chapters.get.path] });
    },
  });
}
