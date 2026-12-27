"use client";

import { useEffect, useState, type FormEvent } from "react";
import { adminAreaClass, adminInputClass } from "@/components/admin/admin-styles";
import { Button } from "@/components/ui/Button";
import { usePopup } from "@/components/ui/PopupProvider";
import { DEFAULT_SITE_CONTENT, mergeSetting } from "@/lib/site-content";

type SettingsState = {
  homepage: typeof DEFAULT_SITE_CONTENT.homepage;
  contact: typeof DEFAULT_SITE_CONTENT.contact;
  company: typeof DEFAULT_SITE_CONTENT.company;
  legal: typeof DEFAULT_SITE_CONTENT.legal;
  footer: typeof DEFAULT_SITE_CONTENT.footer;
};

function readSetting<T extends Record<string, string>>(
  settings: { key: string; value: unknown }[] | undefined,
  key: string,
  defaults: T,
) {
  const match = settings?.find((item) => item.key === key);
  return mergeSetting(defaults, match?.value);
}

export function SettingsForm() {
  const popup = usePopup();
  const [form, setForm] = useState<SettingsState>(DEFAULT_SITE_CONTENT);

  useEffect(() => {
    void fetch("/api/admin/settings")
      .then((response) => response.json())
      .then((data) => {
        setForm({
          homepage: readSetting(data.settings, "homepage", DEFAULT_SITE_CONTENT.homepage),
          contact: readSetting(data.settings, "contact", DEFAULT_SITE_CONTENT.contact),
          company: readSetting(data.settings, "company", DEFAULT_SITE_CONTENT.company),
          legal: readSetting(data.settings, "legal", DEFAULT_SITE_CONTENT.legal),
          footer: readSetting(data.settings, "footer", DEFAULT_SITE_CONTENT.footer),
        });
      });
  }, []);

  async function saveSection(key: keyof SettingsState) {
    const response = await fetch("/api/admin/settings", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ key, value: form[key] }),
    });
    if (!response.ok) {
      throw new Error("save failed");
    }
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    try {
      await Promise.all([
        saveSection("homepage"),
        saveSection("contact"),
        saveSection("company"),
        saveSection("legal"),
        saveSection("footer"),
      ]);
      popup.success("Website settings saved.");
    } catch {
      popup.error("Settings could not be saved. Try again.");
    }
  }

  return (
    <form onSubmit={onSubmit} className="mt-5 space-y-6">
      <section className="premium-card max-w-3xl space-y-3 rounded-xl p-3.5">
        <p className="subhead">Homepage</p>
        <label className="block text-sm text-zinc-400">
          Homepage title
          <input
            className={adminInputClass}
            value={form.homepage.heroTitle}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                homepage: { ...current.homepage, heroTitle: event.target.value },
              }))
            }
          />
        </label>
        <label className="block text-sm text-zinc-400">
          Homepage description
          <textarea
            className={adminAreaClass}
            rows={4}
            value={form.homepage.heroDescription}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                homepage: {
                  ...current.homepage,
                  heroDescription: event.target.value,
                },
              }))
            }
          />
        </label>
        <label className="block text-sm text-zinc-400">
          Newsletter title
          <input
            className={adminInputClass}
            value={form.homepage.newsletterTitle}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                homepage: {
                  ...current.homepage,
                  newsletterTitle: event.target.value,
                },
              }))
            }
          />
        </label>
        <label className="block text-sm text-zinc-400">
          Newsletter description
          <textarea
            className={adminAreaClass}
            rows={3}
            value={form.homepage.newsletterDescription}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                homepage: {
                  ...current.homepage,
                  newsletterDescription: event.target.value,
                },
              }))
            }
          />
        </label>
      </section>

      <section className="premium-card max-w-3xl space-y-3 rounded-xl p-3.5">
        <p className="subhead">Contact</p>
        <label className="block text-sm text-zinc-400">
          Contact page intro
          <textarea
            className={adminAreaClass}
            rows={3}
            value={form.contact.intro}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                contact: { ...current.contact, intro: event.target.value },
              }))
            }
          />
        </label>
        <label className="block text-sm text-zinc-400">
          Public email
          <input
            className={adminInputClass}
            value={form.contact.email}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                contact: { ...current.contact, email: event.target.value },
              }))
            }
          />
        </label>
        <label className="block text-sm text-zinc-400">
          Public phone
          <input
            className={adminInputClass}
            value={form.contact.phone}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                contact: { ...current.contact, phone: event.target.value },
              }))
            }
          />
        </label>
        <label className="block text-sm text-zinc-400">
          Public address
          <input
            className={adminInputClass}
            value={form.contact.address}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                contact: { ...current.contact, address: event.target.value },
              }))
            }
          />
        </label>
      </section>

      <section className="premium-card max-w-3xl space-y-3 rounded-xl p-3.5">
        <p className="subhead">Company pages</p>
        <label className="block text-sm text-zinc-400">
          About page
          <textarea
            className={adminAreaClass}
            rows={8}
            value={form.company.aboutBody}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                company: { aboutBody: event.target.value },
              }))
            }
          />
        </label>
        <p className="text-xs text-zinc-500">Separate paragraphs with a blank line.</p>
      </section>

      <section className="premium-card max-w-3xl space-y-3 rounded-xl p-3.5">
        <p className="subhead">Legal pages</p>
        <label className="block text-sm text-zinc-400">
          Privacy policy
          <textarea
            className={adminAreaClass}
            rows={8}
            value={form.legal.privacyBody}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                legal: { ...current.legal, privacyBody: event.target.value },
              }))
            }
          />
        </label>
        <label className="block text-sm text-zinc-400">
          Terms and conditions
          <textarea
            className={adminAreaClass}
            rows={8}
            value={form.legal.termsBody}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                legal: { ...current.legal, termsBody: event.target.value },
              }))
            }
          />
        </label>
      </section>

      <section className="premium-card max-w-3xl space-y-3 rounded-xl p-3.5">
        <p className="subhead">Footer</p>
        <label className="block text-sm text-zinc-400">
          Footer description
          <textarea
            className={adminAreaClass}
            rows={4}
            value={form.footer.blurb}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                footer: { ...current.footer, blurb: event.target.value },
              }))
            }
          />
        </label>
        <label className="block text-sm text-zinc-400">
          YouTube link
          <input
            className={adminInputClass}
            value={form.footer.youtubeUrl}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                footer: { ...current.footer, youtubeUrl: event.target.value },
              }))
            }
            placeholder="https://www.youtube.com/..."
          />
        </label>
        <label className="block text-sm text-zinc-400">
          Facebook link
          <input
            className={adminInputClass}
            value={form.footer.facebookUrl}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                footer: { ...current.footer, facebookUrl: event.target.value },
              }))
            }
            placeholder="https://www.facebook.com/..."
          />
        </label>
        <label className="block text-sm text-zinc-400">
          Instagram link
          <input
            className={adminInputClass}
            value={form.footer.instagramUrl}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                footer: { ...current.footer, instagramUrl: event.target.value },
              }))
            }
            placeholder="https://www.instagram.com/..."
          />
        </label>
      </section>

      <Button type="submit">Save website settings</Button>
    </form>
  );
}
