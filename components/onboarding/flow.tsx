"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { CoachNiaAvatar, type NiaExpression } from "@/components/coach-nia/avatar";
import { ChatBubble } from "@/components/coach-nia/chat-bubble";
import { GuideCard } from "@/components/nia/guide-card";
import { Chip } from "@/components/nia/chip";
import { Field, TextArea, TextField } from "@/components/nia/fields";
import { Headline } from "@/components/nia/headline";
import { NiaButton } from "@/components/nia/button";
import { SunriseProgress } from "@/components/nia/sunrise-progress";
import { LifeWheel } from "@/components/onboarding/wheel";
import { completeOnboarding, saveWordAndTone } from "@/app/actions/onboarding";
import {
  saveAiMemory,
  saveCalendarCounts,
  saveFocusBoard,
  saveGoalChain,
  saveReflectionAnswer,
  saveWheelScores,
  saveYearPlan,
} from "@/app/actions/reflection";
import { fallbackChain, fallbackFocus, fallbackFollowUp, fallbackSummary, fallbackWords, type ReflectionMemory } from "@/lib/ai/fallbacks";
import { focusTitle } from "@/lib/focus";
import { stockFor } from "@/lib/stock";
import { WHEEL_SLICES, type WheelSliceId } from "@/lib/wheel";
import { readDemo, writeDemo, type DemoBoard, type DemoChain } from "@/lib/demo-store";
import { track } from "@/lib/analytics";

function hasWheelScores(scores?: Partial<Record<WheelSliceId, number>>) {
  return Boolean(scores && WHEEL_SLICES.some((slice) => typeof scores[slice] === "number"));
}

type Tone = "GENTLE" | "BESTIE" | "FIRM";
type Phase =
  | "welcome"
  | "r1"
  | "r2"
  | "r3"
  | "r4"
  | "r5"
  | "r6"
  | "r7"
  | "r8"
  | "follow"
  | "think"
  | "summary"
  | "focus"
  | "word"
  | "board"
  | "assembled"
  | "resolution"
  | "chain"
  | "funnel"
  | "commit"
  | "deep";

const CHAPTERS = ["Heavy", "Becoming", "Chaotic", "Healing", "Broke but growing", "Quiet growth"];
const WIN_PROMPTS = ["I kept going", "I asked for help", "I rested", "I told the truth", "I started again"];
const DRAIN_CHIPS = ["Money worry", "No rest", "People pleasing", "Work without end", "Lonely", "Health"];
const FEELINGS = ["Calm", "Proud", "Soft", "Brave", "Light", "Steady"];

