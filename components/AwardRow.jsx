import { ArrowUpRight } from "lucide-react";

export default function AwardRow({ title, sub, year, credentialUrl }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5">
      <div>
        <p className="text-sm font-medium text-gray-900">{title}</p>
        {sub && <p className="text-xs text-gray-400">{sub}</p>}
      </div>
      <div className="flex shrink-0 items-center gap-3">
        {year && <span className="font-mono text-xs text-gray-400">{year}</span>}
        {credentialUrl && (
          <a
            href={credentialUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-0.5 text-xs font-medium text-emerald-700 transition hover:text-emerald-900"
          >
            Credential
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        )}
      </div>
    </div>
  );
}
