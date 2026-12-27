import { cn } from "@/lib/utils";

export function ChatBubble({
  from,
  children,
  typing = false,
  className,
}: {
  from: "nia" | "user";
  children?: React.ReactNode;
  typing?: boolean;
  className?: string;
}) {
  const isNia = from === "nia";
  return (
    <div
      className={cn(
        "max-w-[85%] p-4 text-base leading-6",
        isNia
          ? "rounded-[20px_20px_20px_6px] bg-lilac text-ink"
          : "ml-auto rounded-[20px_20px_6px_20px] bg-plum text-cream",
        className,
      )}
    >
      {typing ? (
        <span className="flex gap-1" aria-label="Coach Nia is typing">
          <span className="size-2 animate-pulse rounded-full bg-plum" />
          <span className="size-2 animate-pulse rounded-full bg-plum [animation-delay:120ms]" />
          <span className="size-2 animate-pulse rounded-full bg-plum [animation-delay:240ms]" />
        </span>
      ) : (
        children
      )}
    </div>
  );
}
