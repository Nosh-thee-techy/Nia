import { cn } from "@/lib/utils";

type CoachNiaAvatarProps = {
  size?: 40 | 56 | 96 | 160;
  className?: string;
};

export function CoachNiaAvatar({ size = 56, className }: CoachNiaAvatarProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center justify-center rounded-full bg-plum text-cream ring-[3px] ring-butter",
        className,
      )}
      style={{ width: size, height: size }}
      aria-label="Coach Nia"
    >
      <span className="font-display text-lg leading-none">N</span>
    </div>
  );
}
