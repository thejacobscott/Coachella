"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { useStore } from "@/lib/store/store";
import { Trash2, Plus } from "lucide-react";
import type { Artist, FestivalDay } from "@/lib/types";
import { DAY_LABEL, prettyTime } from "@/lib/utils/format";

export function LineupEditor({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const artists = useStore((s) => s.artists);
  const addArtist = useStore((s) => s.addArtist);
  const updateArtist = useStore((s) => s.updateArtist);
  const removeArtist = useStore((s) => s.removeArtist);
  const importArtists = useStore((s) => s.importArtists);

  const [tab, setTab] = useState<"add" | "import" | "manage">("add");
  const [form, setForm] = useState({
    name: "",
    stage: "Coachella",
    day: "fri" as FestivalDay,
    start_time: "20:00",
    end_time: "20:45",
  });
  const [csv, setCsv] = useState("");
  const [importMsg, setImportMsg] = useState("");

  function add() {
    if (!form.name.trim()) return;
    addArtist(form);
    setForm((f) => ({ ...f, name: "" }));
  }

  function doImport() {
    // Format per line: Name, Stage, day(fri/sat/sun), start(HH:MM), end(HH:MM)
    const rows = csv
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean)
      .map((line) => {
        const [name, stage, day, start, end] = line
          .split(/[,\t]/)
          .map((x) => x.trim());
        return {
          name,
          stage: stage || "Coachella",
          day: (["fri", "sat", "sun"].includes(day) ? day : "fri") as FestivalDay,
          start_time: start || "20:00",
          end_time: end || "20:45",
        };
      });
    const n = importArtists(rows);
    setImportMsg(`Imported ${n} set${n === 1 ? "" : "s"}.`);
    setCsv("");
    setTimeout(() => setImportMsg(""), 4000);
  }

  return (
    <Modal open={open} onClose={onClose} title="Edit lineup" size="lg">
      <div className="mb-4 flex gap-1 rounded-xl bg-white/5 p-1">
        {(["add", "import", "manage"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 rounded-lg px-3 py-2 text-sm font-medium capitalize transition ${
              tab === t ? "bg-white/15 text-sand-50" : "text-sand-300 hover:text-sand-100"
            }`}
          >
            {t === "add" ? "Add set" : t === "import" ? "Paste / CSV" : `Manage (${artists.length})`}
          </button>
        ))}
      </div>

      {tab === "add" && (
        <div className="space-y-4">
          <Field label="Artist / set name">
            <Input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Midnight Oasis"
              onKeyDown={(e) => e.key === "Enter" && add()}
            />
          </Field>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Field label="Stage">
              <Input
                value={form.stage}
                onChange={(e) => setForm({ ...form, stage: e.target.value })}
              />
            </Field>
            <Field label="Day">
              <Select
                value={form.day}
                onChange={(e) =>
                  setForm({ ...form, day: e.target.value as FestivalDay })
                }
              >
                <option value="fri">Friday</option>
                <option value="sat">Saturday</option>
                <option value="sun">Sunday</option>
              </Select>
            </Field>
            <Field label="Start">
              <Input
                type="time"
                value={form.start_time}
                onChange={(e) => setForm({ ...form, start_time: e.target.value })}
              />
            </Field>
            <Field label="End">
              <Input
                type="time"
                value={form.end_time}
                onChange={(e) => setForm({ ...form, end_time: e.target.value })}
              />
            </Field>
          </div>
          <Button onClick={add} className="w-full">
            <Plus size={16} /> Add to lineup
          </Button>
        </div>
      )}

      {tab === "import" && (
        <div className="space-y-3">
          <p className="text-sm text-sand-300/80">
            One set per line:{" "}
            <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs">
              Name, Stage, day, start, end
            </code>{" "}
            — day is fri/sat/sun, times are 24h HH:MM.
          </p>
          <Textarea
            value={csv}
            rows={8}
            onChange={(e) => setCsv(e.target.value)}
            placeholder={"Midnight Oasis, Coachella, fri, 21:00, 22:00\nPaloma, Mojave, sat, 18:45, 19:30"}
            className="font-mono text-xs"
          />
          {importMsg && (
            <div className="text-sm text-sage-200">{importMsg}</div>
          )}
          <Button onClick={doImport} disabled={!csv.trim()} className="w-full">
            Import sets
          </Button>
        </div>
      )}

      {tab === "manage" && (
        <div className="max-h-[60vh] space-y-1.5 overflow-y-auto">
          {(["fri", "sat", "sun"] as FestivalDay[]).map((day) => {
            const list = artists
              .filter((a) => a.day === day)
              .sort((a, b) => a.start_time.localeCompare(b.start_time));
            if (list.length === 0) return null;
            return (
              <div key={day}>
                <div className="px-1 py-1.5 text-xs font-semibold uppercase tracking-wide text-amber-300/80">
                  {DAY_LABEL[day]}
                </div>
                {list.map((a) => (
                  <EditableRow
                    key={a.id}
                    artist={a}
                    onUpdate={(patch) => updateArtist(a.id, patch)}
                    onRemove={() => removeArtist(a.id)}
                  />
                ))}
              </div>
            );
          })}
        </div>
      )}
    </Modal>
  );
}

function EditableRow({
  artist,
  onUpdate,
  onRemove,
}: {
  artist: Artist;
  onUpdate: (patch: Partial<Artist>) => void;
  onRemove: () => void;
}) {
  const [editing, setEditing] = useState(false);
  return (
    <div className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-white/5">
      {editing ? (
        <>
          <Input
            value={artist.name}
            onChange={(e) => onUpdate({ name: e.target.value })}
            className="h-8 flex-1 py-1"
          />
          <Input
            value={artist.stage}
            onChange={(e) => onUpdate({ stage: e.target.value })}
            className="h-8 w-24 py-1"
          />
          <Input
            type="time"
            value={artist.start_time}
            onChange={(e) => onUpdate({ start_time: e.target.value })}
            className="h-8 w-24 py-1"
          />
          <Input
            type="time"
            value={artist.end_time}
            onChange={(e) => onUpdate({ end_time: e.target.value })}
            className="h-8 w-24 py-1"
          />
          <button
            onClick={() => setEditing(false)}
            className="text-xs text-amber-300 hover:underline"
          >
            Done
          </button>
        </>
      ) : (
        <>
          <button
            onClick={() => setEditing(true)}
            className="min-w-0 flex-1 text-left"
          >
            <span className="font-medium">{artist.name}</span>
            <span className="ml-2 text-xs text-sand-300/70">
              {artist.stage} · {prettyTime(artist.start_time)}–
              {prettyTime(artist.end_time)}
            </span>
          </button>
          <button
            onClick={onRemove}
            className="rounded-md p-1 text-sand-400 hover:bg-terracotta-600/20 hover:text-terracotta-300"
          >
            <Trash2 size={14} />
          </button>
        </>
      )}
    </div>
  );
}