async function coachFetch<T>(body: Record<string, unknown>, fallback: T): Promise<T> {
  try {
    const response = await fetch("/api/agent/coach", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const json = (await response.json()) as { ok: boolean; data?: T };
    if (!json.ok || !json.data) return fallback;
    return json.data;
  } catch {
    return fallback;
  }
}

async function coach<T>(
  job: string,
  memory: ReflectionMemory,
  fallback: T,
  tone: Tone,
  extra: Record<string, unknown> = {},
): Promise<T> {
  return coachFetch(job === "resolution" || job === "chain" ? { job, memory, tone, ...extra } : { job, memory, tone, ...extra }, fallback);
}

export function OnboardingFlow({ demo = false }: { demo?: boolean }) {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("welcome");
  const [tone, setTone] = useState<Tone>("BESTIE");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [memory, setMemory] = useState<ReflectionMemory>({});
  const [customChapter, setCustomChapter] = useState("");
  const [moments, setMoments] = useState<string[]>(["", "", ""]);
  const [wins, setWins] = useState(["", "", ""]);
  const [quietWin, setQuietWin] = useState("");
  const [wheel, setWheel] = useState<Partial<Record<WheelSliceId, number>>>({});
  const [wheelLabels, setWheelLabels] = useState<Partial<Record<WheelSliceId, string>>>({});
  const [drains, setDrains] = useState<string[]>([]);
  const [through, setThrough] = useState("");
  const [pattern, setPattern] = useState("");
  const [energyGiver, setEnergyGiver] = useState("");
  const [energyDrain, setEnergyDrain] = useState("");
  const [habitHelped, setHabitHelped] = useState("");
  const [habitCost, setHabitCost] = useState("");
  const [showedUp, setShowedUp] = useState("");
  const [releasing, setReleasing] = useState("");
  const [leave, setLeave] = useState(["", ""]);
  const [carry, setCarry] = useState(["", ""]);
  const [lesson, setLesson] = useState("");
  const [followQ, setFollowQ] = useState("");
  const [followA, setFollowA] = useState("");
  const [summary, setSummary] = useState<Record<string, unknown> | null>(null);
  const [focus, setFocus] = useState<{ type: string; title: string; reason: string }[]>([]);
  const [limitNote, setLimitNote] = useState(false);
  const [word, setWord] = useState("");
  const [wordChoices, setWordChoices] = useState<string[]>(["Steady", "Becoming", "Enough"]);
  const [boardIndex, setBoardIndex] = useState(0);
  const [boards, setBoards] = useState<DemoBoard[]>([]);
  const [pickRole, setPickRole] = useState<"OUTCOME" | "PROCESS">("OUTCOME");
  const [resolution, setResolution] = useState("");
  const [chainIndex, setChainIndex] = useState(0);
  const [chainStep, setChainStep] = useState(0);
  const [chains, setChains] = useState<DemoChain[]>([]);
  const [draft, setDraft] = useState<DemoChain | null>(null);
  const [funnelOpen, setFunnelOpen] = useState("Vision");

  const isReflect = /^r[1-8]$/.test(phase);
  const reflectIndex = ["r1", "r2", "r3", "r4", "r5", "r6", "r7", "r8"].indexOf(phase) + 1;
  const expression: NiaExpression =
    phase === "welcome" || phase === "r1"
      ? "welcome"
      : phase === "r3"
        ? "proud"
        : phase === "r6"
          ? "sideeye"
          : phase === "think" || phase === "chain"
            ? "thinking"
            : phase === "r5" || phase === "summary"
              ? "calm"
              : "listening";

  const currentBoard = boards[boardIndex];
  const currentFocus = focus[boardIndex] ?? focus[chainIndex];
  const stock = stockFor(currentFocus?.type ?? "BODY");

  const bg =
    phase === "r1"
      ? "bg-butter"
      : phase === "r2"
        ? "bg-plum text-cream"
        : phase === "r3"
          ? "bg-lilac"
          : phase === "r5"
            ? "bg-[#C9846A] text-ink"
            : phase === "r7"
              ? "bg-[#F3D2B3]"
              : "bg-cream";

  function patchMemory(next: Partial<ReflectionMemory>) {
    setMemory((current) => ({ ...current, ...next }));
  }

  async function persist(screenKey: string, payload: unknown, skipped = false) {
    const stored = readDemo();
    const payloadRecord = payload && typeof payload === "object" ? (payload as Record<string, unknown>) : {};
    const payloadWheel = payloadRecord.wheel as Partial<Record<WheelSliceId, number>> | undefined;
    const nextWheel = hasWheelScores(wheel)
      ? wheel
      : hasWheelScores(stored.wheel)
        ? stored.wheel
        : (stored.reflection.wheel ?? {});
    const nextLabels = Object.keys(wheelLabels).length
      ? wheelLabels
      : Object.keys(stored.wheelLabels).length
        ? stored.wheelLabels
        : (stored.reflection.wheelLabels ?? {});
    writeDemo({
      reflection: {
        ...stored.reflection,
        ...memory,
        ...(payload as object),
        wheel: hasWheelScores(payloadWheel) ? payloadWheel : nextWheel,
        wheelLabels: nextLabels,
      },
      wheel: hasWheelScores(payloadWheel) ? payloadWheel : nextWheel,
      wheelLabels: nextLabels,
      tone,
    });
    if (demo) return;
    await saveReflectionAnswer({ screenKey, payload, skipped, phase, step: reflectIndex || 1 }).catch(() => undefined);
  }

  async function go(next: Phase) {
    setError("");
    setPhase(next);
    await track("onboarding_phase", { phase: next });
  }

  async function skip() {
    if (phase === "r2") {
      await persist("calendar", { skipped: true }, true);
      await go("r3");
      return;
    }
    if (phase === "r4") {
      const stored = readDemo();
      const nextWheel = hasWheelScores(wheel)
        ? wheel
        : hasWheelScores(stored.wheel)
          ? stored.wheel
          : (stored.reflection.wheel ?? {});
      const nextLabels = Object.keys(wheelLabels).length
        ? wheelLabels
        : Object.keys(stored.wheelLabels).length
          ? stored.wheelLabels
          : (stored.reflection.wheelLabels ?? {});
      patchMemory({ wheel: nextWheel, wheelLabels: nextLabels });
      writeDemo({ wheel: nextWheel, wheelLabels: nextLabels });
      await persist("wheel", { wheel: nextWheel, wheelLabels: nextLabels, skipped: true }, true);
      await go("r5");
      return;
    }
    if (phase === "r5") {
      await persist("hard", { skipped: true }, true);
      await go("r6");
      return;
    }
    if (phase === "follow") {
      await persist("follow", { skipped: true }, true);
      await go("think");
      await buildSummary(memory);
      return;
    }
    if (isReflect) {
      const order: Phase[] = ["r1", "r2", "r3", "r4", "r5", "r6", "r7", "r8", "follow"];
      const idx = order.indexOf(phase);
      await persist(phase, { skipped: true }, true);
      await go(order[idx + 1] ?? "follow");
    }
  }

  async function nextReflect() {
    setBusy(true);
    try {
      if (phase === "welcome") {
        writeDemo({ tone });
        if (!demo) await saveWordAndTone({ wordOfYear: word || "Becoming", tone }).catch(() => undefined);
        await go("r1");
        return;
      }
      if (phase === "r1") {
        const chapter = memory.chapter || customChapter;
        if (!chapter) throw new Error("Give the year a title, even a small one.");
        patchMemory({ chapter });
        await persist("chapter", { chapter, feeling: memory.feeling });
        await go("r2");
        return;
      }
      if (phase === "r2") {
        patchMemory({ moments: moments.filter(Boolean) });
        await persist("calendar", { moments: moments.filter(Boolean), countsOnly: true });
        await go("r3");
        return;
      }
      if (phase === "r3") {
        patchMemory({ wins: wins.filter(Boolean), quietWin });
        await persist("wins", { wins: wins.filter(Boolean), quietWin });
        await go("r4");
        return;
      }
      if (phase === "r4") {
        if (WHEEL_SLICES.some((slice) => !wheel[slice])) throw new Error("Score every slice, even the quiet ones.");
        patchMemory({ wheel, wheelLabels });
        writeDemo({ wheel, wheelLabels });
        if (!demo) await saveWheelScores({ year: 2026, scores: wheel, labels: wheelLabels }).catch(() => undefined);
        await persist("wheel", { wheel, wheelLabels });
        await go("r5");
        return;
      }
      if (phase === "r5") {
        patchMemory({ drains, through });
        await persist("hard", { drains, through });
        await go("r6");
        return;
      }
      if (phase === "r6") {
        // Pattern answers become obstacle data for later if-then plans.
        patchMemory({ pattern, energyGiver, energyDrain, habitHelped, habitCost });
        await persist("pattern", { pattern, energyGiver, energyDrain, habitHelped, habitCost });
        await go("r7");
        return;
      }
      if (phase === "r7") {
        patchMemory({ showedUp, releasing });
        await persist("people", { showedUp, releasing });
        await go("r8");
        return;
      }
      if (phase === "r8") {
        const nextMemory = {
          ...memory,
          leave: leave.filter(Boolean),
          carry: carry.filter(Boolean),
          lesson,
        };
        setMemory(nextMemory);
        await persist("leave-carry", nextMemory);
        const follow = await coach("followUp", nextMemory, fallbackFollowUp(nextMemory), tone);
        if (follow.needed && follow.question) {
          setFollowQ(follow.question);
          await go("follow");
        } else {
          await go("think");
          await buildSummary(nextMemory);
        }
        return;
      }
      if (phase === "follow") {
        const nextMemory = { ...memory, followUp: followA };
        setMemory(nextMemory);
        await persist("follow", { followA });
        await go("think");
        await buildSummary(nextMemory);
        return;
      }
      if (phase === "summary") {
        const suggested = await coach("focus", memory, fallbackFocus(memory), tone);
        setFocus(suggested.areas.slice(0, 3));
        if (!demo) await saveAiMemory({ ...memory, summary }).catch(() => undefined);
        await go("focus");
        return;
      }
      if (phase === "focus") {
        if (focus.length === 0) throw new Error("Keep at least one focus area.");
        if (focus.length > 3) throw new Error("Ah ah, we said 3 ml. Which one can wait?");
        const nextBoards = focus.map((area) => ({
          id: `board-${area.type}`,
          type: area.type,
          items: [],
        }));
        setBoards(nextBoards);
        writeDemo({ areas: focus.map((area) => area.type), boards: nextBoards });
        const words = await coach("words", memory, fallbackWords(memory), tone);
        setWordChoices(words.words.slice(0, 3));
        await go("word");
        return;
      }
      if (phase === "word") {
        if (word.trim().length < 2) throw new Error("Pick a word for 2027.");
        writeDemo({ wordOfYear: word });
        setBoardIndex(0);
        setPickRole("OUTCOME");
        await go("board");
        return;
      }
      if (phase === "board") {
        const board = boards[boardIndex];
        if (!board?.outcomeImage || !board.processImage) throw new Error("Pick one outcome picture and one process picture.");
        if (!board.caption) throw new Error("Caption what this means for you.");
        if (boardIndex < boards.length - 1) {
          setBoardIndex(boardIndex + 1);
          setPickRole("OUTCOME");
          return;
        }
        writeDemo({ boards });
        if (!demo) {
          await saveFocusBoard({
            areas: boards.map((item) => ({
              type: item.type,
              outcomeImage: item.outcomeImage,
              processImage: item.processImage,
              caption: item.caption,
              obstacle: item.obstacle || memory.pattern,
              wordOfYear: word,
              feelingChips: item.feelingChips,
            })),
          }).catch(() => undefined);
        }
        await go("assembled");
        return;
      }
      if (phase === "assembled") {
        await go("resolution");
        return;
      }
      if (phase === "resolution") {
        const rewritten = await coach("resolution", memory, { statement: resolution, rewritten: false }, tone, {
          raw: resolution,
        });
        setResolution(rewritten.statement);
        writeDemo({ resolution: rewritten.statement, wordOfYear: word });
        if (!demo) await saveYearPlan({ wordOfYear: word, resolution: rewritten.statement, tone }).catch(() => undefined);
        setChainIndex(0);
        setChainStep(0);
        await startChain(0);
        await go("chain");
        return;
      }
      if (phase === "chain") {
        if (!draft) return;
        if (chainStep < 6) {
          setChainStep(chainStep + 1);
          return;
        }
        const approved = { ...draft, approved: true };
        const nextChains = [...chains.filter((item) => item.focus !== approved.focus), approved];
        setChains(nextChains);
        writeDemo({ chains: nextChains });
        if (!demo) {
          await saveGoalChain({
            focusType: approved.focus,
            visionCaption: approved.visionCaption,
            yearlyProof: approved.yearlyProof,
            twelveWeekGoal: approved.twelveWeekGoal,
            monthlyGoal: approved.monthlyGoal,
            weeklyAction: approved.weeklyAction,
            dailyTinyHabit: approved.dailyTinyHabit,
            tinyMinutes: approved.tinyMinutes,
            cue: approved.cue,
            obstacle: approved.obstacle,
            ifThenPlan: approved.ifThenPlan,
            visionImage: approved.visionImage,
          }).catch(() => undefined);
        }
        if (chainIndex < focus.length - 1) {
          setChainIndex(chainIndex + 1);
          setChainStep(0);
          await startChain(chainIndex + 1);
          return;
        }
        await go("funnel");
        return;
      }
      if (phase === "funnel") {
        await go("commit");
        return;
      }
      if (phase === "commit") {
        writeDemo({
          onboardingDone: true,
          areas: focus.map((item) => item.type),
          wordOfYear: word,
          tone,
          boards,
          chains,
        });
        if (!demo) {
          const result = await completeOnboarding();
          if (!result.ok) throw new Error(result.error);
        }
        router.push("/today");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Try that step again.");
    } finally {
      setBusy(false);
    }
  }

  async function buildSummary(nextMemory: ReflectionMemory) {
    const stored = readDemo();
    const mergedMemory = {
      ...stored.reflection,
      ...nextMemory,
      wheel: hasWheelScores(nextMemory.wheel) ? nextMemory.wheel : hasWheelScores(wheel) ? wheel : stored.wheel,
      wheelLabels: nextMemory.wheelLabels ?? (Object.keys(wheelLabels).length ? wheelLabels : stored.wheelLabels),
    };
    const card = await coach("summary", mergedMemory, fallbackSummary(mergedMemory), tone);
    setSummary(card as unknown as Record<string, unknown>);
    writeDemo({
      summary: card as unknown as Record<string, unknown>,
      reflection: mergedMemory,
      wheel: mergedMemory.wheel ?? {},
      wheelLabels: mergedMemory.wheelLabels ?? {},
    });
    setTimeout(() => setPhase("summary"), 900);
  }

  async function startChain(index: number) {
    const area = focus[index];
    const board = boards[index];
    const drafted = await coach(
      "chain",
      memory,
      fallbackChain({
        area: area?.title ?? "Body",
        caption: board?.caption,
        obstacle: board?.obstacle || memory.pattern,
        pattern: memory.pattern,
      }),
      tone,
      {
        area: area?.title ?? "Body",
        caption: board?.caption,
        obstacle: board?.obstacle || memory.pattern,
        pattern: memory.pattern,
      },
    );
    setDraft({
      focus: area?.type ?? "BODY",
      visionCaption: board?.caption || `A kinder ${area?.title ?? "year"}`,
      yearlyProof: drafted.yearlyProof,
      twelveWeekGoal: drafted.twelveWeekGoal,
      monthlyGoal: drafted.monthlyGoal,
      weeklyAction: drafted.weeklyAction,
      dailyTinyHabit: drafted.dailyTinyHabit,
      tinyMinutes: drafted.tinyMinutes || 2,
      cue: drafted.cue,
      obstacle: drafted.obstacle,
      ifThenPlan: drafted.ifThenPlan,
      approved: false,
      visionImage: board?.outcomeImage,
    });
  }

  function toggleFocus(area: { type: string; title: string; reason: string }) {
    if (focus.some((item) => item.type === area.type)) {
      setFocus(focus.filter((item) => item.type !== area.type));
      return;
    }
    if (focus.length >= 3) {
      setLimitNote(true);
      return;
    }
    setFocus([...focus, area]);
  }

  function updateBoard(patch: Partial<DemoBoard>) {
    setBoards((current) => current.map((item, index) => (index === boardIndex ? { ...item, ...patch } : item)));
  }

  function pickBoardImage(role: "OUTCOME" | "PROCESS", src: string, caption: string) {
    if (!currentBoard) return;
    const kept = currentBoard.items.filter((item) => item.role !== role);
    updateBoard({
      ...(role === "OUTCOME" ? { outcomeImage: src } : { processImage: src }),
      items: [...kept, { id: role === "OUTCOME" ? src : `${src}-p`, imageUrl: src, caption, role }],
    });
  }

  function dictatePattern() {
    const Speech =
      (window as Window & { SpeechRecognition?: new () => SpeechRec; webkitSpeechRecognition?: new () => SpeechRec })
        .SpeechRecognition ||
      (window as Window & { webkitSpeechRecognition?: new () => SpeechRec }).webkitSpeechRecognition;
    if (!Speech) {
      setError("Voice is not available here. Type the honest line instead.");
      return;
    }
    const recognition = new Speech();
    recognition.onresult = (event) => {
      const text = event.results[0]?.[0]?.transcript;
      if (text) setPattern((current) => `${current} ${text}`.trim());
    };
    recognition.start();
  }

  const back = () => {
    const order: Phase[] = [
      "welcome",
      "r1",
      "r2",
      "r3",
      "r4",
      "r5",
      "r6",
      "r7",
      "r8",
      "follow",
      "summary",
      "focus",
      "word",
      "board",
      "assembled",
      "resolution",
      "chain",
      "funnel",
      "commit",
    ];
    const idx = order.indexOf(phase);
    if (idx > 0) setPhase(order[idx - 1]);
  };

  const continueLabel = useMemo(() => {
    if (phase === "commit") return "Approve my 2027";
    if (phase === "chain" && chainStep >= 6) return "Approve";
    if (phase === "summary") return "These are my focus areas";
    return "Continue";
  }, [phase, chainStep]);

  return (
    <div className={`mx-auto min-h-dvh w-full max-w-[560px] px-5 pb-56 pt-8 ${bg}`}>
      <div className="mb-6 flex items-center gap-3">
        <button
          type="button"
          aria-label="Back"
          className="inline-flex size-11 items-center justify-center rounded-full border border-plum/20"
          onClick={back}
        >
          ←
        </button>
        <div className="flex-1">
          {reflectIndex > 0 ? (
            <>
              <p className={`mb-1 text-xs font-semibold uppercase tracking-[0.12em] ${phase === "r2" ? "text-butter" : "text-ink"}`}>
                Reflect {reflectIndex} of 8
              </p>
              <SunriseProgress value={reflectIndex} total={8} />
            </>
          ) : (
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink">My 2027, with intention</p>
          )}
        </div>
      </div>

      <div className="mb-4 flex items-start gap-3">
        <CoachNiaAvatar size={phase === "welcome" ? 160 : isReflect || phase === "follow" ? 96 : 40} expression={expression} float />
        <ChatBubble from="nia" className={phase === "r2" ? "bg-lilac text-ink" : undefined}>
          {niaLine(phase, tone, followQ, currentFocus?.title)}
        </ChatBubble>
      </div>

      {phase === "welcome" ? (
        <>
          <GuideCard id="reflection" className="mb-6" />
          <Headline as="h2">Not a vision board. An action board.</Headline>
          <p className="mt-3 text-ink/70">We will look at 2026 honestly, then shrink 2027 until a Tuesday can hold it.</p>
          <div className="mt-6 flex flex-wrap gap-2">
            {(["GENTLE", "BESTIE", "FIRM"] as const).map((item) => (
              <Chip key={item} selected={tone === item} onClick={() => setTone(item)}>
                {item === "GENTLE" ? "Gentle" : item === "BESTIE" ? "Bestie" : "Firm"}
              </Chip>
            ))}
          </div>
        </>
      ) : null}

      {phase === "r1" ? (
        <>
          <Headline as="h2">If 2026 was a chapter, what would you title it?</Headline>
          <p className="mt-2 text-sm text-ink/70">How it felt, not just how it went.</p>
          <div className="mt-6 flex flex-wrap gap-2">
            {CHAPTERS.map((item) => (
              <Chip key={item} selected={memory.chapter === item} onClick={() => patchMemory({ chapter: item })}>
                {item}
              </Chip>
            ))}
          </div>
          <div className="mt-4">
            <TextField
              value={customChapter}
              onChange={(event) => {
                setCustomChapter(event.target.value);
                patchMemory({ chapter: event.target.value });
              }}
              placeholder="Or write your own title"
              aria-label="Custom chapter title"
            />
          </div>
          <div className="mt-4">
            <Field id="feeling" label="How did it feel?">
              <TextField
                id="feeling"
                value={memory.feeling ?? ""}
                onChange={(event) => patchMemory({ feeling: event.target.value })}
              />
            </Field>
          </div>
        </>
      ) : null}

      {phase === "r2" ? (
        <>
          <Headline as="h2" className="text-butter">
            Want help remembering?
          </Headline>
          <p className="mt-2 text-sm text-cream/80">Connect your calendar and I&apos;ll spot your year. Skip is fine, no wahala.</p>
          <div className="mt-6 grid gap-3">
            <NiaButton
              variant="butter"
              onClick={async () => {
                // Stub only: counts, never titles, names, or locations.
                const counts = { gym: 42, work_late: 18, travel: 2, rest_blocked: 0 };
                patchMemory({ calendar: counts });
                writeDemo({ reflection: { ...memory, calendar: counts } });
                if (!demo) await saveCalendarCounts(counts).catch(() => undefined);
              }}
            >
              Google calendar, read-only
            </NiaButton>
            <NiaButton
              variant="secondary"
              className="border-cream text-cream"
              onClick={async () => {
                const counts = { gym: 12, work_late: 9, travel: 1, rest_blocked: 0 };
                patchMemory({ calendar: counts });
                if (!demo) await saveCalendarCounts(counts).catch(() => undefined);
              }}
            >
              Apple calendar, read-only
            </NiaButton>
          </div>
          {memory.calendar ? (
            <div className="mt-6 grid grid-cols-2 gap-3">
              {Object.entries(memory.calendar).map(([key, value]) => (
                <div key={key} className="rounded-card bg-cream p-4 text-ink">
                  <p className="text-xs uppercase tracking-[0.12em]">{key.replace("_", " ")}</p>
                  <p className="font-display text-[28px] text-plum">{value}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-6 space-y-3">
              <p className="text-sm text-cream/80">Or pick 3 moments from memory. No photos of other people required.</p>
              {moments.map((moment, index) => (
                <TextField
                  key={index}
                  value={moment}
                  onChange={(event) =>
                    setMoments((current) => current.map((item, i) => (i === index ? event.target.value : item)))
                  }
                  placeholder={`Moment ${index + 1}`}
                />
              ))}
            </div>
          )}
        </>
      ) : null}

      {phase === "r3" ? (
        <>
          <Headline as="h2">What are you proud of that nobody saw?</Headline>
          <div className="mt-6 space-y-3">
            {wins.map((win, index) => (
              <div key={index} className="rounded-card bg-card p-4 shadow-nia">
                <TextField
                  value={win}
                  onChange={(event) => setWins((current) => current.map((item, i) => (i === index ? event.target.value : item)))}
                  placeholder={`Win ${index + 1}`}
                />
              </div>
            ))}
            <div className="rounded-card bg-butter p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.12em]">Quiet win</p>
              <TextField className="mt-2" value={quietWin} onChange={(event) => setQuietWin(event.target.value)} />
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {WIN_PROMPTS.map((item) => (
              <Chip
                key={item}
                onClick={() =>
                  setWins((current) => {
                    const next = [...current];
                    const empty = next.findIndex((value) => !value);
                    if (empty >= 0) next[empty] = item;
                    return next;
                  })
                }
              >
                {item}
              </Chip>
            ))}
          </div>
        </>
      ) : null}

      {phase === "r4" ? (
        <>
          {/* Wheel of Life scoring. Hidden method name: users only see "My 2026 Wheel". */}
          <Headline as="h2">Score the year, slice by slice.</Headline>
          <GuideCard id="wheel" className="mt-4" />
          <div className="mt-6 pb-8">
            <LifeWheel
              scores={wheel}
              labels={wheelLabels}
              tone={tone}
              onScore={(slice, score) =>
                setWheel((current) => {
                  const next = { ...current, [slice]: score };
                  writeDemo({ wheel: next });
                  return next;
                })
              }
              onRename={(slice, label) =>
                setWheelLabels((current) => {
                  const next = { ...current, [slice]: label };
                  writeDemo({ wheelLabels: next });
                  return next;
                })
              }
            />
          </div>
          <Link href="/plan/share" className="mt-4 inline-block text-sm text-plum underline underline-offset-4">
            Share My 2026 Wheel
          </Link>
        </>
      ) : null}

      {phase === "r5" ? (
        <>
          <Headline as="h2">What drained you most, and what got you through it?</Headline>
          <p className="mt-2 text-sm">Pick up to two. This is not therapy.</p>
          <div className="mt-6 flex flex-wrap gap-2">
            {DRAIN_CHIPS.map((item) => (
              <Chip
                key={item}
                selected={drains.includes(item)}
                onClick={() =>
                  setDrains((current) =>
                    current.includes(item) ? current.filter((value) => value !== item) : current.length < 2 ? [...current, item] : current,
                  )
                }
              >
                {item}
              </Chip>
            ))}
          </div>
          <div className="mt-4">
            <TextArea value={through} onChange={(event) => setThrough(event.target.value)} placeholder="What got you through, even a little?" />
          </div>
        </>
      ) : null}

      {phase === "r6" ? (
        <>
          <Headline as="h2">Be honest, what did you keep saying you&apos;d do and didn&apos;t?</Headline>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div>
              <TextArea value={pattern} onChange={(event) => setPattern(event.target.value)} placeholder="The promise that kept slipping" />
              <NiaButton variant="ghost" className="mt-2" onClick={dictatePattern}>
                Say it out loud
              </NiaButton>
            </div>
            <div className="space-y-3">
              <TextField value={energyGiver} onChange={(event) => setEnergyGiver(event.target.value)} placeholder="Energy giver" />
              <TextField value={energyDrain} onChange={(event) => setEnergyDrain(event.target.value)} placeholder="Energy drain" />
              <TextField value={habitHelped} onChange={(event) => setHabitHelped(event.target.value)} placeholder="Habit that helped" />
              <TextField value={habitCost} onChange={(event) => setHabitCost(event.target.value)} placeholder="Habit that cost you" />
            </div>
          </div>
        </>
      ) : null}

      {phase === "r7" ? (
        <>
          <Headline as="h2">Who showed up for you? Who or what are you releasing?</Headline>
          <div className="mt-8 grid grid-cols-2 gap-4">
            <div className="rounded-full bg-card p-6 text-center shadow-nia">
              <p className="font-hand text-[20px] text-plum">showed up</p>
              <TextArea className="mt-3" value={showedUp} onChange={(event) => setShowedUp(event.target.value)} />
            </div>
            <div className="rounded-full bg-butter p-6 text-center shadow-nia">
              <p className="font-hand text-[20px] text-plum">releasing</p>
              <TextArea className="mt-3" value={releasing} onChange={(event) => setReleasing(event.target.value)} />
            </div>
          </div>
        </>
      ) : null}

      {phase === "r8" ? (
        <>
          <Headline as="h2">Leave in 2026. Carry into 2027.</Headline>
          <div className="mt-6 grid grid-cols-2 overflow-hidden rounded-card">
            <div className="bg-plum p-4 text-cream">
              <p className="text-xs uppercase tracking-[0.12em] text-butter">Leave in 2026</p>
              {leave.map((item, index) => (
                <TextField
                  key={index}
                  className="mt-3"
                  value={item}
                  onChange={(event) => setLeave((current) => current.map((value, i) => (i === index ? event.target.value : value)))}
                />
              ))}
            </div>
            <div className="bg-butter p-4">
              <p className="text-xs uppercase tracking-[0.12em] text-plum">Carry into 2027</p>
              {carry.map((item, index) => (
                <TextField
                  key={index}
                  className="mt-3"
                  value={item}
                  onChange={(event) => setCarry((current) => current.map((value, i) => (i === index ? event.target.value : value)))}
                />
              ))}
            </div>
          </div>
          <div className="mt-4">
            <Field id="lesson" label="The lesson">
              <TextArea id="lesson" value={lesson} onChange={(event) => setLesson(event.target.value)} />
            </Field>
          </div>
        </>
      ) : null}

      {phase === "follow" ? (
        <>
          <Headline as="h2">{followQ}</Headline>
          <TextArea className="mt-6" value={followA} onChange={(event) => setFollowA(event.target.value)} />
        </>
      ) : null}

      {phase === "think" ? (
        <div className="rounded-card bg-lilac p-6 text-center">
          <CoachNiaAvatar size={96} expression="thinking" float />
          <p className="mt-4 font-display text-[24px] text-plum">Let me sit with what you said.</p>
        </div>
      ) : null}

      {phase === "summary" && summary ? (
        <div className="rounded-card bg-card p-5 shadow-nia">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-coral">My 2026, honestly</p>
          <Headline as="h2" className="mt-2">
            {String(summary.chapter ?? "")}
          </Headline>
          <TextArea
            className="mt-4"
            value={String(summary.honestLine ?? "")}
            onChange={(event) => setSummary({ ...summary, honestLine: event.target.value })}
          />
          <p className="mt-3 text-sm text-ink/70">{String(summary.lesson ?? "")}</p>
          <Link href="/plan/share" className="mt-4 inline-block text-sm text-plum underline underline-offset-4">
            Share My 2026, honestly
          </Link>
        </div>
      ) : null}

      {phase === "focus" ? (
        <>
          <Headline as="h2">Three places 2027 can tend.</Headline>
          <p className="mt-2 text-sm text-ink/60">From the low slices, the drains, and the pattern. Swap if you want.</p>
          <div className="mt-6 grid gap-3">
            {[...focus, ...fallbackFocus(memory).areas]
              .filter((item, index, list) => list.findIndex((entry) => entry.type === item.type) === index)
              .map((area) => (
                <button
                  key={area.type}
                  type="button"
                  onClick={() => toggleFocus(area)}
                  className={`rounded-card border p-4 text-left ${
                    focus.some((item) => item.type === area.type) ? "border-plum bg-lilac" : "border-border bg-card"
                  }`}
                >
                  <p className="font-display text-[20px] text-plum">{area.title}</p>
                  <p className="mt-1 text-sm text-ink/70">{area.reason}</p>
                </button>
              ))}
          </div>
          {limitNote ? <ChatBubble from="nia">Ah ah, we said 3 ml. Which one can wait?</ChatBubble> : null}
        </>
      ) : null}

      {phase === "word" ? (
        <>
          <Headline as="h2">What is your word for 2027?</Headline>
          <TextField className="mt-6 text-center font-display text-[28px]" value={word} onChange={(event) => setWord(event.target.value)} />
          <div className="mt-4 flex flex-wrap gap-2">
            {wordChoices.map((item) => (
              <Chip key={item} selected={word === item} onClick={() => setWord(item)}>
                {item}
              </Chip>
            ))}
          </div>
        </>
      ) : null}

      {phase === "board" && currentBoard ? (
        <>
          <GuideCard id="board" className="mb-6" />
          <Headline as="h2">
            {pickRole === "OUTCOME" ? "Show me the vision" : "Show me the practice"} for {focusTitle(currentBoard.type)}.
          </Headline>
          <p className="mt-2 text-sm text-ink/60">
            {boardIndex + 1} of {boards.length} · max 6 pictures across the board
          </p>
          <div className="mt-4">
            <Field id="caption" label="What does this mean for you?">
              <TextField id="caption" value={currentBoard.caption ?? ""} onChange={(event) => updateBoard({ caption: event.target.value })} />
            </Field>
          </div>
          <div className="mt-3">
            <Field id="obstacle" label="What usually gets in the way?">
              <TextField
                id="obstacle"
                value={currentBoard.obstacle ?? memory.pattern ?? ""}
                onChange={(event) => updateBoard({ obstacle: event.target.value })}
              />
            </Field>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {FEELINGS.map((item) => (
              <Chip
                key={item}
                selected={currentBoard.feelingChips?.includes(item)}
                onClick={() =>
                  updateBoard({
                    feelingChips: currentBoard.feelingChips?.includes(item)
                      ? currentBoard.feelingChips.filter((value) => value !== item)
                      : [...(currentBoard.feelingChips ?? []), item],
                  })
                }
              >
                {item}
              </Chip>
            ))}
          </div>
          <div className="mt-4 flex gap-2">
            <Chip selected={pickRole === "OUTCOME"} onClick={() => setPickRole("OUTCOME")}>
              Outcome
            </Chip>
            <Chip selected={pickRole === "PROCESS"} onClick={() => setPickRole("PROCESS")}>
              Process
            </Chip>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {stock.map((item) => (
              <button
                key={item.src}
                type="button"
                onClick={() => pickBoardImage(pickRole, item.src, item.caption)}
                className={`overflow-hidden rounded-arch ${
                  currentBoard.outcomeImage === item.src || currentBoard.processImage === item.src ? "ring-[3px] ring-plum" : ""
                }`}
              >
                <Image src={item.src} alt={item.caption} width={240} height={300} className="aspect-[3/4] w-full object-cover" />
                <p className="p-2 font-hand text-[16px] text-plum">{item.caption}</p>
              </button>
            ))}
          </div>
        </>
      ) : null}

      {phase === "assembled" ? (
        <>
          <Headline as="h2">My Action Board</Headline>
          <p className="mt-2 text-center font-display text-[32px] text-plum">{word}</p>
          <div className="mt-6 grid gap-4">
            {boards.map((board) => (
              <article key={board.id} className="rounded-card bg-card p-4 shadow-nia">
                <p className="text-xs uppercase tracking-[0.12em] text-coral">{focusTitle(board.type)}</p>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  {board.outcomeImage ? (
                    <div>
                      <Image src={board.outcomeImage} alt="Outcome" width={200} height={260} className="rounded-arch" />
                      <p className="mt-2 font-hand text-[18px] text-plum">the life</p>
                    </div>
                  ) : null}
                  {board.processImage ? (
                    <div>
                      <Image src={board.processImage} alt="Process" width={200} height={260} className="rounded-arch" />
                      <p className="mt-2 font-hand text-[18px] text-plum">the practice</p>
                    </div>
                  ) : null}
                </div>
                <p className="mt-3 font-hand text-[20px] -rotate-1 text-plum">{board.caption}</p>
              </article>
            ))}
          </div>
        </>
      ) : null}

      {phase === "resolution" ? (
        <>
          {/* Approach goals: rewrite avoidance ("stop", "never") into a practice the user will do. */}
          <Headline as="h2">Write the 2027 promise as something you will do.</Headline>
          <p className="mt-2 text-sm text-ink/60">If it starts with stop or never, I will turn it toward a practice.</p>
          <TextArea className="mt-6" value={resolution} onChange={(event) => setResolution(event.target.value)} />
        </>
      ) : null}

      {phase === "chain" && draft ? (
        <>
          {/* Method stack, hidden in UI: WOOP + 12-week goals + tiny habits + cue + if-then implementation intention. */}
          {chainStep === 0 ? <GuideCard id="chain" className="mb-6" /> : null}
          <Headline as="h2">{focusTitle(draft.focus)} chain</Headline>
          <p className="mt-2 text-sm text-ink/60">One step. You approve every line.</p>
          <div className="mt-6 rounded-card bg-card p-5 shadow-nia">
            {chainStep === 0 ? <ChainField label="Yearly proof" value={draft.yearlyProof} onChange={(value) => setDraft({ ...draft, yearlyProof: value })} /> : null}
            {chainStep === 1 ? <ChainField label="By March" value={draft.twelveWeekGoal} onChange={(value) => setDraft({ ...draft, twelveWeekGoal: value })} /> : null}
            {chainStep === 2 ? <ChainField label="This month" value={draft.monthlyGoal} onChange={(value) => setDraft({ ...draft, monthlyGoal: value })} /> : null}
            {chainStep === 3 ? <ChainField label="Weekly action" value={draft.weeklyAction} onChange={(value) => setDraft({ ...draft, weeklyAction: value })} /> : null}
            {chainStep === 4 ? (
              <>
                <ChainField label="Daily tiny habit" value={draft.dailyTinyHabit} onChange={(value) => setDraft({ ...draft, dailyTinyHabit: value })} />
                <div className="mt-3 flex gap-2">
                  {[2, 10, 25].map((mins) => (
                    <Chip key={mins} selected={draft.tinyMinutes === mins} onClick={() => setDraft({ ...draft, tinyMinutes: mins })}>
                      {mins} min
                    </Chip>
                  ))}
                </div>
              </>
            ) : null}
            {chainStep === 5 ? <ChainField label="Cue" value={draft.cue} onChange={(value) => setDraft({ ...draft, cue: value })} /> : null}
            {chainStep === 6 ? (
              <>
                <ChainField label="Obstacle" value={draft.obstacle} onChange={(value) => setDraft({ ...draft, obstacle: value })} />
                <ChainField label="If this, then that" value={draft.ifThenPlan} onChange={(value) => setDraft({ ...draft, ifThenPlan: value })} />
              </>
            ) : null}
          </div>
          <div className="mt-4">
            <NiaButton
              variant="secondary"
              onClick={async () => {
                const smaller = await coach(
                  "chain",
                  memory,
                  fallbackChain({ area: focusTitle(draft.focus), shrink: true, obstacle: draft.obstacle }),
                  tone,
                  { area: focusTitle(draft.focus), shrink: true, obstacle: draft.obstacle },
                );
                setDraft({ ...draft, dailyTinyHabit: smaller.dailyTinyHabit, tinyMinutes: 2 });
              }}
            >
              Make it smaller
            </NiaButton>
          </div>
        </>
      ) : null}

      {phase === "funnel" ? (
        <>
          <Headline as="h2">From picture to Tuesday.</Headline>
          <div className="mt-6 space-y-2">
            {["Vision", "Yearly", "12-week", "Monthly", "Weekly", "Daily tiny habit", "Cue", "If-then"].map((label) => (
              <button
                key={label}
                type="button"
                onClick={() => setFunnelOpen(label)}
                className={`w-full rounded-card px-4 py-3 text-left ${funnelOpen === label ? "bg-plum text-cream" : "bg-lilac text-ink"}`}
              >
                {label}
                {funnelOpen === label ? (
                  <p className="mt-2 text-sm opacity-90">{funnelCopy(label, chains[0], boards[0], word)}</p>
                ) : null}
              </button>
            ))}
          </div>
        </>
      ) : null}

      {phase === "commit" ? (
        <div className="rounded-card bg-butter p-6">
          <Headline as="h2">Three only.</Headline>
          <p className="mt-3">{word}</p>
          <ul className="mt-4 space-y-2">
            {chains.map((chain) => (
              <li key={chain.focus}>
                {focusTitle(chain.focus)} · {chain.dailyTinyHabit}
              </li>
            ))}
          </ul>
          <p className="mt-4 font-hand text-[20px] text-plum">no 21-day promise. just the next tiny keep.</p>
          <Link href="/plan/share" className="mt-4 inline-block text-sm text-plum underline underline-offset-4">
            Share My 2027 Action Board
          </Link>
        </div>
      ) : null}

      {error ? <p className="mt-4 text-sm text-coral">{error}</p> : null}

      {phase !== "think" ? (
        <div className="fixed inset-x-0 bottom-0 border-t border-border bg-cream p-4">
          <div className="mx-auto flex max-w-[560px] flex-col gap-2">
            <NiaButton className="w-full" loading={busy} onClick={nextReflect}>
              {continueLabel}
            </NiaButton>
            {isReflect || phase === "follow" ? (
              <NiaButton variant="ghost" className="w-full" onClick={skip}>
                Skip
              </NiaButton>
            ) : null}
            {phase === "summary" ? (
              <NiaButton variant="ghost" className="w-full" onClick={() => go("deep")}>
                Optional deep dive
              </NiaButton>
            ) : null}
            {phase === "commit" ? (
              <NiaButton
                variant="secondary"
                className="w-full"
                onClick={() => {
                  setChainIndex(0);
                  setChainStep(4);
                  setPhase("chain");
                }}
              >
                Make it smaller
              </NiaButton>
            ) : null}
          </div>
        </div>
      ) : null}

      {phase === "deep" ? (
        <div className="mt-6 rounded-card bg-lilac p-5">
          <Headline as="h3">Deep dive, only if you want.</Headline>
          <p className="mt-2 text-sm">This never blocks the year. Add one more honest line, then continue.</p>
          <TextArea className="mt-4" value={followA} onChange={(event) => setFollowA(event.target.value)} />
          <NiaButton className="mt-4" onClick={() => go("summary")}>
            Back to the summary
          </NiaButton>
        </div>
      ) : null}
    </div>
  );
}

type SpeechRec = {
  start: () => void;
  onresult: ((event: { results: { [index: number]: { [index: number]: { transcript: string } } } }) => void) | null;
};

function ChainField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="mt-3 block">
      <span className="text-xs font-semibold uppercase tracking-[0.12em]">{label}</span>
      <TextArea className="mt-2" value={value} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}

function niaLine(phase: Phase, tone: Tone, followQ: string, area?: string) {
  if (phase === "welcome") return "Karibu. We will tell the truth about 2026, then make 2027 doable.";
  if (phase === "r1") return "If 2026 was a chapter, what would you title it?";
  if (phase === "r2") return "Want help remembering? Connect your calendar and I'll spot your year. Skip is fine, no wahala.";
  if (phase === "r3") return "What are you proud of that nobody saw?";
  if (phase === "r4") return "Tap a slice. Fill it from the centre. I will react, not judge.";
  if (phase === "r5") return "What drained you most, and what got you through it?";
  if (phase === "r6") return "Be honest, what did you keep saying you'd do and didn't?";
  if (phase === "r7") return "Who showed up for you? Who or what are you releasing?";
  if (phase === "r8") return "Leave two things. Carry two things. Name the lesson.";
  if (phase === "follow") return followQ || "One more honest question.";
  if (phase === "summary") return "This is your year, in your words. Edit anything that is not true.";
  if (phase === "focus") return tone === "FIRM" ? "Three. Not four." : "I picked from the low slices. Swap if I missed.";
  if (phase === "word") return "I have three words. Keep one, or write your own.";
  if (phase === "board") return `For ${area ?? "this area"}, one picture of the life, one of the practice.`;
  if (phase === "assembled") return "This is an action board. The pictures have jobs now.";
  if (phase === "resolution") return "Say it as a practice, not a punishment.";
  if (phase === "chain") return "I will suggest. You approve. We can always make it smaller.";
  if (phase === "funnel") return "Tap each layer. Daily still points back to the picture.";
  if (phase === "commit") return "Approve my 2027, or make it smaller. Three only.";
  return "One question. Then we keep moving.";
}

function funnelCopy(label: string, chain?: DemoChain, board?: DemoBoard, word?: string) {
  if (!chain) return "Your chain will land here.";
  if (label === "Vision") return board?.caption || chain.visionCaption;
  if (label === "Yearly") return chain.yearlyProof;
  if (label === "12-week") return chain.twelveWeekGoal;
  if (label === "Monthly") return chain.monthlyGoal;
  if (label === "Weekly") return chain.weeklyAction;
  if (label === "Daily tiny habit") return chain.dailyTinyHabit;
  if (label === "Cue") return chain.cue;
  return `${chain.ifThenPlan} · ${word ?? ""}`;
}
