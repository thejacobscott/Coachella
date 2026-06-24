import { cn } from "@/lib/utils/cn";
import { initials } from "@/lib/utils/format";

const GRADIENTS = [
  "from-amber-400 to-terracotta-500",
  "from-rose-400 to-night-500",
  "from-sage-400 to-night-600",
  "from-terracotta-400 to-rose-500",
  "from-amber-300 to-sage-500",
  "from-night-400 to-rose-400",
];

function hashIndex(s: string, mod: number) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h % mod;
}

const sizeMap = {
  xs: "h-6 w-6 text-[10px]",
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-14 w-14 text-lg",
};

export function Avatar({
  name,
  url,
  size = "md",
  className,
}: {
  name: string;
  url?: string | null;
  size?: keyof typeof sizeMap;
  className?: string;
}) {
  const grad = GRADIENTS[hashIndex(name, GRADIENTS.length)];
  return (
    <div
      className={cn(
        "relative inline-flex items-center justify-center rounded-full font-semibold text-night-950 ring-2 ring-white/10 shrink-0",
        `bg-gradient-to-br ${grad}`,
        sizeMap[size],
        className
      )}
      title={name}
    >
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={url}
          alt={name}
          className="h-full w-full rounded-full object-cover"
        />
      ) : (
        <span>{initials(name)}</span>
      )}
    </div>
  );
}

export function AvatarStack({
  people,
  max = 5,
  size = "sm",
}: {
  people: { name: string; url?: string | null }[];
  max?: number;
  size?: keyof typeof sizeMap;
}) {
  const shown = people.slice(0, max);
  const extra = people.length - shown.length;
  return (
    <div className="flex items-center -space-x-2">
      {shown.map((p, i) => (
        <Avatar key={i} name={p.name} url={p.url} size={size} />
      ))}
      {extra > 0 && (
        <div
          className={cn(
            "inline-flex items-center justify-center rounded-full bg-white/10 text-sand-100 ring-2 ring-white/10 font-medium",
            sizeMap[size]
          )}
        >
          +{extra}
        </div>
      )}
    </div>
  );
}
