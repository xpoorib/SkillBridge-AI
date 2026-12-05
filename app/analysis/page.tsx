"use client";

import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  Code2,
  FileStack,
  Hash,
  ListChecks,
  Package,
  ScrollText,
  Wrench,
} from "lucide-react";
import { useSkill } from "@/components/SkillProvider";
import { Card, SectionTitle, Badge, EmptyState, CodeBlock } from "@/components/ui";
import Markdown from "@/components/Markdown";
import { formatBytes } from "@/lib/utils";

export default function AnalysisPage() {
  const { loaded, analysis } = useSkill();

  if (!loaded || !analysis) {
    return (
      <div>
        <SectionTitle title="Skill Analysis" icon={<ScrollText className="h-5 w-5" />} />
        <EmptyState
          icon={<ScrollText className="h-7 w-7" />}
          title="No skill loaded"
          description="Upload or paste a Markdown skill file to analyze its structure, metadata, dependencies and capabilities."
          action={
            <Link href="/upload" className="btn-primary">
              Go to Upload
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div>
      <SectionTitle
        title="Skill Analysis"
        subtitle={`Analyzing "${analysis.filename}" — ${formatBytes(analysis.byteLength)} · ${analysis.wordCount} words`}
        icon={<ScrollText className="h-5 w-5" />}
        right={
          <Link href="/compatibility" className="btn-secondary">
            Check compatibility
          </Link>
        }
      />

      {/* Format + overview */}
      <Card className="mb-6">
        <div className="flex flex-wrap items-center gap-3">
          <Badge color="#3556f5">{analysis.format.label}</Badge>
          {analysis.isValidSkill ? (
            <Badge color="#16a34a">
              <CheckCircle2 className="h-3.5 w-3.5" /> Valid Agent Skills SKILL.md
            </Badge>
          ) : (
            <Badge color="#d97706">
              <AlertTriangle className="h-3.5 w-3.5" /> Needs frontmatter fixes
            </Badge>
          )}
          <span className="text-sm text-slate-500 dark:text-slate-400">
            Confidence: {Math.round(analysis.format.confidence * 100)}%
          </span>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          {analysis.overview}
        </p>

        {analysis.format.reasons.length > 0 && (
          <ul className="mt-4 space-y-1.5 text-sm text-slate-500 dark:text-slate-400">
            {analysis.format.reasons.map((r, i) => (
              <li key={i} className="flex gap-2">
                <Hash className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                {r}
              </li>
            ))}
          </ul>
        )}
      </Card>

      {/* Warnings */}
      {analysis.warnings.length > 0 && (
        <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-5 dark:border-amber-900/50 dark:bg-amber-950/30">
          <h3 className="mb-2 flex items-center gap-2 font-semibold text-amber-700 dark:text-amber-300">
            <AlertTriangle className="h-4 w-4" /> Validation warnings
          </h3>
          <ul className="space-y-1.5 text-sm text-amber-700 dark:text-amber-300">
            {analysis.warnings.map((w, i) => (
              <li key={i}>• {w}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Metadata */}
      <Card className="mb-6">
        <h3 className="mb-3 flex items-center gap-2 font-semibold">
          <Hash className="h-4 w-4 text-brand-600" /> Metadata
        </h3>
        <dl className="grid gap-3 sm:grid-cols-2">
          <Meta label="name" value={analysis.name} />
          <Meta label="description" value={analysis.description} />
          <Meta label="license" value={analysis.license} />
          <Meta label="compatibility" value={analysis.compatibility} />
        </dl>
        {analysis.allowedTools.length > 0 && (
          <div className="mt-3">
            <div className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
              allowed-tools
            </div>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {analysis.allowedTools.map((t) => (
                <Badge key={t}>{t}</Badge>
              ))}
            </div>
          </div>
        )}
        {Object.keys(analysis.metadata).length > 0 && (
          <div className="mt-3">
            <div className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
              metadata
            </div>
            <CodeBlock
              code={Object.entries(analysis.metadata)
                .map(([k, v]) => `${k}: ${v}`)
                .join("\n")}
            />
          </div>
        )}
      </Card>

      {/* Signals */}
      <div className="mb-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <h3 className="mb-3 flex items-center gap-2 font-semibold">
            <ListChecks className="h-4 w-4 text-brand-600" /> Capabilities
          </h3>
          {analysis.capabilities.length ? (
            <ul className="space-y-1.5 text-sm">
              {analysis.capabilities.map((c, i) => (
                <li key={i} className="flex gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                  {c}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              No explicit capabilities section found. The skill's purpose is described by its
              description and instructions.
            </p>
          )}
        </Card>

        <Card>
          <h3 className="mb-3 flex items-center gap-2 font-semibold">
            <Package className="h-4 w-4 text-brand-600" /> Required dependencies
          </h3>
          {analysis.dependencies.length ? (
            <ul className="space-y-1.5 text-sm">
              {analysis.dependencies.map((d, i) => (
                <li key={i} className="flex gap-2">
                  <Wrench className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-500" />
                  <span>
                    <span className="font-medium capitalize">{d.kind}</span> — {d.detail}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              No package dependencies detected in the file.
            </p>
          )}
        </Card>

        <Card>
          <h3 className="mb-3 flex items-center gap-2 font-semibold">
            <Wrench className="h-4 w-4 text-brand-600" /> Requirements
          </h3>
          {analysis.requirements.length ? (
            <ul className="space-y-1.5 text-sm">
              {analysis.requirements.map((r, i) => (
                <li key={i}>• {r}</li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              No requirements section found.
            </p>
          )}
        </Card>

        <Card>
          <h3 className="mb-3 flex items-center gap-2 font-semibold">
            <Code2 className="h-4 w-4 text-brand-600" /> Tools referenced
          </h3>
          {analysis.tools.length ? (
            <div className="flex flex-wrap gap-1.5">
              {analysis.tools.map((t) => (
                <Badge key={t.name}>
                  {t.name}
                  <span className="opacity-60">· {t.source}</span>
                </Badge>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              No agent tools explicitly referenced.
            </p>
          )}
        </Card>
      </div>

      {/* Usage examples + limitations */}
      <div className="mb-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <h3 className="mb-3 flex items-center gap-2 font-semibold">
            <ScrollText className="h-4 w-4 text-brand-600" /> Usage examples
          </h3>
          {analysis.usageExamples.length ? (
            <ul className="space-y-1.5 text-sm">
              {analysis.usageExamples.map((u, i) => (
                <li key={i}>• {u}</li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              No examples section found in the skill.
            </p>
          )}
        </Card>
        <Card>
          <h3 className="mb-3 flex items-center gap-2 font-semibold">
            <AlertTriangle className="h-4 w-4 text-brand-600" /> Limitations
          </h3>
          {analysis.limitations.length ? (
            <ul className="space-y-1.5 text-sm">
              {analysis.limitations.map((l, i) => (
                <li key={i}>• {l}</li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              No limitations section found in the skill.
            </p>
          )}
        </Card>
      </div>

      {/* Structure */}
      <Card className="mb-6">
        <h3 className="mb-3 flex items-center gap-2 font-semibold">
          <FileStack className="h-4 w-4 text-brand-600" /> Structure
        </h3>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <StructStat label="Headings" value={analysis.headings.length} />
          <StructStat label="Code blocks" value={analysis.codeBlocks.length} />
          <StructStat label="Lines" value={analysis.lineCount} />
          <StructStat label="Words" value={analysis.wordCount} />
        </div>
        {analysis.headings.length > 0 && (
          <div className="mt-4">
            <div className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Headings
            </div>
            <div className="flex flex-wrap gap-1.5">
              {analysis.headings.map((h, i) => (
                <Badge key={i}>
                  <span className="opacity-60">{`H${h.level}`}</span> {h.text}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </Card>

      {/* Raw preview */}
      <Card>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="flex items-center gap-2 font-semibold">
            <Code2 className="h-4 w-4 text-brand-600" /> Original skill (unmodified)
          </h3>
          <span className="text-xs text-slate-400">{formatBytes(analysis.byteLength)}</span>
        </div>
        <div className="surface-muted p-4">
          <Markdown content={analysis.raw} />
        </div>
      </Card>
    </div>
  );
}

function Meta({ label, value }: { label: string; value?: string | null }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
        {label}
      </dt>
      <dd className="mt-0.5 break-words text-sm text-slate-700 dark:text-slate-200">
        {value || <span className="text-slate-400">—</span>}
      </dd>
    </div>
  );
}

function StructStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="surface-muted p-3">
      <div className="text-2xl font-bold">{value}</div>
      <div className="text-xs text-slate-500 dark:text-slate-400">{label}</div>
    </div>
  );
}
