"use client";

import { useEffect, useState } from "react";
import { ApiClientError, apiFetch } from "@/lib/api";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export type Role = "passenger" | "operator" | "admin";

export type UserRow = {
  id: string;
  name: string | null;
  email: string;
  role: Role;
};

const ROLES: Role[] = ["passenger", "operator", "admin"];

export function UserRolePanel() {
  const [rows, setRows] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    apiFetch<UserRow[]>("/admin/users")
      .then((data) => {
        if (active) setRows(data);
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof ApiClientError ? err.message : "Failed to load users");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function changeRole(id: string, role: Role) {
    setPendingId(id);
    setError(null);

    try {
      const updated = await apiFetch<UserRow>(`/admin/users/${id}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role }),
      });
      setRows((prev) => prev.map((row) => (row.id === id ? updated : row)));
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to update role");
    } finally {
      setPendingId(null);
    }
  }

  return (
    <div className="space-y-3">
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Role</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {loading ? (
            <TableRow>
              <TableCell colSpan={3} className="text-center text-sm text-zinc-500">
                Loading users…
              </TableCell>
            </TableRow>
          ) : rows.length === 0 ? (
            <TableRow>
              <TableCell colSpan={3} className="text-center text-sm text-zinc-500">
                No users yet.
              </TableCell>
            </TableRow>
          ) : (
            rows.map((row) => (
              <TableRow key={row.id}>
                <TableCell>{row.name ?? "—"}</TableCell>
                <TableCell>{row.email}</TableCell>
                <TableCell>
                  <select
                    value={row.role}
                    disabled={pendingId === row.id}
                    onChange={(event) => void changeRole(row.id, event.target.value as Role)}
                    className="h-9 rounded-md border border-zinc-300 bg-transparent px-2 text-sm capitalize disabled:opacity-50 dark:border-zinc-700"
                  >
                    {ROLES.map((role) => (
                      <option key={role} value={role} className="capitalize">
                        {role}
                      </option>
                    ))}
                  </select>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
