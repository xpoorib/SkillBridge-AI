"use client";

import Link from "next/link";
import { useState } from "react";
import { Download, FileCode2, FileText, Info, Wand2 } from "lucide-react";
import { useSkill } from "@/components/SkillProvider";
import { PLATFORMS } from "@/lib/platforms/registry";
import { PlatformIcon } from "@/components/icons";
import { Card, SectionTitle, EmptyState, CopyButton, Badge } from "@/components/ui";
import Markdown from "@/components/Markdown";
import { cn } from "@/lib/utils";

function downloadText(filename: string, text: string) {
  const blob = new Blob([text], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export default function ConverterPage() {
  const { loaded, analysis, converted } = useSkill();
  const [selectedId, setSelectedId] = useState<string>(PLATFORMS[0].id);

  if (!loaded || !analysis) {
    return (
      <div>
        <SectionTitle title="Skill Converter" icon={<Wand2 className="h-5 w-5" />} />
        <EmptyState
          icon={<Wand2 className="h-7 w-7" />}
          title="No skill loaded"
          description="Upload a skill and SkillBridge will generate a separate, platform-compatible version of it for each platform — without touching the original."
          action={
            <Link href="/upload" className="btn-primary">
              Go to Upload
            </Link>
          }
        />
      </div>
    );
  }

  const selected = converted.find((c) => c.platformId === selectedId) ?? converted[0];
  const platform = PLATFORMS.find((p) => p.id === selected.platformId)!;

  return (
    <div>
      <SectionTitle
        title="Skill Converter"
        subtitle="Generate separate, platform-specific skill files. The original is never modified."
        icon={<Wand2 className="h-5 w-5" />}
      />

      <div className="mb-6 flex flex-wrap gap-2">
        {converted.map((c) => {
          const p = PLATFORMS.find((x) => x.id === c.platformId)!;
          const active = c.platformId === selected.platformId;
          return (
            <button
              key={c.platformId}
              onClick={() => setSelectedId(c.platformId)}
              className={cn(
                "inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm transition-colors",
                active
                  ? "border-brand-300 bg-brand-50 text-brand-700 dark:border-brand-700 dark:bg-brand-950/50 dark:text-brand-300"
                  : "border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800",
              )}
            >
              <PlatformIcon name={p.icon} className="h-4 w-4" />
              {p.shortName}
            </button>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <Card className="h-fit p-3 lg:sticky lg:top-6">
          <div className="px-2 py-1.5 text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
            This conversion
          </div>
          <div className="space-y-3 p-2">
            <div>
              <div className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Output
              </div>
              <div className="mt-1 flex items-center gap-1.5 text-sm font-medium">
                <FileCode2 className="h-4 w-4 text-brand-600" /> SKILL.md
              </div>
            </div>
            <div>
              <div className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Supporting files
              </div>
              <div className="mt-1 text-sm">
                {selected.supportingFiles.length
                  ? `${selected.supportingFiles.length} file(s)`
                  : "None"}
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {selected.notes.slice(0, 3).map((n, i) => (
                <Badge key={i} color="#94a3b8">
                  <Info className="h-3 w-3" /> {n.split(".")[0]}.
                </Badge>
              ))}
            </div>
          </div>
        </Card>

        <div className="space-y-6">
          {/* SKILL.md */}
          <Card>
            <div className="mb-3 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <FileCode2 className="h-5 w-5 text-brand-600" />
                <div>
                  <h2 className="font-semibold">
                    {platform.name} — SKILL.md
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{selected.summary}</p>
                </div>
              </div>
              <div className="flex shrink-0 gap-2">
                <CopyButton text={selected.skillFile.content} label="Copy SKILL.md" />
                <button
                  onClick={() => downloadText(`${selected.platformId}-SKILL.md`, selected.skillFile.content)}
                  className="btn-secondary h-8 px-3 text-xs"
                >
                  <Download className="h-3.5 w-3.5" /> Download
                </button>
              </div>
            </div>
            <div className="surface-muted p-4">
              <Markdown content={selected.skillFile.content} />
            </div>
          </Card>

          {/* Supporting files */}
          {selected.supportingFiles.length > 0 && (
            <Card>
              <h3 className="mb-3 flex items-center gap-2 font-semibold">
                <FileText className="h-4 w-4 text-brand-600" /> Supporting files
              </h3>
              <div className="space-y-4">
                {selected.supportingFiles.map((f) => (
                  <div key={f.path}>
                    <div className="mb-1.5 flex items-center justify-between">
                      <code className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                        {f.path}
                      </code>
                      <div className="flex gap-2">
                        <CopyButton text={f.content} />
                        <button
                          onClick={() => downloadText(f.path.split("/").pop()!, f.content)}
                          className="btn-ghost h-8 px-2 text-xs"
                        >
                          <Download className="h-3.5 w-3.5" /> Download
                        </button>
                      </div>
                    </div>
                    <pre className="code-block">
                      <code className="font-mono">{f.content}</code>
                    </pre>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
