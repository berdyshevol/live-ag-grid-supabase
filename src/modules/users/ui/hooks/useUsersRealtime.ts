"use client";

import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { attachUsersRealtime } from "@/shared/realtime/usersRealtime";

/**
 * Hook to attach/detach realtime subscription for Users.
 * Include inside pages/components that display users data.
 */
export function useUsersRealtime(orgId: string, params: { q?: string } = {}) {
  const qc = useQueryClient();

  useEffect(() => {
    if (!orgId) return;
    
    const detach = attachUsersRealtime(qc, orgId, params);
    return () => {
      detach();
    };
  }, [qc, orgId, params.q]);
}