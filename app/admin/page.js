"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, Plus, Trash2, ArrowUp, ArrowDown } from "lucide-react";

const TABS = [
  { key: "profile", label: "Profile" },
  { key: "projects", label: "Projects" },
  { key: "otherProjects", label: "More Projects" },
  { key: "publications", label: "Publications" },
  { key: "skills", label: "Skills" },
  { key: "learning", label: "Learning" },
  { key: "experience", label: "Experience" },
  { key: "education", label: "Education" },
  { key: "awards", label: "Awards" },
  { key: "community", label: "Community" },
];

const EMPTY_TEMPLATES = {
  projects: { name: "", desc: "", tech: "", links: [] },
  otherProjects: { name: "", note: "", href: "" },
  publications: { name: "", desc: "", tech: "", links: [] },
  skills: { label: "", items: "" },
  learning: { label: "", items: "" },
  experience: { company: "", role: "", date: "", desc: "" },
  education: { title: "", sub: "", year: "" },
  awards: { title: "", sub: "", year: "" },
  community: { company: "", role: "", date: "", desc: "" },
};

const inputCls =
  "w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-gray-900";
const labelCls = "mb-1 block font-mono text-[11px] uppercase tracking-wider text-gray-500";

export default function AdminPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authed, setAuthed] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [tab, setTab] = useState("profile");
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");

  async function loadData() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/data");
      if (res.status === 401) {
        setAuthed(false);
        setData(null);
      } else if (res.ok) {
        setData(await res.json());
        setAuthed(true);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleLogin(e) {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const json = await res.json();
    if (!res.ok) {
      setError(json.error || "Login failed");
      return;
    }
    setPassword("");
    await loadData();
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthed(false);
    setData(null);
  }

  async function handleSave() {
    setSaving(true);
    setStatus("");
    try {
      const res = await fetch("/api/admin/data", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        setStatus("Saved!");
        setTimeout(() => setStatus(""), 2500);
      } else {
        setStatus("Failed to save");
      }
    } finally {
      setSaving(false);
    }
  }

  function updateListItem(section, index, updated) {
    setData((prev) => {
      const next = [...prev[section]];
      next[index] = updated;
      return { ...prev, [section]: next };
    });
  }

  function addListItem(section) {
    setData((prev) => ({
      ...prev,
      [section]: [...prev[section], structuredClone(EMPTY_TEMPLATES[section])],
    }));
  }

  function deleteListItem(section, index) {
    setData((prev) => ({
      ...prev,
      [section]: prev[section].filter((_, i) => i !== index),
    }));
  }

  function moveListItem(section, index, dir) {
    const target = index + dir;
    setData((prev) => {
      const list = [...prev[section]];
      if (target < 0 || target >= list.length) return prev;
      [list[index], list[target]] = [list[target], list[index]];
      return { ...prev, [section]: list };
    });
  }

  if (loading) {
    return (
      <main className="mx-auto max-w-[860px] px-6 py-24 text-center text-sm text-gray-400">
        Loading...
      </main>
    );
  }

  if (!authed) {
    return (
      <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center px-6">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.15em] text-emerald-600">
          Portfolio Admin
        </p>
        <h1 className="mt-2 text-2xl font-bold text-gray-900">Sign In</h1>
        <form onSubmit={handleLogin} className="mt-6 space-y-4">
          <div>
            <label className={labelCls}>Gmail</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="mdyhakash@gmail.com"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputCls}
            />
          </div>
          {error && <p className="text-xs text-red-600">{error}</p>}
          <button
            type="submit"
            className="w-full rounded-lg bg-gray-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-gray-700"
          >
            Login
          </button>
        </form>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-[960px] px-6 py-10">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 pb-6">
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.15em] text-emerald-600">
            Portfolio CMS
          </p>
          <h1 className="text-2xl font-bold text-gray-900">Admin Panel</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {status && <span className="font-mono text-xs text-emerald-700">{status}</span>}
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-xs font-medium text-gray-900 hover:bg-gray-100"
          >
            View Site <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
          <button
            onClick={handleSave}
            disabled={saving}
            className="rounded-lg bg-gray-900 px-4 py-2 text-xs font-medium text-white transition hover:bg-gray-700 disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
          <button
            onClick={handleLogout}
            className="rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-gray-600 hover:bg-gray-50"
          >
            Logout
          </button>
        </div>
      </header>

      <nav className="mt-6 flex flex-wrap gap-1.5 border-b border-gray-100 pb-4">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              tab === t.key
                ? "bg-gray-900 text-white"
                : "bg-gray-50 text-gray-600 hover:bg-gray-100"
            }`}
          >
            {t.label}
          </button>
        ))}
      </nav>

      <section className="mt-8">
        {tab === "profile" ? (
          <div className="space-y-4 rounded-xl border border-gray-100 p-6">
            <div>
              <label className={labelCls}>Name</label>
              <input
                className={inputCls}
                value={data.profile.name}
                onChange={(e) =>
                  setData({ ...data, profile: { ...data.profile, name: e.target.value } })
                }
              />
            </div>
            <div>
              <label className={labelCls}>Bio</label>
              <textarea
                rows={3}
                className={inputCls}
                value={data.profile.bio}
                onChange={(e) =>
                  setData({ ...data, profile: { ...data.profile, bio: e.target.value } })
                }
              />
            </div>
            <div>
              <label className={labelCls}>Highlight (Italic)</label>
              <input
                className={inputCls}
                value={data.profile.highlight}
                onChange={(e) =>
                  setData({ ...data, profile: { ...data.profile, highlight: e.target.value } })
                }
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {["github", "linkedin", "email", "resume"].map((k) => (
                <div key={k}>
                  <label className={labelCls}>{k}</label>
                  <input
                    className={inputCls}
                    value={data.profile.links[k] || ""}
                    onChange={(e) =>
                      setData({
                        ...data,
                        profile: {
                          ...data.profile,
                          links: { ...data.profile.links, [k]: e.target.value },
                        },
                      })
                    }
                  />
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="font-mono text-xs text-gray-400">
                {data[tab]?.length || 0} item(s)
              </p>
              <button
                onClick={() => addListItem(tab)}
                className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs font-medium text-gray-900 hover:bg-gray-100"
              >
                <Plus className="h-3.5 w-3.5" /> Add Item
              </button>
            </div>

            {data[tab]?.map((item, idx) => (
              <div key={idx} className="rounded-xl border border-gray-100 p-5">
                <div className="mb-4 flex items-center justify-between border-b border-gray-100 pb-2">
                  <span className="font-mono text-xs font-semibold text-gray-400">
                    #{idx + 1}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => moveListItem(tab, idx, -1)}
                      className="rounded p-1 text-gray-400 hover:bg-gray-50 hover:text-gray-900"
                      title="Move up"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => moveListItem(tab, idx, 1)}
                      className="rounded p-1 text-gray-400 hover:bg-gray-50 hover:text-gray-900"
                      title="Move down"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => deleteListItem(tab, idx)}
                      className="rounded p-1 text-red-500 hover:bg-red-50"
                      title="Delete"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  {Object.keys(EMPTY_TEMPLATES[tab]).map((field) => {
                    if (field === "links") {
                      const links = item.links || [];
                      return (
                        <div key={field}>
                          <div className="mb-1 flex items-center justify-between">
                            <label className={labelCls}>Links</label>
                            <button
                              type="button"
                              onClick={() =>
                                updateListItem(tab, idx, {
                                  ...item,
                                  links: [...links, { label: "", href: "" }],
                                })
                              }
                              className="text-xs font-medium text-emerald-700 hover:underline"
                            >
                              + Add Link
                            </button>
                          </div>
                          <div className="space-y-2">
                            {links.map((l, li) => (
                              <div key={li} className="flex gap-2">
                                <input
                                  placeholder="Label (Live, Frontend...)"
                                  className={inputCls}
                                  value={l.label}
                                  onChange={(e) => {
                                    const nextLinks = [...links];
                                    nextLinks[li] = { ...l, label: e.target.value };
                                    updateListItem(tab, idx, { ...item, links: nextLinks });
                                  }}
                                />
                                <input
                                  placeholder="https://..."
                                  className={inputCls}
                                  value={l.href}
                                  onChange={(e) => {
                                    const nextLinks = [...links];
                                    nextLinks[li] = { ...l, href: e.target.value };
                                    updateListItem(tab, idx, { ...item, links: nextLinks });
                                  }}
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateListItem(tab, idx, {
                                      ...item,
                                      links: links.filter((_, k) => k !== li),
                                    })
                                  }
                                  className="rounded px-2 text-red-500 hover:bg-red-50"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    }

                    const isLong = field === "desc" || field === "items";
                    return (
                      <div key={field}>
                        <label className={labelCls}>{field}</label>
                        {isLong ? (
                          <textarea
                            rows={2}
                            className={inputCls}
                            value={item[field] || ""}
                            onChange={(e) =>
                              updateListItem(tab, idx, { ...item, [field]: e.target.value })
                            }
                          />
                        ) : (
                          <input
                            className={inputCls}
                            value={item[field] || ""}
                            onChange={(e) =>
                              updateListItem(tab, idx, { ...item, [field]: e.target.value })
                            }
                          />
                        )}
                      </div>
                    );
                  })}

                  {(tab === "projects" || tab === "otherProjects") && (
                    <div className="mt-3 border-t border-gray-100 pt-3">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[11px] uppercase tracking-wider text-emerald-700">
                          Case Study
                        </span>
                        {item.caseStudy ? (
                          <button
                            type="button"
                            onClick={() => {
                              const copy = { ...item };
                              delete copy.caseStudy;
                              updateListItem(tab, idx, copy);
                            }}
                            className="text-xs text-red-500 hover:underline"
                          >
                            Remove Case Study
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              updateListItem(tab, idx, {
                                ...item,
                                caseStudy: {
                                  slug: (item.name || "project")
                                    .toLowerCase()
                                    .replace(/[^a-z0-9]+/g, "-"),
                                  summary: "",
                                  sections: [{ title: "Overview", body: "" }],
                                  screenshots: [],
                                },
                              })
                            }
                            className="text-xs font-medium text-emerald-700 hover:underline"
                          >
                            + Enable Case Study
                          </button>
                        )}
                      </div>

                      {item.caseStudy && (
                        <div className="mt-3 space-y-2 rounded-lg bg-gray-50 p-3">
                          <div>
                            <label className={labelCls}>Slug</label>
                            <input
                              className={inputCls}
                              value={item.caseStudy.slug || ""}
                              onChange={(e) =>
                                updateListItem(tab, idx, {
                                  ...item,
                                  caseStudy: { ...item.caseStudy, slug: e.target.value },
                                })
                              }
                            />
                          </div>
                          <div>
                            <label className={labelCls}>Summary</label>
                            <textarea
                              rows={2}
                              className={inputCls}
                              value={item.caseStudy.summary || ""}
                              onChange={(e) =>
                                updateListItem(tab, idx, {
                                  ...item,
                                  caseStudy: { ...item.caseStudy, summary: e.target.value },
                                })
                              }
                            />
                          </div>

                          {/* Case Study Sections */}
                          <div className="pt-2">
                            <div className="mb-1 flex items-center justify-between">
                              <label className={labelCls}>Case Study Sections</label>
                              <button
                                type="button"
                                onClick={() =>
                                  updateListItem(tab, idx, {
                                    ...item,
                                    caseStudy: {
                                      ...item.caseStudy,
                                      sections: [
                                        ...(item.caseStudy.sections || []),
                                        { title: "", body: "" },
                                      ],
                                    },
                                  })
                                }
                                className="text-xs font-medium text-emerald-700 hover:underline"
                              >
                                + Add Section
                              </button>
                            </div>
                            <div className="space-y-2">
                              {(item.caseStudy.sections || []).map((sec, si) => (
                                <div key={si} className="space-y-1.5 rounded border border-gray-200 bg-white p-2.5">
                                  <div className="flex gap-2">
                                    <input
                                      placeholder="Section title (e.g. Overview, Architecture)"
                                      className={inputCls}
                                      value={sec.title || ""}
                                      onChange={(e) => {
                                        const next = [...(item.caseStudy.sections || [])];
                                        next[si] = { ...sec, title: e.target.value };
                                        updateListItem(tab, idx, {
                                          ...item,
                                          caseStudy: { ...item.caseStudy, sections: next },
                                        });
                                      }}
                                    />
                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateListItem(tab, idx, {
                                          ...item,
                                          caseStudy: {
                                            ...item.caseStudy,
                                            sections: (item.caseStudy.sections || []).filter(
                                              (_, k) => k !== si
                                            ),
                                          },
                                        })
                                      }
                                      className="rounded px-2 text-red-500 hover:bg-red-50"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  </div>
                                  <textarea
                                    rows={2}
                                    placeholder="Section content..."
                                    className={inputCls}
                                    value={sec.body || ""}
                                    onChange={(e) => {
                                      const next = [...(item.caseStudy.sections || [])];
                                      next[si] = { ...sec, body: e.target.value };
                                      updateListItem(tab, idx, {
                                        ...item,
                                        caseStudy: { ...item.caseStudy, sections: next },
                                      });
                                    }}
                                  />
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Screenshots */}
                          <div className="pt-2">
                            <div className="mb-1 flex items-center justify-between">
                              <label className={labelCls}>Screenshots</label>
                              <button
                                type="button"
                                onClick={() =>
                                  updateListItem(tab, idx, {
                                    ...item,
                                    caseStudy: {
                                      ...item.caseStudy,
                                      screenshots: [
                                        ...(item.caseStudy.screenshots || []),
                                        { src: "", alt: "", caption: "" },
                                      ],
                                    },
                                  })
                                }
                                className="text-xs font-medium text-emerald-700 hover:underline"
                              >
                                + Add Screenshot
                              </button>
                            </div>
                            <div className="space-y-2">
                              {(item.caseStudy.screenshots || []).map((shot, si) => (
                                <div key={si} className="space-y-1.5 rounded border border-gray-200 bg-white p-2.5">
                                  <div className="flex gap-2">
                                    <input
                                      placeholder="Image URL (e.g. https://res.cloudinary.com/...)"
                                      className={inputCls}
                                      value={shot.src || ""}
                                      onChange={(e) => {
                                        const next = [...(item.caseStudy.screenshots || [])];
                                        next[si] = { ...shot, src: e.target.value };
                                        updateListItem(tab, idx, {
                                          ...item,
                                          caseStudy: { ...item.caseStudy, screenshots: next },
                                        });
                                      }}
                                    />
                                    <label className="shrink-0 cursor-pointer rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-xs font-medium text-gray-900 hover:bg-gray-100">
                                      Upload
                                      <input
                                        type="file"
                                        accept="image/*"
                                        className="hidden"
                                        onChange={async (e) => {
                                          const file = e.target.files?.[0];
                                          if (!file) return;
                                          const fd = new FormData();
                                          fd.append("file", file);
                                          const res = await fetch("/api/admin/upload", {
                                            method: "POST",
                                            body: fd,
                                          });
                                          if (res.ok) {
                                            const { url } = await res.json();
                                            const next = [...(item.caseStudy.screenshots || [])];
                                            next[si] = { ...shot, src: url };
                                            updateListItem(tab, idx, {
                                              ...item,
                                              caseStudy: { ...item.caseStudy, screenshots: next },
                                            });
                                          }
                                        }}
                                      />
                                    </label>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateListItem(tab, idx, {
                                          ...item,
                                          caseStudy: {
                                            ...item.caseStudy,
                                            screenshots: (item.caseStudy.screenshots || []).filter(
                                              (_, k) => k !== si
                                            ),
                                          },
                                        })
                                      }
                                      className="rounded px-2 text-red-500 hover:bg-red-50"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  </div>
                                  <div className="grid gap-2 sm:grid-cols-2">
                                    <input
                                      placeholder="Alt text"
                                      className={inputCls}
                                      value={shot.alt || ""}
                                      onChange={(e) => {
                                        const next = [...(item.caseStudy.screenshots || [])];
                                        next[si] = { ...shot, alt: e.target.value };
                                        updateListItem(tab, idx, {
                                          ...item,
                                          caseStudy: { ...item.caseStudy, screenshots: next },
                                        });
                                      }}
                                    />
                                    <input
                                      placeholder="Caption (optional)"
                                      className={inputCls}
                                      value={shot.caption || ""}
                                      onChange={(e) => {
                                        const next = [...(item.caseStudy.screenshots || [])];
                                        next[si] = { ...shot, caption: e.target.value };
                                        updateListItem(tab, idx, {
                                          ...item,
                                          caseStudy: { ...item.caseStudy, screenshots: next },
                                        });
                                      }}
                                    />
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
