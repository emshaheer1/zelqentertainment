"use client";

import { type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { usePopup } from "@/components/ui/PopupProvider";

type PreviewFormProps = {
  children: ReactNode;
  submitLabel: string;
};

export function PreviewForm({ children, submitLabel }: PreviewFormProps) {
  const popup = usePopup();

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    popup.info("Design preview: this form will be connected in a later phase.");
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {children}
      <Button type="submit">{submitLabel}</Button>
    </form>
  );
}
