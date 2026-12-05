"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { PLATFORMS } from "@/lib/platforms/registry";
import { analyzeSkill } from "@/lib/skill/analyzer";
import type { SkillAnalysis } from "@/lib/skill/types";
import { computeCompatibility, type CompatibilityResult } from "@/lib/skill/compatibility";
import {
  convertForAllPlatforms,
  type ConvertedSkill,
} from "@/lib/skill/converter";
import { buildExportPackage, type ExportPackage } from "@/lib/skill/export";

interface SkillState {
  filename: string;
  raw: string;
  loaded: boolean;
  analysis: SkillAnalysis | null;
  compatibility: CompatibilityResult[];
  converted: ConvertedSkill[];
  exportPackage: ExportPackage | null;
  error: string | null;
  loadSkill: (content: string, filename: string) => void;
  clearSkill: () => void;
}

const SkillContext = createContext<SkillState>({
  filename: "",
  raw: "",
  loaded: false,
  analysis: null,
  compatibility: [],
  converted: [],
  exportPackage: null,
  error: null,
  loadSkill: () => {},
  clearSkill: () => {},
});

const STORAGE_KEY = "skillbridge-skill";

interface StoredSkill {
  filename: string;
  raw: string;
}

export function SkillProvider({ children }: { children: ReactNode }) {
  const [filename, setFilename] = useState("");
  const [raw, setRaw] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Restore from sessionStorage after mount (avoids hydration mismatch).
  useEffect(() => {
    try {
      const stored = sessionStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as StoredSkill;
        if (parsed.raw) {
          setFilename(parsed.filename);
          setRaw(parsed.raw);
          setLoaded(true);
        }
      }
    } catch {
      // ignore corrupt storage
    }
  }, []);

  const loadSkill = (content: string, fileName: string) => {
    const trimmed = content ?? "";
    if (!trimmed.trim()) {
      setError("The skill content is empty. Upload a .md file or paste some Markdown first.");
      setLoaded(false);
      return;
    }
    setError(null);
    setFilename(fileName || "skill.md");
    setRaw(trimmed);
    setLoaded(true);
    try {
      sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ filename: fileName || "skill.md", raw: trimmed }),
      );
    } catch {
      // storage may be full for very large files — non-fatal
    }
  };

  const clearSkill = () => {
    setFilename("");
    setRaw("");
    setLoaded(false);
    setError(null);
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const analysis = useMemo(
    () => (loaded && raw ? analyzeSkill(raw, filename) : null),
    [loaded, raw, filename],
  );

  const compatibility = useMemo(
    () => (analysis ? PLATFORMS.map((p) => computeCompatibility(analysis, p)) : []),
    [analysis],
  );

  const converted = useMemo(
    () => (analysis ? convertForAllPlatforms(analysis, PLATFORMS) : []),
    [analysis],
  );

  const exportPackage = useMemo(
    () =>
      analysis ? buildExportPackage(analysis, PLATFORMS, compatibility, converted) : null,
    [analysis, compatibility, converted],
  );

  const value = useMemo<SkillState>(
    () => ({
      filename,
      raw,
      loaded,
      analysis,
      compatibility,
      converted,
      exportPackage,
      error,
      loadSkill,
      clearSkill,
    }),
    [filename, raw, loaded, analysis, compatibility, converted, exportPackage, error],
  );

  return <SkillContext.Provider value={value}>{children}</SkillContext.Provider>;
}

export function useSkill(): SkillState {
  return useContext(SkillContext);
}
