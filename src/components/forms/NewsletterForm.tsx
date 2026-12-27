"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { usePopup } from "@/components/ui/PopupProvider";

export function NewsletterForm() {
  const popup = usePopup();
  const [email, setEmail] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    const response = await fetch("/api/newsletter", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email }),
    });
    setPending(false);
    if (response.ok) {
      setEmail("");
      popup.success(
        "You are on the list. New events and stories will be shared with subscribers.",
      );
      return;
    }
    popup.error("Enter a valid email and try again.");
  }

  return (
    <form onSubmit={onSubmit} className="mt-6 flex w-full flex-col gap-3">
      <label className="sr-only" htmlFor="newsletter-email">
        Email
      </label>
      <input
        id="newsletter-email"
        type="email"
        required
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        placeholder="Your email"
        className="h-12 w-full rounded-full border border-white/10 bg-black px-5 text-sm text-white outline-none focus:border-[var(--brand-lime-deep)]"
      />
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "Joining…" : "Subscribe"}
      </Button>
    </form>
  );
}
