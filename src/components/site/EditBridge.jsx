"use client";

import { useEffect } from "react";

import { message, nonceFromHash, readMessage } from "@/lib/editor/protocol";

/**
 * Runs only inside the visual editor's iframe (Admin > Visual editor) on a draft preview: draws an outline
 * and a label on the block under the pointer, tells the editor what was clicked (a block, a heading, the
 * header or footer, a service or category card) instead of following links, shows typing instantly and
 * keeps the scroll position across reloads. Outside that iframe, or without the session nonce, it does nothing.
 */
export function EditBridge() {
  useEffect(() => {
    if (window.parent === window) return undefined;
    const nonce = nonceFromHash(window.location.hash);
    if (!nonce) return undefined;
    const origin = window.location.origin;
    const parent = window.parent;
    const send = (type, payload) => parent.postMessage(message(type, payload, nonce), origin);
    let labels = {};

    const css = document.createElement("style");
    css.textContent = `
      [data-sec]{cursor:pointer}
      .ae-box{position:absolute;pointer-events:none;z-index:2147483646;border:2px solid #8C1846;border-radius:6px;transition:all .08s}
      .ae-box.ae-hover{border-style:dashed;border-color:#8C184699}
      .ae-tag{position:absolute;top:-24px;left:-2px;background:#8C1846;color:#fff;font:600 12px/22px system-ui,sans-serif;padding:0 8px;border-radius:6px 6px 0 0;white-space:nowrap}
      [data-edit]:hover{outline:1px dashed #8C1846;outline-offset:3px}
      [data-book-bar]{display:none!important}
      .ae-bar{position:absolute;top:6px;right:6px;display:flex;gap:2px;pointer-events:auto;background:#fff;border-radius:8px;box-shadow:0 4px 14px rgb(0 0 0/.22);padding:3px}
      .ae-bar button{font:600 12px/1 system-ui,sans-serif;color:#3a1020;background:none;border:0;border-radius:6px;padding:7px 9px;cursor:pointer}
      .ae-bar button:hover{background:#f6e7ec;color:#8C1846}
      [data-ae-editing]{outline:2px solid #8C1846!important;outline-offset:4px;cursor:text}`;
    document.head.appendChild(css);
    const make = (cls) => {
      const box = document.createElement("div");
      box.className = `ae-box ${cls}`;
      const tag = document.createElement("span");
      tag.className = "ae-tag";
      box.appendChild(tag);
      box.style.display = "none";
      document.body.appendChild(box);
      return box;
    };
    const hover = make("ae-hover");
    const chosen = make("");
    const bar = document.createElement("div");
    bar.className = "ae-bar";
    for (const [action, text] of [["up", "Up"], ["down", "Down"], ["duplicate", "Copy"], ["hide", "Hide"], ["delete", "Delete"], ["add", "+ Add"]]) {
      const b = document.createElement("button");
      b.type = "button";
      b.dataset.aeAction = action;
      b.textContent = text;
      bar.appendChild(b);
    }
    chosen.appendChild(bar);
    const place = (box, node, text) => {
      if (!node) {
        box.style.display = "none";
        return;
      }
      const r = node.getBoundingClientRect();
      Object.assign(box.style, { display: "block", top: `${r.top + window.scrollY}px`, left: `${r.left + window.scrollX}px`, width: `${r.width}px`, height: `${r.height}px` });
      box.firstChild.textContent = text;
    };
    const labelOf = (node) => labels[node.dataset.secType] ?? node.dataset.secType ?? "Block";
    let selected = null;
    let editing = null;
    let editTimer = 0;
    const flush = (node = editing) => {
      if (!node) return;
      const sec = node.closest("[data-sec]");
      if (sec) send("edit", { sec: Number(sec.dataset.sec), field: node.dataset.edit, text: node.textContent.slice(0, 2000) });
    };
    // Re-entrant safe: removing contenteditable fires focusout, which calls this again.
    const stopEdit = () => {
      const node = editing;
      if (!node) return;
      editing = null;
      clearTimeout(editTimer);
      flush(node);
      node.removeAttribute("contenteditable");
      node.removeAttribute("data-ae-editing");
    };
    const startEdit = (node) => {
      stopEdit();
      editing = node;
      node.setAttribute("contenteditable", "plaintext-only");
      node.setAttribute("data-ae-editing", "");
      node.focus();
      const range = document.createRange();
      range.selectNodeContents(node);
      range.collapse(false);
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
    };
    const onInput = (e) => {
      if (!editing || !editing.contains(e.target)) return;
      clearTimeout(editTimer);
      editTimer = setTimeout(flush, 350);
    };

    const onMove = (e) => {
      const sec = e.target.closest?.("[data-sec]");
      place(hover, sec && sec !== selected ? sec : null, sec ? labelOf(sec) : "");
    };
    const onClick = (e) => {
      const t = e.target;
      const tool = t.closest?.("[data-ae-action]");
      if (tool && selected) {
        e.preventDefault();
        e.stopPropagation();
        stopEdit();
        send("action", { sec: Number(selected.dataset.sec), action: tool.dataset.aeAction });
        return;
      }
      if (editing && editing.contains(t)) return; // clicking inside the text being typed
      // A second click on a heading of the selected block starts typing in it.
      const editable = t.closest?.("[data-edit]");
      if (editable && selected && selected.contains(editable)) {
        e.preventDefault();
        e.stopPropagation();
        startEdit(editable);
        return;
      }
      stopEdit();
      const chrome = t.closest?.("header, footer");
      const sec = t.closest?.("[data-sec]");
      const link = t.closest?.("a[href]");
      if (chrome && !sec) {
        e.preventDefault();
        e.stopPropagation();
        send("chrome", { part: chrome.tagName === "HEADER" ? "header" : "footer" });
        return;
      }
      if (!sec) return;
      e.preventDefault();
      e.stopPropagation();
      const card = link && /^\/(service|services)\/([a-z0-9-]+)$/.exec(new URL(link.href, origin).pathname);
      if (card) send("item", { kind: card[1] === "service" ? "service" : "category", slug: card[2] });
      const field = t.closest?.("[data-edit]")?.dataset.edit ?? null;
      selected = sec;
      place(chosen, sec, labelOf(sec));
      place(hover, null, "");
      send("select", { sec: Number(sec.dataset.sec), field });
    };
    let scrollTimer = 0;
    const onScroll = () => {
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => send("scroll", { scrollY: window.scrollY }), 150);
      if (selected) place(chosen, selected, labelOf(selected));
    };
    const onMessage = (event) => {
      const m = readMessage(event, { origin, nonce, source: parent, from: "editor" });
      if (!m) return;
      const p = m.payload;
      if (m.type === "labels") labels = p.labels;
      if (m.type === "scrollTo") window.scrollTo({ top: p.scrollY, behavior: "instant" });
      if (m.type === "highlight") {
        selected = p.sec === null ? null : document.querySelector(`[data-sec="${p.sec}"]`);
        place(chosen, selected, selected ? labelOf(selected) : "");
        selected?.scrollIntoView({ block: "nearest", behavior: "smooth" });
      }
      if (m.type === "patch") {
        const node = document.querySelector(`[data-sec="${p.sec}"] [data-edit="${CSS.escape(p.field)}"]`);
        if (node && node !== editing) node.textContent = p.text.replace(/\*/g, "");
      }
    };

    // Editor shortcuts still work while the page has the focus.
    const onKey = (e) => {
      if (editing && (e.key === "Escape" || (e.key === "Enter" && !e.shiftKey))) {
        e.preventDefault();
        stopEdit();
        return;
      }
      if (editing && !(e.ctrlKey || e.metaKey)) return; // typing
      const mod = e.ctrlKey || e.metaKey;
      const k = e.key.toLowerCase();
      const key = e.key === "Escape" ? "escape" : mod && k === "s" ? "save" : mod && k === "z" ? (e.shiftKey ? "redo" : "undo") : mod && k === "y" ? "redo" : null;
      if (!key) return;
      e.preventDefault();
      if (key === "escape") {
        selected = null;
        place(chosen, null, "");
      }
      send("key", { key });
    };
    document.addEventListener("keydown", onKey, true);
    document.addEventListener("input", onInput, true);
    document.addEventListener("focusout", (e) => editing && e.target === editing && stopEdit(), true);
    document.addEventListener("mousemove", onMove, true);
    document.addEventListener("click", onClick, true);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("message", onMessage);
    send("ready", { scrollY: window.scrollY });
    return () => {
      document.removeEventListener("keydown", onKey, true);
      document.removeEventListener("input", onInput, true);
      document.removeEventListener("mousemove", onMove, true);
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("message", onMessage);
      css.remove();
      hover.remove();
      chosen.remove();
    };
  }, []);
  return null;
}
