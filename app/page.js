import { ArrowUpRight } from "lucide-react";
import Header from "@/components/Header";
import Section from "@/components/Section";
import ProjectRow from "@/components/ProjectRow";
import SkillsTable from "@/components/SkillsTable";
import ExperienceRow from "@/components/ExperienceRow";
import AwardRow from "@/components/AwardRow";
import { getPortfolio } from "@/lib/getPortfolio";

export const dynamic = "force-dynamic";

export default async function Home() {
  const {
    profile,
    projects,
    otherProjects,
    publications,
    skills,
    learning,
    experience,
    education,
    awards,
    community,
  } = await getPortfolio();
  return (
    <>
      <main className="mx-auto max-w-[860px] px-6 py-16">
        <Header />

        <Section title="Projects">
          {projects.map((p) => <ProjectRow key={p.name} {...p} />)}
          {otherProjects.length > 0 && (
            <div className="mt-6 pt-2">
              <p className="mb-2 font-mono text-[11px] font-semibold uppercase tracking-[0.15em] text-emerald-600">
                More Projects
              </p>
              <ul>
                {otherProjects.map((p) => (
                  <li
                    key={p.name}
                    className="flex items-baseline justify-between gap-4 border-b border-gray-100 py-2 text-sm last:border-0"
                  >
                    <div>
                      <span className="font-medium text-gray-900">{p.name}</span>
                      {p.note && <span className="ml-2 text-gray-500">— {p.note}</span>}
                    </div>
                    {(p.href || p.caseStudy?.slug) && (
                      <div className="flex shrink-0 items-center gap-3 text-xs font-medium">
                        {p.href && (
                          <a
                            href={p.href}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-0.5 text-emerald-700 transition hover:text-emerald-900"
                          >
                            GitHub
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        )}
                        {p.caseStudy?.slug && (
                          <a
                            href={`/projects/${p.caseStudy.slug}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-0.5 text-emerald-700 transition hover:text-emerald-900"
                          >
                            Case Study
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Section>

        <Section title="Publications">
          {publications.map((p) => <ProjectRow key={p.name} {...p} />)}
        </Section>

        <Section title="Skills">
          <SkillsTable skills={skills} />
        </Section>

        <Section title="Currently Learning">
          <SkillsTable skills={learning} />
        </Section>

        <Section title="Work Experience">
          {experience.map((e) => (
            <ExperienceRow key={`${e.company}-${e.date}`} {...e} />
          ))}
        </Section>

        <Section title="Education">
          {education.map((e) => <AwardRow key={e.title} {...e} />)}
        </Section>

        <Section title="Honors & Awards">
          {awards.map((a) => <AwardRow key={a.title} {...a} />)}
        </Section>

        <Section title="Community">
          {community.map((c) => <ExperienceRow key={`${c.company}-${c.role}`} {...c} />)}
        </Section>

        <Section title="Get in Touch">
          <div className="flex flex-wrap gap-3">
            <a
              href={`mailto:${profile.links.email}`}
              className="rounded-lg bg-gray-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-gray-700"
            >
              Email Me
            </a>
            <span className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm text-gray-900">
              {profile.links.email}
            </span>
          </div>
        </Section>
      </main>

      <footer className="border-t border-gray-100 py-6 text-center text-xs text-gray-400">
        Built by mdyhakash
      </footer>
    </>
  );
}
