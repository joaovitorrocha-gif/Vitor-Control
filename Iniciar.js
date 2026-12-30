(() => {
  "use strict";
  // VITOR CONTROL — versão integrada, sem painel flutuante.
  const ID = "vitor-control-integrado";
  const CSS = "vitor-control-integrado-css";
  if (document.getElementById(ID)) return;

  const KEY = "vitorControl.integrado.v2";
  const DAY = new Date().toLocaleDateString("en-CA");

  const state = (() => {
    try {
      const v = JSON.parse(localStorage.getItem(KEY) || "null");
      return v && v.day === DAY ? v : {
        day: DAY, goal: 45, total: 0, times: {}, counted: {}
      };
    } catch {
      return {
        day: DAY, goal: 45, total: 0, times: {}, counted: {}
      };
    }
  })();

  const started = new Map();
  let active = null;
  let closeClicks = 0;
  let closeReset = null;
  let observer = null;

  const save = () =>
    localStorage.setItem(KEY, JSON.stringify(state));

  const txt = el =>
    (el?.innerText || el?.textContent || "")
      .replace(/\s+/g, " ").trim();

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
    (started.has(k) ? (Date.now() - started.get(k)) / 1000 : 0);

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
    return [
      ...document.querySelectorAll(
        'button,[role="button"],input[type="button"],input[type="submit"]'
      )
    ].find(el =>
      visible(el) &&
      /^(DESCONECTAR|DISCONNECT)$/i.test(txt(el))
    );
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

    const set = new Set();

    selectors.forEach(s => {
      document.querySelectorAll(s).forEach(el => {
        if (visible(el) && txt(el).length > 2) set.add(el);
      });
    });

    if (!set.size) {
      [
        ...document.querySelectorAll('button,[role="button"],a')
      ].forEach(el => {
        const r = el.getBoundingClientRect();
        const t = txt(el);

        if (
          visible(el) &&
          r.left < innerWidth * .35 &&
          r.width > 100 &&
          r.height > 28 &&
          r.height < 220 &&
          /COBRANÇA DIGITAL|CHAT|CHAMADA|WHATSAPP|INTERAÇÃO/i.test(t)
        ) {
          set.add(el);
        }
      });
    }

    return [...set].filter(el => !el.closest(`#${ID}`));
  }

  function keyFor(row, i) {
    for (const a of [
      'data-interaction-id',
      'data-conversation-id',
      'data-id',
      'id',
      'aria-label'
    ]) {
      const v = row.getAttribute(a);
      if (v && v.length > 3) return `${a}:${v}`;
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
    if (!document.getElementById('vc-total')) {
      const el = document.createElement('div');
      el.id = 'vc-total';
      el.innerHTML = '<small>ATENDIMENTOS</small><b></b>';
      document.body.appendChild(el);
    }

    if (!document.getElementById('vc-clock')) {
      const el = document.createElement('div');
      el.id = 'vc-clock';
      el.innerHTML = '<small>HORÁRIO</small><b></b>';
      document.body.appendChild(el);
    }
  }

  function addSecurity() {
    const red = disconnectButton();

    if (!red || document.getElementById('vc-security')) return;

    const box = document.createElement('span');
    box.id = 'vc-security';

    box.innerHTML = `
      <button id="vc-lock" title="Proteção de encerramento">🛡</button>
      <button id="vc-gear" title="Configurações">⚙</button>

      <div id="vc-settings">
        <label for="vc-goal">Meta diária</label>
        <input id="vc-goal" type="number" min="1" max="9999">
        <button id="vc-save">Salvar</button>
      </div>
    `;

    red.insertAdjacentElement('beforebegin', box);
  }

  function render() {
    addIndicators();
    addSecurity();

    const total = document.querySelector('#vc-total b');
    const clock = document.querySelector('#vc-clock b');

    if (total) {
      total.textContent = `${state.total}/${state.goal}`;
    }

    if (clock) {
      clock.textContent = new Date().toLocaleTimeString(
        'pt-BR',
        { hour12: false }
      );
    }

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

    list.forEach((row, i) => {
      const k = keyFor(row, i);

      let badge = row.querySelector(':scope > .vc-row-timer');

      if (!badge) {
        badge = document.createElement('span');
        badge.className = 'vc-row-timer';
        row.appendChild(badge);
      }

      badge.textContent = fmt(elapsed(k));
      badge.classList.toggle('running', k === active);

      badge.title = k === active
        ? 'Atendimento em andamento'
        : 'Tempo acumulado deste atendimento';
    });
  }

  function styles() {
    if (document.getElementById(CSS)) return;

    const s = document.createElement('style');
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

    if (t.closest('#vc-gear')) {
      const p = document.getElementById('vc-settings');
      p?.classList.toggle('open');

      const i = document.getElementById('vc-goal');
      if (i) i.value = state.goal;

      e.preventDefault();
      e.stopPropagation();
      return;
    }

    if (t.closest('#vc-save')) {
      const n = Number(
        document.getElementById('vc-goal')?.value
      );

      if (Number.isInteger(n) && n >= 1 && n <= 9999) {
        state.goal = n;
        save();

        document.getElementById('vc-settings')
          ?.classList.remove('open');

        render();
      } else {
        alert('Informe uma meta válida.');
      }

      e.preventDefault();
      e.stopPropagation();
      return;
    }

    if (t.closest('#vc-lock')) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }

    const b = t.closest(
      'button,[role="button"],input[type="button"],input[type="submit"]'
    );

    if (
      !b ||
      !/^(DESCONECTAR|DISCONNECT)$/i.test(txt(b))
    ) return;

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

  document.addEventListener('click', clickHandler, true);

  observer = new MutationObserver(() => render());

  observer.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: [
      'aria-selected',
      'data-selected',
      'class'
    ]
  });

  const interval = setInterval(render, 1000);

  window.addEventListener('beforeunload', () => {
    pause(active);
    clearInterval(interval);
    observer?.disconnect();
  }, { once: true });

})();
