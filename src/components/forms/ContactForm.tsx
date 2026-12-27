"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { usePopup } from "@/components/ui/PopupProvider";

export function ContactForm() {
  const popup = usePopup();
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setPending(true);
    const form = new FormData(formElement);
    const response = await fetch("/api/contact", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: String(form.get("name") ?? ""),
        email: String(form.get("email") ?? ""),
        message: String(form.get("message") ?? ""),
      }),
    });
    setPending(false);
    if (response.ok) {
      formElement.reset();
      popup.success(
        "Thank you. The ZelQ Entertainment team has received your message.",
      );
      return;
    }
    popup.error("The message could not be sent. Check the fields and try again.");
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <label className="block text-sm text-zinc-400">
        Name
        <input
          name="name"
          required
          className="mt-2 h-11 w-full rounded-xl border border-white/10 bg-black px-3 text-white"
        />
      </label>
      <label className="block text-sm text-zinc-400">
        Email
        <input
          type="email"
          name="email"
          required
          className="mt-2 h-11 w-full rounded-xl border border-white/10 bg-black px-3 text-white"
        />
      </label>
      <label className="block text-sm text-zinc-400">
        Message
        <textarea
          name="message"
          required
          minLength={8}
          rows={5}
          className="mt-2 w-full rounded-xl border border-white/10 bg-black px-3 py-3 text-white"
        />
      </label>
      <Button type="submit" disabled={pending}>
        {pending ? "Sending…" : "Send message"}
      </Button>
    </form>
  );
}
