"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Chip } from "@/components/nia/chip";
import { GuideCard } from "@/components/nia/guide-card";
import { Headline, ItalicWord } from "@/components/nia/headline";
import { NiaButton } from "@/components/nia/button";
import { focusTitle } from "@/lib/focus";
import { useDemoState } from "@/lib/use-demo";
import { cn } from "@/lib/utils";

type Board = {
  id: string;
  type: string;
  outcomeImage?: string | null;
  processImage?: string | null;
  caption?: string | null;
  items: { id: string; imageUrl: string; caption: string }[];
};

type Chain = {
  focus: string;
  visionCaption: string;
  yearlyProof: string;
  twelveWeekGoal: string;
  monthlyGoal: string;
  weeklyAction: string;
  dailyTinyHabit: string;
  cue: string;
  ifThenPlan: string;
  visionImage?: string | null;
};

const LAYERS = ["Yearly", "12-week", "Monthly", "Weekly", "Daily"] as const;
const FUNNEL = [
  "Vision",
  "Yearly",
  "12-week",
  "Monthly",
  "Weekly",
  "Daily tiny habit",
  "Cue",
  "If-then",
] as const;

type Zoom = (typeof LAYERS)[number];
type FunnelStep = (typeof FUNNEL)[number];

function zoomToFunnel(zoom: Zoom): FunnelStep {
  if (zoom === "Daily") return "Daily tiny habit";
  return zoom;
}

function funnelToZoom(step: FunnelStep): Zoom | null {
  if (step === "Daily tiny habit") return "Daily";
  if (step === "Yearly" || step === "12-week" || step === "Monthly" || step === "Weekly") return step;
  return null;
}

function layerCopy(zoom: Zoom, chain: Chain) {
  if (zoom === "Yearly") return chain.yearlyProof;
  if (zoom === "12-week") return chain.twelveWeekGoal;
  if (zoom === "Monthly") return chain.monthlyGoal;
  if (zoom === "Weekly") return chain.weeklyAction;
  return chain.dailyTinyHabit;
}

function funnelCopy(step: FunnelStep, chain: Chain, visionCaption: string) {
  if (step === "Vision") return visionCaption || chain.visionCaption;
  if (step === "Yearly") return chain.yearlyProof;
  if (step === "12-week") return chain.twelveWeekGoal;
  if (step === "Monthly") return chain.monthlyGoal;
  if (step === "Weekly") return chain.weeklyAction;
  if (step === "Daily tiny habit") return chain.dailyTinyHabit;
  if (step === "Cue") return chain.cue;
  return chain.ifThenPlan;
}

function visionFor(chain: Chain, boards: Board[]) {
  if (chain.visionImage) return chain.visionImage;
  const board = boards.find((item) => item.type === chain.focus);
  return board?.outcomeImage || board?.items[0]?.imageUrl || null;
}

function captionFor(chain: Chain, boards: Board[]) {
  if (chain.visionCaption) return chain.visionCaption;
  const board = boards.find((item) => item.type === chain.focus);
  return board?.caption || board?.items[0]?.caption || "";
}

