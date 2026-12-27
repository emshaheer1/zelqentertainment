"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { usePopup } from "@/components/ui/PopupProvider";

type Step = "password" | "enroll" | "verify" | "backup" | "recover";

export function AdminLoginForm({
  initialStep = "password",
}: {
  initialStep?: Step;
}) {
  const router = useRouter();
  const popup = usePopup();
  const [step, setStep] = useState<Step>(initialStep);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [backupCode, setBackupCode] = useState("");
  const [secret, setSecret] = useState("");
  const [otpauthUrl, setOtpauthUrl] = useState("");
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (initialStep !== "enroll") {
      return;
    }
    void startEnrollment();
    // Enrollment starts once when a pending MFA cookie is already present.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialStep]);

  async function startEnrollment() {
    setPending(true);
    const response = await fetch("/api/admin/auth/mfa/enroll", { method: "POST" });
    const data = await response.json().catch(() => ({}));
    setPending(false);
    if (!response.ok) {
      popup.error(data.error || "Could not start authenticator setup.");
      setStep("password");
      return;
    }
    setSecret(String(data.secret ?? ""));
    setOtpauthUrl(String(data.otpauthUrl ?? ""));
    setStep("enroll");
  }

  async function onPasswordSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    const response = await fetch("/api/admin/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await response.json().catch(() => ({}));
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
    if (data.mfaEnrollmentRequired) {
      await startEnrollment();
      return;
    }
    setStep("verify");
  }

  async function onMfaSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    const endpoint =
      step === "enroll" ? "/api/admin/auth/mfa/confirm" : "/api/admin/auth/mfa/verify";
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ code }),
    });
    const data = await response.json().catch(() => ({}));
    setPending(false);
    if (!response.ok) {
      popup.error(
        response.status === 429
          ? "Too many login attempts. Try again later."
          : data.error || "Invalid authenticator code",
      );
      return;
    }
    setCode("");
    if (step === "enroll" && Array.isArray(data.backupCodes)) {
      setBackupCodes(data.backupCodes.map(String));
      setStep("backup");
      return;
    }
    router.replace("/admin");
    router.refresh();
  }

  async function onRecoverSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    const response = await fetch("/api/admin/auth/recover", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email, backupCode, password }),
    });
    const data = await response.json().catch(() => ({}));
    setPending(false);
    if (!response.ok) {
      popup.error(data.error || "Could not reset that password.");
      return;
    }
    setPassword("");
    setBackupCode("");
    setStep("password");
    popup.success("Password updated. Sign in with the new password.");
  }

  if (step === "backup") {
    return (
      <div className="mt-5 space-y-5">
        <p className="text-sm leading-6 text-white">
          Save these backup codes now. Each code works once for sign-in or password
          recovery.
        </p>
        <ul className="space-y-2 rounded-2xl border border-white/10 bg-black px-4 py-3 font-mono text-sm text-white">
          {backupCodes.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <Button
          type="button"
          className="w-full"
          onClick={() => {
            router.replace("/admin");
            router.refresh();
          }}
        >
          Continue to dashboard
        </Button>
      </div>
    );
  }

  if (step === "enroll" || step === "verify") {
    return (
      <form onSubmit={onMfaSubmit} className="mt-5 space-y-5">
        {step === "enroll" ? (
          <div className="space-y-3 text-sm leading-6 text-white">
            <p>Add this account to an authenticator app, then enter the 6-digit code.</p>
            {secret ? (
              <p className="break-all rounded-2xl border border-white/10 bg-black px-4 py-3 font-mono text-xs">
                {secret}
              </p>
            ) : null}
            {otpauthUrl ? (
              <p className="break-all text-xs text-white/70">{otpauthUrl}</p>
            ) : null}
          </div>
        ) : (
          <p className="text-sm leading-6 text-white">
            Enter the 6-digit authenticator code, or a backup code.
          </p>
        )}
        <label className="block">
          <span className="subhead">Authenticator code</span>
          <input
            type="text"
            name="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            required
            value={code}
            onChange={(event) => setCode(event.target.value)}
            className="mt-2 h-12 w-full rounded-2xl border border-white/10 bg-black px-4 text-white outline-none focus:border-[var(--brand-lime-deep)]"
          />
        </label>
        <Button type="submit" disabled={pending} className="w-full">
          {pending ? "Checking…" : "Verify"}
        </Button>
      </form>
    );
  }

  if (step === "recover") {
    return (
      <form onSubmit={onRecoverSubmit} className="mt-5 space-y-5">
        <p className="text-sm leading-6 text-white">
          Reset the password with an unused backup code. Use at least 12 characters
          with upper, lower, and a number.
        </p>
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
          <span className="subhead">Backup code</span>
          <input
            type="text"
            name="backupCode"
            required
            value={backupCode}
            onChange={(event) => setBackupCode(event.target.value)}
            className="mt-2 h-12 w-full rounded-2xl border border-white/10 bg-black px-4 text-white outline-none focus:border-[var(--brand-lime-deep)]"
          />
        </label>
        <label className="block">
          <span className="subhead">New password</span>
          <input
            type="password"
            name="password"
            autoComplete="new-password"
            required
            minLength={12}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="mt-2 h-12 w-full rounded-2xl border border-white/10 bg-black px-4 text-white outline-none focus:border-[var(--brand-lime-deep)]"
          />
        </label>
        <Button type="submit" disabled={pending} className="w-full">
          {pending ? "Updating…" : "Reset password"}
        </Button>
        <button
          type="button"
          className="w-full text-sm text-white/70"
          onClick={() => setStep("password")}
        >
          Back to sign in
        </button>
      </form>
    );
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
      <button
        type="button"
        className="w-full text-sm text-white/70"
        onClick={() => setStep("recover")}
      >
        Reset password with a backup code
      </button>
    </form>
  );
}
