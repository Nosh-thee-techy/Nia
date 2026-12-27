"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, Mic } from "lucide-react";
import { CoachNiaAvatar } from "@/components/coach-nia/avatar";
import { Chip } from "@/components/nia/chip";
import { EmptyState } from "@/components/nia/empty-state";
import { Headline, ItalicWord } from "@/components/nia/headline";
import { JournalCard } from "@/components/nia/journal-card";
import { NiaButton } from "@/components/nia/button";
import { Skeleton } from "@/components/nia/skeleton";
import { Toast } from "@/components/nia/toast";
import { createEntry } from "@/app/actions/journal";
import { track } from "@/lib/analytics";
import { writeDemo } from "@/lib/demo-store";
import { useDemoState } from "@/lib/use-demo";

const moods = ["Calm", "Tired", "Hopeful", "Heavy", "Proud", "Restless"];

export function JournalClient({
  live,
  entries,
  keepAudio,
}: {
  live: boolean;
  keepAudio: boolean;
  entries: { id: string; date: string; moodTags: string[]; summary: string }[];
}) {
  const router = useRouter();
  const [type, setType] = useState<"MORNING" | "EVENING">("MORNING");
  const [text, setText] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [transcribing, setTranscribing] = useState(false);
  const [toast, setToast] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const demo = useDemoState();
  const localEntries = live ? entries : demo.journal;
  const chain = demo.chains[0];
  const niaPrompt =
    type === "MORNING"
      ? chain
        ? `What is the tiniest way to keep "${chain.dailyTinyHabit}" today?`
        : "What would make today feel kept?"
      : chain
        ? `Did "${chain.obstacle}" show up? What did you do, even if it was tiny?`
        : "What did you actually do, even if it was tiny?";
  const recorder = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const timer = useRef<number | null>(null);
  const paper = useRef<HTMLTextAreaElement | null>(null);

  async function startVoice() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const media = new MediaRecorder(stream);
      chunks.current = [];
      media.ondataavailable = (event) => chunks.current.push(event.data);
      media.onstop = async () => {
        setTranscribing(true);
        const blob = new Blob(chunks.current, { type: "audio/webm" });
        const form = new FormData();
        form.set("file", blob, "note.webm");
        form.set("keepAudio", keepAudio ? "true" : "false");
        const response = await fetch("/api/journal/transcribe", { method: "POST", body: form });
        const json = (await response.json()) as { ok: boolean; data?: { text: string }; error?: string };
        setTranscribing(false);
        if (!json.ok || !json.data) {
          setToast(json.error ?? "Msingi could not hear that.");
          return;
        }
        setText((current) => `${current} ${json.data!.text}`.trim());
      };
      recorder.current = media;
      media.start();
      setRecording(true);
      setSeconds(0);
      timer.current = window.setInterval(() => setSeconds((value) => value + 1), 1000);
    } catch {
      setToast("Microphone permission was denied.");
    }
  }

  function stopVoice() {
    recorder.current?.stop();
    setRecording(false);
    if (timer.current) window.clearInterval(timer.current);
  }

  async function save() {
    if (!live) {
      const next = [
        {
          id: `demo-${Date.now()}`,
          date: new Date().toISOString().slice(0, 10),
          moodTags: tags,
          summary: text.trim(),
        },
        ...localEntries,
      ];
      writeDemo({ journal: next });
      setText("");
      return;
    }
    const result = await createEntry({ type, text, moodTags: tags, keepAudio });
    if (!result.ok) {
      setToast(result.error);
      return;
    }
    await track("journal_saved");
    setText("");
    router.refresh();
  }

  return (
    <div className="pb-28">
      <div className="flex items-start justify-between gap-3">
        <div>
          <Headline as="h2">
            Dear <ItalicWord>today</ItalicWord>,
          </Headline>
          <p className="mt-2 text-xs font-semibold uppercase tracking-[0.12em] text-ink">
            {new Date().toLocaleDateString("en-GB")}
          </p>
        </div>
        <button type="button" aria-label="Journal is private" className="inline-flex size-11 items-center justify-center rounded-full border border-plum/20">
          <Lock className="size-5 text-plum" strokeWidth={1.8} />
        </button>
      </div>
      <div className="mt-6 flex gap-2">
        <Chip selected={type === "MORNING"} onClick={() => setType("MORNING")}>
          Morning intention
        </Chip>
        <Chip selected={type === "EVENING"} onClick={() => setType("EVENING")}>
          Evening reflection
        </Chip>
      </div>
      <div className="mt-6 flex items-start gap-3 rounded-card bg-lilac p-4">
        <CoachNiaAvatar size={40} expression="listening" />
        <p className="font-display text-[20px] leading-[26px] text-plum">{niaPrompt}</p>
      </div>
      <textarea
        ref={paper}
        value={text}
        onChange={(event) => setText(event.target.value)}
        className="mt-6 min-h-[180px] w-full rounded-input border border-plum/20 bg-card px-4 py-3 font-display text-[18px] leading-[32px] text-ink outline-none focus:border-2 focus:border-plum"
      />
      <div className="mt-4 flex flex-wrap gap-2">
        {moods.map((mood) => (
          <Chip
            key={mood}
            selected={tags.includes(mood)}
            onClick={() =>
              setTags((current) =>
                current.includes(mood) ? current.filter((item) => item !== mood) : [...current, mood],
              )
            }
          >
            {mood}
          </Chip>
        ))}
      </div>
      <div className="mt-4">
        {recording ? (
          <NiaButton variant="secondary" onClick={stopVoice}>
            <span className="size-2 animate-pulse rounded-full bg-coral" />
            Stop · {seconds}s
          </NiaButton>
        ) : (
          <NiaButton variant="secondary" onClick={startVoice}>
            <Mic className="size-5" strokeWidth={1.8} />
            Voice note
          </NiaButton>
        )}
      </div>
      {transcribing ? (
        <div className="mt-4">
          <Skeleton className="h-8" />
          <p className="mt-2 text-sm text-ink/60">Msingi is listening...</p>
        </div>
      ) : null}
      <p className="mt-4 flex items-center gap-2 text-sm text-ink/60">
        <Lock className="size-4" strokeWidth={1.8} />
        Encrypted. Never shown on your public poster.
      </p>
      <div className="mt-8 space-y-3">
        {(live ? entries : localEntries).length === 0 ? (
          <EmptyState
            note="the page is waiting"
            line="Write one honest line. That is enough for today."
            action="Start writing"
            onAction={() => paper.current?.focus()}
          />
        ) : (
          (live ? entries : localEntries).map((entry) => (
            <JournalCard
              key={entry.id}
              date={entry.date}
              moodTags={entry.moodTags}
              summary={entry.summary}
              open={open === entry.id}
              onToggle={() => setOpen(open === entry.id ? null : entry.id)}
            />
          ))
        )}
      </div>
      <div className="fixed inset-x-0 bottom-[72px] border-t border-border bg-cream/95 p-4 lg:bottom-0 lg:left-[240px]">
        <div className="mx-auto max-w-[1120px]">
          <NiaButton className="w-full" disabled={!text.trim()} onClick={save}>
            Save entry
          </NiaButton>
        </div>
      </div>
      {toast ? <Toast message={toast} tone="coral" onRetry={() => setToast("")} /> : null}
    </div>
  );
}
