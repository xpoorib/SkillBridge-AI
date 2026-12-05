"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronDown, ExternalLink, Layers } from "lucide-react";
import { useSkill } from "@/components/SkillProvider";
import { PLATFORMS } from "@/lib/platforms/registry";
import { PlatformIcon } from "@/components/icons";
import { Card, SectionTitle, StatusBadge, EmptyState, Badge } from "@/components/ui";
import { cn } from "@/lib/utils";

export default function CompatibilityPage() {
  const { loaded, compatibility, analysis } = useSkill();
  const [openId, setOpenId] = useState<string | null>(null);

  if (!loaded || !analysis) {
    return (
      <div>
        <SectionTitle title="Platform Compatibility" icon={<Layers className="h-5 w-5" />} />
        <EmptyState
          icon={<Layers className="h-7 w-7" />}
          title="No skill loaded"
          description="Upload a skill and SkillBridge will score its compatibility with every supported platform."
          action={
            <Link href="/upload" className="btn-primary">
              Go to Upload
            </Link>
          }
        />
      </div>
    );
  }

  const results = compatibility
    .map((c) => ({ compat: c, platform: PLATFORMS.find((p) => p.id === c.platformId)! }))
    .filter((r) => r.platform);

  return (
    <div>
      <SectionTitle
        title="Platform Compatibility"
        subtitle={`How well "${analysis.name ?? analysis.filename}" fits each supported AI platform.`}
        icon={<Layers className="h-5 w-5" />}
      />

      <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {(["excellent", "good", "needs-work", "manual"] as const).map((s) => {
          const count = results.filter((r) => r.compat.status === s).length;
          return <SummaryChip key={s} status={s} count={count} />;
        })}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {results.map(({ compat, platform }) => {
          const open = openId === platform.id;
          return (
            <Card key={platform.id} className="overflow-hidden p-0">
              <button
                onClick={() => setOpenId(open ? null : platform.id)}
                className="flex w-full items-center gap-3 p-5 text-left"
              >
                <div
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
                  style={{ backgroundColor: `${platform.color}1a`, color: platform.color }}
                >
                  <PlatformIcon name={platform.icon} className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">{platform.name}</span>
                    <StatusBadge status={compat.status} />
                  </div>
                  <p className="mt-0.5 line-clamp-1 text-xs text-slate-500 dark:text-slate-400">
                    {compat.summary}
                  </p>
                </div>
                <ChevronDown
                  className={cn("h-5 w-5 shrink-0 text-slate-400 transition-transform", open && "rotate-180")}
                />
              </button>

              {/* Score bar */}
              <div className="px-5 pb-2">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>Compatibility score</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    {compat.score}/100
                  </span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${compat.score}%`,
                      backgroundColor: platform.color,
                    }}
                  />
                </div>
              </div>

              {open && (
                <div className="border-t border-slate-200 px-5 py-4 dark:border-slate-800">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <FeatureList
                      title="Supported"
                      items={compat.supportedFeatures}
                      emoji="✅"
                      tone="emerald"
                    />
                    <FeatureList
                      title="Unsupported"
                      items={compat.unsupportedFeatures}
                      emoji="❌"
                      tone="rose"
                    />
                  </div>

                  {compat.requiredModifications.length > 0 && (
                    <div className="mt-4">
                      <h4 className="mb-1.5 text-sm font-semibold">Required modifications</h4>
                      <ul className="space-y-1 text-sm text-slate-600 dark:text-slate-300">
                        {compat.requiredModifications.map((m, i) => (
                          <li key={i}>• {m}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="mt-4">
                    <h4 className="mb-1.5 text-sm font-semibold">Installation requirements</h4>
                    <ul className="space-y-1 text-sm text-slate-600 dark:text-slate-300">
                      {compat.installRequirements.map((r, i) => (
                        <li key={i}>• {r}</li>
                      ))}
                    </ul>
                  </div>

                  {compat.notes.length > 0 && (
                    <div className="mt-4">
                      <h4 className="mb-1.5 text-sm font-semibold">Notes</h4>
                      <ul className="space-y-1 text-sm text-slate-500 dark:text-slate-400">
                        {compat.notes.map((n, i) => (
                          <li key={i}>• {n}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="mt-4 flex flex-wrap gap-3">
                    <Link href="/guides" className="btn-primary h-8 px-3 text-xs">
                      View guide
                    </Link>
                    <Link href="/converter" className="btn-secondary h-8 px-3 text-xs">
                      Convert skill
                    </Link>
                  </div>

                  <div className="mt-4 border-t border-slate-200 pt-3 dark:border-slate-800">
                    <div className="mb-1.5 text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      Sources
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {platform.sourceUrls.map((u) => (
                        <a
                          key={u}
                          href={u}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                        >
                          <ExternalLink className="h-3 w-3" /> {u.replace(/^https?:\/\//, "").slice(0, 32)}…
                        </a>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function SummaryChip({ status, count }: { status: string; count: number }) {
  const label = { excellent: "Excellent", good: "Good", "needs-work": "Needs work", manual: "Manual" }[status];
  return (
    <Card className="p-4">
      <div className="flex items-center justify-between">
        <StatusBadge status={status} />
        <span className="text-2xl font-bold">{count}</span>
      </div>
      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{label} fit</p>
    </Card>
  );
}

function FeatureList({
  title,
  items,
  emoji,
  tone,
}: {
  title: string;
  items: string[];
  emoji: string;
  tone: "emerald" | "rose";
}) {
  return (
    <div>
      <h4 className="mb-1.5 text-sm font-semibold">{title}</h4>
      {items.length === 0 ? (
        <p className="text-xs text-slate-400">None.</p>
      ) : (
        <ul className="space-y-1 text-xs">
          {items.map((it, i) => (
            <li
              key={i}
              className={cn(
                "flex gap-1.5",
                tone === "emerald" ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400",
              )}
            >
              <span>{emoji}</span>
              <span className="text-slate-600 dark:text-slate-300">{it}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
