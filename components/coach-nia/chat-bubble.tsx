import { cn } from "@/lib/utils";

type ChatBubbleProps = {
  from: "nia" | "user";
  children: React.ReactNode;
  className?: string;
};

export function ChatBubble({ from, children, className }: ChatBubbleProps) {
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
      {children}
    </div>
  );
}
