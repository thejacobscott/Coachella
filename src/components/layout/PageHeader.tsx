import { Reveal } from "@/components/ui/motion";

export function PageHeader({
  title,
  eyebrow,
  description,
  action,
}: {
  title: string;
  eyebrow?: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <Reveal>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          {eyebrow && (
            <div className="mb-1 text-xs font-semibold uppercase tracking-[0.2em] text-amber-300/80">
              {eyebrow}
            </div>
          )}
          <h1 className="font-display text-3xl font-bold leading-tight sm:text-4xl">
            {title}
          </h1>
          {description && (
            <p className="mt-1.5 max-w-2xl text-sm text-sand-300/80">
              {description}
            </p>
          )}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
    </Reveal>
  );
}
