import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type InsertSubject } from "@shared/routes";

export function useSubjects(classId: number) {
  return useQuery({
    queryKey: [api.subjects.list.path, classId],
    queryFn: async () => {
      const url = buildUrl(api.subjects.list.path, { classId });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch subjects");
      return api.subjects.list.responses[200].parse(await res.json());
    },
    enabled: !!classId,
  });
}

export function useCreateSubject(classId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: Omit<InsertSubject, "classId">) => {
      const url = buildUrl(api.subjects.create.path, { classId });
      const res = await fetch(url, {
        method: api.subjects.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create subject");
      return api.subjects.create.responses[201].parse(await res.json());
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.subjects.list.path, classId] }),
  });
}

export function useDeleteSubject(classId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.subjects.delete.path, { id });
      const res = await fetch(url, { method: api.subjects.delete.method, credentials: "include" });
      if (!res.ok) throw new Error("Failed to delete subject");
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.subjects.list.path, classId] }),
  });
}
