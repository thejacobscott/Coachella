import { ImageIcon } from "lucide-react";

const GRADS: Record<string, string> = {
  amber: "from-amber-300 via-terracotta-400 to-rose-500",
  rose: "from-rose-300 via-rose-500 to-night-600",
  sage: "from-sage-300 via-sage-500 to-night-700",
  terracotta: "from-terracotta-300 via-terracotta-500 to-night-700",
  night: "from-night-400 via-night-700 to-night-950",
};

/**
 * Renders a listing "photo". Real photos (https URLs) render as images. Demo
 * placeholders use "grad:<tone>" hints rendered as gradient tiles — we never
 * fabricate or hotlink scraped imagery.
 */
export function PhotoTile({
  photo,
  className = "",
}: {
  photo?: string;
  className?: string;
}) {
  if (photo && photo.startsWith("http")) {
    // eslint-disable-next-line @next/next/no-img-element
    return (
      <img
        src={photo}
        alt=""
        className={`h-full w-full object-cover ${className}`}
      />
    );
  }
  const tone = photo?.startsWith("grad:") ? photo.slice(5) : "night";
  const grad = GRADS[tone] ?? GRADS.night;
  return (
    <div
      className={`flex h-full w-full items-center justify-center bg-gradient-to-br ${grad} ${className}`}
    >
      <ImageIcon className="h-6 w-6 text-white/40" />
    </div>
  );
}
