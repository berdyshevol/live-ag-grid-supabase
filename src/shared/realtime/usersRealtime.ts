"use client";

import { supabase } from "@/shared/database/supabase";
import type { QueryClient } from "@tanstack/react-query";

/**
 * Subscribes to Supabase realtime changes for the `User` table filtered by orgId.
 * Uses INVALIDATION strategy instead of manual cache patching for reliability.
 */
export function attachUsersRealtime(
  qc: QueryClient,
  orgId: string,
  params: { q?: string } = {}
) {
  const channel = supabase
    .channel(`users-rt-${orgId}`)
    .on(
      "postgres_changes",
      { 
        event: "*", 
        schema: "public", 
        table: "User", 
        filter: `orgId=eq.${orgId}` 
      },
      () => {
        // ✅ SAFER: Invalidate instead of manual cache patching
        // This ensures filters are correctly applied and prevents stale data
        qc.invalidateQueries({ queryKey: ["users"] });
      }
    )
    .subscribe();

  return () => supabase.removeChannel(channel);
}