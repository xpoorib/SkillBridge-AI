"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Download,
  FileSearch,
  FileText,
  LayoutDashboard,
  Sparkles,
  Upload,
  Wand2,
  Layers,
  X,
} from "lucide-react";
import { useSkill } from "./SkillProvider";
import { useState } from "react";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/upload", label: "Upload Skill", icon: Upload },
  { href: "/analysis", label: "Skill Analysis", icon: FileSearch },
  { href: "/compatibility", label: "Platform Compatibility", icon: Layers },
  { href: "/guides", label: "Installation Guides", icon: FileText },
  { href: "/converter", label: "Skill Converter", icon: Wand2 },
  { href: "/export", label: "Export Center", icon: Download },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { loaded, filename, clearSkill } = useSkill();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const content = (
    <div className="flex h-full flex-col">
      {/* Brand */}
      <Link
        href="/"
        className="flex items-center gap-2.5 px-3 py-5"
        onClick={() => setMobileOpen(false)}
      >
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-md">
          <Sparkles className="h-5 w-5" />
        </div>
        <div className="leading-tight">
          <div className="text-sm font-bold tracking-tight">SkillBridge</div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">AI</div>
        </div>
      </Link>

      {/* Nav */}
      <nav className="flex flex-1 flex-row gap-1 overflow-x-auto px-2 pb-4 lg:flex-col lg:gap-1 lg:overflow-visible">
        {NAV.map((item) => {
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn("nav-link shrink-0", active && "nav-link-active")}
            >
              <item.icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Loaded skill status */}
      <div className="px-2 pb-3 lg:px-2">
        {loaded ? (
          <div className="rounded-lg border border-brand-200 bg-brand-50 p-3 dark:border-brand-900/50 dark:bg-brand-950/40">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[11px] font-semibold uppercase tracking-wide text-brand-700 dark:text-brand-300">
                  Skill loaded
                </div>
                <div className="truncate text-xs text-slate-600 dark:text-slate-300">
                  {filename}
                </div>
              </div>
              <button
                onClick={clearSkill}
                title="Remove skill"
                className="shrink-0 rounded p-1 text-slate-400 hover:bg-slate-200/60 hover:text-slate-600 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        ) : (
          <Link
            href="/upload"
            onClick={() => setMobileOpen(false)}
            className="block rounded-lg border border-dashed border-slate-300 px-3 py-3 text-center text-xs text-slate-500 hover:border-brand-400 hover:text-brand-600 dark:border-slate-700 dark:text-slate-400 dark:hover:text-brand-300"
          >
            Upload a skill to begin
          </Link>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white lg:block dark:border-slate-800 dark:bg-slate-900">
        {content}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="absolute left-0 top-0 h-full w-72 border-r border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900">
            {content}
          </aside>
        </div>
      )}

      {/* Mobile top bar */}
      <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 lg:hidden dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 text-white">
            <Sparkles className="h-4 w-4" />
          </div>
          <span className="text-sm font-bold">SkillBridge AI</span>
        </div>
        <button
          onClick={() => setMobileOpen(true)}
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          aria-label="Open menu"
        >
          <Layers className="h-5 w-5" />
        </button>
      </div>
    </>
  );
}
