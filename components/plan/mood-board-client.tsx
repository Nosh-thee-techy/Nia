"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Upload } from "lucide-react";
import { Chip } from "@/components/nia/chip";
import { EmptyState } from "@/components/nia/empty-state";
import { Field, TextField } from "@/components/nia/fields";
import { Headline, ItalicWord } from "@/components/nia/headline";
import { MoodBoardItem } from "@/components/nia/mood-board-item";
import { NiaButton } from "@/components/nia/button";
import { Toast } from "@/components/nia/toast";
import { addStockItem, deleteItem, updateCaption, uploadItem } from "@/app/actions/mood-board";
import { stockImages } from "@/lib/stock";
import { writeDemo } from "@/lib/demo-store";
import { useDemoState } from "@/lib/use-demo";

type Board = {
  id: string;
  type: string;
  items: { id: string; imageUrl: string; caption: string }[];
};

export function MoodBoardClient({ live, boards }: { live: boolean; boards: Board[] }) {
  const router = useRouter();
  const [active, setActive] = useState(boards[0]?.id ?? "");
  const [selected, setSelected] = useState<string | null>(null);
  const [caption, setCaption] = useState("");
  const [toast, setToast] = useState("");
  const [progress, setProgress] = useState(0);
  const demo = useDemoState();
  const seededBoards =
    demo.boards.length > 0
      ? demo.boards
      : (demo.areas.length ? demo.areas : ["BODY"]).map((type) => ({
          id: `demo-${type.toLowerCase()}`,
          type,
          items:
            boards.find((item) => item.type === type)?.items ??
            (stockImages[type] ?? []).slice(0, 1).map((item, index) => ({
              id: `seed-${type.toLowerCase()}-${index}`,
              imageUrl: item.src,
              caption: item.caption,
            })),
        }));
  const visibleBoards = live ? boards : seededBoards;
  const board = visibleBoards.find((item) => item.id === active) ?? visibleBoards[0];
  const ready = visibleBoards.length > 0 && visibleBoards.every((item) => item.items.length > 0);
  const stock = useMemo(() => stockImages[board?.type ?? "BODY"] ?? [], [board]);

  function persist(next: Board[]) {
    writeDemo({ boards: next });
  }

  async function addStock(src: string, nextCaption: string) {
    if (!board) return;
    if (!live) {
      persist(
        visibleBoards.map((item) =>
          item.id === board.id
            ? {
                ...item,
                items: [
                  ...item.items,
                  { id: `${src}-${item.items.length}`, imageUrl: src, caption: nextCaption },
                ],
              }
            : item,
        ),
      );
      return;
    }
    const result = await addStockItem({
      focusAreaId: board.id,
      imageUrl: src,
      caption: nextCaption,
      tags: [board.type],
    });
    if (!result.ok) setToast(result.error);
    else router.refresh();
  }

  async function onUpload(file: File) {
    if (!board) return;
    if (!live) {
      const url = URL.createObjectURL(file);
      persist(
        visibleBoards.map((item) =>
          item.id === board.id
            ? {
                ...item,
                items: [...item.items, { id: url, imageUrl: url, caption: file.name }],
              }
            : item,
        ),
      );
      return;
    }
    setProgress(30);
    const form = new FormData();
    form.set("focusAreaId", board.id);
    form.set("file", file);
    const result = await uploadItem(form);
    setProgress(100);
    if (!result.ok) setToast(result.error);
    else router.refresh();
    setTimeout(() => setProgress(0), 600);
  }

  return (
    <div className="pb-28">
      <Headline as="h2">
        Show me the <ItalicWord>vision</ItalicWord>.
      </Headline>
      <p className="mt-3 max-w-[640px] text-ink/70">Pick images that feel like the year you want to practice.</p>
      <div className="mt-6 flex gap-2 overflow-x-auto pb-1">
        {visibleBoards.map((item) => (
          <Chip key={item.id} selected={item.id === board?.id} onClick={() => setActive(item.id)}>
            {item.type.toLowerCase()}
          </Chip>
        ))}
      </div>

      {!board || board.items.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            note="start with one picture"
            line="Add a stock image or upload one that feels like you."
            action="Use a stock image"
            onAction={() => stock[0] && addStock(stock[0].src, stock[0].caption)}
          />
        </div>
      ) : (
        <div className="mt-8 columns-2 gap-4 md:columns-3">
          {board.items.map((item) => (
            <MoodBoardItem
              key={item.id}
              src={item.imageUrl}
              caption={item.caption}
              selected={selected === item.id}
              onSelect={() => {
                setSelected(item.id);
                setCaption(item.caption);
              }}
            />
          ))}
        </div>
      )}

      <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
        {stock.map((item) => (
          <button key={item.src} type="button" onClick={() => addStock(item.src, item.caption)}>
            <MoodBoardItem src={item.src} caption={item.caption} />
          </button>
        ))}
      </div>

      <label className="mt-4 inline-flex h-11 cursor-pointer items-center gap-2 rounded-pill border-[1.5px] border-plum px-4 text-sm font-semibold text-plum">
        <Upload className="size-5" strokeWidth={1.8} />
        Upload
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="sr-only"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void onUpload(file);
          }}
        />
      </label>
      {progress > 0 ? (
        <div className="mt-3 h-2 rounded-pill bg-lilac">
          <div className="h-full rounded-pill bg-plum" style={{ width: `${progress}%` }} />
        </div>
      ) : null}

      {selected ? (
        <div className="mt-6">
          <Field id="caption" label="What does this mean for you?">
            <TextField id="caption" value={caption} onChange={(event) => setCaption(event.target.value)} />
          </Field>
          <div className="mt-3 flex gap-3">
            <NiaButton
              size="small"
              onClick={async () => {
                if (!live) {
                  persist(
                    visibleBoards.map((item) =>
                      item.id === board?.id
                        ? {
                            ...item,
                            items: item.items.map((entry) =>
                              entry.id === selected ? { ...entry, caption } : entry,
                            ),
                          }
                        : item,
                    ),
                  );
                  return;
                }
                const result = await updateCaption({ itemId: selected, caption });
                if (!result.ok) setToast(result.error);
                else router.refresh();
              }}
            >
              Save caption
            </NiaButton>
            <NiaButton
              variant="destructive"
              onClick={async () => {
                if (!live) {
                  persist(
                    visibleBoards.map((item) =>
                      item.id === board?.id
                        ? { ...item, items: item.items.filter((entry) => entry.id !== selected) }
                        : item,
                    ),
                  );
                  setSelected(null);
                  return;
                }
                const result = await deleteItem(selected);
                if (!result.ok) setToast(result.error);
                else {
                  setSelected(null);
                  router.refresh();
                }
              }}
            >
              Remove
            </NiaButton>
          </div>
        </div>
      ) : null}

      <div className="fixed inset-x-0 bottom-[72px] border-t border-border bg-cream/95 p-4 lg:bottom-0 lg:left-[240px]">
        <div className="mx-auto flex max-w-[1120px] gap-3">
          <NiaButton className="flex-1" disabled={!ready} onClick={() => router.push("/plan/goals")}>
            This is my vision
          </NiaButton>
          <NiaButton variant="ghost" onClick={() => router.push("/plan/goals")}>
            Skip
          </NiaButton>
        </div>
      </div>
      {toast ? <Toast message={toast} tone="coral" onRetry={() => setToast("")} /> : null}
    </div>
  );
}
