"use client";

import { Button } from "@/components/ui/Button";

export function TicketButton({
  slug,
  href,
  className,
}: {
  slug: string;
  href: string;
  className?: string;
}) {
  async function onClick() {
    void fetch("/api/analytics/ticket-click", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ slug }),
    });
  }

  return (
    <Button href={href} className={className} onClick={onClick}>
      Get Tickets
    </Button>
  );
}
