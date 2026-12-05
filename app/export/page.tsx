"use client";

import Link from "next/link";
import { useState } from "react";
import JSZip from "jszip";
import { Download, FileArchive, FileText, Folder, Package } from "lucide-react";
import { useSkill } from "@/components/SkillProvider";
import { Card, SectionTitle, EmptyState, CopyButton, Stat, Badge } from "@/components/ui";
import { cn } from "@/lib/utils";

function downloadBlob(filename: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function downloadText(filename: string, text: string) {
  downloadBlob(filename, new Blob([text], { type: "text/markdown;charset=utf-8" }));
}

interface Group {
  dir: string;
  files: { path: string; content: string }[];
}

export default function ExportPage() {
  const { loaded, exportPackage, analysis } = useSkill();
  const [zipping, setZipping] = useState(false);
  const [zipError, setZipError] = useState<string | null>(null);

  const groups: Group[] = (() => {
    if (!exportPackage) return [];
    const map = new Map<string, Group>();
    for (const f of exportPackage.files) {
      const dir = f.path.includes("/") ? f.path.slice(0, f.path.lastIndexOf("/")) : "";
      if (!map.has(dir)) map.set(dir, { dir, files: [] });
      map.get(dir)!.files.push(f);
    }
    return Array.from(map.values()).sort((a, b) => a.dir.localeCompare(b.dir));
  })();

  const buildZip = async () => {
    if (!exportPackage) return;
    setZipping(true);
    setZipError(null);
    try {
      const zip = new JSZip();
      for (const f of exportPackage.files) {
        zip.file(f.path, f.content);
      }
      const blob = await zip.generateAsync({ type: "blob", compression: "DEFLATE" });
      downloadBlob(`${exportPackage.root}.zip`, blob);
    } catch (e) {
      setZipError(
        "Could not build the ZIP package. The skill may be too large — try downloading the guides and converted files individually.",
      );
    } finally {
      setZipping(false);
    }
  };

  if (!loaded || !analysis || !exportPackage) {
    return (
      <div>
        <SectionTitle title="Export Center" icon={<FileArchive className="h-5 w-5" />} />
        <EmptyState
          icon={<FileArchive className="h-7 w-7" />}
          title="Nothing to export"
          description="Upload a skill and SkillBridge will assemble a complete package: your original, installation guides and adapted platform files."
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
        title="Export Center"
        subtitle="Download your guides, adapted skills, or the complete package."
        icon={<FileArchive className="h-5 w-5" />}
      />

      {zipError && (
        <div className="mb-6 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-300">
          {zipError}
        </div>
      )}

      {/* Summary */}
      <Card className="mb-6 bg-gradient-to-br from-brand-600 to-brand-800 text-white">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15">
              <Package className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold">{exportPackage.root}</h2>
              <p className="text-sm text-brand-100">
                {exportPackage.counts.total} files · {exportPackage.counts.guides} guides ·{" "}
                {exportPackage.counts.converted} converted skills
              </p>
            </div>
          </div>
          <button
            onClick={buildZip}
            disabled={zipping}
            className="btn bg-white text-brand-700 hover:bg-brand-50"
          >
            {zipping ? (
              "Packaging…"
            ) : (
              <>
                <Download className="h-4 w-4" /> Download ZIP
              </>
            )}
          </button>
        </div>
      </Card>

      {/* Counts */}
      <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Stat label="Total files" value={exportPackage.counts.total} />
        <Stat label="Original" value={1} hint="Unmodified" />
        <Stat label="Guides" value={exportPackage.counts.guides} hint="One per platform" />
        <Stat label="Converted" value={exportPackage.counts.converted} hint="Adapted SKILL.md files" />
      </div>

      {/* File browser */}
      <Card className="p-3">
        <div className="px-2 py-1.5 text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
          Package contents
        </div>
        <div className="space-y-1">
          {groups.map((g) => (
            <div key={g.dir}>
              <div className="flex items-center gap-1.5 px-2 py-1.5 font-mono text-xs text-slate-500 dark:text-slate-400">
                <Folder className="h-3.5 w-3.5" />
                {g.dir || exportPackage.root}
              </div>
              <div className="ml-4 space-y-1 border-l border-slate-200 pl-4 dark:border-slate-800">
                {g.files.map((f) => {
                  const name = f.path.slice(f.path.lastIndexOf("/") + 1);
                  return (
                    <div
                      key={f.path}
                      className="group flex items-center justify-between gap-3 rounded-lg px-2 py-1.5 hover:bg-slate-50 dark:hover:bg-slate-800/50"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <FileText className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                        <code className="truncate font-mono text-xs text-slate-600 dark:text-slate-300">
                          {name}
                        </code>
                        <Badge className="hidden sm:inline-flex">{f.content.length} chars</Badge>
                      </div>
                      <div className="flex shrink-0 gap-1">
                        <CopyButton text={f.content} />
                        <button
                          onClick={() => downloadText(name, f.content)}
                          className="btn-ghost h-7 w-7 p-0"
                          title="Download file"
                        >
                          <Download className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </Card>

      <p className="mt-4 flex items-center gap-1.5 text-xs text-slate-400">
        <FileArchive className="h-3.5 w-3.5" />
        All files are generated separately. The original skill in <code>original/</code> is never
        modified.
      </p>
    </div>
  );
}
