import { cn } from "@/lib/utils/cn";

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center text-center py-12 px-6 rounded-3xl border border-dashed border-white/10 bg-white/[0.02]",
        className
      )}
    >
      {icon && (
        <div className="mb-4 text-amber-400/80 [&>svg]:h-10 [&>svg]:w-10">
          {icon}
        </div>
      )}
      <h3 className="font-display text-lg font-semibold text-sand-100">
        {title}
      </h3>
      {description && (
        <p className="mt-1.5 text-sm text-sand-300/70 max-w-sm">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
