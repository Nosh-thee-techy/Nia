import { cn } from "@/lib/utils";

export function Headline({
  as: Tag = "h1",
  children,
  className,
}: {
  as?: "h1" | "h2" | "h3";
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Tag
      className={cn(
        "font-display text-plum",
        Tag === "h1" && "text-[40px] leading-[44px] md:text-[64px] md:leading-[68px]",
        Tag === "h2" && "text-[28px] leading-[34px]",
        Tag === "h3" && "text-[20px] leading-[26px]",
        className,
      )}
    >
      {children}
    </Tag>
  );
}

export function ItalicWord({ children }: { children: React.ReactNode }) {
  return (
    <em className="relative italic not-italic [font-style:italic]">
      <span className="relative z-10">{children}</span>
      <span
        aria-hidden="true"
        className="absolute inset-x-0 bottom-[-2px] h-[6px] bg-butter"
      />
    </em>
  );
}
