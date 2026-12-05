# SkillBridge AI

**Turn one Markdown skill file into actionable, platform-specific setup instructions.**

SkillBridge AI analyzes a `.md` skill file (following the open **Agent Skills**
standard — a `SKILL.md` with YAML frontmatter), detects its structure,
metadata, dependencies and capabilities, then generates **verified**
installation guides and platform-specific adapted skill files for every
supported AI platform.

> The original uploaded file is **never** modified. Every generated file is a
> separate output.

## Supported platforms

| Platform | Native SKILL.md | Notes |
| --- | --- | --- |
| ChatGPT | ✅ (in-app upload / Project) | Skills feature on eligible plans; Projects work on all plans |
| Claude | ✅ | Claude Code filesystem skills; claude.ai ZIP upload |
| Google Gemini CLI | ✅ | `.gemini/skills` or `.agents/skills` alias |
| Cursor | ✅ | `.cursor/skills` / `.agents/skills` |
| GitHub Copilot | ✅ | `.github/skills` / `.agents/skills` |
| Windsurf | ✅ | `.windsurf/skills` (current `.devin/skills`) |
| Cline | ✅ | `.cline/skills` (enable the Skills feature) |
| OpenCode | ✅ | `.opencode/skills` / `.agents/skills` |
| Universal (`.agents` / `AGENTS.md`) | ✅ | Portable bridge for other compatible agents |

Every platform module carries its **source URLs** and a **verification level**,
so you can confirm any claim against the official documentation.

## Features

1. **Skill File Analyzer** — upload `.md` files or paste Markdown. Parses
   frontmatter, metadata, structure, dependencies, tools and requirements;
   detects the recognized skill format and explains what the skill does in plain
   language.
2. **Platform Compatibility Analysis** — a per-platform status, a 0–100 score,
   required modifications, supported vs. unsupported features, and install
   requirements. Nothing is claimed without evidence.
3. **Platform-Specific Installation Guides** — step-by-step instructions
   (where to put the file, directory structure, renaming/modification, config,
   activation, verification), each step tagged **verified** or **assumption**.
4. **Automatic Skill Adaptation** — generates a separate, platform-specific
   `SKILL.md` (plus supporting files where a platform needs them) while
   preserving the original instructions verbatim.
5. **Skill Explanation** — overview, capabilities, dependencies, usage
   examples, limitations and recommended platforms.
6. **Export Center** — download individual adapted files, download guides, or
   export the complete package as a ZIP. Copy any file or snippet.

## Quick start

```bash
npm install
npm run dev      # http://localhost:3000
```

Build for production:

```bash
npm run build
npm start
```

A sample skill is included at [`samples/pdf-extract.md`](samples/pdf-extract.md)
— load it from the **Upload Skill** page (or paste its contents) to try the
full pipeline.

## How it works

```
app/                 Next.js App Router pages (Dashboard, Upload, Analysis,
                     Compatibility, Guides, Converter, Export)
components/          React UI: shell, sidebar, providers, Markdown renderer, UI kit
lib/skill/
  types.ts           shared analysis types
  parser.ts          frontmatter + Markdown structure parsing (dependency-free)
  analyzer.ts        format detection, metadata/signal extraction, validation
  compatibility.ts   per-platform compatibility scoring
  converter.ts       platform-specific SKILL.md generation
  guide.ts           installation-guide Markdown generation
  export.ts          export-package assembly
lib/platforms/
  types.ts           PlatformModule contract
  registry.ts        the list of supported platforms (single source of truth)
  *.ts               one module per platform, encoding verified facts + sources
```

All analysis runs **client-side** in the browser — no skill content is
uploaded to any server.

### Adding a new platform

The app is deliberately modular. To support another AI platform:

1. Create `lib/platforms/<name>.ts` exporting a `PlatformModule` object that
   encodes the platform's verified skill locations, features, guide steps and
   source URLs (see `lib/platforms/claude.ts` for the template).
2. Import and add it to the `PLATFORMS` array in `lib/platforms/registry.ts`.

No other code changes are needed — compatibility, conversion, guides and export
all read from the registry automatically.

## Honesty principles

- **No fabricated commands or paths.** Installation steps, directory paths and
  commands come from each platform's official documentation.
- **Verified vs. assumption.** Each guide step is tagged `verified` or
  `assumption`, and every platform module lists its sources.
- **Original untouched.** The uploaded file is stored as-is; all adaptations are
  separate generated files.
- **No unsupported feature claims.** If a platform can't run scripts or use a
  feature, the compatibility analysis flags it as unsupported.

## Tech stack

- Next.js 15 (App Router) + React 19 + TypeScript
- Tailwind CSS (dark mode)
- JSZip (client-side ZIP export)
- lucide-react (icons)
