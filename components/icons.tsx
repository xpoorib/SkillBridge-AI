"use client";

import {
  Boxes,
  Bot,
  Github,
  MessageSquare,
  MousePointer2,
  Sparkles,
  Terminal,
  Wind,
  type LucideIcon,
} from "lucide-react";

/** Maps platform module `icon` keys to Lucide icon components. */
const ICONS: Record<string, LucideIcon> = {
  messageSquare: MessageSquare,
  sparkles: Sparkles,
  cursor: MousePointer2,
  github: Github,
  wind: Wind,
  bot: Bot,
  terminal: Terminal,
  boxes: Boxes,
};

export function PlatformIcon({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  const Icon = ICONS[name] ?? Boxes;
  return <Icon className={className} />;
}
