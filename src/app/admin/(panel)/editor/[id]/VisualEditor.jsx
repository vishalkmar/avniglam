"use client";

import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  ExternalLink,
  Eye,
  EyeOff,
  Monitor,
  Plus,
  Redo2,
  Smartphone,
  Tablet,
  Trash2,
  Undo2,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { SectionForm } from "@/app/admin/(panel)/pages/[id]/SectionDrawer";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { useToast } from "@/components/ui/Feedback";
import { Alert, Skeleton } from "@/components/ui/Static";
import { adminJson } from "@/lib/client/adminFetch";
import { makeNonce, message, readMessage, setPath as setAt } from "@/lib/editor/protocol";
import { TEMPLATES } from "@/lib/pages-shared";
import { normaliseSection, SECTIONS } from "@/lib/sections/registry";
import { cn } from "@/lib/utils";

const DEVICES = [
  { id: "desktop", label: "Desktop", width: "100%", Icon: Monitor },
  { id: "tablet", label: "Tablet", width: "820px", Icon: Tablet },
  { id: "phone", label: "Phone", width: "390px", Icon: Smartphone },
];
const HEAD_FIELDS = ["eyebrow", "title", "intro"];
const LABELS = Object.fromEntries(Object.entries(SECTIONS).map(([k, d]) => [k, d.label]));
const snapshot = (c) => JSON.stringify(c);

/**
 * Visual editor (Admin > Visual editor): the page list and its blocks on the left, the real page (draft
 * preview) in the middle, the selected block's Content and Style on the right. Clicking the page selects
 * a block; changes are saved to the draft automatically and shown on the page; Publish makes them live.
 */
