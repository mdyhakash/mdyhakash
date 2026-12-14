import fs from "fs";
import path from "path";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { projects, otherProjects } from "@/app/data";

const allProjects = [...projects, ...otherProjects];

function getSlug(p) {
  return typeof p.caseStudy === "string" ? p.caseStudy : p.caseStudy?.slug;
}

export function generateStaticParams() {
  return allProjects
    .filter((p) => getSlug(p))
    .map((p) => ({ slug: getSlug(p) }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const project = allProjects.find((p) => getSlug(p) === slug);
  if (!project) return {};
  return {
    title: `${project.name} — Case Study | Md Yasin Hossain Akash`,
    description: project.desc || project.note,
  };
}

function renderInline(text) {
  const parts = [];
  const regex = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  let lastIndex = 0;
  let match;
  let key = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith("**")) {
      parts.push(
        <strong key={key++} className="font-semibold text-gray-900">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith("*")) {
      parts.push(
        <em key={key++} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    } else if (token.startsWith("`")) {
      parts.push(
        <code
          key={key++}
          className="rounded bg-gray-100 px-1.5 py-0.5 font-mono text-xs text-gray-800"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith("[")) {
      const m = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (m) {
        parts.push(
          <a
            key={key++}
            href={m[2]}
            target="_blank"
            rel="noreferrer"
            className="text-emerald-700 underline hover:text-emerald-900"
          >
            {m[1]}
          </a>
        );
      }
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }
  return parts;
}

function MarkdownContent({ source }) {
  const cleaned = source.replace(/<!--[\s\S]*?-->/g, "");
  const lines = cleaned.split(/\r?\n/);
  const elements = [];
  let i = 0;
  let key = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    if (trimmed.startsWith("```")) {
      const codeLines = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      i++;
      elements.push(
        <pre
          key={key++}
          className="overflow-x-auto rounded-lg border border-gray-100 bg-gray-50 p-4 font-mono text-xs text-gray-800"
        >
          <code>{codeLines.join("\n")}</code>
        </pre>
      );
      continue;
    }

    if (trimmed === "---") {
      elements.push(<hr key={key++} className="my-6 border-gray-100" />);
      i++;
      continue;
    }

    if (trimmed.startsWith("### ")) {
      elements.push(
        <h3 key={key++} className="mt-6 text-base font-semibold text-gray-900">
          {renderInline(trimmed.slice(4))}
        </h3>
      );
      i++;
      continue;
    }

    if (trimmed.startsWith("## ")) {
      elements.push(
        <h2
          key={key++}
          className="mt-10 mb-3 font-mono text-[11px] font-semibold uppercase tracking-[0.15em] text-emerald-600"
        >
          {trimmed.slice(3)}
        </h2>
      );
      i++;
      continue;
    }

    if (trimmed.startsWith("# ")) {
      elements.push(
        <h2 key={key++} className="mt-8 text-xl font-bold text-gray-900">
          {renderInline(trimmed.slice(2))}
        </h2>
      );
      i++;
      continue;
    }

    const imgMatch = trimmed.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (imgMatch) {
      elements.push(
        <figure key={key++} className="my-4 overflow-hidden rounded-lg border border-gray-100">
          <Image
            src={imgMatch[2]}
            alt={imgMatch[1] || "Screenshot"}
            width={860}
            height={540}
            className="h-auto w-full object-cover"
          />
          {imgMatch[1] && (
            <figcaption className="border-t border-gray-100 bg-gray-50 px-4 py-2 font-mono text-xs text-gray-500">
              {imgMatch[1]}
            </figcaption>
          )}
        </figure>
      );
      i++;
      continue;
    }

    if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
      const items = [];
      while (
        i < lines.length &&
        (lines[i].trim().startsWith("- ") || lines[i].trim().startsWith("* "))
      ) {
        items.push(lines[i].trim().slice(2));
        i++;
      }
      elements.push(
        <ul key={key++} className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-gray-600">
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ul>
      );
      continue;
    }

    elements.push(
      <p key={key++} className="text-sm leading-relaxed text-gray-600">
        {renderInline(trimmed)}
      </p>
    );
    i++;
  }

  return <div className="mt-8 space-y-4">{elements}</div>;
}

export default async function CaseStudyPage({ params }) {
  const { slug } = await params;
  const project = allProjects.find((p) => getSlug(p) === slug);

  if (!project) {
    notFound();
  }

  const mdPath = path.join(process.cwd(), "case-studies", `${slug}.md`);
  if (!fs.existsSync(mdPath)) {
    notFound();
  }
  const markdown = fs.readFileSync(mdPath, "utf8");

  const { name, desc, note, tech, links = [], href } = project;
  const displayLinks =
    links.length > 0 ? links : href ? [{ label: "GitHub", href }] : [];

  return (
    <main className="mx-auto max-w-[860px] px-6 py-16">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 font-mono text-xs text-gray-400 transition hover:text-gray-900"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        Back to Portfolio
      </Link>

      <header className="mt-8 border-b border-gray-100 pb-8">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.15em] text-emerald-600">
          Case Study
        </p>
        <h1 className="mt-2 text-3xl font-bold text-gray-900">{name}</h1>
        {(desc || note) && <p className="mt-3 leading-relaxed">{desc || note}</p>}
        {tech && <p className="mt-3 font-mono text-xs text-gray-400">{tech}</p>}

        {displayLinks.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-xs font-medium">
            {displayLinks.map((l) => (
              <a
                key={l.label}
                href={l.href}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-0.5 text-emerald-700 transition hover:text-emerald-900"
              >
                {l.label}
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            ))}
          </div>
        )}
      </header>

      <MarkdownContent source={markdown} />
    </main>
  );
}
