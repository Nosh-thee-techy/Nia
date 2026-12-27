"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  Brain,
  Briefcase,
  HeartPulse,
  Sparkles,
  Users,
  Wallet,
} from "lucide-react";
import { CoachNiaAvatar } from "@/components/coach-nia/avatar";
import { ChatBubble } from "@/components/coach-nia/chat-bubble";
import { Chip } from "@/components/nia/chip";
import { Field, TextArea, TextField } from "@/components/nia/fields";
import { Headline } from "@/components/nia/headline";
import { NiaButton } from "@/components/nia/button";
import { SelectableCard } from "@/components/nia/selectable-card";
import { SunriseProgress } from "@/components/nia/sunrise-progress";
import {
  completeOnboarding,
  saveFocusAreas,
  saveReflection,
  saveWordAndTone,
} from "@/app/actions/onboarding";
import { track } from "@/lib/analytics";

const feelings = ["Heavy", "Growth", "Healing", "Broke", "Stagnant", "Grateful", "Chaotic", "Becoming"];
const words = ["Becoming", "Steady", "Abundance", "Peace", "Discipline", "Soft Life"];
const areas = [
  { type: "BODY", title: "Body", subtitle: "Strong, not punished", icon: HeartPulse },
  { type: "MONEY", title: "Money", subtitle: "Save without suffering", icon: Wallet },
  { type: "FAITH", title: "Faith", subtitle: "Prayer and peace", icon: Sparkles },
  { type: "CAREER", title: "Career", subtitle: "Work with room", icon: Briefcase },
  { type: "STUDY", title: "Study", subtitle: "A page at a time", icon: BookOpen },
  { type: "RELATIONSHIPS", title: "Relationships", subtitle: "People I tend", icon: Users },
  { type: "MIND", title: "Mind", subtitle: "A quieter inner room", icon: Brain },
] as const;
const tones = [
  { id: "GENTLE", title: "Gentle", line: "We can start with two quiet minutes." },
  { id: "BESTIE", title: "Bestie", line: "Ah ah, we said three. Which one can wait?" },
  { id: "FIRM", title: "Firm", line: "If it is not scheduled, it is a wish." },
] as const;

