import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/shared/database/supabase";
import type { User } from "../../domain/entities/User";

async function apiCall<T = any>(endpoint: string, options: RequestInit = {}): Promise<T> {
  // ✅ FIXED: Get Supabase session token
  const { data: { session } } = await supabase.auth.getSession();
  
  if (!session) {
    throw new Error('Not authenticated');
  }

  const response = await fetch(endpoint, {
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${session.access_token}`, // ✅ Standard auth header
      ...options.headers,
    },
    ...options,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: "Unknown error" }));
    throw new Error(errorData.error || `HTTP ${response.status}`);
  }

  return response.json();
}

export function useUsers(params: { q?: string; refetchIntervalMs?: number } = {}) {
  const { q, refetchIntervalMs } = params;
  return useQuery({
    queryKey: ["users", { q }],
    queryFn: async () => {
      const searchParams = new URLSearchParams({ ...(q ? { q } : {}) });
      if (q) searchParams.set("q", q);
      return apiCall<User[]>(`/api/users?${searchParams.toString()}`);
    },
    staleTime: 30_000,
    refetchInterval: refetchIntervalMs ?? false,
    refetchIntervalInBackground: false,
  });
}

export function useCreateUser(params: { q?: string }) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: any) => apiCall<User>("/api/users", {
      method: "POST",
      body: JSON.stringify(input),
    }),
    onSuccess: () => {
      // ✅ FIXED: Broader invalidation to catch all user queries
      qc.invalidateQueries({ queryKey: ["users"] });
    },
  });
}

export function useUpdateUser(params: { q?: string }) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (patch: any) => apiCall<User>(`/api/users/${patch.id}`, {
      method: "PUT",
      body: JSON.stringify(patch),
    }),
    onMutate: async (patch) => {
      await qc.cancelQueries({ queryKey: ["users", { q: params.q }] });
      const prev = qc.getQueryData<User[]>(["users", { q: params.q }]);
      
      // Optimistic update
      qc.setQueryData<User[]>(["users", { q: params.q }],
        (old) => old?.map((u) => 
          u.id === patch.id ? { ...u, ...patch, _optimistic: true } : u
        ) ?? []
      );
      
      return { prev };
    },
    onError: (_error, _patch, context) => {
      // If the mutation fails, use the context returned from onMutate to roll back
      if (context?.prev) {
        qc.setQueryData(["users", { q: params.q }], context.prev);
      }
    },
    onSettled: () => {
      // Always refetch after error or success to ensure cache is up to date
      // ✅ FIXED: Broader invalidation to catch all user queries
      qc.invalidateQueries({ queryKey: ["users"] });
    },
    retry: 2,
  });
}

export function useDeleteUser(params: { q?: string }) {
  const qc = useQueryClient();
  return useMutation({
   mutationFn: (id: string) => apiCall<{ ok: boolean }>(`/api/users/${id}`, {
     method: "DELETE",
   }),
   onMutate: async (id) => {
     // Cancel any outgoing refetches (so they don't overwrite our optimistic update)
     await qc.cancelQueries({ queryKey: ["users", { q: params.q }] });
     
     // Snapshot the previous value
     const prev = qc.getQueryData<User[]>(["users", { q: params.q }]);
     
     // Optimistically remove the user from the cache
     qc.setQueryData<User[]>(["users", { q: params.q }],
       (old) => old?.filter((u) => u.id !== id) ?? []
     );
     
     // Return a context object with the snapshotted value
     return { prev, deletedId: id };
   },
   onError: (_error, _id, context) => {
     // If the mutation fails, use the context returned from onMutate to roll back
     if (context?.prev) {
       qc.setQueryData(["users", { q: params.q }], context.prev);
     }
   },
   onSettled: () => {
     // Always refetch after error or success to ensure cache is up to date
     // ✅ FIXED: Broader invalidation to catch all user queries
     qc.invalidateQueries({ queryKey: ["users"] });
   },
   retry: 2,
 });
}