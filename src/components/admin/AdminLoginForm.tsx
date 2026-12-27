"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { usePopup } from "@/components/ui/PopupProvider";

export function AdminLoginForm() {
  const router = useRouter();
  const popup = usePopup();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);

  async function onPasswordSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    const response = await fetch("/api/admin/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    setPending(false);
    if (!response.ok) {
      popup.error(
        response.status === 429
          ? "Too many login attempts. Try again later."
          : "Email or password is incorrect.",
      );
      return;
    }
    setPassword("");
    router.replace("/admin");
    router.refresh();
  }

  return (
    <form onSubmit={onPasswordSubmit} className="mt-5 space-y-5">
      <label className="block">
        <span className="subhead">Email</span>
        <input
          type="email"
          name="email"
          autoComplete="username"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="mt-2 h-12 w-full rounded-2xl border border-white/10 bg-black px-4 text-white outline-none focus:border-[var(--brand-lime-deep)]"
        />
      </label>
      <label className="block">
        <span className="subhead">Password</span>
        <input
          type="password"
          name="password"
          autoComplete="current-password"
          required
          minLength={8}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="mt-2 h-12 w-full rounded-2xl border border-white/10 bg-black px-4 text-white outline-none focus:border-[var(--brand-lime-deep)]"
        />
      </label>
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}