export function VisualEditor({ page, pages, items, perms }) {
  const router = useRouter();
  const toast = useToast();
  const frame = useRef(null);
  const [nonce, setNonce] = useState(null);
  const [ready, setReady] = useState(false);
  const [content, setContent] = useState(null);
  const [saved, setSaved] = useState("");
  const [status, setStatus] = useState("idle"); // idle | saving | error
  const [savedAt, setSavedAt] = useState(null);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);
  const [side, setSide] = useState(null); // { kind: "chrome", part } | { kind: "item", item }
  const [device, setDevice] = useState("desktop");
  const [panel, setPanel] = useState("content");
  const [path, setPath] = useState(page.path ?? items?.[0]?.path ?? "/");
  const [adding, setAdding] = useState(false);
  const [past, setPast] = useState([]);
  const [future, setFuture] = useState([]);
  const lastScroll = useRef(0);
  const keys = useRef(null); // shortcut handler, also called for keys pressed inside the page
  const actions = useRef(null); // canvas edits and block toolbar
  const quiet = useRef(false); // the change came from typing on the page: save without reloading it
  const draftAt = useRef(null); // the draft this editor started from (conflict check)
  const [addAt, setAddAt] = useState(null);
  const canEdit = perms.update;
  const tpl = page.kind === "TEMPLATE" ? TEMPLATES[page.slug] : null;

  // Session nonce (browser only), draft mode for this browser, then the page content.
  useEffect(() => {
    let live = true;
    Promise.all([
      adminJson("/api/admin/preview", {
        method: "POST",
        json: { path: page.path ?? items?.[0]?.path ?? "/" },
      }),
      adminJson(`/api/admin/pages/${page.id}`),
    ]).then(([pv, r]) => {
      if (!live) return;
      if (!pv.ok) return setError(pv.data?.error ?? "Could not open the preview.");
      if (!r.ok) return setError(r.data?.error ?? "Could not load the page.");
      setNonce(makeNonce());
      draftAt.current = r.data.page.draftAt ?? null;
      setContent(r.data.page.content);
      setSaved(snapshot(r.data.page.content));
    });
    return () => {
      live = false;
    };
  }, [page.id, page.path, items]);

  const post = useCallback(
    (type, payload) => {
      const win = frame.current?.contentWindow;
      if (win && nonce) win.postMessage(message(type, payload, nonce), window.location.origin);
    },
    [nonce],
  );

  // Messages from the page in the iframe.
  useEffect(() => {
    if (!nonce) return undefined;
    const onMessage = (event) => {
      const m = readMessage(event, {
        origin: window.location.origin,
        nonce,
        source: frame.current?.contentWindow,
        from: "page",
      });
      if (!m) return;
      const p = m.payload;
      if (m.type === "ready") {
        setReady(true);
        post("labels", { labels: LABELS });
        if (lastScroll.current) post("scrollTo", { scrollY: lastScroll.current });
      }
      if (m.type === "scroll") lastScroll.current = p.scrollY;
      if (m.type === "select") {
        setSelected(p.sec);
        setSide(null);
      }
      if (m.type === "chrome") {
        setSelected(null);
        setSide({ kind: "chrome", part: p.part });
      }
      if (m.type === "item") setSide({ kind: "item", item: p });
      if (m.type === "key") keys.current?.(p.key);
      if (m.type === "edit" || m.type === "action") actions.current?.(m.type, p);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [nonce, post]);

  // Keep the outline on the selected block after reloads and list clicks.
  useEffect(() => {
    if (ready) post("highlight", { sec: selected });
  }, [selected, ready, post]);

  const dirty = content !== null && snapshot(content) !== saved;

  const reload = useCallback(() => {
    setReady(false);
    frame.current?.contentWindow?.location.reload();
  }, []);

  const save = useCallback(async () => {
    if (!content || !canEdit) return false;
    setStatus("saving");
    setError("");
    const body = snapshot(content);
    const r = await adminJson(`/api/admin/pages/${page.id}`, {
      method: "PUT",
      json: content,
      background: true,
    });
    if (!r.ok) {
      setStatus("error");
      const first = r.data?.fields ? Object.entries(r.data.fields)[0] : null;
      setError(
        first ? `${r.data.error} (${first[0]}: ${first[1]})` : (r.data?.error ?? "Could not save the draft."),
      );
      return false;
    }
    draftAt.current = r.data.page.draftAt ?? null;
    setSaved(body);
    setSavedAt(new Date());
    setStatus("idle");
    if (quiet.current) quiet.current = false;
    else reload();
    return true;
  }, [content, canEdit, page.id, reload]);

  // Autosave: a short pause after the last change.
  useEffect(() => {
    if (!dirty || !canEdit) return undefined;
    const t = setTimeout(save, 900);
    return () => clearTimeout(t);
  }, [dirty, canEdit, save]);

  /** Every change goes through here, so it can be undone. */
  const change = useCallback(
    (fn) => {
      const next = fn(content);
      if (next === content) return;
      setPast((p) => [...p.slice(-49), content]);
      setFuture([]);
      setContent(next);
    },
    [content],
  );
  const undo = useCallback(() => {
    if (!past.length) return;
    setFuture((f) => [content, ...f]);
    setContent(past.at(-1));
    setPast((p) => p.slice(0, -1));
  }, [past, content]);
  const redo = useCallback(() => {
    if (!future.length) return;
    setPast((p) => [...p, content]);
    setContent(future[0]);
    setFuture((f) => f.slice(1));
  }, [future, content]);

  async function publish() {
    if (!window.confirm("Publish these changes? Visitors will see them straight away.")) return;
    if (dirty && !(await save())) return;
    const r = await adminJson(`/api/admin/pages/${page.id}/publish`, { method: "POST", json: {} });
    if (!r.ok) return toast.error(r.data?.error ?? "Could not publish.");
    toast.success("Published. The page is live.");
    reload();
  }

  // Keyboard: Esc clears the selection, Ctrl+S saves now, Ctrl+Z / Ctrl+Shift+Z (or Ctrl+Y) undo and redo.
  useEffect(() => {
    keys.current = (key) => {
      if (key === "escape") {
        setSelected(null);
        setSide(null);
      }
      if (key === "save" && dirty) save();
      if (key === "undo") undo();
      if (key === "redo") redo();
    };
  }, [dirty, save, undo, redo]);
  useEffect(() => {
    actions.current = (type, p) => {
      if (!canEdit) return;
      const list = content?.sections ?? [];
      if (!list[p.sec]) return;
      if (type === "edit") {
        quiet.current = true;
        change((c) => ({
          ...c,
          sections: c.sections.map((x, j) =>
            j === p.sec ? { ...x, data: setAt(x.data, p.field, p.text) } : x,
          ),
        }));
        return;
      }
      const s = list[p.sec];
      if (p.action === "up" && p.sec > 0) {
        change((c) => ({ ...c, sections: swap(c.sections, p.sec, p.sec - 1) }));
        setSelected(p.sec - 1);
      }
      if (p.action === "down" && p.sec < list.length - 1) {
        change((c) => ({ ...c, sections: swap(c.sections, p.sec, p.sec + 1) }));
        setSelected(p.sec + 1);
      }
      if (p.action === "duplicate" && !SECTIONS[s.type]?.templates) {
        change((c) => ({
          ...c,
          sections: [
            ...c.sections.slice(0, p.sec + 1),
            { type: s.type, isVisible: s.isVisible, data: structuredClone(s.data) },
            ...c.sections.slice(p.sec + 1),
          ],
        }));
        setSelected(p.sec + 1);
      }
      if (p.action === "hide")
        change((c) => ({
          ...c,
          sections: c.sections.map((x, j) => (j === p.sec ? { ...x, isVisible: false } : x)),
        }));
      if (
        p.action === "delete" &&
        tpl?.slot !== s.type &&
        window.confirm(`Remove the ${SECTIONS[s.type]?.label ?? s.type} block?`)
      ) {
        setSelected(null);
        change((c) => ({ ...c, sections: c.sections.filter((_, j) => j !== p.sec) }));
      }
      if (p.action === "add") {
        setAddAt(p.sec + 1);
        setAdding(true);
      }
    };
  }, [canEdit, content, change, tpl]);
  useEffect(() => {
    const onKey = (e) => {
      const mod = e.ctrlKey || e.metaKey;
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable;
      if (e.key === "Escape" && !document.querySelector("dialog[open]")) {
        setSelected(null);
        setSide(null);
      }
      if (mod && e.key.toLowerCase() === "s") {
        e.preventDefault();
        if (dirty) save();
      }
      if (mod && !typing && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      }
      if (mod && !typing && e.key.toLowerCase() === "y") {
        e.preventDefault();
        redo();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [dirty, save, undo, redo]);

  const sections = useMemo(() => content?.sections ?? [], [content]);
  const current = selected !== null ? sections[selected] : null;
  const addable = useMemo(
    () =>
      Object.entries(SECTIONS).filter(
        ([type, def]) =>
          !def.templates ||
          (tpl && def.templates.includes(page.slug) && !sections.some((x) => x.type === type)),
      ),
    [tpl, page.slug, sections],
  );
  const lastLive = useRef({});
  const onLive = useCallback(
    (values) => {
      if (selected === null) return;
      for (const f of HEAD_FIELDS) {
        const v = typeof values?.[f] === "string" ? values[f] : null;
        if (v !== null && lastLive.current[f] !== undefined && lastLive.current[f] !== v)
          post("patch", { sec: selected, field: f, text: v });
        if (v !== null) lastLive.current[f] = v;
      }
    },
    [selected, post],
  );
  useEffect(() => {
    lastLive.current = {};
  }, [selected]);

  if (error && !content) return <Alert tone="error">{error}</Alert>;

  const statusText = !canEdit
    ? "View only"
    : status === "saving"
      ? "Saving…"
      : status === "error"
        ? "Not saved"
        : dirty
          ? "Unsaved changes"
          : savedAt
            ? `Draft saved ${savedAt.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })}`
            : "No changes";

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-bg" data-visual-editor>
      {/* Top bar */}
      <header className="flex flex-wrap items-center gap-2 border-b border-line bg-card px-3 py-2">
        <Link
          href={`/admin/pages/${page.id}`}
          className="inline-flex items-center gap-1.5 rounded-btn px-2 py-1.5 text-sm text-ink hover:bg-surface"
        >
          <ArrowLeft aria-hidden="true" className="size-4" /> Pages
        </Link>
        <label className="sr-only" htmlFor="ve-page">
          Page
        </label>
        <select
          id="ve-page"
          value={page.id}
          onChange={(e) => router.push(`/admin/editor/${e.target.value}`)}
          className="h-9 max-w-56 rounded-btn bg-surface px-2 text-sm font-semibold"
        >
          {["Website pages", "Fixed pages", "Legal pages"].map((g) => (
            <optgroup key={g} label={g}>
              {pages
                .filter((p) => p.group === g)
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
            </optgroup>
          ))}
        </select>
        {items ? (
          <>
            <label className="sr-only" htmlFor="ve-item">
              Shown on
            </label>
            <select
              id="ve-item"
              value={path}
              onChange={(e) => setPath(e.target.value)}
              className="h-9 max-w-52 rounded-btn bg-surface px-2 text-sm"
            >
              {items.map((i) => (
                <option key={i.path} value={i.path}>
                  {i.name}
                </option>
              ))}
            </select>
          </>
        ) : null}
        <div role="group" aria-label="Device" className="mx-auto flex gap-1 rounded-btn bg-surface p-1">
          {DEVICES.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              aria-pressed={device === id}
              aria-label={label}
              title={label}
              onClick={() => setDevice(id)}
              className={cn(
                "inline-flex size-8 items-center justify-center rounded-btn",
                device === id ? "bg-card text-primary shadow-sm" : "text-muted hover:text-ink",
              )}
            >
              <Icon aria-hidden="true" className="size-4" />
            </button>
          ))}
        </div>
        {canEdit ? (
          <>
            <Button
              size="icon"
              variant="ghost"
              aria-label="Undo (Ctrl+Z)"
              disabled={!past.length}
              onClick={undo}
            >
              <Undo2 aria-hidden="true" />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              aria-label="Redo (Ctrl+Shift+Z)"
              disabled={!future.length}
              onClick={redo}
            >
              <Redo2 aria-hidden="true" />
            </Button>
          </>
        ) : null}
        <span
          role="status"
          className={cn("min-w-32 text-sm", status === "error" ? "text-error" : "text-muted")}
        >
          {statusText}
        </span>
        <Button size="sm" variant="secondary" href={path} target="_blank" rel="noopener noreferrer">
          <ExternalLink aria-hidden="true" /> Preview
        </Button>
        {perms.publish ? (
          <Button size="sm" onClick={publish}>
            Publish
          </Button>
        ) : null}
      </header>
      {error ? (
        <Alert tone="error" className="m-2">
          {error}
        </Alert>
      ) : null}

      <div className="admin-editor-switcher" role="group" aria-label="Editor workspace">
        {[["blocks", "Sections"], ["content", "Edit content"], ["preview", "Preview page"]].map(([value, label]) => (
          <button key={value} type="button" aria-pressed={panel === value} onClick={() => setPanel(value)}>
            {label}
          </button>
        ))}
      </div>
      <div className="admin-visual-layout" data-panel={panel}>
        {/* Blocks */}
        <aside aria-label="Blocks" className="admin-editor-blocks flex min-h-0 flex-col border-r border-line bg-card">
          <p className="px-4 pt-3 pb-2 text-[0.7rem] font-semibold tracking-[0.18em] text-muted uppercase">
            {page.title}
          </p>
          <ul className="min-h-0 flex-1 overflow-y-auto px-2 pb-2">
            {!content ? (
              <Skeleton className="h-40" />
            ) : (
              sections.map((s, i) => (
                <li
                  key={`${i}-${s.type}`}
                  className={cn(
                    "group flex items-center gap-1 rounded-btn pr-1",
                    selected === i ? "bg-blush" : "hover:bg-surface",
                  )}
                >
                  <button
                    type="button"
                    onClick={() => { setSelected(i); setPanel("content"); }}
                    aria-current={selected === i ? "true" : undefined}
                    className={cn(
                      "min-w-0 flex-1 truncate px-2 py-2 text-left text-sm",
                      !s.isVisible && "text-muted line-through",
                    )}
                  >
                    {SECTIONS[s.type]?.label ?? s.type}
                  </button>
                  {canEdit ? (
                    <span className="hidden gap-0.5 group-focus-within:flex group-hover:flex">
                      <button
                        type="button"
                        aria-label="Move up"
                        disabled={i === 0}
                        onClick={() => change((c) => ({ ...c, sections: swap(c.sections, i, i - 1) }))}
                        className="rounded p-1 text-muted hover:text-ink disabled:opacity-30"
                      >
                        <ArrowUp aria-hidden="true" className="size-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label="Move down"
                        disabled={i === sections.length - 1}
                        onClick={() => change((c) => ({ ...c, sections: swap(c.sections, i, i + 1) }))}
                        className="rounded p-1 text-muted hover:text-ink disabled:opacity-30"
                      >
                        <ArrowDown aria-hidden="true" className="size-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label={s.isVisible ? "Hide" : "Show"}
                        onClick={() =>
                          change((c) => ({
                            ...c,
                            sections: c.sections.map((x, j) =>
                              j === i ? { ...x, isVisible: !x.isVisible } : x,
                            ),
                          }))
                        }
                        className="rounded p-1 text-muted hover:text-ink"
                      >
                        {s.isVisible ? (
                          <Eye aria-hidden="true" className="size-3.5" />
                        ) : (
                          <EyeOff aria-hidden="true" className="size-3.5" />
                        )}
                      </button>
                      {tpl?.slot === s.type ? null : (
                        <button
                          type="button"
                          aria-label="Remove"
                          onClick={() => {
                            if (!window.confirm(`Remove the ${SECTIONS[s.type]?.label ?? s.type} block?`))
                              return;
                            setSelected(null);
                            change((c) => ({ ...c, sections: c.sections.filter((_, j) => j !== i) }));
                          }}
                          className="rounded p-1 text-muted hover:text-error"
                        >
                          <Trash2 aria-hidden="true" className="size-3.5" />
                        </button>
                      )}
                    </span>
                  ) : null}
                </li>
              ))
            )}
          </ul>
          {canEdit && content ? (
            <div className="border-t border-line p-2">
              <Button
                variant="secondary"
                size="sm"
                className="w-full"
                onClick={() => {
                  setAddAt(null);
                  setAdding(true);
                }}
              >
                <Plus aria-hidden="true" /> Add block
              </Button>
            </div>
          ) : null}
        </aside>

        {/* Canvas */}
        <main className="admin-editor-canvas flex min-h-0 justify-center overflow-auto bg-surface p-3">
          {nonce ? (
            <iframe
              ref={frame}
              title={`${page.title} (draft)`}
              src={`${path}#edit=${nonce}`}
              className="h-full rounded-card bg-card shadow-[0_0_0_1px_var(--hairline),var(--sh-md)] transition-[width] duration-300"
              style={{ width: DEVICES.find((d) => d.id === device).width, maxWidth: "100%" }}
            />
          ) : (
            <Skeleton className="h-full w-full" />
          )}
        </main>

        {/* Inspector */}
        <aside aria-label="Inspector" className="admin-editor-inspector min-h-0 overflow-y-auto border-l border-line bg-card p-5">
          {side?.kind === "chrome" ? (
            <div className="flex flex-col gap-3">
              <h2 className="text-h4 text-primary">{side.part === "header" ? "Header" : "Footer"}</h2>
              <p className="text-sm text-muted">
                The top bar, header, menus, footer and floating buttons are the same on every page.
              </p>
              <Button href="/admin/chrome" variant="secondary">
                Edit header &amp; footer
              </Button>
              <Button href="/admin/site-texts" variant="ghost">
                Button and label texts (Site texts)
              </Button>
            </div>
          ) : current ? (
            <div className="flex flex-col gap-3">
              <h2 className="text-h4 text-primary">{SECTIONS[current.type]?.label ?? current.type}</h2>
              {side?.kind === "item" ? (
                <Alert tone="info">
                  You clicked a {side.item.kind}.{" "}
                  <Link
                    className="font-semibold underline"
                    href={
                      side.item.kind === "service"
                        ? `/admin/services?q=${side.item.slug}`
                        : "/admin/categories"
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Edit it in {side.item.kind === "service" ? "Services" : "Categories"}
                  </Link>
                </Alert>
              ) : null}
              <SectionForm
                key={`${selected}-${past.length}-${future.length}-${current.type}`}
                section={{ ...current, key: `ins-${selected}` }}
                readOnly={!canEdit}
                cancelLabel="Close"
                onCancel={() => setSelected(null)}
                onLive={onLive}
                onApply={(data) =>
                  change((c) => ({
                    ...c,
                    sections: c.sections.map((x, j) => (j === selected ? { ...x, data } : x)),
                  }))
                }
              />
            </div>
          ) : (
            <div className="flex flex-col gap-2 text-sm text-muted">
              <h2 className="text-h4 text-primary">Click the page</h2>
              <p>
                Click any block on the page, or pick one on the left, to change its text, photos and style.
              </p>
              <p>Changes are saved to the draft by themselves. Visitors see them after Publish.</p>
              <p className="pt-2 text-[0.8rem]">
                Keys: Esc clears the selection · Ctrl+S saves · Ctrl+Z undoes · Ctrl+Shift+Z redoes.
              </p>
            </div>
          )}
        </aside>
      </div>

      <Dialog
        open={adding}
        onClose={() => setAdding(false)}
        title="Add a block"
        description="It is added at the end; move it with the arrows."
        size="lg"
      >
        <ul className="grid gap-3 sm:grid-cols-2">
          {addable.map(([type, def]) => (
            <li key={type}>
              <button
                type="button"
                onClick={() => {
                  change((c) => ({
                    ...c,
                    sections: [...c.sections, { type, isVisible: true, data: normaliseSection(type, null) }],
                  }));
                  setSelected(sections.length);
                  setAdding(false);
                }}
                className="flex h-full w-full lift flex-col items-start gap-1 surface-card p-4 text-left"
              >
                <span className="font-semibold text-ink">{def.label}</span>
                <span className="text-sm text-muted">{def.description}</span>
              </button>
            </li>
          ))}
        </ul>
      </Dialog>
    </div>
  );
}

function swap(list, a, b) {
  const next = [...list];
  [next[a], next[b]] = [next[b], next[a]];
  return next;
}
