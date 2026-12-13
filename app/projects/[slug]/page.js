import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { getPortfolio } from "@/lib/getPortfolio";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const { projects, otherProjects } = await getPortfolio();
  const allProjects = [...projects, ...otherProjects];
  const project = allProjects.find((p) => p.caseStudy?.slug === slug);
  if (!project) return {};
  return {
    title: `${project.name} — Case Study | Md Yasin Hossain Akash`,
    description: project.caseStudy.summary || project.desc || project.note,
  };
}

export default async function CaseStudyPage({ params }) {
  const { slug } = await params;
  const { projects, otherProjects } = await getPortfolio();
  const allProjects = [...projects, ...otherProjects];
  const project = allProjects.find((p) => p.caseStudy?.slug === slug);

  if (!project || !project.caseStudy) {
    notFound();
  }

  const { name, desc, note, tech, links = [], href, caseStudy } = project;
  const { summary, sections = [], screenshots = [] } = caseStudy;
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
        <p className="mt-3 leading-relaxed">{summary || desc || note}</p>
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

      {sections.length > 0 && (
        <div className="mt-10 space-y-10">
          {sections.map((s) => (
            <section key={s.title}>
              <h2 className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-[0.15em] text-emerald-600">
                {s.title}
              </h2>
              <p className="text-sm leading-relaxed text-gray-600">{s.body}</p>
            </section>
          ))}
        </div>
      )}

      {screenshots.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-5 font-mono text-[11px] font-semibold uppercase tracking-[0.15em] text-emerald-600">
            Screenshots
          </h2>
          <div className="space-y-6">
            {screenshots.map((shot) => (
              <figure key={shot.src} className="overflow-hidden rounded-lg border border-gray-100">
                <Image
                  src={shot.src}
                  alt={shot.alt || name}
                  width={860}
                  height={540}
                  className="h-auto w-full object-cover"
                />
                {shot.caption && (
                  <figcaption className="border-t border-gray-100 bg-gray-50 px-4 py-2 font-mono text-xs text-gray-500">
                    {shot.caption}
                  </figcaption>
                )}
              </figure>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
