"use client";

import { useState } from "react";
import { Chip } from "@/components/nia/chip";
import { Field, TextField } from "@/components/nia/fields";
import { GuideReset } from "@/components/nia/guide-reset";
import { Headline } from "@/components/nia/headline";
import { Modal } from "@/components/nia/modal";
import { NiaButton } from "@/components/nia/button";
import { Toast } from "@/components/nia/toast";
import {
  deleteMyAccount,
  exportMyData,
  saveAccountability,
  updateProfile,
  updateReminderPrefs,
} from "@/app/actions/settings";
import { clearDemo, writeDemo } from "@/lib/demo-store";
import { useDemoState } from "@/lib/use-demo";

export function SettingsClient({
  live,
  settings,
}: {
  live: boolean;
  settings: {
    name: string | null;
    email: string;
    tone: "GENTLE" | "BESTIE" | "FIRM";
    wordOfYear: string | null;
    reminderEnabled: boolean;
    reminderHour: number;
    keepAudio: boolean;
    links: { id: string; partnerName: string; partnerContact: string; frequency: string }[];
  };
}) {
  const demo = useDemoState();
  const [tone, setTone] = useState(settings.tone);
  const activeTone = live ? tone : demo.tone;
  const [reminderEnabled, setReminderEnabled] = useState(settings.reminderEnabled);
  const [reminderHour, setReminderHour] = useState(settings.reminderHour);
  const [keepAudio, setKeepAudio] = useState(settings.keepAudio);
  const [partnerName, setPartnerName] = useState("");
  const [partnerContact, setPartnerContact] = useState("");
  const [confirm, setConfirm] = useState("");
  const [modal, setModal] = useState(false);
  const [toast, setToast] = useState("");
  const [links, setLinks] = useState(settings.links);

  return (
    <div className="space-y-8">
      <Headline as="h2">Settings</Headline>
      <section>
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink">First-time tips</p>
        <p className="mt-2 text-sm text-ink/70">Short notes from Coach Nia on the first visit to each step.</p>
        <div className="mt-3">
          <GuideReset />
        </div>
      </section>
      <section>
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink">Coach tone</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {(["GENTLE", "BESTIE", "FIRM"] as const).map((item) => (
            <Chip
              key={item}
              selected={activeTone === item}
              onClick={async () => {
                setTone(item);
                if (!live) {
                  writeDemo({ tone: item });
                  return;
                }
                await updateProfile({ tone: item });
              }}
            >
              {item.toLowerCase()}
            </Chip>
          ))}
        </div>
      </section>
      <section className="rounded-card border border-border bg-card">
        <div className="flex h-[56px] items-center justify-between px-4">
          <div>
            <p>Reminders</p>
            <p className="text-sm text-ink/60">Hour {reminderHour}</p>
          </div>
          <button
            type="button"
            aria-pressed={reminderEnabled}
            className={`h-7 w-12 rounded-pill ${reminderEnabled ? "bg-plum" : "bg-lilac"}`}
            onClick={async () => {
              const next = !reminderEnabled;
              setReminderEnabled(next);
              if (live) await updateReminderPrefs({ reminderEnabled: next, reminderHour });
            }}
          />
        </div>
        <div className="border-t border-border px-4 py-3">
          <Field id="hour" label="Reminder hour">
            <TextField
              id="hour"
              type="number"
              min={0}
              max={23}
              value={reminderHour}
              onChange={(event) => setReminderHour(Number(event.target.value))}
              onBlur={async () => {
                if (live) await updateReminderPrefs({ reminderEnabled, reminderHour });
              }}
            />
          </Field>
        </div>
        <div className="flex h-[56px] items-center justify-between border-t border-border px-4">
          <p>Keep voice notes</p>
          <button
            type="button"
            aria-pressed={keepAudio}
            className={`h-7 w-12 rounded-pill ${keepAudio ? "bg-plum" : "bg-lilac"}`}
            onClick={async () => {
              const next = !keepAudio;
              setKeepAudio(next);
              if (live) await updateProfile({ keepAudio: next });
            }}
          />
        </div>
      </section>
      <section className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink">Accountability</p>
        <Field id="partner" label="Partner name">
          <TextField id="partner" value={partnerName} onChange={(event) => setPartnerName(event.target.value)} />
        </Field>
        <Field id="contact" label="Contact">
          <TextField id="contact" value={partnerContact} onChange={(event) => setPartnerContact(event.target.value)} />
        </Field>
        <NiaButton
          variant="secondary"
          onClick={async () => {
            if (!partnerName.trim() || !partnerContact.trim()) {
              setToast("Add a name and a contact first.");
              return;
            }
            if (!live) {
              setLinks((current) => [
                ...current,
                {
                  id: `demo-${Date.now()}`,
                  partnerName,
                  partnerContact,
                  frequency: "weekly",
                },
              ]);
              setPartnerName("");
              setPartnerContact("");
              return;
            }
            const result = await saveAccountability({
              partnerName,
              partnerContact,
              frequency: "weekly",
            });
            if (!result.ok) setToast(result.error);
          }}
        >
          Save partner
        </NiaButton>
        {links.map((link) => (
          <p key={link.id} className="text-sm text-ink/70">
            {link.partnerName} · {link.frequency}
          </p>
        ))}
      </section>
      <NiaButton
        variant="secondary"
        onClick={async () => {
          if (!live) {
            const blob = new Blob(
              [JSON.stringify({ name: settings.name, tone, reminderEnabled, reminderHour, keepAudio, links }, null, 2)],
              { type: "application/json" },
            );
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = "nia-export.json";
            link.click();
            return;
          }
          const result = await exportMyData();
          if (!result.ok) {
            setToast(result.error);
            return;
          }
          const blob = new Blob([JSON.stringify(result.data, null, 2)], { type: "application/json" });
          const url = URL.createObjectURL(blob);
          const link = document.createElement("a");
          link.href = url;
          link.download = "nia-export.json";
          link.click();
        }}
      >
        Export
      </NiaButton>
      <button type="button" className="text-coral" onClick={() => setModal(true)}>
        Delete account
      </button>
      {modal ? (
        <Modal
          title="Delete this account?"
          confirmLabel="Delete forever"
          confirmDisabled={confirm !== "DELETE"}
          onCancel={() => setModal(false)}
          onConfirm={async () => {
            if (!live) {
              clearDemo();
              setModal(false);
              setToast("This local preview was cleared.");
              return;
            }
            const result = await deleteMyAccount(confirm);
            if (!result.ok) setToast(result.error);
          }}
        >
          <Field id="delete" label="Type DELETE to confirm">
            <TextField id="delete" value={confirm} onChange={(event) => setConfirm(event.target.value)} />
          </Field>
        </Modal>
      ) : null}
      {toast ? <Toast message={toast} tone="coral" onRetry={() => setToast("")} /> : null}
    </div>
  );
}