export function PlanClient({
  live,
  boards,
  chains,
  wordOfYear,
}: {
  live: boolean;
  boards: Board[];
  chains: Chain[];
  wordOfYear: string | null;
}) {
  const demo = useDemoState();
  const visibleBoards = live
    ? boards
    : demo.boards.length
      ? demo.boards
      : boards;
  const visibleChains = live ? chains : demo.chains;
  const word = live ? wordOfYear : demo.wordOfYear;
  const [zoom, setZoom] = useState<Zoom>("Yearly");
  const [mode, setMode] = useState<"vision" | "board">("board");
  const [openFocus, setOpenFocus] = useState<string | null>(null);
  const [funnelStep, setFunnelStep] = useState<FunnelStep>("Yearly");

  const openChain = visibleChains.find((chain) => chain.focus === openFocus) ?? null;
  const funnelIndex = FUNNEL.indexOf(funnelStep);

  useEffect(() => {
    if (!openFocus) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpenFocus(null);
        return;
      }
      if (event.key === "ArrowUp" || event.key === "ArrowDown") {
        event.preventDefault();
        const delta = event.key === "ArrowUp" ? -1 : 1;
        const nextIndex = Math.min(FUNNEL.length - 1, Math.max(0, FUNNEL.indexOf(funnelStep) + delta));
        const next = FUNNEL[nextIndex];
        setFunnelStep(next);
        const mapped = funnelToZoom(next);
        if (mapped) setZoom(mapped);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openFocus, funnelStep]);

  function openChainFor(focus: string) {
    setOpenFocus(focus);
    setFunnelStep(zoomToFunnel(zoom));
  }

  function chooseZoom(layer: Zoom) {
    setZoom(layer);
    if (openFocus) setFunnelStep(zoomToFunnel(layer));
  }

  function moveFunnel(delta: number) {
    const nextIndex = Math.min(FUNNEL.length - 1, Math.max(0, funnelIndex + delta));
    const next = FUNNEL[nextIndex];
    setFunnelStep(next);
    const mapped = funnelToZoom(next);
    if (mapped) setZoom(mapped);
  }

  return (
    <div className="pb-16">
      <Headline as="h2">
        My <ItalicWord>Action Board</ItalicWord>
      </Headline>
      <GuideCard id="plan" className="mt-6" />
      <p className="mt-2 font-hand text-[22px] text-plum">{word || "Becoming"}</p>
      <div className="mt-4 flex gap-2">
        <Chip selected={mode === "vision"} onClick={() => setMode("vision")}>
          Show me the vision
        </Chip>
        <Chip selected={mode === "board"} onClick={() => setMode("board")}>
          My Action Board
        </Chip>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {visibleBoards.map((board) => (
          <article key={board.id} className="rounded-card bg-card p-4 shadow-nia">
            <p className="text-xs uppercase tracking-[0.12em] text-coral">{focusTitle(board.type)}</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {(board.outcomeImage || board.items[0]?.imageUrl) && (
                <Image
                  src={board.outcomeImage || board.items[0].imageUrl}
                  alt="Outcome"
                  width={180}
                  height={240}
                  className="rounded-arch"
                />
              )}
              {mode === "board" && (board.processImage || board.items[1]?.imageUrl) ? (
                <Image
                  src={board.processImage || board.items[1].imageUrl}
                  alt="Process"
                  width={180}
                  height={240}
                  className="rounded-arch"
                />
              ) : null}
            </div>
            <p className="mt-3 font-hand text-[18px] -rotate-1 text-plum">{board.caption || board.items[0]?.caption}</p>
          </article>
        ))}
      </div>

      <div className="mt-10">
        <Headline as="h3">Three chains</Headline>
        <div className="mt-3 flex flex-wrap gap-2">
          {LAYERS.map((layer) => (
            <Chip key={layer} selected={zoom === layer} onClick={() => chooseZoom(layer)}>
              {layer}
            </Chip>
          ))}
        </div>

        {openChain ? (
          <section className="mt-4 rounded-card border border-plum/20 bg-card p-4 shadow-nia" aria-live="polite">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-[0.12em] text-coral">{focusTitle(openChain.focus)}</p>
                <Headline as="h3" className="mt-1">
                  {focusTitle(openChain.focus)} chain
                </Headline>
              </div>
              <NiaButton variant="secondary" size="small" onClick={() => setOpenFocus(null)}>
                Back to chains
              </NiaButton>
            </div>

            {visionFor(openChain, visibleBoards) ? (
              <Image
                src={visionFor(openChain, visibleBoards)!}
                alt={captionFor(openChain, visibleBoards) || `${focusTitle(openChain.focus)} vision`}
                width={240}
                height={300}
                className="mx-auto mt-4 rounded-arch"
              />
            ) : null}
            <p className="mt-3 text-center font-hand text-[20px] text-plum">
              {captionFor(openChain, visibleBoards) || openChain.visionCaption}
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              <NiaButton
                variant="secondary"
                size="small"
                onClick={() => moveFunnel(-1)}
                disabled={funnelIndex <= 0}
              >
                Up the funnel
              </NiaButton>
              <NiaButton
                variant="secondary"
                size="small"
                onClick={() => moveFunnel(1)}
                disabled={funnelIndex >= FUNNEL.length - 1}
              >
                Down the funnel
              </NiaButton>
            </div>

            <ol className="mt-4 space-y-2">
              {FUNNEL.map((step) => {
                const selected = funnelStep === step;
                return (
                  <li key={step}>
                    <button
                      type="button"
                      aria-current={selected ? "step" : undefined}
                      onClick={() => {
                        setFunnelStep(step);
                        const mapped = funnelToZoom(step);
                        if (mapped) setZoom(mapped);
                      }}
                      className={cn(
                        "w-full rounded-card px-4 py-3 text-left transition duration-[180ms] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-plum",
                        selected ? "bg-plum text-cream" : "bg-lilac text-ink hover:bg-butter",
                      )}
                    >
                      <span className="text-xs uppercase tracking-[0.12em] opacity-80">{step}</span>
                      <p className={cn("mt-1 text-sm leading-6", selected ? "text-cream" : "text-ink")}>
                        {funnelCopy(step, openChain, captionFor(openChain, visibleBoards))}
                      </p>
                    </button>
                  </li>
                );
              })}
            </ol>
          </section>
        ) : (
          <div className="mt-4 space-y-3">
            {visibleChains.map((chain) => (
              <button
                key={chain.focus}
                type="button"
                onClick={() => openChainFor(chain.focus)}
                aria-label={`Open ${focusTitle(chain.focus)} chain`}
                className="w-full rounded-card border border-border bg-card p-4 text-left shadow-nia transition duration-[180ms] hover:-translate-y-0.5 hover:border-plum/40 hover:bg-lilac/40 active:scale-[0.99] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-plum"
              >
                <p className="text-xs uppercase tracking-[0.12em] text-coral">{focusTitle(chain.focus)}</p>
                <p className="mt-2 font-display text-[22px] text-plum">{layerCopy(zoom, chain)}</p>
                <p className="mt-2 text-sm text-ink/60">
                  {chain.cue} · {chain.ifThenPlan}
                </p>
                <p className="mt-3 text-xs text-plum">Press to open this chain</p>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