export function OnboardingFlow() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [pickedFeelings, setPickedFeelings] = useState<string[]>([]);
  const [leaving, setLeaving] = useState("");
  const [focus, setFocus] = useState<string[]>([]);
  const [shake, setShake] = useState(false);
  const [limitNote, setLimitNote] = useState(false);
  const [word, setWord] = useState("");
  const [tone, setTone] = useState<(typeof tones)[number]["id"]>("BESTIE");
  const [swatch, setSwatch] = useState("plum");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const valid = useMemo(() => {
    if (step === 1) return pickedFeelings.length > 0;
    if (step === 2) return focus.length > 0;
    if (step === 3) return word.trim().length >= 2;
    return true;
  }, [step, pickedFeelings, focus, word]);

  async function next() {
    setBusy(true);
    setError("");
    try {
      if (step === 1) {
        const result = await saveReflection({ feelings: pickedFeelings, leaving });
        if (!result.ok && result.error !== "Unauthorized") throw new Error(result.error);
      }
      if (step === 2) {
        const result = await saveFocusAreas({ areas: focus });
        if (!result.ok && result.error !== "Unauthorized") throw new Error(result.error);
      }
      if (step === 4) {
        const result = await saveWordAndTone({
          wordOfYear: word,
          tone,
          avatarConfig: { swatch },
        });
        if (!result.ok && result.error !== "Unauthorized") throw new Error(result.error);
      }
      if (step === 5) {
        const result = await completeOnboarding();
        if (!result.ok && result.error !== "Unauthorized") throw new Error(result.error);
        router.push("/plan/mood-board");
        return;
      }
      await track("onboarding_step", { step });
      setStep((value) => value + 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Try that step again.");
    } finally {
      setBusy(false);
    }
  }

  function toggleFocus(type: string) {
    if (focus.includes(type)) {
      setFocus(focus.filter((item) => item !== type));
      return;
    }
    if (focus.length >= 3) {
      setShake(true);
      setLimitNote(true);
      setTimeout(() => setShake(false), 400);
      return;
    }
    setFocus([...focus, type]);
  }

  return (
    <div className="mx-auto min-h-full max-w-[560px] bg-cream px-5 pb-28 pt-8">
      <div className="mb-6 flex items-center gap-3">
        <button
          type="button"
          aria-label="Back"
          className="inline-flex size-11 items-center justify-center rounded-full border border-plum/20"
          onClick={() => setStep((value) => Math.max(1, value - 1))}
        >
          ←
        </button>
        <div className="flex-1">
          <SunriseProgress value={step} total={5} />
        </div>
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink">Step {step}</p>
      </div>

      <div className="mb-4 flex items-start gap-3">
        <CoachNiaAvatar size={step === 1 ? 96 : 56} />
        {step > 1 ? <ChatBubble from="nia">One question. Then we keep moving.</ChatBubble> : null}
      </div>

      {step === 1 ? (
        <>
          <Headline as="h2">How did this year actually feel?</Headline>
          <p className="mt-2 text-sm text-ink/60">Pick up to three. No performance review.</p>
          <div className="mt-6 flex flex-wrap gap-2">
            {feelings.map((item) => (
              <Chip
                key={item}
                selected={pickedFeelings.includes(item)}
                onClick={() =>
                  setPickedFeelings((current) =>
                    current.includes(item)
                      ? current.filter((value) => value !== item)
                      : current.length < 3
                        ? [...current, item]
                        : current,
                  )
                }
              >
                {item}
              </Chip>
            ))}
          </div>
          <div className="mt-6">
            <Field id="leaving" label="What are you leaving?">
              <TextArea id="leaving" value={leaving} onChange={(event) => setLeaving(event.target.value)} />
            </Field>
          </div>
        </>
      ) : null}

      {step === 2 ? (
        <>
          <Headline as="h2">Where should 2027 get your attention?</Headline>
          <p className="mt-2 text-sm text-ink/60">{focus.length} of 3 chosen</p>
          <div className={`mt-6 grid grid-cols-2 gap-3 ${shake ? "animate-pulse" : ""}`}>
            {areas.map((area) => (
              <SelectableCard
                key={area.type}
                icon={<area.icon className="size-5" strokeWidth={1.8} />}
                title={area.title}
                subtitle={area.subtitle}
                selected={focus.includes(area.type)}
                onClick={() => toggleFocus(area.type)}
              />
            ))}
          </div>
          {limitNote ? (
            <div className="mt-4">
              <ChatBubble from="nia">Ah ah, we said 3 ml. Which one can wait?</ChatBubble>
            </div>
          ) : null}
        </>
      ) : null}

      {step === 3 ? (
        <>
          <Headline as="h2">What is your word for the year?</Headline>
          <TextField
            className="mt-6 text-center font-display text-[28px]"
            value={word}
            onChange={(event) => setWord(event.target.value)}
            aria-label="Word of the year"
          />
          <div className="mt-4 flex flex-wrap gap-2">
            {words.map((item) => (
              <Chip key={item} selected={word === item} onClick={() => setWord(item)}>
                {item}
              </Chip>
            ))}
          </div>
        </>
      ) : null}

      {step === 4 ? (
        <>
          <Headline as="h2">How should Coach Nia talk to you?</Headline>
          <div className="mt-6 grid gap-3">
            {tones.map((item) => (
              <SelectableCard
                key={item.id}
                icon={<CoachNiaAvatar size={40} />}
                title={item.title}
                subtitle={item.line}
                selected={tone === item.id}
                onClick={() => setTone(item.id)}
              />
            ))}
          </div>
          <div className="mt-6 flex gap-3">
            {["plum", "butter", "coral", "lilac"].map((item) => (
              <button
                key={item}
                type="button"
                aria-label={item}
                onClick={() => setSwatch(item)}
                className={`size-11 rounded-full border-2 ${swatch === item ? "border-plum" : "border-transparent"} ${
                  item === "plum"
                    ? "bg-plum"
                    : item === "butter"
                      ? "bg-butter"
                      : item === "coral"
                        ? "bg-coral"
                        : "bg-lilac"
                }`}
              />
            ))}
          </div>
        </>
      ) : null}

      {step === 5 ? (
        <div className="rounded-card bg-lilac p-6">
          <Headline as="h2">Your year has a shape now.</Headline>
          <p className="mt-3 text-ink/70">
            {word || "Becoming"} · {focus.join(", ") || "three focus areas"} · {tone.toLowerCase()}
          </p>
        </div>
      ) : null}

      {error ? <p className="mt-4 text-sm text-coral">{error}</p> : null}

      <div className="fixed inset-x-0 bottom-0 border-t border-border bg-cream/95 p-4 backdrop-blur">
        <div className="mx-auto max-w-[560px]">
          <NiaButton className="w-full" disabled={!valid} loading={busy} onClick={next}>
            {step === 5 ? "Build my mood board" : "Continue"}
          </NiaButton>
        </div>
      </div>
    </div>
  );
}
