import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { galleryImages } from "@/lib/galleryData";

export const metadata = {
  title: "Gallery | Md Yasin Hossain Akash",
  description: "Moments from hackathons, graduation, workshops, and academic milestones.",
};

export default function GalleryPage() {
  return (
    <main className="mx-auto max-w-[860px] px-6 py-16">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 font-mono text-xs text-gray-400 transition hover:text-gray-900"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        Back to Portfolio
      </Link>

      <header className="mt-8 border-b border-gray-100 pb-6">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.15em] text-emerald-600">
          Moments
        </p>
        <h1 className="mt-2 text-3xl font-bold text-gray-900">Gallery</h1>
        <p className="mt-2 text-sm text-gray-500">
          Highlights from hackathons, graduation, workshops, and academic milestones.
        </p>
      </header>

      <div className="mt-10 grid gap-8 sm:grid-cols-2">
        {galleryImages.map((item) => {
          const src = item.image?.local || item.image?.url;
          if (!src) return null;
          return (
            <figure
              key={item.id}
              className="group overflow-hidden rounded-lg border border-gray-100 bg-white"
            >
              <img
                src={src}
                alt={item.title}
                className="h-56 w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                loading="lazy"
              />
              <figcaption className="max-h-0 overflow-hidden px-4 py-0 opacity-0 transition-all duration-300 ease-out group-hover:max-h-48 group-hover:py-4 group-hover:opacity-100">
                <p className="text-sm font-semibold text-gray-900">{item.title}</p>
                {item.description && (
                  <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-gray-500">
                    {item.description}
                  </p>
                )}
                {(item.location || item.date) && (
                  <p className="mt-2 font-mono text-[11px] text-gray-400">
                    {[item.location, item.date].filter(Boolean).join(" · ")}
                  </p>
                )}
              </figcaption>
            </figure>
          );
        })}
      </div>
    </main>
  );
}
