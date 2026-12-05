"use client";

import { useCallback, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { FileUp, Upload as UploadIcon, Sparkles } from "lucide-react";
import { useSkill } from "@/components/SkillProvider";
import { Card, SectionTitle, EmptyState } from "@/components/ui";
import { countLines, countWords, formatBytes } from "@/lib/utils";

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB soft cap with a warning

export default function UploadPage() {
  const { loadSkill, loaded, filename } = useSkill();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [pasteValue, setPasteValue] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const handleFile = useCallback(
    (file: File) => {
      setLocalError(null);
      setNotice(null);
      if (file.size > MAX_BYTES) {
        setLocalError(
          `This file is ${formatBytes(file.size)}, which is larger than the recommended ${formatBytes(MAX_BYTES)}. It may still work, but parsing could be slower.`,
        );
      }
      if (file.size === 0) {
        setLocalError("That file is empty. Choose a Markdown file with content.");
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const text = typeof reader.result === "string" ? reader.result : "";
        loadSkill(text, file.name);
        setNotice(`Loaded "${file.name}" (${formatBytes(file.size)}). Redirecting to analysis…`);
        setTimeout(() => router.push("/analysis"), 500);
      };
      reader.onerror = () => setLocalError("Could not read that file. Please try another one.");
      reader.readAsText(file);
    },
    [loadSkill, router],
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const file = e.dataTransfer.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile],
  );

  const analyzePasted = () => {
    setLocalError(null);
    setNotice(null);
    loadSkill(pasteValue, "pasted-skill.md");
    setNotice("Skill content loaded. Redirecting to analysis…");
    setTimeout(() => router.push("/analysis"), 500);
  };

  return (
    <div>
      <SectionTitle
        title="Upload Skill"
        subtitle="Provide a Markdown skill file. Your original file is never modified."
        icon={<UploadIcon className="h-5 w-5" />}
      />

      {loaded && (
        <div className="mb-6 flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm dark:border-emerald-900/50 dark:bg-emerald-950/40">
          <span className="text-emerald-700 dark:text-emerald-300">
            A skill is already loaded: <strong>{filename}</strong>
          </span>
          <button onClick={() => router.push("/analysis")} className="btn-secondary h-8 px-3 text-xs">
            Continue to analysis
          </button>
        </div>
      )}

      {localError && (
        <div className="mb-6 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-300">
          {localError}
        </div>
      )}
      {notice && (
        <div className="mb-6 rounded-lg border border-brand-200 bg-brand-50 px-4 py-3 text-sm text-brand-700 dark:border-brand-900/50 dark:bg-brand-950/40 dark:text-brand-300">
          {notice}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* File upload */}
        <Card>
          <h3 className="mb-1 flex items-center gap-2 font-semibold">
            <FileUp className="h-4 w-4 text-brand-600" /> Upload a .md file
          </h3>
          <p className="mb-4 text-sm text-slate-500 dark:text-slate-400">
            Drag and drop a Markdown skill file, or browse to select it.
          </p>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={onDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-10 text-center transition-colors ${
              dragOver
                ? "border-brand-500 bg-brand-50 dark:bg-brand-950/40"
                : "border-slate-300 hover:border-brand-400 dark:border-slate-700"
            }`}
          >
            <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-950/50 dark:text-brand-300">
              <FileUp className="h-7 w-7" />
            </div>
            <p className="font-medium">Drop your skill file here</p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              or click to browse — .md and .txt supported
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".md,.markdown,.txt,text/markdown,text/plain"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFile(file);
                e.target.value = "";
              }}
            />
          </div>
          <p className="mt-3 text-xs text-slate-400">
            SkillBridge analyzes the file in your browser. Nothing is uploaded to a server.
          </p>
        </Card>

        {/* Paste */}
        <Card>
          <h3 className="mb-1 flex items-center gap-2 font-semibold">
            <Sparkles className="h-4 w-4 text-brand-600" /> Paste Markdown
          </h3>
          <p className="mb-4 text-sm text-slate-500 dark:text-slate-400">
            Copy the contents of a skill file and paste it directly.
          </p>
          <textarea
            value={pasteValue}
            onChange={(e) => setPasteValue(e.target.value)}
            placeholder={`---\nname: my-skill\ndescription: What this skill does and when to use it\n---\n\n# My Skill\n\nStep-by-step instructions here…`}
            className="input h-64 font-mono text-xs leading-relaxed"
          />
          <div className="mt-3 flex items-center justify-between">
            <div className="text-xs text-slate-400">
              {pasteValue
                ? `${countWords(pasteValue)} words · ${countLines(pasteValue)} lines`
                : "Nothing pasted yet"}
            </div>
            <button onClick={analyzePasted} disabled={!pasteValue.trim()} className="btn-primary">
              Analyze skill
            </button>
          </div>
        </Card>
      </div>

      {!loaded && !pasteValue && (
        <div className="mt-8">
          <EmptyState
            icon={<UploadIcon className="h-7 w-7" />}
            title="How SkillBridge works"
            description="Upload or paste a Markdown skill file, and SkillBridge detects its format, extracts its requirements, then produces verified installation guides and adapted versions for every supported AI platform."
          />
        </div>
      )}
    </div>
  );
}
