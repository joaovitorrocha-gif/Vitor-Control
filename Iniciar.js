
(() => {
  "use strict";

  const ID = "vitor-control-integrado";
  const CSS = "vitor-control-integrado-css";

  if (document.getElementById(ID)) return;

  const KEY = "vitorControl.integrado.v3";
  const DAY = new Date().toLocaleDateString("en-CA");

  const initial = {
    day: DAY,
    goal: 45,
    total: 0,
    times: {},
    counted: {}
  };

  let state;

  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "null");
    state = saved && saved.day === DAY
      ? { ...initial, ...saved }
      : { ...initial };
  } catch {
    state = { ...initial };
  }

  const started = new Map();
  const badges = new Map();

  let active = null;
  let closeClicks = 0;
  let closeReset = null;
  let observer = null;
  let renderTimer = null;
  let rendering = false;

  const save = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) {
      console.warn("Vitor Control: não foi possível salvar.", e);
    }
  };

  const txt = el =>
    (el?.innerText || el?.textContent || "")
      .replace(/\s+/g, " ")
      .trim();

  const visible = el =>
    !!(el && (
      el.offsetWidth ||
      el.offsetHeight ||
      el.getClientRects().length
    ));

  const fmt = n => {
    n = Math.max(0, Math.floor(n));
    return `${String(Math.floor(n / 60)).padStart(2, "0")}:${String(n % 60).padStart(2, "0")}`;
  };

  const elapsed = k =>
    Number(state.times[k] || 0) +
    (started.has(k)
      ? (Date.now() - started.get(k)) / 1000
      : 0);

  function pause(k) {
    if (!k || !started.has(k)) return;

    state.times[k] =
      Number(state.times[k] || 0) +
      (Date.now() - started.get(k)) / 1000;

    started.delete(k);
    save();
  }

  function switchTo(k) {
    if (k === active) return;

    pause(active);
    active = k;

    if (k) started.set(k, Date.now());
  }

  function disconnectButton() {
    const elements = document.querySelectorAll(
      'button,[role="button"],input[type="button"],input[type="submit"]'
    );

    for (const el of elements) {
      if (!visible(el)) continue;

      const label = [
        txt(el),
        el.getAttribute("aria-label"),
        el.getAttribute("title")
      ].filter(Boolean).join(" ");

      if (/^(DESCONECTAR|DISCONNECT)$/i.test(label.trim())) {
        return el;
      }
    }

    return null;
  }

  function rows() {
    const selectors = [
      '[role="listitem"]',
      '[role="option"]',
      '[data-testid*="interaction"]',
      '[data-testid*="conversation"]',
      '[class*="conversation-item"]',
      '[class*="interaction-item"]'
    ];

    const found = new Set();

    for (const selector of selectors) {
      document.querySelectorAll(selector).forEach(el => {
        if (
          visible(el) &&
          txt(el).length > 2 &&
          !el.closest(`#${ID}`)
        ) {
          found.add(el);
        }
      });
    }

    if (!found.size) {
      document.querySelectorAll(
        'button,[role="button"],a'
      ).forEach(el => {
        const r = el.getBoundingClientRect();
        const t = txt(el);

        if (
          visible(el) &&
          r.left < innerWidth * 0.35 &&
          r.width > 100 &&
          r.height > 28 &&
          r.height < 220 &&
          /COBRANÇA DIGITAL|CHAT|CHAMADA|WHATSAPP|INTERAÇÃO/i.test(t)
        ) {
          found.add(el);
        }
      });
    }

    return [...found];
  }

  function keyFor(row, i) {
    for (const attr of [
      "data-interaction-id",
      "data-conversation-id",
      "data-id",
      "id"
    ]) {
      const value = row.getAttribute(attr);
      if (value && value.length > 3) {
        return `${attr}:${value}`;
      }
    }

    return `row:${txt(row).slice(0, 180) || i}`;
  }

  function selected(row) {
    return row.matches(
      '[aria-selected="true"],[data-selected="true"],[data-state="active"],[aria-current="true"],.active,.selected'
    ) || !!row.querySelector(
      '[aria-selected="true"],[data-selected="true"],[data-state="active"]'
    );
  }

  function addIndicators() {
    if (!document.getElementById("vc-total")) {
      const el = document.createElement("div");
      el.id = "vc-total";
      el.innerHTML = "<small>ATENDIMENTOS</small><b></b>";
      document.body.appendChild(el);
    }

    if (!document.getElementById("vc-clock")) {
      const el = document.createElement("div");
      el.id = "vc-clock";
      el.innerHTML = "<small>HORÁRIO</small><b></b>";
      document.body.appendChild(el);
    }
  }

  function addSecurity() {
    const red = disconnectButton();

    if (!red || document.getElementById("vc-security")) return;

    const box = document.createElement("span");
    box.id = "vc-security";

    box.innerHTML = `
      <button id="vc-lock" title="Proteção de encerramento">🛡</button>
      <button id="vc-gear" title="Configurações">⚙</button>
      <div id="vc-settings">
        <label for="vc-goal">Meta diária</label>
        <input id="vc-goal" type="number" min="1" max="9999">
        <button id="vc-save">Salvar</button>
      </div>
    `;

    red.insertAdjacentElement("beforebegin", box);
  }

  function render() {
    if (rendering || !document.body) return;

    rendering = true;

    if (observer) observer.disconnect();

    try {
      addIndicators();
      addSecurity();

      const list = rows();

      const current = list
        .filter(selected)
        .sort((a, b) =>
          a.getBoundingClientRect().width -
          b.getBoundingClientRect().width
        )[0] || null;

      switchTo(
        current ? keyFor(current, list.indexOf(current)) : null
      );

      if (
        active &&
        elapsed(active) >= 60 &&
        !state.counted[active]
      ) {
        state.counted[active] = true;
        state.total++;
        save();
      }

      const present = new Set();

      list.forEach((row, i) => {
        const key = keyFor(row, i);
        present.add(key);

        let badge = row.querySelector(":scope > .vc-row-timer");

        if (!badge) {
          badge = document.createElement("span");
          badge.className = "vc-row-timer";
          row.appendChild(badge);
        }

        badges.set(key, badge);
        badge.textContent = fmt(elapsed(key));
        badge.classList.toggle("running", key === active);

        badge.title = key === active
          ? "Atendimento em andamento"
          : "Tempo acumulado deste atendimento";
      });

      for (const [key, badge] of badges) {
        if (!badge.isConnected) badges.delete(key);
      }

      const total = document.querySelector("#vc-total b");
      if (total) total.textContent = `${state.total}/${state.goal}`;

    } catch (e) {
      console.error("Vitor Control:", e);
    } finally {
      if (observer && document.body) {
        observer.observe(document.body, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: [
            "aria-selected",
            "data-selected",
            "data-state",
            "aria-current",
            "class"
          ]
        });
      }

      rendering = false;
    }
  }

  function scheduleRender() {
    if (renderTimer) return;

    renderTimer = setTimeout(() => {
      renderTimer = null;
      render();
    }, 350);
  }

  function tick() {
    const clock = document.querySelector("#vc-clock b");

    if (clock) {
      clock.textContent = new Date().toLocaleTimeString(
        "pt-BR",
        { hour12: false }
      );
    }

    const total = document.querySelector("#vc-total b");

    if (total) {
      total.textContent = `${state.total}/${state.goal}`;
    }

    for (const [key, badge] of badges) {
      if (!badge.isConnected) {
        badges.delete(key);
        continue;
      }

      badge.textContent = fmt(elapsed(key));
    }

    if (
      active &&
      elapsed(active) >= 60 &&
      !state.counted[active]
    ) {
      state.counted[active] = true;
      state.total++;
      save();

      if (total) {
        total.textContent = `${state.total}/${state.goal}`;
      }
    }
  }

  function styles() {
    if (document.getElementById(CSS)) return;

    const s = document.createElement("style");
    s.id = CSS;

    s.textContent = `
      #vc-total,#vc-clock {
        position:fixed;
        top:76px;
        z-index:2147483000;
        display:flex;
        flex-direction:column;
        gap:2px;
        padding:5px 9px;
        background:#17191d;
        color:#fff;
        border:1px solid #3b414a;
        border-bottom:2px solid #e3342f;
        border-radius:5px;
        box-shadow:0 2px 8px #0004;
        font:12px Arial,sans-serif;
        pointer-events:none;
        user-select:none
      }

      #vc-total { left:18px }
      #vc-clock { left:145px }

      #vc-total small,#vc-clock small {
        font-size:9px;
        color:#b9c0ca;
        letter-spacing:.4px
      }

      #vc-total b,#vc-clock b {
        font-size:16px;
        font-variant-numeric:tabular-nums
      }

      .vc-row-timer {
        display:inline-block;
        margin-left:7px;
        padding:2px 5px;
        min-width:38px;
        text-align:center;
        border-radius:4px;
        background:#242a32;
        color:#d9e0e8;
        font:11px Arial,sans-serif;
        font-variant-numeric:tabular-nums;
        vertical-align:middle
      }

      .vc-row-timer.running {
        background:#123d31;
        color:#35e6a2;
        font-weight:bold
      }

      #vc-security {
        display:inline-flex;
        position:relative;
        vertical-align:middle;
        gap:4px;
        margin-right:6px
      }

      #vc-security button {
        cursor:pointer;
        border:1px solid #59616c;
        background:#242a32;
        color:#fff;
        border-radius:4px;
        padding:4px 7px;
        font-size:13px;
        line-height:16px
      }

      #vc-security #vc-lock {
        border-color:#23b987;
        color:#45e0a5
      }

      #vc-settings {
        display:none;
        position:absolute;
        right:0;
        bottom:calc(100% + 7px);
        z-index:2147483001;
        width:190px;
        padding:10px;
        background:#17191d;
        color:#fff;
        border:1px solid #444b55;
        border-radius:7px;
        box-shadow:0 4px 16px #0007;
        font:12px Arial,sans-serif
      }

      #vc-settings.open {
        display:grid;
        gap:8px
      }

      #vc-settings input {
        width:100%;
        box-sizing:border-box;
        padding:6px;
        background:#0f1115;
        color:#fff;
        border:1px solid #555;
        border-radius:4px
      }

      #vc-settings button {
        background:#263c35;
        border-color:#238b68
      }
    `;

    document.head.appendChild(s);
  }

  function clickHandler(e) {
    const t = e.target instanceof Element ? e.target : null;
    if (!t) return;

    if (t.closest("#vc-gear")) {
      const panel = document.getElementById("vc-settings");
      panel?.classList.toggle("open");

      const input = document.getElementById("vc-goal");
      if (input) input.value = state.goal;

      e.preventDefault();
      e.stopPropagation();
      return;
    }

    if (t.closest("#vc-save")) {
      const n = Number(
        document.getElementById("vc-goal")?.value
      );

      if (Number.isInteger(n) && n >= 1 && n <= 9999) {
        state.goal = n;
        save();

        document.getElementById("vc-settings")
          ?.classList.remove("open");

        tick();
      } else {
        alert("Informe uma meta válida.");
      }

      e.preventDefault();
      e.stopPropagation();
      return;
    }

    if (t.closest("#vc-lock")) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }

    const button = t.closest(
      'button,[role="button"],input[type="button"],input[type="submit"]'
    );

    if (!button) return;

    const label = [
      txt(button),
      button.getAttribute("aria-label"),
      button.getAttribute("title")
    ].filter(Boolean).join(" ");

    if (!/^(DESCONECTAR|DISCONNECT)$/i.test(label.trim())) return;

    closeClicks++;
    clearTimeout(closeReset);

    closeReset = setTimeout(() => {
      closeClicks = 0;
    }, 5000);

    if (closeClicks < 3) {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      return;
    }

    closeClicks = 0;
    clearTimeout(closeReset);
  }

  styles();
  render();

  document.addEventListener("click", clickHandler, true);

  observer = new MutationObserver(() => {
    if (!rendering) scheduleRender();
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: [
      "aria-selected",
      "data-selected",
      "data-state",
      "aria-current",
      "class"
    ]
  });

  const interval = setInterval(tick, 1000);

  window.addEventListener("beforeunload", () => {
    pause(active);
    clearInterval(interval);
    clearTimeout(renderTimer);
    clearTimeout(closeReset);
    observer?.disconnect();
  }, { once: true });

})();
