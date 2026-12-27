"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { NiaButton } from "@/components/nia/button";
import { CoachNiaAvatar } from "@/components/coach-nia/avatar";

function subscribeNoop() {
  return () => undefined;
}

function pushAskSnapshot() {
  return (
    typeof Notification !== "undefined" &&
    Notification.permission === "default" &&
    !localStorage.getItem("nia-push-asked")
  );
}

export function PwaRegister() {
  const [installEvent, setInstallEvent] = useState<Event | null>(null);
  const [showInstall, setShowInstall] = useState(false);
  const [onlineToast, setOnlineToast] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }
    const dismissed = Number(localStorage.getItem("nia-install-dismissed") ?? 0);
    const week = 7 * 24 * 60 * 60 * 1000;
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setInstallEvent(event);
      if (Date.now() - dismissed > week) setShowInstall(true);
    };
    const onOnline = () => {
      setOnlineToast(true);
      const queued = JSON.parse(localStorage.getItem("nia-habit-queue") ?? "[]") as unknown[];
      if (queued.length) localStorage.removeItem("nia-habit-queue");
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("online", onOnline);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("online", onOnline);
    };
  }, []);

  return (
    <>
      {showInstall ? (
        <div className="fixed inset-x-4 bottom-24 z-50 mx-auto max-w-[520px] rounded-card bg-cream p-4 shadow-nia lg:bottom-8">
          <p className="font-semibold text-plum">Add Nia to your home screen</p>
          <div className="mt-3 flex gap-3">
            <NiaButton
              size="small"
              onClick={async () => {
                const promptEvent = installEvent as Event & { prompt?: () => Promise<void> };
                await promptEvent.prompt?.();
                setShowInstall(false);
              }}
            >
              Add
            </NiaButton>
            <NiaButton
              variant="ghost"
              onClick={() => {
                localStorage.setItem("nia-install-dismissed", String(Date.now()));
                setShowInstall(false);
              }}
            >
              Not now
            </NiaButton>
          </div>
        </div>
      ) : null}
      {onlineToast ? (
        <div className="fixed inset-x-4 bottom-24 z-50 mx-auto max-w-[520px] rounded-pill bg-ink px-4 py-3 text-cream lg:bottom-8">
          Back online, synced.
        </div>
      ) : null}
    </>
  );
}

export function PushPrompt() {
  const canAsk = useSyncExternalStore(subscribeNoop, pushAskSnapshot, () => false);
  const [dismissed, setDismissed] = useState(false);
  const path = typeof window === "undefined" ? "/" : window.location.pathname;
  const inApp = ["/today", "/plan", "/journal", "/review", "/settings"].some((prefix) =>
    path.startsWith(prefix),
  );
  if (!canAsk || dismissed || !inApp) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/30 p-4 md:items-center">
      <div className="w-full max-w-[520px] rounded-[24px] bg-cream p-6">
        <div className="flex items-start gap-3">
          <CoachNiaAvatar size={56} />
          <p>I can nudge you when a tiny habit is due. Only the habit, never your journal.</p>
        </div>
        <div className="mt-6 flex flex-col gap-3">
          <NiaButton
            onClick={async () => {
              localStorage.setItem("nia-push-asked", "1");
              const permission = await Notification.requestPermission();
              if (permission === "granted" && "serviceWorker" in navigator) {
                const registration = await navigator.serviceWorker.ready;
                const vapid = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
                if (vapid) {
                  const subscription = await registration.pushManager.subscribe({
                    userVisibleOnly: true,
                    applicationServerKey: vapid,
                  });
                  await fetch("/api/push/subscribe", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(subscription),
                  });
                }
              }
              setDismissed(true);
            }}
          >
            Allow reminders
          </NiaButton>
          <NiaButton
            variant="ghost"
            onClick={() => {
              localStorage.setItem("nia-push-asked", "1");
              setDismissed(true);
            }}
          >
            Not now
          </NiaButton>
        </div>
      </div>
    </div>
  );
}
