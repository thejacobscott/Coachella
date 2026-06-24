"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

export function ThemeToggle() {
  const [day, setDay] = useState(false);

  useEffect(() => {
    setDay(document.documentElement.classList.contains("day"));
  }, []);

  function toggle() {
    const next = !day;
    setDay(next);
    document.documentElement.classList.toggle("day", next);
    try {
      localStorage.setItem("oasis-theme", next ? "day" : "night");
    } catch {}
  }

  return (
    <button
      onClick={toggle}
      className="rounded-full p-2 text-sand-200 hover:bg-white/10 hover:text-amber-300 transition-colors"
      aria-label={day ? "Switch to night mode" : "Switch to day mode"}
      title={day ? "Night mode" : "Day mode"}
    >
      {day ? <Moon size={18} /> : <Sun size={18} />}
    </button>
  );
}
