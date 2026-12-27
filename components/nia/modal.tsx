"use client";

import { NiaButton } from "@/components/nia/button";

export function Modal({
  title,
  children,
  confirmLabel,
  onConfirm,
  onCancel,
  confirmDisabled,
}: {
  title: string;
  children: React.ReactNode;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  confirmDisabled?: boolean;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/30 p-4 md:items-center">
      <div className="w-full max-w-[520px] rounded-[24px] bg-cream p-6 shadow-nia">
        <h2 className="font-display text-[28px] leading-[34px] text-plum">{title}</h2>
        <div className="mt-4">{children}</div>
        <div className="mt-6 flex flex-col gap-3">
          <NiaButton onClick={onConfirm} disabled={confirmDisabled}>
            {confirmLabel}
          </NiaButton>
          <NiaButton variant="ghost" onClick={onCancel}>
            Cancel
          </NiaButton>
        </div>
      </div>
    </div>
  );
}
