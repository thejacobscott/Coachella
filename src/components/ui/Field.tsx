import { cn } from "@/lib/utils/cn";

const inputBase =
  "w-full rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5 text-sm text-sand-50 placeholder:text-sand-400/50 focus:outline-none focus:ring-2 focus:ring-amber-400/60 focus:border-transparent transition";

export function Label({
  children,
  htmlFor,
  hint,
}: {
  children: React.ReactNode;
  htmlFor?: string;
  hint?: string;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className="block text-xs font-semibold uppercase tracking-wide text-sand-300/80 mb-1.5"
    >
      {children}
      {hint && (
        <span className="ml-2 normal-case font-normal text-sand-400/60">
          {hint}
        </span>
      )}
    </label>
  );
}

export function Field({
  label,
  hint,
  children,
  className,
}: {
  label?: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      {label && <Label hint={hint}>{label}</Label>}
      {children}
    </div>
  );
}

export const Input = (
  props: React.InputHTMLAttributes<HTMLInputElement>
) => <input {...props} className={cn(inputBase, props.className)} />;

export const Textarea = (
  props: React.TextareaHTMLAttributes<HTMLTextAreaElement>
) => (
  <textarea
    {...props}
    className={cn(inputBase, "min-h-[80px] resize-y", props.className)}
  />
);

export const Select = (
  props: React.SelectHTMLAttributes<HTMLSelectElement>
) => (
  <select
    {...props}
    className={cn(inputBase, "appearance-none pr-9 cursor-pointer", props.className)}
  />
);

export function Checkbox({
  label,
  checked,
  onChange,
  tone,
}: {
  label: React.ReactNode;
  checked: boolean;
  onChange: (v: boolean) => void;
  tone?: "danger";
}) {
  return (
    <label className="flex items-start gap-2.5 cursor-pointer group select-none">
      <span
        className={cn(
          "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition",
          checked
            ? tone === "danger"
              ? "bg-terracotta-600 border-terracotta-500"
              : "bg-amber-400 border-amber-400"
            : "bg-white/5 border-white/20 group-hover:border-white/40"
        )}
      >
        {checked && (
          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 text-night-950" fill="none" stroke="currentColor" strokeWidth={3}>
            <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </span>
      <input
        type="checkbox"
        className="sr-only"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span className="text-sm text-sand-100 leading-snug">{label}</span>
    </label>
  );
}
