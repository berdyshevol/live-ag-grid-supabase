"use client";

import dynamic from "next/dynamic";
import { useMemo } from "react";
import type { ColDef, GetRowIdParams } from "ag-grid-community";
import type { User } from "../../domain/entities/User";
import { useUsers, useUpdateUser, useDeleteUser, useCreateUser } from "../hooks/useUsers";
import { useUsersRealtime } from "../hooks/useUsersRealtime";

const AgGrid = dynamic(() => import("ag-grid-react").then(m => m.AgGridReact<User>), { ssr: false });

export default function UsersGrid({ orgId }: { orgId: string }) {
  const params = { q: "" };

  // Primary data + optional slow polling fallback
  const { data = [], isLoading, refetch } = useUsers({ ...params });

  // Realtime subscription patches the same cache key
  useUsersRealtime(orgId, params);

  const upd = useUpdateUser(params);
  const del = useDeleteUser(params);
  const crt = useCreateUser(params);

  const columnDefs = useMemo<ColDef<User>[]>(() => ([
    { field: "id", editable: false, minWidth: 240 },
    { field: "fullName", headerName: "Name", editable: true },
    { field: "email", editable: true },
    { field: "role", editable: true },
    { field: "isActive", editable: true },
  ]), []);

  if (isLoading) return <div style={{ height: 520 }}>Loading…</div>;

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <button onClick={() => crt.mutate({ fullName: "New User", email: "new@ex.com", role: "member", isActive: true, orgId })}>
          Add
        </button>
        <button onClick={() => refetch()}>Refresh</button>
        {/* selection + delete -> del.mutate(selectedId) */}
      </div>

      <div className="ag-theme-quartz" style={{ height: 520, width: "100%" }}>
        <AgGrid
          rowData={data}
          columnDefs={columnDefs}
          defaultColDef={{ editable: true, sortable: true, filter: true }}
          animateRows
          getRowId={(params: GetRowIdParams<User>) => params.data.id}
          onCellValueChanged={(e:any) => {
            const field = e.colDef.field!;
            const patch = { id: e.data.id, [field]: e.newValue };
            upd.mutate(patch);
          }}
        />
      </div>
    </div>
  );
}