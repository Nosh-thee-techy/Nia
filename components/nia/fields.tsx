import { cn } from "@/lib/utils";

export function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label htmlFor={id} className="block">
      <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.12em] text-ink">
        {label}
      </span>
      {children}
      {error ? <span className="mt-1 block text-sm text-coral">{error}</span> : null}
    </label>
  );
}

export const fieldClass =
  "h-[52px] w-full rounded-input border border-plum/20 bg-card px-4 text-base text-ink outline-none focus:border-2 focus:border-plum focus:ring-4 focus:ring-lilac disabled:bg-lilac/50";

export function TextField(
  props: React.InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean },
) {
  const { invalid, className, ...rest } = props;
  return <input className={cn(fieldClass, invalid && "border-coral", className)} {...rest} />;
}

export function TextArea(
  props: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { invalid?: boolean },
) {
  const { invalid, className, ...rest } = props;
  return (
    <textarea
      className={cn(fieldClass, "h-auto min-h-[120px] py-3", invalid && "border-coral", className)}
      {...rest}
    />
  );
}
