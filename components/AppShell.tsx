"use client";

import { ThemeProvider } from "./ThemeProvider";
import { SkillProvider } from "./SkillProvider";
import Sidebar from "./Sidebar";

export default function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <SkillProvider>
        <div className="flex min-h-screen flex-col lg:flex-row">
          <Sidebar />
          <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">
            <div className="mx-auto w-full max-w-6xl animate-fade-in">{children}</div>
          </main>
        </div>
      </SkillProvider>
    </ThemeProvider>
  );
}
