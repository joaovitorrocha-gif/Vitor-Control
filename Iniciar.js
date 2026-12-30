
(() => {
  "use strict";

  // VITOR CONTROL — Genesys Cloud
  const APP_ID = "vitor-control-widget";
  if (document.getElementById(APP_ID)) return;

  const STORAGE_KEY = "vitorControl.v1";
  const DAY = new Date().toLocaleDateString("en-CA");

  const freshState = () => ({
    day: DAY,
    goal: 45,
    total: 0,
    sessions: {},
    counted: {},
    shieldEnabled: true
  });

  function loadState() {
    try {
      const saved = JSON.parse(
        localStorage.getItem(STORAGE_KEY) || "null"
      );
      if (!saved || saved.day !== DAY) return freshState();
      return { ...freshState(), ...saved };
    } catch {
      return freshState();
    }
  }

  let state = loadState();
  let activeKey = null;
  let activeSince = null;
  let shieldClicks = 0;
  let shieldResetTimer = null;

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function fmt(seconds) {
    const n = Math.max(0, Math.floor(seconds));
    const h = String(Math.floor(n / 3600)).padStart(2, "0");
    const m = String(Math.floor((n % 3600) / 60)).padStart(2, "0");
    const s = String(n % 60).padStart(2, "0");
    return h > "00" ? `${h}:${m}:${s}` : `${m}:${s}`;
  }

  function clockText() {
    return new Date().toLocaleTimeString("pt-BR", {
      hour12: false
    });
  }

  function visible(el) {
    return !!(
      el &&
      (el.offsetWidth || el.offsetHeight || el.getClientRects().length)
    );
  }

  function findActiveConversation() {
    const selectors = [
      '[aria-selected="true"]',
      '[data-selected="true"]',
      '[data-state="active"]',
      '[aria-current="true"]',
      '.selected',
      '.active'
    ];

    const candidates = [
      ...document.querySelectorAll(selectors.join(","))
    ]
      .filter(visible)
      .filter(el => {
        const text = (el.innerText || el.textContent || "").trim();
        return text.length > 2 && text.length < 1200;
      });

    const scored = candidates.map(el => {
      const text = (el.innerText || el.textContent || "")
        .trim()
        .replace(/\s+/g, " ");

      const rect = el.getBoundingClientRect();
      let score = 0;

      if (rect.left < window.innerWidth * 0.32) score += 3;
      if (rect.width > 100 && rect.width < window.innerWidth * 0.5) score += 2;
      if (/COBRANÇA DIGITAL|CHAMADA|WHATSAPP|CHAT|INTERAÇÃO/i.test(text)) score += 2;
      if (text.length > 15) score += 1;

      return { el, text, score };
    }).sort((a, b) => b.score - a.score);

    if (!scored.length) return null;

    const best = scored[0];
    return `genesys:${best.text.slice(0, 180)}`;
  }

  function currentElapsed() {
    if (!activeKey) return 0;

    const stored = state.sessions[activeKey] || 0;
    const live = activeSince
      ? (Date.now() - activeSince) / 1000
      : 0;

    return stored + live;
  }

  function switchConversation(nextKey) {
    if (nextKey === activeKey) return;

    if (activeKey && activeSince) {
      state.sessions[activeKey] =
        (state.sessions[activeKey] || 0) +
        (Date.now() - activeSince) / 1000;
    }

    activeKey = nextKey;
    activeSince = nextKey ? Date.now() : null;
    save();
  }

  function tickCounter() {
    const found = findActiveConversation();
    switchConversation(found);

    if (
      activeKey &&
      currentElapsed() >= 60 &&
      !state.counted[activeKey]
    ) {
      state.counted[activeKey] = true;
      state.total += 1;
      save();
      flash("Atendimento contabilizado!");
    }

    render();
  }

  const style = document.createElement("style");

  style.textContent = `
    #${APP_ID} {
      position: fixed;
      top: 132px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 2147483000;
      background: #17191d;
      color: #f7f7f7;
      border: 1px solid #34383f;
      border-radius: 10px;
      box-shadow: 0 5px 22px #0006;
      font: 12px Arial, sans-serif;
      min-width: 245px;
      user-select: none;
    }

    #${APP_ID} .vc-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 7px 10px;
      background: #101114;
      border-radius: 10px 10px 0 0;
      border-bottom: 2px solid #e3342f;
      font-weight: 700;
      letter-spacing: .3px;
    }

    #${APP_ID} .vc-actions {
      display: flex;
      gap: 5px;
    }

    #${APP_ID} button {
      cursor: pointer;
      border: 1px solid #4a4f57;
      background: #25282e;
      color: #fff;
      border-radius: 5px;
      padding: 4px 7px;
      font-size: 12px;
    }

    #${APP_ID} button:hover {
      background: #383d45;
    }

    #${APP_ID} .vc-body {
      padding: 9px 10px;
      display: grid;
      gap: 8px;
    }

    #${APP_ID} .vc-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 7px;
    }

    #${APP_ID} .vc-box {
      background: #24272d;
      border-radius: 6px;
      padding: 8px;
    }

    #${APP_ID} .vc-label {
      color: #aeb4bd;
      font-size: 10px;
      margin-bottom: 4px;
    }

    #${APP_ID} .vc-value {
      font-size: 20px;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
    }

    #${APP_ID} .vc-green {
      color: #23d18b;
    }

    #${APP_ID} .vc-foot {
      color: #aeb4bd;
      font-size: 10px;
      line-height: 1.4;
    }

    #${APP_ID} .vc-settings {
      display: none;
      border-top: 1px solid #3a3e45;
      padding: 9px 10px;
      gap: 7px;
    }

    #${APP_ID} .vc-settings.open {
      display: grid;
    }

    #${APP_ID} input {
      width: 65px;
      background: #111318;
      color: #fff;
      border: 1px solid #555;
      border-radius: 4px;
      padding: 5px;
    }

    #${APP_ID} .vc-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    #${APP_ID}.minimized .vc-body,
    #${APP_ID}.minimized .vc-settings {
      display: none;
    }

    #${APP_ID} .vc-notice {
      color: #23d18b;
      min-height: 12px;
    }
  `;

  document.documentElement.appendChild(style);

  const panel = document.createElement("section");
  panel.id = APP_ID;

  panel.innerHTML = `
    <div class="vc-head">
      <span>VITOR CONTROL</span>

      <div class="vc-actions">
        <button type="button" data-action="shield" title="Alternar proteção">🛡</button>
        <button type="button" data-action="settings" title="Configurações">⚙</button>
        <button type="button" data-action="minimize" title="Minimizar">—</button>
        <button type="button" data-action="close" title="Fechar painel">×</button>
      </div>
    </div>

    <div class="vc-body">
      <div class="vc-grid">
        <div class="vc-box">
          <div class="vc-label">ATENDIMENTOS</div>
          <div class="vc-value vc-green" id="vc-total">0/45</div>
        </div>

        <div class="vc-box">
          <div class="vc-label">HORÁRIO</div>
          <div class="vc-value" id="vc-clock">00:00:00</div>
        </div>
      </div>

      <div class="vc-box">
        <div class="vc-label">TEMPO DA INTERAÇÃO SELECIONADA</div>
        <div class="vc-value" id="vc-timer">00:00</div>
      </div>

      <div class="vc-row vc-foot">
        <span id="vc-shield-state">Proteção: ligada</span>
        <span id="vc-progress">0% da meta</span>
      </div>

      <div class="vc-notice" id="vc-notice"></div>

      <div class="vc-foot">
        O contador só registra uma interação após 60 segundos acumulados de visualização.
      </div>
    </div>

    <div class="vc-settings" id="vc-settings">
      <div class="vc-row">
        <label for="vc-goal-input">Meta diária</label>
        <input id="vc-goal-input" type="number" min="1" max="9999">
      </div>

      <div class="vc-row">
        <label for="vc-total-input">Total realizado</label>
        <input id="vc-total-input" type="number" min="0" max="99999">
      </div>

      <div class="vc-row">
        <button type="button" data-action="save-settings">Salvar configurações</button>
        <button type="button" data-action="reset">Zerar total</button>
      </div>

      <div class="vc-foot">
        Os dados ficam salvos neste navegador. A meta não altera os indicadores oficiais da empresa.
      </div>
    </div>
  `;

  document.body.appendChild(panel);

  let noticeTimer;

  function flash(message) {
    const el = panel.querySelector("#vc-notice");
    if (!el) return;

    el.textContent = message;
    clearTimeout(noticeTimer);

    noticeTimer = setTimeout(() => {
      el.textContent = "";
    }, 2500);
  }

  function render() {
    const total = panel.querySelector("#vc-total");
    const clock = panel.querySelector("#vc-clock");
    const timer = panel.querySelector("#vc-timer");
    const shield = panel.querySelector("#vc-shield-state");
    const progress = panel.querySelector("#vc-progress");

    if (!total) return;

    total.textContent = `${state.total}/${state.goal}`;
    clock.textContent = clockText();
    timer.textContent = activeKey ? fmt(currentElapsed()) : "00:00";

    shield.textContent =
      `Proteção: ${state.shieldEnabled ? "ligada" : "desligada"}`;

    const pct = state.goal > 0
      ? Math.min(100, Math.round(state.total / state.goal * 100))
      : 0;

    progress.textContent = `${pct}% da meta`;
  }

  panel.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;

    const action = button.dataset.action;

    if (action === "settings") {
      const settings = panel.querySelector("#vc-settings");
      settings.classList.toggle("open");

      panel.querySelector("#vc-goal-input").value = state.goal;
      panel.querySelector("#vc-total-input").value = state.total;

    } else if (action === "shield") {
      state.shieldEnabled = !state.shieldEnabled;
      save();
      render();

    } else if (action === "minimize") {
      panel.classList.toggle("minimized");

    } else if (action === "close") {
      if (activeKey && activeSince) {
        state.sessions[activeKey] =
          (state.sessions[activeKey] || 0) +
          (Date.now() - activeSince) / 1000;

        save();
      }

      panel.remove();
      style.remove();
      clearInterval(loop);

    } else if (action === "save-settings") {
      const goal = Number(
        panel.querySelector("#vc-goal-input").value
      );

      const total = Number(
        panel.querySelector("#vc-total-input").value
      );

      if (
        !Number.isInteger(goal) ||
        goal < 1 ||
        !Number.isInteger(total) ||
        total < 0
      ) {
        flash("Informe números válidos.");
        return;
      }

      state.goal = goal;
      state.total = total;
      save();
      render();
      flash("Configurações salvas.");

    } else if (action === "reset") {
      state.total = 0;
      state.counted = {};
      state.sessions = {};

      if (activeKey) activeSince = Date.now();

      save();
      render();
      flash("Contador zerado.");
    }
  });

  // Proteção de desconexão: dois cliques bloqueados,
  // terceiro clique liberado. Reinicia após 5 segundos.
  document.addEventListener("click", (event) => {
    if (!state.shieldEnabled) return;

    const target =
      event.target instanceof Element ? event.target : null;

    const button = target?.closest(
      "button,[role='button'],input[type='button'],input[type='submit']"
    );

    if (!button || panel.contains(button)) return;

    const label = (
      button.innerText ||
      button.textContent ||
      button.value ||
      ""
    ).trim().replace(/\s+/g, " ").toUpperCase();

    if (!/^(DESCONECTAR|DISCONNECT)$/.test(label)) return;

    shieldClicks += 1;
    clearTimeout(shieldResetTimer);

    shieldResetTimer = setTimeout(() => {
      shieldClicks = 0;
    }, 5000);

    if (shieldClicks < 3) {
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();

      flash(`Desconexão protegida: ${shieldClicks}/3 cliques.`);
      return;
    }

    shieldClicks = 0;
    clearTimeout(shieldResetTimer);
    flash("Encerramento liberado.");
  }, true);

  // Painel arrastável
  const head = panel.querySelector(".vc-head");

  let dragging = false;
  let startX = 0;
  let startY = 0;
  let startLeft = 0;
  let startTop = 0;

  head.style.cursor = "move";

  head.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button")) return;

    dragging = true;

    const rect = panel.getBoundingClientRect();

    startX = e.clientX;
    startY = e.clientY;
    startLeft = rect.left;
    startTop = rect.top;

    panel.style.left = `${rect.left}px`;
    panel.style.top = `${rect.top}px`;
    panel.style.transform = "none";

    head.setPointerCapture(e.pointerId);
  });

  head.addEventListener("pointermove", (e) => {
    if (!dragging) return;

    panel.style.left =
      `${Math.max(0, startLeft + e.clientX - startX)}px`;

    panel.style.top =
      `${Math.max(0, startTop + e.clientY - startY)}px`;
  });

  head.addEventListener("pointerup", () => {
    dragging = false;
  });

  render();

  const loop = setInterval(tickCounter, 1000);

  window.addEventListener("beforeunload", () => {
    if (activeKey && activeSince) {
      state.sessions[activeKey] =
        (state.sessions[activeKey] || 0) +
        (Date.now() - activeSince) / 1000;

      save();
    }
  }, { once: true });

})();

