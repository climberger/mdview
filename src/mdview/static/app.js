/* mdview front end: routing, rendering, file tree, search, live reload, editor. */
(() => {
  "use strict";

  // ---------- Icons ----------
  const ICON_PATHS = {
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
    auto: '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/>',
    pencil: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    file: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/>',
    folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    chevron: '<path d="M9 6l6 6-6 6"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h8"/>',
    check: '<path d="M5 12l5 5L20 7"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    heading: '<path d="M6 4v16M18 4v16M6 12h12"/>',
    bold: '<path d="M7 4h6a4 4 0 0 1 0 8H7zM7 12h7a4 4 0 0 1 0 8H7z"/>',
    italic: '<path d="M19 4h-9M14 20H5M15 4L9 20"/>',
    strike: '<path d="M4 12h16M16 6.5C15.3 5.6 13.9 5 12 5c-2.5 0-4 1.3-4 3 0 1.2.8 2.2 2.5 2.8M8 17.5c.8.9 2.2 1.5 4 1.5 2.7 0 4.5-1.3 4.5-3.2 0-.6-.2-1.2-.5-1.6"/>',
    code: '<path d="M8 8l-4 4 4 4M16 8l4 4-4 4"/>',
    quote: '<path d="M7 7h4v4c0 3-2 5-4 6M15 7h4v4c0 3-2 5-4 6"/>',
    ul: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1" fill="currentColor"/><circle cx="4.5" cy="12" r="1" fill="currentColor"/><circle cx="4.5" cy="18" r="1" fill="currentColor"/>',
    ol: '<path d="M10 6h10M10 12h10M10 18h10M4 4h1v4M4 8h2M4 14.5a1 1 0 0 1 2 0c0 1-2 1.5-2 3.5h2"/>',
    task: '<rect x="3" y="4" width="6" height="6" rx="1"/><path d="M13 7h8M13 17h8"/><rect x="3" y="14" width="6" height="6" rx="1"/><path d="M4.5 17l1 1 2-2"/>',
    table: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M10 4v16"/>',
    chevronDown: '<path d="M6 9l6 6 6-6"/>',
    monitor: '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>',
    text: '<path d="M4 7V4h16v3M9 20h6M12 4v16"/>',
    markdown: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M6 15V9l2.5 3L11 9v6M15 9v6M13 13l2 2 2-2"/>',
    open: '<path d="M15 3h6v6M10 14L21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  };
  const icon = (name, size = 16) =>
    `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON_PATHS[name]}</svg>`;

  // ---------- DOM ----------
  const $ = (sel) => document.querySelector(sel);
  const el = {
    body: document.body,
    rootName: $("#root-name"),
    newFileBtn: $("#new-file-btn"),
    search: $("#search"),
    tree: $("#tree"),
    results: $("#search-results"),
    sidebarBtn: $("#sidebar-btn"),
    backdrop: $("#sidebar-backdrop"),
    crumbs: $("#crumbs"),
    status: $("#status"),
    editBtn: $("#edit-btn"),
    copyPath: $("#copy-path"),
    copyPathBtn: $("#copy-path-btn"),
    copyPathMore: $("#copy-path-more"),
    themeBtn: $("#theme-btn"),
    banner: $("#banner"),
    view: $("#view"),
    doc: $("#doc"),
    toc: $("#toc"),
    editor: $("#editor"),
    panes: $(".editor-panes"),
    tabs: $(".tabs"),
    toolbar: $("#toolbar"),
    source: $("#source"),
    preview: $("#preview"),
    previewPane: $(".preview-pane"),
    saveBtn: $("#save-btn"),
    cancelBtn: $("#cancel-btn"),
    toast: $("#toast"),
  };

  // ---------- State ----------
  const MD_RE = /\.(md|markdown|mdown|mkd)$/i;
  const state = {
    info: { readonly: true },
    tree: [],
    current: null,          // { path, content, mtime }
    viewPath: "",           // what the URL shows (file or directory)
    editing: false,
    original: "",
    openDirs: new Set(JSON.parse(sessionStorage.getItem("mdview-open") || "[]")),
    pendingFind: null,
  };

  // ---------- Utilities ----------
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const encodePath = (p) => p.split("/").map(encodeURIComponent).join("/");
  const dirname = (p) => (p.includes("/") ? p.slice(0, p.lastIndexOf("/")) : "");
  const basename = (p) => p.slice(p.lastIndexOf("/") + 1);
  const viewUrl = (p) => "/view/" + encodePath(p);
  const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };

  let toastTimer;
  function toast(msg, isError = false, detail = "") {
    el.toast.textContent = msg;
    if (detail) {
      const d = document.createElement("span");
      d.className = "toast-detail";
      d.textContent = detail;
      el.toast.append(d);
    }
    el.toast.classList.toggle("error", isError);
    el.toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.remove("show"), isError ? 4500 : 2000);
  }

  async function api(path, opts = {}) {
    const res = await fetch(path, {
      ...opts,
      headers: { "X-MDView": "1", ...(opts.body ? { "Content-Type": "application/json" } : {}) },
    });
    let data = null;
    try { data = await res.json(); } catch { /* empty body */ }
    return { ok: res.ok, status: res.status, data };
  }

  // Resolve a link written inside `baseDir` to a root-relative path.
  function resolveRel(baseDir, href) {
    const base = "http://x/" + (baseDir ? encodePath(baseDir) + "/" : "");
    const u = new URL(href, base);
    let path;
    try { path = decodeURIComponent(u.pathname.slice(1)); } catch { path = u.pathname.slice(1); }
    return { path, hash: u.hash };
  }

  // ---------- Markdown rendering ----------
  marked.setOptions({ gfm: true, breaks: false });

  function splitFrontmatter(md) {
    const m = /^---\r?\n([\s\S]*?)\r?\n(---|\.\.\.)\s*(\r?\n|$)/.exec(md);
    return m ? { fm: m[1], body: md.slice(m[0].length) } : { fm: null, body: md };
  }

  function slugify(text) {
    return text.trim().toLowerCase()
      .replace(/[^\p{L}\p{N}\s_-]/gu, "")
      .replace(/\s/g, "-");
  }

  function render(container, md, filePath, { interactive = true } = {}) {
    const { fm, body } = splitFrontmatter(md);
    let html = marked.parse(body);
    if (fm) {
      html = `<details class="frontmatter"><summary>Front matter</summary><pre><code class="language-yaml">${esc(fm)}</code></pre></details>` + html;
    }
    container.innerHTML = DOMPurify.sanitize(html, { FORBID_TAGS: ["style", "form"], ADD_ATTR: ["target"] });
    return postprocess(container, filePath, interactive);
  }

  // ---------- Mermaid diagrams ----------
  // The library is ~3.5 MB, so it is loaded only once a document contains a diagram.
  let mermaidLoading = null;
  let mermaidTheme = null;
  let mermaidSeq = 0;
  const mermaidCache = new Map();  // theme + source -> svg; avoids flicker and scroll jumps on re-render
  const MERMAID_CACHE_MAX = 50;

  function loadMermaid() {
    mermaidLoading ||= new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = "/static/vendor/mermaid.min.js";
      s.onload = () => resolve(window.mermaid);
      s.onerror = () => { mermaidLoading = null; reject(new Error("could not load the Mermaid library")); };
      document.head.append(s);
    });
    return mermaidLoading;
  }

  const currentMermaidTheme = () => (document.documentElement.dataset.theme === "dark" ? "dark" : "default");

  function prepareMermaid(root) {
    const theme = currentMermaidTheme();
    root.querySelectorAll("pre > code.language-mermaid").forEach((code) => {
      const block = document.createElement("div");
      block.className = "mermaid-block";
      block.dataset.source = code.textContent;
      const cached = mermaidCache.get(theme + "\n" + block.dataset.source);
      if (cached) {
        block.innerHTML = cached;
        block.dataset.rendered = theme;
      }
      code.parentElement.replaceWith(block);
    });
  }

  async function renderMermaid(root) {
    const theme = currentMermaidTheme();
    const blocks = [...root.querySelectorAll(".mermaid-block")].filter((b) => b.dataset.rendered !== theme);
    if (!blocks.length) return;
    let mermaid;
    try {
      mermaid = await loadMermaid();
    } catch (e) {
      blocks.forEach((b) => showMermaidError(b, e.message));
      return;
    }
    if (mermaidTheme !== theme) {
      mermaid.initialize({
        startOnLoad: false,
        securityLevel: "strict",
        theme,
        fontFamily: getComputedStyle(document.body).fontFamily,
      });
      mermaidTheme = theme;
    }
    for (const block of blocks) {
      if (!block.isConnected) continue;  // container was re-rendered meanwhile
      const id = "mermaid-" + ++mermaidSeq;
      try {
        const { svg } = await mermaid.render(id, block.dataset.source);
        mermaidCache.set(theme + "\n" + block.dataset.source, svg);
        if (mermaidCache.size > MERMAID_CACHE_MAX) mermaidCache.delete(mermaidCache.keys().next().value);
        if (!block.isConnected) continue;
        block.classList.remove("error");
        block.innerHTML = svg;
        block.dataset.rendered = theme;
      } catch (e) {
        // A failed render leaves its temporary container in <body>.
        document.getElementById("d" + id)?.remove();
        document.getElementById(id)?.remove();
        showMermaidError(block, (e && e.message) || String(e));
      }
    }
  }

  function showMermaidError(block, message) {
    block.classList.add("error");
    delete block.dataset.rendered;
    block.innerHTML = `<div class="mermaid-error">Mermaid error: ${esc(message)}</div><pre><code>${esc(block.dataset.source)}</code></pre>`;
  }

  function postprocess(root, filePath, interactive) {
    const baseDir = dirname(filePath);

    // Heading ids + anchor links (GitHub-style slugs, de-duplicated).
    const seen = new Map();
    root.querySelectorAll("h1,h2,h3,h4,h5,h6").forEach((h) => {
      let slug = slugify(h.textContent) || "section";
      const n = seen.get(slug) || 0;
      seen.set(slug, n + 1);
      if (n) slug += "-" + n;
      h.id = slug;
      if (interactive) {
        const a = document.createElement("a");
        a.className = "anchor";
        a.href = "#" + encodeURIComponent(slug);
        a.setAttribute("aria-hidden", "true");
        a.innerHTML = icon("link", 14);
        h.prepend(a);
      }
    });

    root.querySelectorAll("a[href]").forEach((a) => {
      const href = a.getAttribute("href");
      if (!href || href.startsWith("#") || a.classList.contains("anchor")) return;
      if (/^[a-z][a-z0-9+.-]*:/i.test(href) || href.startsWith("//")) {
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        return;
      }
      const { path, hash } = resolveRel(baseDir, href);
      a.href = viewUrl(path) + hash;
      if (MD_RE.test(path) || href.endsWith("/") || !/\.[a-z0-9]+$/i.test(path)) a.dataset.nav = "";
      else a.target = "_blank";
    });

    root.querySelectorAll("img[src], video[src], source[src]").forEach((m) => {
      const src = m.getAttribute("src");
      if (/^[a-z][a-z0-9+.-]*:/i.test(src) || src.startsWith("//")) return;
      m.src = viewUrl(resolveRel(baseDir, src).path);
      if (m.tagName === "IMG") m.loading = "lazy";
    });

    prepareMermaid(root);

    root.querySelectorAll("pre > code").forEach((code) => {
      const lang = (/language-([\w+#-]+)/.exec(code.className) || [])[1];
      if (lang && hljs.getLanguage(lang)) hljs.highlightElement(code);
      const pre = code.parentElement;
      if (lang) pre.insertAdjacentHTML("afterbegin", `<span class="code-lang">${esc(lang)}</span>`);
      const btn = document.createElement("button");
      btn.className = "copy-btn";
      btn.title = "Copy";
      btn.innerHTML = icon("copy", 14);
      btn.onclick = async () => {
        await navigator.clipboard.writeText(code.textContent);
        btn.innerHTML = icon("check", 14);
        setTimeout(() => (btn.innerHTML = icon("copy", 14)), 1200);
      };
      pre.append(btn);
    });

    // Task list items: normalise structure (checkbox as direct child of <li>).
    const canToggle = interactive && !state.info.readonly;
    root.classList.toggle("can-toggle", canToggle);
    root.querySelectorAll("li > input[type=checkbox], li > p:first-child > input[type=checkbox]").forEach((box) => {
      const li = box.closest("li");
      li.classList.add("task");
      if (box.parentElement !== li) li.prepend(box);
      box.disabled = !canToggle;
    });

    return renderMermaid(root);
  }

  // ---------- Task checkbox toggling ----------
  const TASK_RE = /^((?:\s*>)*\s*(?:[-*+]|\d+[.)])\s+)\[([ xX])\]/;
  function toggleTaskInSource(src, index) {
    const lines = src.split("\n");
    let fence = null, count = 0;
    for (let i = 0; i < lines.length; i++) {
      const f = /^\s*(```+|~~~+)/.exec(lines[i]);
      if (f) {
        if (!fence) fence = f[1][0];
        else if (f[1][0] === fence) fence = null;
        continue;
      }
      if (fence) continue;
      const m = TASK_RE.exec(lines[i]);
      if (m && count++ === index) {
        const mark = m[2] === " " ? "x" : " ";
        lines[i] = m[1] + "[" + mark + "]" + lines[i].slice(m[0].length);
        return lines.join("\n");
      }
    }
    return null;
  }

  el.doc.addEventListener("click", async (e) => {
    const box = e.target.closest("li.task > input[type=checkbox]");
    if (!box || state.info.readonly || !state.current) return;
    e.preventDefault();
    const boxes = [...el.doc.querySelectorAll("li.task > input[type=checkbox]")];
    const updated = toggleTaskInSource(state.current.content, boxes.indexOf(box));
    if (updated == null) return toast("Could not locate this task in the source", true);
    const res = await saveContent(updated, state.current.mtime);
    if (res) showCurrent({ keepScroll: true });
  });

  // ---------- Tree ----------
  async function loadTree() {
    const res = await api("/api/tree");
    state.tree = res.ok ? res.data : [];
    renderTree();
  }

  function findNode(path, nodes = state.tree) {
    for (const n of nodes) {
      if (n.path === path) return n;
      if (n.type === "dir" && path.startsWith(n.path + "/")) return findNode(path, n.children);
    }
    return null;
  }

  function renderTree() {
    if (!state.tree.length) {
      el.tree.innerHTML = `<div class="tree-empty">No Markdown files in this directory.${state.info.readonly ? "" : "<br>Create one with the + button."}</div>`;
      return;
    }
    const build = (nodes) => nodes.map((n) => {
      if (n.type === "dir") {
        const open = state.openDirs.has(n.path);
        return `<div class="tree-dir${open ? " open" : ""}" data-dir="${esc(n.path)}">
          <button class="tree-item"><span class="chev">${icon("chevron", 14)}</span><span class="ico">${icon("folder", 15)}</span><span class="label">${esc(n.name)}</span></button>
          <div class="tree-children">${build(n.children)}</div></div>`;
      }
      return `<a class="tree-item" data-nav data-path="${esc(n.path)}" href="${esc(viewUrl(n.path))}" title="${esc(n.path)}">
        <span class="ico">${icon("file", 15)}</span><span class="label">${esc(n.name)}</span></a>`;
    }).join("");
    el.tree.innerHTML = build(state.tree);
    markActive();
  }

  function markActive() {
    const active = state.current?.path;
    el.tree.querySelectorAll("a.tree-item").forEach((a) => a.classList.toggle("active", a.dataset.path === active));
  }

  function revealInTree(path) {
    let d = dirname(path), changed = false;
    while (d) {
      if (!state.openDirs.has(d)) { state.openDirs.add(d); changed = true; }
      d = dirname(d);
    }
    if (changed) { persistOpenDirs(); renderTree(); } else markActive();
    const a = el.tree.querySelector(`a.tree-item[data-path="${CSS.escape(path)}"]`);
    a?.scrollIntoView({ block: "nearest" });
  }

  const persistOpenDirs = () => sessionStorage.setItem("mdview-open", JSON.stringify([...state.openDirs]));

  el.tree.addEventListener("click", (e) => {
    const btn = e.target.closest(".tree-dir > .tree-item");
    if (!btn) return;
    const dir = btn.parentElement;
    const path = dir.dataset.dir;
    dir.classList.toggle("open");
    if (dir.classList.contains("open")) state.openDirs.add(path); else state.openDirs.delete(path);
    persistOpenDirs();
  });

  // ---------- Search ----------
  const runSearch = debounce(async (q) => {
    if (q.length < 2) { el.results.innerHTML = `<div class="tree-empty">Type at least 2 characters…</div>`; return; }
    const res = await api("/api/search?q=" + encodeURIComponent(q));
    if (el.search.value.trim() !== q) return;
    const items = res.data || [];
    if (!items.length) { el.results.innerHTML = `<div class="tree-empty">No matches for “${esc(q)}”.</div>`; return; }
    const hi = (text) => {
      const i = text.toLowerCase().indexOf(q.toLowerCase());
      if (i < 0) return esc(text);
      const start = Math.max(0, i - 30);
      return (start ? "…" : "") + esc(text.slice(start, i)) + "<b>" + esc(text.slice(i, i + q.length)) + "</b>" + esc(text.slice(i + q.length));
    };
    el.results.innerHTML = items.map((r) => `
      <a class="result" data-nav data-find="${esc(q)}" href="${esc(viewUrl(r.path))}">
        <div class="result-path">${hi(r.path)}</div>
        ${r.matches.map((m) => `<span class="result-line"><i>${m.line}</i>${hi(m.text)}</span>`).join("")}
      </a>`).join("");
  }, 180);

  el.search.addEventListener("input", () => {
    const q = el.search.value.trim();
    el.tree.hidden = !!q;
    el.results.hidden = !q;
    if (q) runSearch(q);
  });
  el.search.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { el.search.value = ""; el.search.dispatchEvent(new Event("input")); el.search.blur(); }
    if (e.key === "Enter") el.results.querySelector("a.result")?.click();
  });

  function findAndFlash(q) {
    const walker = document.createTreeWalker(el.doc, NodeFilter.SHOW_TEXT);
    const needle = q.toLowerCase();
    while (walker.nextNode()) {
      if (walker.currentNode.nodeValue.toLowerCase().includes(needle)) {
        const target = walker.currentNode.parentElement;
        target.classList.add("flash");
        target.scrollIntoView({ block: "center" });
        setTimeout(() => target.classList.remove("flash"), 1700);
        return;
      }
    }
  }

  // ---------- Routing ----------
  function currentRoute() {
    let p = location.pathname;
    try { p = decodeURIComponent(p); } catch { /* keep raw */ }
    return p.replace(/^\/view\/?/, "").replace(/\/+$/, "");
  }

  function confirmDiscard() {
    return !isDirty() || confirm("You have unsaved changes. Discard them?");
  }

  function navigate(url) {
    if (state.editing) {
      if (!confirmDiscard()) return;
      stopEdit(false);
    }
    const u = new URL(url, location.href);
    if (u.pathname === location.pathname && u.hash) {
      history.pushState(null, "", u);
      scrollToHash();
      return;
    }
    history.pushState(null, "", u);
    return route();
  }

  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[data-nav]");
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    if (a.dataset.find) state.pendingFind = a.dataset.find;
    closeMobileSidebar();
    navigate(a.href);
  });

  window.addEventListener("popstate", () => {
    if (state.editing) {
      if (!confirmDiscard()) { history.pushState(null, "", viewUrl(state.viewPath)); return; }
      stopEdit(false);
    }
    if (currentRoute() === state.viewPath && state.current) scrollToHash();
    else route();
  });

  async function route() {
    const path = currentRoute();
    state.viewPath = path;
    hideBanner();
    if (MD_RE.test(path)) return openFile(path);
    return openDir(path);
  }

  async function openFile(path, { keepScroll = false } = {}) {
    const res = await api("/api/file?path=" + encodeURIComponent(path));
    if (!res.ok) {
      state.current = null;
      showMessage("Not found", `<code>${esc(path)}</code> does not exist or cannot be opened.`);
      updateChrome();
      return;
    }
    state.current = res.data;
    showCurrent({ keepScroll });
    revealInTree(res.data.path);
  }

  async function openDir(dir) {
    const node = dir ? findNode(dir) : { children: state.tree };
    if (!node || node.type === "file") {
      state.current = null;
      showMessage("Not found", `<code>${esc(dir)}</code> contains no Markdown files.`);
      updateChrome();
      return;
    }
    const readme = node.children.find((n) => n.type === "file" && /^(readme|index)\.(md|markdown)$/i.test(n.name));
    if (readme) {
      const res = await api("/api/file?path=" + encodeURIComponent(readme.path));
      if (res.ok) {
        state.current = res.data;
        showCurrent({});
        markActive();
        return;
      }
    }
    state.current = null;
    const cards = node.children.map((n) => `
      <a class="dir-card" data-nav href="${esc(viewUrl(n.path) + (n.type === "dir" ? "/" : ""))}">
        <span class="ico">${icon(n.type === "dir" ? "folder" : "file", 18)}</span><span>${esc(n.name)}</span></a>`).join("");
    el.doc.innerHTML = `<h1>${esc(dir ? basename(dir) : state.info.root)}</h1>` +
      (cards ? `<div class="dir-list">${cards}</div>` : `<p class="empty-state">No Markdown files here yet.</p>`);
    el.toc.innerHTML = "";
    markActive();
    updateChrome();
    el.view.scrollTop = 0;
  }

  function showMessage(title, html) {
    el.doc.innerHTML = `<div class="empty-state"><h2>${esc(title)}</h2><p>${html}</p><p><a href="/view/" data-nav>Back to start</a></p></div>`;
    el.toc.innerHTML = "";
  }

  function showCurrent({ keepScroll = false }) {
    const scroll = el.view.scrollTop;
    const diagramsDone = render(el.doc, state.current.content, state.current.path);
    buildToc();
    updateChrome();
    if (keepScroll) {
      el.view.style.scrollBehavior = "auto";
      el.view.scrollTop = scroll;
      el.view.style.scrollBehavior = "";
    } else if (state.pendingFind) {
      findAndFlash(state.pendingFind);
      state.pendingFind = null;
    } else if (location.hash) {
      scrollToHash();
      // Diagrams above the target change the layout once rendered.
      diagramsDone.then(scrollToHash);
    } else {
      el.view.scrollTop = 0;
    }
  }

  function scrollToHash() {
    let id = location.hash.slice(1);
    try { id = decodeURIComponent(id); } catch { /* keep raw */ }
    const target = id && document.getElementById(id);
    if (target) target.scrollIntoView();
  }

  // ---------- Chrome: breadcrumbs, title, buttons ----------
  function updateChrome() {
    const path = state.current?.path || state.viewPath;
    const parts = path ? path.split("/") : [];
    const isFile = MD_RE.test(path);
    let html = `<a href="/view/" data-nav>${esc(state.info.root || "root")}</a>`;
    parts.forEach((part, i) => {
      const sub = parts.slice(0, i + 1).join("/");
      html += `<span class="sep">/</span>`;
      html += i === parts.length - 1 && isFile
        ? `<span class="current" data-path="${esc(path)}">${esc(part)}</span>`
        : `<a href="${esc(viewUrl(sub))}/" data-nav>${esc(part)}</a>`;
    });
    el.crumbs.innerHTML = html;
    document.title = (state.current ? basename(state.current.path) : (state.viewPath || state.info.root)) + " · mdview";
    el.editBtn.hidden = state.info.readonly || !state.current || state.editing;
    el.copyPath.hidden = !state.current;
    updateStatus();
  }

  function updateStatus(text) {
    el.status.className = "";
    if (text) { el.status.textContent = text; el.status.className = "ok"; return; }
    if (state.editing && isDirty()) { el.status.textContent = "Unsaved changes"; el.status.className = "dirty"; }
    else if (state.info.readonly) el.status.textContent = "read-only";
    else el.status.textContent = "";
    el.saveBtn.disabled = !isDirty();
  }

  // ---------- Table of contents ----------
  let tocLinks = [];
  function buildToc() {
    let heads = [...el.doc.querySelectorAll("h1,h2,h3,h4")];
    if (heads.filter((h) => h.tagName === "H1").length <= 1) heads = heads.filter((h) => h.tagName !== "H1");
    if (heads.length < 2) { el.toc.innerHTML = ""; tocLinks = []; return; }
    const min = Math.min(...heads.map((h) => +h.tagName[1]));
    el.toc.innerHTML = `<div class="toc-title">On this page</div>` + heads.map((h) => {
      const level = +h.tagName[1] - min + 2;
      return `<a class="l${level}" href="#${encodeURIComponent(h.id)}" data-id="${esc(h.id)}">${esc(h.textContent)}</a>`;
    }).join("");
    tocLinks = [...el.toc.querySelectorAll("a")];
    updateTocActive();
  }

  function updateTocActive() {
    if (!tocLinks.length) return;
    const top = el.view.getBoundingClientRect().top + 80;
    let active = tocLinks[0];
    for (const a of tocLinks) {
      const h = document.getElementById(a.dataset.id);
      if (h && h.getBoundingClientRect().top <= top) active = a;
      else break;
    }
    tocLinks.forEach((a) => a.classList.toggle("active", a === active));
  }
  let tocRaf = 0;
  el.view.addEventListener("scroll", () => {
    cancelAnimationFrame(tocRaf);
    tocRaf = requestAnimationFrame(updateTocActive);
  });

  // ---------- Theme ----------
  const THEMES = ["auto", "light", "dark"];
  const darkQuery = matchMedia("(prefers-color-scheme: dark)");
  function applyTheme() {
    const pref = localStorage.getItem("mdview-theme") || "auto";
    const resolved = pref === "auto" ? (darkQuery.matches ? "dark" : "light") : pref;
    document.documentElement.dataset.theme = resolved;
    renderMermaid(el.doc);
    if (state.editing) renderMermaid(el.preview);
    el.themeBtn.innerHTML = icon(pref === "auto" ? "auto" : pref === "dark" ? "moon" : "sun", 17);
    el.themeBtn.title = `Theme: ${pref} (click to change)`;
  }
  el.themeBtn.onclick = () => {
    const pref = localStorage.getItem("mdview-theme") || "auto";
    const next = THEMES[(THEMES.indexOf(pref) + 1) % THEMES.length];
    localStorage.setItem("mdview-theme", next);
    applyTheme();
    toast(`Theme: ${next}`);
  };
  darkQuery.addEventListener("change", applyTheme);

  // ---------- Sidebar ----------
  const mobileQuery = matchMedia("(max-width: 860px)");
  if (localStorage.getItem("mdview-sidebar") === "closed") el.body.classList.add("sidebar-collapsed");
  el.sidebarBtn.onclick = () => {
    if (mobileQuery.matches) { el.body.classList.toggle("sidebar-open"); return; }
    el.body.classList.toggle("sidebar-collapsed");
    localStorage.setItem("mdview-sidebar", el.body.classList.contains("sidebar-collapsed") ? "closed" : "open");
  };
  const closeMobileSidebar = () => el.body.classList.remove("sidebar-open");
  el.backdrop.onclick = closeMobileSidebar;

  // ---------- Banner ----------
  function showBanner(html, actions) {
    el.banner.innerHTML = `<span>${html}</span>`;
    for (const [label, fn, primary] of actions) {
      const b = document.createElement("button");
      b.className = "btn" + (primary ? " primary" : "");
      b.textContent = label;
      b.onclick = fn;
      el.banner.append(b);
    }
    el.banner.hidden = false;
  }
  const hideBanner = () => { el.banner.hidden = true; };

  // ---------- Saving ----------
  async function saveContent(content, baseMtime) {
    const res = await api("/api/file", {
      method: "PUT",
      body: JSON.stringify({ path: state.current.path, content, mtime: baseMtime }),
    });
    if (res.status === 409 && res.data?.conflict === "modified") {
      if (!confirm("This file was changed on disk since you opened it.\n\nOverwrite it with your version?")) return null;
      return saveContent(content, null);
    }
    if (!res.ok) { toast("Save failed: " + (res.data?.error || res.status), true); return null; }
    state.current.content = content;
    state.current.mtime = res.data.mtime;
    return res.data;
  }

  // ---------- Editor ----------
  const isDirty = () => state.editing && el.source.value !== state.original;

  function startEdit() {
    if (state.info.readonly || !state.current || state.editing) return;
    state.editing = true;
    state.original = state.current.content;
    el.source.value = state.current.content;
    el.view.hidden = true;
    el.editor.hidden = false;
    setMode(localStorage.getItem("mdview-editmode") || (innerWidth > 1200 ? "split" : "write"));
    el.source.focus();
    el.source.setSelectionRange(0, 0);
    el.source.scrollTop = 0;
    updateChrome();
  }

  function stopEdit(rerender = true) {
    state.editing = false;
    el.editor.hidden = true;
    el.view.hidden = false;
    hideBanner();
    if (rerender && state.current) showCurrent({ keepScroll: true });
    updateChrome();
  }

  function setMode(mode) {
    el.panes.className = "editor-panes " + mode;
    el.tabs.querySelectorAll("button").forEach((b) => b.classList.toggle("active", b.dataset.mode === mode));
    localStorage.setItem("mdview-editmode", mode);
    if (mode !== "write") renderPreview();
    if (mode !== "preview") el.source.focus();
  }

  const renderPreview = () => render(el.preview, el.source.value, state.current.path, { interactive: false });
  const renderPreviewSoon = debounce(() => { if (el.panes.classList.contains("split")) renderPreview(); }, 150);

  el.tabs.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-mode]");
    if (b) setMode(b.dataset.mode);
  });

  el.source.addEventListener("input", () => { updateStatus(); renderPreviewSoon(); });

  // Keep the split preview roughly in step with the source scroll position.
  el.source.addEventListener("scroll", () => {
    if (!el.panes.classList.contains("split")) return;
    const s = el.source, p = el.previewPane;
    const ratio = s.scrollTop / Math.max(1, s.scrollHeight - s.clientHeight);
    p.scrollTop = ratio * (p.scrollHeight - p.clientHeight);
  });

  async function save() {
    if (!state.editing) return;
    const content = el.source.value;
    if (content === state.original) return;
    const res = await saveContent(content, state.current.mtime);
    if (!res) return;
    state.original = content;
    hideBanner();
    updateStatus("Saved");
    setTimeout(() => updateStatus(), 1800);
    toast("Saved");
  }

  el.editBtn.innerHTML = icon("pencil", 15) + "<span>Edit</span>";
  el.editBtn.onclick = startEdit;
  el.saveBtn.onclick = save;
  el.cancelBtn.onclick = () => { if (confirmDiscard()) stopEdit(); };

  // --- text manipulation helpers (execCommand keeps the native undo stack) ---
  function replaceRange(start, end, text, selStart, selEnd) {
    const ta = el.source;
    ta.focus();
    ta.setSelectionRange(start, end);
    const ok = text ? document.execCommand("insertText", false, text) : document.execCommand("delete");
    if (!ok) ta.setRangeText(text, start, end, "end");
    const s = selStart ?? start + text.length;
    ta.setSelectionRange(s, selEnd ?? s);
    updateStatus();
    renderPreviewSoon();
  }

  function wrap(before, after = before, placeholder = "text") {
    const ta = el.source, v = ta.value;
    let s = ta.selectionStart, e = ta.selectionEnd;
    if (v.slice(s - before.length, s) === before && v.slice(e, e + after.length) === after) {
      replaceRange(s - before.length, e + after.length, v.slice(s, e), s - before.length, e - before.length);
      return;
    }
    const sel = v.slice(s, e) || placeholder;
    replaceRange(s, e, before + sel + after, s + before.length, s + before.length + sel.length);
  }

  function lineRange() {
    const ta = el.source, v = ta.value;
    const start = v.lastIndexOf("\n", ta.selectionStart - 1) + 1;
    let endPos = ta.selectionEnd;
    if (endPos > ta.selectionStart && v[endPos - 1] === "\n") endPos--;
    let end = v.indexOf("\n", endPos);
    if (end < 0) end = v.length;
    return [start, end];
  }

  function prefixLines(prefix, numbered = false) {
    const [start, end] = lineRange();
    const lines = el.source.value.slice(start, end).split("\n");
    const re = numbered ? /^\d+\.\s/ : new RegExp("^" + prefix.replace(/[[\]().*+?^$|\\]/g, "\\$&"));
    const allHave = lines.every((l) => re.test(l));
    const out = lines.map((l, i) => allHave ? l.replace(re, "") : (numbered ? `${i + 1}. ` : prefix) + l).join("\n");
    replaceRange(start, end, out, start, start + out.length);
  }

  function insertLink() {
    const ta = el.source, s = ta.selectionStart, e = ta.selectionEnd;
    const sel = ta.value.slice(s, e);
    if (/^https?:\/\//.test(sel)) {
      replaceRange(s, e, `[text](${sel})`, s + 1, s + 5);
    } else {
      const text = sel || "text";
      replaceRange(s, e, `[${text}](url)`, s + text.length + 3, s + text.length + 6);
    }
  }

  function insertBlock(text) {
    const ta = el.source, v = ta.value, s = ta.selectionStart;
    const lead = s === 0 || v[s - 1] === "\n" ? (s > 1 && v[s - 2] !== "\n" ? "\n" : "") : "\n\n";
    replaceRange(s, ta.selectionEnd, lead + text + "\n");
  }

  const TOOLS = [
    ["heading", "Heading", () => prefixLines("### ")],
    ["bold", "Bold (Ctrl+B)", () => wrap("**")],
    ["italic", "Italic (Ctrl+I)", () => wrap("_")],
    ["strike", "Strikethrough", () => wrap("~~")],
    null,
    ["code", "Code (Ctrl+E)", () => {
      const ta = el.source;
      const sel = ta.value.slice(ta.selectionStart, ta.selectionEnd);
      if (sel.includes("\n")) wrap("```\n", "\n```", "code"); else wrap("`", "`", "code");
    }],
    ["link", "Link (Ctrl+K)", insertLink],
    ["quote", "Quote", () => prefixLines("> ")],
    null,
    ["ul", "Bulleted list", () => prefixLines("- ")],
    ["ol", "Numbered list", () => prefixLines("", true)],
    ["task", "Task list", () => prefixLines("- [ ] ")],
    ["table", "Table", () => insertBlock("| Column | Column |\n| ------ | ------ |\n| Cell   | Cell   |")],
  ];
  el.toolbar.innerHTML = TOOLS.map((t, i) => t
    ? `<button class="icon-btn" data-tool="${i}" title="${t[1]}">${icon(t[0], 16)}</button>`
    : `<span class="sep"></span>`).join("");
  el.toolbar.addEventListener("mousedown", (e) => e.preventDefault()); // keep textarea focus
  el.toolbar.addEventListener("click", (e) => {
    const b = e.target.closest("[data-tool]");
    if (!b) return;
    if (!el.panes.classList.contains("preview")) TOOLS[b.dataset.tool][2]();
  });

  const LIST_RE = /^(\s*(?:>\s*)*)([-*+]|(\d+)([.)]))(\s+)(\[[ xX]\]\s+)?/;
  el.source.addEventListener("keydown", (e) => {
    const ta = el.source;
    const mod = e.ctrlKey || e.metaKey;
    if (mod && !e.shiftKey && !e.altKey) {
      const k = e.key.toLowerCase();
      if (k === "b") { e.preventDefault(); return wrap("**"); }
      if (k === "i") { e.preventDefault(); return wrap("_"); }
      if (k === "k") { e.preventDefault(); return insertLink(); }
      if (k === "e") { e.preventDefault(); return TOOLS[5][2](); }
    }
    if (e.key === "Tab" && !mod && !e.altKey) {
      e.preventDefault();
      const [start, end] = lineRange();
      const multi = ta.value.slice(ta.selectionStart, ta.selectionEnd).includes("\n");
      const lineText = ta.value.slice(start, end);
      if (e.shiftKey) {
        const out = lineText.split("\n").map((l) => l.replace(/^ {1,2}|^\t/, "")).join("\n");
        if (out !== lineText) replaceRange(start, end, out, start, start + out.length);
      } else if (multi || LIST_RE.test(lineText)) {
        const caret = ta.selectionStart;
        const out = lineText.split("\n").map((l) => "  " + l).join("\n");
        if (multi) replaceRange(start, end, out, start, start + out.length);
        else replaceRange(start, end, out, caret + 2);
      } else {
        replaceRange(ta.selectionStart, ta.selectionEnd, "  ");
      }
      return;
    }
    if (e.key === "Enter" && !e.shiftKey && !mod && !e.isComposing && ta.selectionStart === ta.selectionEnd) {
      const s = ta.selectionStart;
      const ls = ta.value.lastIndexOf("\n", s - 1) + 1;
      const line = ta.value.slice(ls, s);
      const m = LIST_RE.exec(line);
      if (!m) return;
      e.preventDefault();
      if (line.length === m[0].length) {
        replaceRange(ls, s, "");  // empty item: end the list
      } else {
        const marker = m[3] ? `${+m[3] + 1}${m[4]}` : m[2];
        replaceRange(s, s, "\n" + m[1] + marker + m[5] + (m[6] ? "[ ] " : ""));
      }
    }
  });

  // ---------- Popup menu ----------
  let menu = null;  // { el, toggle, onClose }

  function closeMenu({ refocus = false } = {}) {
    if (!menu) return;
    const m = menu;
    menu = null;
    m.el.remove();
    m.onClose?.();
    if (refocus) m.toggle?.focus();
  }

  // `at` is an element (the menu opens below it) or a viewport point (context menu).
  // `toggle` is the button that opened it: pressing it again closes the menu.
  function openMenu(at, items, { align = "start", toggle = null, onClose = null } = {}) {
    closeMenu();
    const m = document.createElement("div");
    m.className = "menu";
    m.tabIndex = -1;
    m.setAttribute("role", "menu");
    for (const it of items) {
      if (it === "-") { m.insertAdjacentHTML("beforeend", `<div class="menu-sep" role="separator"></div>`); continue; }
      const b = document.createElement("button");
      b.className = "menu-item";
      b.setAttribute("role", "menuitem");
      b.innerHTML = `<span class="menu-ico">${icon(it.icon, 15)}</span>
        <span class="menu-text"><span>${esc(it.label)}</span>${it.detail ? `<span class="menu-detail" title="${esc(it.detail)}">${esc(it.detail)}</span>` : ""}</span>
        ${it.key ? `<kbd>${esc(it.key)}</kbd>` : ""}`;
      b.onclick = () => { closeMenu(); it.run(); };
      m.append(b);
    }
    m.addEventListener("keydown", (e) => {
      const btns = [...m.querySelectorAll(".menu-item")];
      const i = btns.indexOf(document.activeElement);
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        btns[e.key === "ArrowDown" ? (i + 1) % btns.length : (i <= 0 ? btns.length : i) - 1].focus();
      } else if (e.key === "Escape" || e.key === "Tab") {
        e.preventDefault();
        e.stopPropagation();
        closeMenu({ refocus: true });
      }
    });
    document.body.append(m);

    const isEl = at instanceof Element;
    const r = isEl ? at.getBoundingClientRect() : { left: at.x, right: at.x, top: at.y, bottom: at.y };
    const gap = isEl ? 6 : 2;
    const w = m.offsetWidth, h = m.offsetHeight;
    const x = align === "end" ? r.right - w : r.left;
    let y = r.bottom + gap;
    if (y + h > innerHeight - 8) y = Math.max(8, r.top - gap - h);
    m.style.left = Math.max(8, Math.min(x, innerWidth - w - 8)) + "px";
    m.style.top = y + "px";
    menu = { el: m, toggle, onClose };
    m.focus({ preventScroll: true });
  }

  document.addEventListener("mousedown", (e) => {
    if (menu && !menu.el.contains(e.target) && !menu.toggle?.contains(e.target)) closeMenu();
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && menu) closeMenu({ refocus: true }); });
  document.addEventListener("scroll", () => closeMenu(), true);
  window.addEventListener("resize", () => closeMenu());
  window.addEventListener("blur", () => closeMenu());

  // ---------- Copy path ----------
  // Paths use the server's separator so they paste straight into its shell or editor.
  // The relative path is from the directory mdview was started in.
  function filePaths(path) {
    const { sep = "/", rootPath = "", rootRel = null } = state.info;
    const native = path.split("/").join(sep);
    const abs = rootPath.endsWith(sep) ? rootPath + native : rootPath + sep + native;
    const rel = rootRel == null ? abs : rootRel === "." ? native : rootRel + sep + native;
    return { abs, rel };
  }

  function markdownLink(path) {
    let target = filePaths(path).rel;
    if (state.info.sep === "\\") target = target.replaceAll("\\", "/");
    if (/[\s()<>]/.test(target)) target = `<${target}>`;
    return `[${basename(path).replace(MD_RE, "")}](${target})`;
  }

  async function copyText(text, label) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // The async clipboard API needs a secure context; plain http on a LAN address is not one.
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.cssText = "position:fixed;opacity:0";
      document.body.append(ta);
      ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      if (!ok) { toast("Could not copy to the clipboard", true); return false; }
    }
    toast(label + " copied", false, text);
    return true;
  }

  const copyRelative = (path) => copyText(filePaths(path).rel, "Relative path");
  const copyAbsolute = (path) => copyText(filePaths(path).abs, "Absolute path");

  function copyItems(path) {
    const isCurrent = path === state.current?.path;
    const { rel, abs } = filePaths(path);
    const name = basename(path);
    const link = markdownLink(path);
    return [
      { icon: "link", label: "Copy relative path", detail: rel, key: isCurrent && "y", run: () => copyRelative(path) },
      { icon: "monitor", label: "Copy absolute path", detail: abs, key: isCurrent && "Shift+Y", run: () => copyAbsolute(path) },
      "-",
      { icon: "text", label: "Copy file name", detail: name, run: () => copyText(name, "File name") },
      { icon: "markdown", label: "Copy as Markdown link", detail: link, run: () => copyText(link, "Markdown link") },
    ];
  }

  async function editFile(path) {
    if (path !== state.current?.path) await navigate(viewUrl(path));
    if (path === state.current?.path) startEdit();
  }

  function fileMenuItems(path) {
    const items = [{ icon: "open", label: "Open", run: () => { closeMobileSidebar(); navigate(viewUrl(path)); } }];
    if (!state.info.readonly) {
      items.push({
        icon: "pencil", label: "Edit", key: path === state.current?.path && "e",
        run: () => { closeMobileSidebar(); editFile(path); },
      });
    }
    return [...items, "-", ...copyItems(path)];
  }

  // A context menu opened from the keyboard has no useful pointer position.
  const menuPoint = (e, target) => (e.clientX || e.clientY ? { x: e.clientX, y: e.clientY } : target);

  el.tree.addEventListener("contextmenu", (e) => {
    const a = e.target.closest("a.tree-item[data-path]");
    if (!a) return;
    e.preventDefault();
    a.classList.add("menu-target");
    openMenu(menuPoint(e, a), fileMenuItems(a.dataset.path), {
      onClose: () => a.classList.remove("menu-target"),
    });
  });

  el.crumbs.addEventListener("contextmenu", (e) => {
    const c = e.target.closest(".current[data-path]");
    if (!c) return;
    e.preventDefault();
    openMenu(menuPoint(e, c), copyItems(c.dataset.path));
  });

  const COPY_LABEL = icon("copy", 15) + "<span>Copy path</span>";
  el.copyPathBtn.innerHTML = COPY_LABEL;
  el.copyPathMore.innerHTML = icon("chevronDown", 14);
  let copiedTimer;
  el.copyPathBtn.onclick = async () => {
    if (!state.current || !(await copyRelative(state.current.path))) return;
    el.copyPathBtn.classList.add("done");
    el.copyPathBtn.innerHTML = icon("check", 15) + "<span>Copied</span>";
    clearTimeout(copiedTimer);
    copiedTimer = setTimeout(() => {
      el.copyPathBtn.classList.remove("done");
      el.copyPathBtn.innerHTML = COPY_LABEL;
    }, 1200);
  };
  el.copyPathMore.onclick = () => {
    if (menu?.toggle === el.copyPathMore) return closeMenu();
    if (!state.current) return;
    el.copyPathMore.classList.add("open");
    el.copyPathMore.setAttribute("aria-expanded", "true");
    openMenu(el.copyPath, copyItems(state.current.path), {
      align: "end",
      toggle: el.copyPathMore,
      onClose: () => {
        el.copyPathMore.classList.remove("open");
        el.copyPathMore.setAttribute("aria-expanded", "false");
      },
    });
  };

  // ---------- New file ----------
  el.newFileBtn.innerHTML = icon("plus", 17);
  el.newFileBtn.onclick = async () => {
    if (state.editing && !confirmDiscard()) return;
    const baseDir = state.current ? dirname(state.current.path) : state.viewPath;
    let name = prompt("New Markdown file (path relative to the root):", (baseDir ? baseDir + "/" : "") + "untitled.md");
    if (!name) return;
    name = name.trim().replace(/^\/+/, "");
    if (!MD_RE.test(name)) name += ".md";
    const title = basename(name).replace(MD_RE, "").replace(/[-_]+/g, " ");
    const res = await api("/api/file", {
      method: "PUT",
      body: JSON.stringify({ path: name, content: `# ${title}\n\n`, create: true }),
    });
    if (res.status === 409) return toast("A file with that name already exists", true);
    if (!res.ok) return toast("Could not create file: " + (res.data?.error || res.status), true);
    if (state.editing) stopEdit(false);
    await loadTree();
    history.pushState(null, "", viewUrl(res.data.path));
    await route();
    startEdit();
    el.source.setSelectionRange(el.source.value.length, el.source.value.length);
  };

  // ---------- Global keys ----------
  document.addEventListener("keydown", (e) => {
    const mod = e.ctrlKey || e.metaKey;
    if (mod && e.key.toLowerCase() === "s") {
      e.preventDefault();
      if (state.editing) save();
      return;
    }
    if (e.key === "Escape" && state.editing && document.activeElement === el.source) {
      if (confirmDiscard()) stopEdit();
      return;
    }
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName) || document.activeElement?.isContentEditable;
    if (typing || e.altKey) return;
    if ((e.key === "/" && !mod) || (mod && e.key.toLowerCase() === "k")) {
      e.preventDefault();
      if (mobileQuery.matches) el.body.classList.add("sidebar-open");
      el.search.focus();
      el.search.select();
    } else if (!mod && e.key === "e" && !state.editing) {
      e.preventDefault();
      startEdit();
    } else if (!mod && e.key === "n" && !state.info.readonly) {
      e.preventDefault();
      el.newFileBtn.click();
    } else if (!mod && e.key.toLowerCase() === "y" && state.current) {
      e.preventDefault();
      if (e.shiftKey) copyAbsolute(state.current.path); else copyRelative(state.current.path);
    }
  });

  window.addEventListener("beforeunload", (e) => {
    if (isDirty()) { e.preventDefault(); e.returnValue = ""; }
  });

  // ---------- Live reload ----------
  function connectEvents() {
    if (!state.info.watch) return;
    const es = new EventSource("/api/events");
    es.onmessage = async (msg) => {
      const data = JSON.parse(msg.data);
      if (data.tree) {
        await loadTree();
        if (!state.current && !MD_RE.test(state.viewPath)) openDir(state.viewPath);
      }
      const cur = state.current;
      if (!cur || !(cur.path in data.changed) || data.changed[cur.path] === cur.mtime) return;
      if (state.editing) {
        showBanner("This file was changed on disk while you were editing.", [
          ["Load disk version", async () => {
            const res = await api("/api/file?path=" + encodeURIComponent(cur.path));
            if (!res.ok) return;
            state.current = res.data;
            state.original = res.data.content;
            el.source.value = res.data.content;
            hideBanner();
            updateStatus();
            renderPreviewSoon();
          }],
          ["Keep mine", hideBanner, true],
        ]);
      } else {
        openFile(cur.path, { keepScroll: true });
      }
    };
  }

  // ---------- Boot ----------
  async function boot() {
    applyTheme();
    el.sidebarBtn.innerHTML = icon("menu", 18);
    $(".search-icon").innerHTML = icon("search", 15);
    const info = await api("/api/info");
    state.info = info.data;
    el.rootName.textContent = state.info.root;
    el.rootName.parentElement.title = state.info.rootPath;
    el.newFileBtn.hidden = state.info.readonly;
    await loadTree();
    await route();
    connectEvents();
  }

  boot();
})();
