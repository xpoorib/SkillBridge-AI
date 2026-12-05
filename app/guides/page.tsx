"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Download, FileText, CheckCircle2 } from "lucide-react";
import { useSkill } from "@/components/SkillProvider";
import { PLATFORMS } from "@/lib/platforms/registry";
import { PlatformIcon } from "@/components/icons";
import { Card, SectionTitle, EmptyState, StatusBadge, CopyButton } from "@/components/ui";
import Markdown from "@/components/Markdown";
import { buildInstallationGuide } from "@/lib/skill/guide";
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

export default function GuidesPage() {
  const { loaded, analysis, compatibility } = useSkill();
  const [selectedId, setSelectedId] = useState<string>(PLATFORMS[0].id);

  const compatById = useMemo(
    () => new Map(compatibility.map((c) => [c.platformId, c])),
    [compatibility],
  );

  const selected = PLATFORMS.find((p) => p.id === selectedId) ?? PLATFORMS[0];

  if (!loaded || !analysis) {
    return (
      <div>
        <SectionTitle title="Installation Guides" icon={<FileText className="h-5 w-5" />} />
        <EmptyState
          icon={<FileText className="h-7 w-7" />}
          title="No skill loaded"
          description="Upload a skill to generate step-by-step, verified installation guides for every platform."
          action={
            <Link href="/upload" className="btn-primary">
              Go to Upload
            </Link>
          }
        />
      </div>
    );
  }

  const compat = compatById.get(selected.id);
  const guide = buildInstallationGuide(analysis, selected, compat!);

  return (
    <div>
      <SectionTitle
        title="Installation Guides"
        subtitle="Step-by-step setup instructions for each platform, grounded in official documentation."
        icon={<FileText className="h-5 w-5" />}
      />

      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        {/* Platform list */}
        <Card className="h-fit p-3 lg:sticky lg:top-6">
          <div className="px-2 py-1.5 text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Platforms
          </div>
          <div className="flex flex-col gap-1">
            {PLATFORMS.map((p) => {
              const c = compatById.get(p.id);
              const active = p.id === selectedId;
              return (
                <button
                  key={p.id}
                  onClick={() => setSelectedId(p.id)}
                  className={cn(
                    "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors",
                    active ? "bg-brand-50 dark:bg-brand-950/50" : "hover:bg-slate-100 dark:hover:bg-slate-800",
                  )}
                >
                  <div
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                    style={{ backgroundColor: `${p.color}1a`, color: p.color }}
                  >
                    <PlatformIcon name={p.icon} className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium">{p.shortName}</div>
                  </div>
                  {c && <StatusBadge status={c.status} />}
                </button>
              );
            })}
          </div>
        </Card>

        {/* Guide content */}
        <Card>
          <div className="mb-4 flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div
                className="flex h-10 w-10 items-center justify-center rounded-xl"
                style={{ backgroundColor: `${selected.color}1a`, color: selected.color }}
              >
                <PlatformIcon name={selected.icon} className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold">{selected.name}</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {selected.tagline} · verified against official docs
                </p>
              </div>
            </div>
            <div className="flex shrink-0 gap-2">
              <CopyButton text={guide} label="Copy guide" />
              <button
                onClick={() =>
                  downloadText(`${selected.id}-installation-guide.md`, guide)
                }
                className="btn-secondary h-8 px-3 text-xs"
              >
                <Download className="h-3.5 w-3.5" /> Download
              </button>
            </div>
          </div>

          <div className="surface-muted p-4">
            <Markdown content={guide} />
          </div>

          <div className="mt-4 flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Steps tagged “Verified” come from {selected.name}'s official documentation.
          </div>
        </Card>
      </div>
    </div>
  );
}
