"use client";

import Link from "next/link";
import {
  ArrowRight,
  Download,
  FileSearch,
  FileText,
  Layers,
  Sparkles,
  Wand2,
} from "lucide-react";
import { useSkill } from "@/components/SkillProvider";
import { PLATFORMS } from "@/lib/platforms/registry";
import { PlatformIcon } from "@/components/icons";
import { Card, SectionTitle, Stat, Badge, StatusBadge } from "@/components/ui";

export default function DashboardPage() {
  const { loaded, analysis, compatibility } = useSkill();

  const averageScore =
    loaded && compatibility.length
      ? Math.round(compatibility.reduce((s, c) => s + c.score, 0) / compatibility.length)
      : 0;

  const bestPlatform =
    loaded && compatibility.length
      ? [...compatibility].sort((a, b) => b.score - a.score)[0]
      : null;

  return (
    <div>
      <SectionTitle
        title="Dashboard"
        subtitle="Turn one Markdown skill file into platform-specific setup instructions."
        icon={<Sparkles className="h-5 w-5" />}
      />

      {/* Hero */}
      <Card className="mb-6 overflow-hidden bg-gradient-to-br from-brand-600 to-brand-800 text-white">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold">One skill file. Every platform.</h2>
            <p className="mt-2 text-brand-100">
              SkillBridge AI analyzes your Markdown skill, checks it against the official
              documentation for each AI platform, and generates verified installation guides and
              adapted skill files.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              {!loaded ? (
                <Link href="/upload" className="btn bg-white text-brand-700 hover:bg-brand-50">
                  Upload a skill <ArrowRight className="h-4 w-4" />
                </Link>
              ) : (
                <>
                  <Link href="/analysis" className="btn bg-white text-brand-700 hover:bg-brand-50">
                    View analysis <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link href="/compatibility" className="btn border border-white/30 text-white hover:bg-white/10">
                    Check compatibility
                  </Link>
                </>
              )}
            </div>
          </div>
          {loaded && bestPlatform && (
            <div className="rounded-xl bg-white/10 p-4 backdrop-blur-sm">
              <div className="text-xs uppercase tracking-wide text-brand-100">Best fit</div>
              <div className="mt-1 text-lg font-bold">
                {PLATFORMS.find((p) => p.id === bestPlatform.platformId)?.name}
              </div>
              <div className="text-sm text-brand-100">{bestPlatform.score}/100 compatibility</div>
            </div>
          )}
        </div>
      </Card>

      {/* Stats */}
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat
          label="Skill loaded"
          value={loaded ? "Yes" : "No"}
          hint={loaded ? analysis?.filename : "Upload to get started"}
        />
        <Stat
          label="Format detected"
          value={loaded ? analysis?.format.label ?? "—" : "—"}
          hint={loaded ? `${analysis?.wordCount ?? 0} words` : undefined}
        />
        <Stat
          label="Platforms analyzed"
          value={loaded ? PLATFORMS.length : PLATFORMS.length}
          hint="Covering the major AI agents"
        />
        <Stat
          label="Avg. compatibility"
          value={loaded ? `${averageScore}/100` : "—"}
          hint={loaded ? "Across all platforms" : "Upload to calculate"}
        />
      </div>

      {/* Platform coverage */}
      <Card className="mb-6">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-semibold">Supported platforms</h3>
          <Badge color="#3556f5">{PLATFORMS.length} platforms</Badge>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-3">
          {PLATFORMS.map((p) => {
            const compat = compatibility.find((c) => c.platformId === p.id);
            return (
              <Link
                key={p.id}
                href="/compatibility"
                className="group surface-muted flex items-center gap-3 p-3 transition-colors hover:border-brand-300 dark:hover:border-brand-700"
              >
                <div
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
                  style={{ backgroundColor: `${p.color}1a`, color: p.color }}
                >
                  <PlatformIcon name={p.icon} className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-semibold">{p.shortName}</div>
                  <div className="truncate text-xs text-slate-500 dark:text-slate-400">
                    {p.tagline}
                  </div>
                </div>
                {compat && <StatusBadge status={compat.status} />}
              </Link>
            );
          })}
        </div>
      </Card>

      {/* Quick actions */}
      <div className="grid gap-4 md:grid-cols-2">
        {[
          { href: "/upload", icon: FileSearch, title: "Upload a skill", desc: "Drop a .md file or paste Markdown to analyze it." },
          { href: "/analysis", icon: Layers, title: "Skill analysis", desc: "Metadata, structure, dependencies and a plain-language summary." },
          { href: "/guides", icon: FileText, title: "Installation guides", desc: "Step-by-step, verified instructions for each platform." },
          { href: "/converter", icon: Wand2, title: "Skill converter", desc: "Generate platform-specific SKILL.md versions." },
          { href: "/export", icon: Download, title: "Export center", desc: "Download guides, adapted files or a full ZIP package." },
        ].map((a) => (
          <Link
            key={a.href}
            href={a.href}
            className="group surface-muted flex items-start gap-4 p-5 transition-colors hover:border-brand-300 dark:hover:border-brand-700"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-950/50 dark:text-brand-300">
              <a.icon className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-1 font-semibold">
                {a.title}
                <ArrowRight className="h-3.5 w-3.5 opacity-0 transition-opacity group-hover:opacity-100" />
              </div>
              <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{a.desc}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
