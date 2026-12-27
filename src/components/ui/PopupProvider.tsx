"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { CheckCircle2, CircleAlert, Info, X } from "lucide-react";

type PopupTone = "success" | "error" | "info";

type NoticePopup = {
  kind: "notice";
  title: string;
  message: string;
  tone: PopupTone;
};

type ConfirmPopup = {
  kind: "confirm";
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  resolve: (value: boolean) => void;
};

type PopupState = NoticePopup | ConfirmPopup | null;

type PopupContextValue = {
  success: (message: string, title?: string) => void;
  error: (message: string, title?: string) => void;
  info: (message: string, title?: string) => void;
  confirm: (options: {
    title?: string;
    message: string;
    confirmLabel?: string;
    cancelLabel?: string;
  }) => Promise<boolean>;
};

const PopupContext = createContext<PopupContextValue | null>(null);

const TONE_ICON = {
  success: CheckCircle2,
  error: CircleAlert,
  info: Info,
} as const;

export function PopupProvider({ children }: { children: ReactNode }) {
  const [popup, setPopup] = useState<PopupState>(null);

  const replacePopup = useCallback((next: PopupState) => {
    setPopup((current) => {
      if (current?.kind === "confirm") {
        current.resolve(false);
      }
      return next;
    });
  }, []);

  const closeNotice = useCallback(() => {
    setPopup((current) => (current?.kind === "notice" ? null : current));
  }, []);

  const closeConfirm = useCallback((value: boolean) => {
    setPopup((current) => {
      if (current?.kind === "confirm") {
        current.resolve(value);
      }
      return null;
    });
  }, []);

  const value = useMemo<PopupContextValue>(
    () => ({
      success: (message, title = "Success") =>
        replacePopup({ kind: "notice", title, message, tone: "success" }),
      error: (message, title = "Something went wrong") =>
        replacePopup({ kind: "notice", title, message, tone: "error" }),
      info: (message, title = "Notice") =>
        replacePopup({ kind: "notice", title, message, tone: "info" }),
      confirm: ({
        title = "Please confirm",
        message,
        confirmLabel = "Confirm",
        cancelLabel = "Cancel",
      }) =>
        new Promise<boolean>((resolve) => {
          replacePopup({
            kind: "confirm",
            title,
            message,
            confirmLabel,
            cancelLabel,
            resolve,
          });
        }),
    }),
    [replacePopup],
  );

  useEffect(() => {
    if (!popup) {
      return;
    }
    function onKey(event: KeyboardEvent) {
      if (event.key !== "Escape") {
        return;
      }
      if (popup?.kind === "confirm") {
        closeConfirm(false);
        return;
      }
      closeNotice();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [popup, closeConfirm, closeNotice]);

  const Icon = popup?.kind === "notice" ? TONE_ICON[popup.tone] : CircleAlert;

  return (
    <PopupContext.Provider value={value}>
      {children}
      {popup ? (
        <div className="fixed inset-0 z-[90] flex items-center justify-center px-4">
          <button
            type="button"
            aria-label="Close popup"
            className="absolute inset-0 bg-black/75"
            onClick={() =>
              popup.kind === "confirm" ? closeConfirm(false) : closeNotice()
            }
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="zelq-popup-title"
            className="relative w-full max-w-md rounded-[1.4rem] border border-white/10 bg-[#0b0b0b] p-5 shadow-[0_24px_80px_rgba(0,0,0,0.55)]"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <Icon
                  className={`mt-0.5 h-5 w-5 shrink-0 ${
                    popup.kind === "notice" && popup.tone === "success"
                      ? "text-[var(--brand-lime)]"
                      : "text-white"
                  }`}
                />
                <div>
                  <h2
                    id="zelq-popup-title"
                    className="text-base font-semibold text-white"
                  >
                    {popup.title}
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-white">{popup.message}</p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close"
                onClick={() =>
                  popup.kind === "confirm" ? closeConfirm(false) : closeNotice()
                }
                className="rounded-full p-1 text-zinc-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              {popup.kind === "confirm" ? (
                <>
                  <button
                    type="button"
                    onClick={() => closeConfirm(false)}
                    className="inline-flex h-9 items-center rounded-full border border-white/15 px-4 text-xs font-semibold text-white"
                  >
                    {popup.cancelLabel}
                  </button>
                  <button
                    type="button"
                    onClick={() => closeConfirm(true)}
                    className="inline-flex h-9 items-center rounded-full bg-[var(--brand-lime-deep)] px-4 text-xs font-semibold text-white"
                  >
                    {popup.confirmLabel}
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={closeNotice}
                  className="inline-flex h-9 items-center rounded-full bg-[var(--brand-lime-deep)] px-4 text-xs font-semibold text-white"
                >
                  OK
                </button>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </PopupContext.Provider>
  );
}

export function usePopup() {
  const context = useContext(PopupContext);
  if (!context) {
    throw new Error("usePopup must be used within PopupProvider");
  }
  return context;
}
