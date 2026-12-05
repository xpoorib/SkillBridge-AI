import type { Metadata } from "next";
import "./globals.css";
import AppShell from "@/components/AppShell";

export const metadata: Metadata = {
  title: "SkillBridge AI",
  description:
    "Turn one Markdown skill file into actionable, platform-specific setup instructions for ChatGPT, Claude, Gemini, Cursor, Copilot, Windsurf, Cline, OpenCode and more.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
