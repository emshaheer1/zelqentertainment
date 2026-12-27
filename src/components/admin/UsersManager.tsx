"use client";

import { useEffect, useState, type FormEvent } from "react";
import { adminInputClass } from "@/components/admin/admin-styles";
import { AdminRecordActions } from "@/components/admin/AdminRecordActions";
import { Button } from "@/components/ui/Button";
import { usePopup } from "@/components/ui/PopupProvider";

export function UsersManager() {
  const popup = usePopup();
  const [users, setUsers] = useState<
    { id: string; email: string; role: string; is_active: boolean }[]
  >([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("editor");

  async function load() {
    const data = await fetch("/api/admin/users").then((response) => response.json());
    setUsers(data.users ?? []);
  }

  useEffect(() => {
    let cancelled = false;
    void fetch("/api/admin/users")
      .then((response) => response.json())
      .then((data) => {
        if (!cancelled) {
          setUsers(data.users ?? []);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const response = await fetch("/api/admin/users", {
      method: editingId ? "PATCH" : "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(
        editingId
          ? {
              id: editingId,
              email,
              role,
              ...(password ? { password } : {}),
            }
          : { email, password, role },
      ),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      popup.error(
        data.error ||
          (editingId
            ? "Could not update that admin user. Type admin or editor."
            : "Could not add that admin user. Type admin or editor."),
      );
      return;
    }
    setEditingId(null);
    setEmail("");
    setPassword("");
    await load();
    popup.success(editingId ? "Admin user updated." : "Admin user added.");
  }

  async function toggle(id: string, isActive: boolean) {
    const response = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id, isActive }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      popup.error(data.error || "Could not update that admin user.");
      return;
    }
    await load();
    popup.success(isActive ? "Admin user enabled." : "Admin user disabled.");
  }

  return (
    <div className="mt-5 grid gap-5 lg:grid-cols-2">
      <form onSubmit={onSubmit} className="premium-card space-y-4 rounded-xl p-3.5">
        <label className="block text-sm text-zinc-400">
          Email
          <input
            className={adminInputClass}
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </label>
        <label className="block text-sm text-zinc-400">
          Password
          <input
            className={adminInputClass}
            type="password"
            minLength={editingId && !password ? undefined : 12}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required={!editingId}
            placeholder={
              editingId
                ? "Leave blank to keep current password"
                : "12+ chars, upper, lower, number"
            }
          />
        </label>
        <label className="block text-sm text-zinc-400">
          Role
          <input
            className={adminInputClass}
            value={role}
            onChange={(event) => setRole(event.target.value)}
            placeholder="admin or editor"
            required
          />
        </label>
        <div className="flex gap-2">
          <Button type="submit">{editingId ? "Update admin user" : "Add admin user"}</Button>
          {editingId ? (
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setEditingId(null);
                setEmail("");
                setPassword("");
                setRole("editor");
              }}
            >
              Cancel
            </Button>
          ) : null}
        </div>
      </form>
      <div className="space-y-3">
        {users.map((user) => (
          <div
            key={user.id}
            className="premium-card flex flex-wrap items-center justify-between gap-2 rounded-xl px-3 py-2"
          >
            <div>
              <p>{user.email}</p>
              <p className="text-xs text-zinc-500">
                {user.role} · {user.is_active ? "active" : "disabled"}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => toggle(user.id, !user.is_active)}
                className="text-sm text-[var(--brand-lime)]"
              >
                {user.is_active ? "Disable" : "Enable"}
              </button>
              <AdminRecordActions
                label={user.email}
                onEdit={() => {
                  setEditingId(user.id);
                  setEmail(user.email);
                  setPassword("");
                  setRole(user.role);
                }}
                deleteUrl={`/api/admin/users?id=${user.id}`}
                onDeleted={load}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
