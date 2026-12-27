import { CoachNiaAvatar } from "@/components/coach-nia/avatar";
import { NiaButton } from "@/components/nia/button";

export function EmptyState({
  note,
  line,
  action,
  onAction,
}: {
  note: string;
  line: string;
  action: string;
  onAction?: () => void;
}) {
  return (
    <div className="rounded-arch border border-lilac bg-card px-6 py-10 text-center shadow-nia">
      <div className="mx-auto mb-4 flex justify-center">
        <CoachNiaAvatar size={56} />
      </div>
      <p className="font-hand text-[20px] -rotate-2 text-plum">{note}</p>
      <p className="mx-auto mt-3 max-w-[640px] text-ink/70">{line}</p>
      <div className="mt-6">
        <NiaButton onClick={onAction}>{action}</NiaButton>
      </div>
    </div>
  );
}
