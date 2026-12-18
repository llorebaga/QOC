/* QOC — hardware models: catalog filters (clean data-search, URL-synced) and ARIA Python/Julia code tabs + copy button. */
(function () {
  "use strict";

  const fold = (s) => String(s || "")
    .replace(/[øØ]/g, "o").replace(/[łŁ]/g, "l").replace(/[đĐ]/g, "d")
    .replace(/ß/g, "ss").replace(/[æÆ]/g, "ae").replace(/[œŒ]/g, "oe").replace(/ı/g, "i")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

  /* ------------------------------------------------------------ index filters */
  const root = document.querySelector("[data-hams]");
  if (root) {
    const buttons = [...root.querySelectorAll("[data-arch]")].filter((el) => el.tagName === "BUTTON");
    const select = root.querySelector("select[name=regime]");
    const input = root.querySelector("input[name=q]");
    const clearBtn = root.querySelector("[data-hams-clear]");
    const status = root.querySelector("[data-hams-status]");
    const cards = [...root.querySelectorAll("[data-hams-list] > li")];
    // Use build-time plain data-search so KaTeX DOM annotation nodes never pollute search results
    const haystacks = new Map(cards.map((c) => [c, fold(c.dataset.search || c.textContent)]));

    const params = new URLSearchParams(location.search);
    let arch = params.get("arch") || "";
    if (!buttons.some((b) => b.dataset.arch === arch)) arch = "";
    if (select && [...select.options].some((o) => o.value === params.get("regime"))) select.value = params.get("regime");
    if (input && params.get("q")) input.value = params.get("q");

    function apply(syncUrl) {
      const regime = select ? select.value : "";
      const rawQ = input ? input.value.trim() : "";
      const terms = rawQ ? fold(rawQ).split(/\s+/).filter(Boolean) : [];
      let shown = 0;
      for (const card of cards) {
        const hay = haystacks.get(card);
        const ok = (!arch || card.dataset.arch === arch) &&
                   (!regime || card.dataset.regimes.split(" ").includes(regime)) &&
                   terms.every((t) => hay.includes(t));
        card.hidden = !ok;
        if (ok) shown++;
      }
      for (const b of buttons) b.setAttribute("aria-pressed", String(b.dataset.arch === arch));
      status.textContent = `${shown} ${shown === 1 ? "model" : "models"}${rawQ ? ` matching “${rawQ}”` : ""}.`;
      if (clearBtn) clearBtn.hidden = !(arch || regime || rawQ);

      if (syncUrl) {
        const q = new URLSearchParams();
        if (arch) q.set("arch", arch);
        if (regime) q.set("regime", regime);
        if (rawQ) q.set("q", rawQ);
        const suffix = q.toString() ? `?${q}` : "";
        history.replaceState(null, "", `${location.pathname}${suffix}${location.hash}`);
      }
    }

    for (const b of buttons) b.addEventListener("click", () => { arch = b.dataset.arch; apply(true); });
    if (select) select.addEventListener("change", () => apply(true));
    if (input) input.addEventListener("input", () => apply(true));
    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        arch = "";
        if (select) select.value = "";
        if (input) input.value = "";
        apply(true);
        if (input) input.focus();
      });
    }
    const form = root.querySelector("[data-hams-form]");
    if (form) form.addEventListener("submit", (e) => e.preventDefault());
    document.addEventListener("qoc:bench-models-shown", () => apply(true));
    apply(false);
  }

  /* ------------------------------------------------------------ code tabs + copy */
  const codeBox = document.querySelector("[data-code-tabs]");
  if (codeBox) {
    const tablist = codeBox.querySelector('[role="tablist"]');
    const tabs = [...codeBox.querySelectorAll("[data-lang]")];
    const panels = [...codeBox.querySelectorAll("[data-code-panel]")];
    const copyBtn = codeBox.querySelector("[data-copy-code]");
    const copyStatus = codeBox.querySelector("[data-copy-status]");
    let lang = "python";
    let copyTimer = 0;

    function resetCopyLabel() {
      if (copyTimer) { clearTimeout(copyTimer); copyTimer = 0; }
      if (copyBtn) copyBtn.textContent = "Copy";
      if (copyStatus) copyStatus.textContent = "";
    }

    function selectLang(next, focusTab) {
      lang = next;
      tabs.forEach((t) => {
        const on = t.dataset.lang === lang;
        t.setAttribute("aria-selected", String(on));
        t.setAttribute("tabindex", on ? "0" : "-1");
        if (on && focusTab) t.focus();
      });
      panels.forEach((p) => { p.hidden = p.dataset.codePanel !== lang; });
      resetCopyLabel();
    }

    tabs.forEach((t) => t.addEventListener("click", () => selectLang(t.dataset.lang, false)));
    if (tablist) {
      tablist.addEventListener("keydown", (e) => {
        const idx = tabs.indexOf(document.activeElement);
        if (idx === -1) return;
        let next = -1;
        if (e.key === "ArrowRight") next = (idx + 1) % tabs.length;
        else if (e.key === "ArrowLeft") next = (idx - 1 + tabs.length) % tabs.length;
        else if (e.key === "Home") next = 0;
        else if (e.key === "End") next = tabs.length - 1;
        if (next !== -1) {
          e.preventDefault();
          selectLang(tabs[next].dataset.lang, true);
        }
      });
    }
    if (copyBtn) {
      copyBtn.addEventListener("click", () => {
        const active = panels.find((p) => !p.hidden);
        if (!active) return;
        const text = active.textContent;
        const finish = (ok) => {
          if (copyTimer) clearTimeout(copyTimer);
          copyBtn.textContent = ok ? "Copied" : "Copy failed";
          if (copyStatus) copyStatus.textContent = ok ? "Starter code copied to clipboard." : "Could not copy starter code.";
          copyTimer = setTimeout(() => {
            copyBtn.textContent = "Copy";
            if (copyStatus) copyStatus.textContent = "";
            copyTimer = 0;
          }, 1600);
        };
        const fallback = () => {
          const ta = document.createElement("textarea");
          ta.value = text;
          ta.setAttribute("readonly", "");
          ta.style.position = "fixed";
          ta.style.opacity = "0";
          document.body.appendChild(ta);
          ta.select();
          let ok = false;
          try { ok = Boolean(document.execCommand("copy")); } catch (e) {}
          document.body.removeChild(ta);
          finish(ok);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(() => finish(true)).catch(fallback);
        } else {
          fallback();
        }
      });
    }
  }
})();
