import fs from "fs";
import path from "path";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { marked } from "marked";
import ScreenshotSlider from "@/components/ScreenshotSlider";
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

  let markdown = fs.readFileSync(mdPath, "utf8");
  const previewMatch = markdown.match(/\r?\n## Preview\r?\n([\s\S]*)$/i);
  const previewImages = [];
  if (previewMatch) {
    const imgRegex = /!\[([^\]]*)\]\(([^)]+)\)/g;
    let m;
    while ((m = imgRegex.exec(previewMatch[1])) !== null) {
      previewImages.push({ alt: m[1], src: m[2] });
    }
    markdown = markdown.slice(0, previewMatch.index);
  }
  const html = marked.parse(markdown, { gfm: true, breaks: false });

  const { name, desc, note, tech, links = [], href } = project;
  const displayLinks =
    links.length > 0 ? links : href ? [{ label: "GitHub", href }] : [];

  return (
    <main className="mx-auto max-w-[860px] overflow-x-hidden px-4 py-12 sm:px-6 sm:py-16">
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
        <h1 className="mt-2 text-2xl font-bold text-gray-900 sm:text-3xl">{name}</h1>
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

      <article
        className="mt-8 space-y-4 break-words text-sm leading-relaxed text-gray-600
          [&_h2]:mt-10 [&_h2]:mb-3 [&_h2]:font-mono [&_h2]:text-[11px] [&_h2]:font-semibold [&_h2]:uppercase [&_h2]:tracking-[0.15em] [&_h2]:text-emerald-600
          [&_h3]:mt-7 [&_h3]:mb-2 [&_h3]:text-base [&_h3]:font-semibold [&_h3]:text-gray-900
          [&_h4]:mt-5 [&_h4]:mb-1.5 [&_h4]:text-sm [&_h4]:font-semibold [&_h4]:text-gray-900
          [&_p]:leading-relaxed
          [&_strong]:font-semibold [&_strong]:text-gray-900
          [&_a]:break-all [&_a]:text-emerald-700 [&_a]:underline [&_a:hover]:text-emerald-900
          [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5
          [&_ol]:list-decimal [&_ol]:space-y-1.5 [&_ol]:pl-5
          [&_li>ul]:mt-1.5 [&_li>ol]:mt-1.5
          [&_code]:break-words [&_code]:rounded [&_code]:bg-gray-100 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-xs [&_code]:text-gray-800
          [&_pre]:max-w-full [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:border [&_pre]:border-gray-100 [&_pre]:bg-gray-50 [&_pre]:p-4
          [&_pre_code]:bg-transparent [&_pre_code]:p-0
          [&_blockquote]:border-l-2 [&_blockquote]:border-emerald-600 [&_blockquote]:pl-4 [&_blockquote]:italic
          [&_hr]:my-6 [&_hr]:border-gray-100
          [&_table]:my-4 [&_table]:block [&_table]:w-full [&_table]:overflow-x-auto [&_table]:border-collapse [&_table]:text-left [&_table]:text-xs
          [&_th]:border-b [&_th]:border-gray-200 [&_th]:bg-gray-50 [&_th]:px-3 [&_th]:py-2 [&_th]:font-mono [&_th]:font-semibold [&_th]:text-gray-900
          [&_td]:border-b [&_td]:border-gray-100 [&_td]:px-3 [&_td]:py-2
          [&_img]:my-4 [&_img]:h-auto [&_img]:w-full [&_img]:rounded-lg [&_img]:border [&_img]:border-gray-100"
        dangerouslySetInnerHTML={{ __html: html }}
      />

      <ScreenshotSlider images={previewImages} />
    </main>
  );
}
