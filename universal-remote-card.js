/*
 * Universal Remote Card (Broadlink)
 * Design based on LG-WebOS-Remote-Control, MIT License,
 * Copyright (c) 2020-2026 Maurizio (madmicio) and contributors
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy of this software and
 * associated documentation files (the "Software"), to deal in the Software without restriction,
 * including without limitation the rights to use, copy, modify, merge, publish, distribute,
 * sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions: The above copyright notice and this
 * permission notice shall be included in all copies or substantial portions of the Software.
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED.
 */

const range = (prefix, n, label) =>
  Array.from({ length: n }, (_, i) => [`${prefix}${i + 1}`, `${label} ${i + 1}`]);

const BUTTONS = [
  ["power", "Napájení"], ["channels", "Seznam kanálů"], ["keypad", "123"],
  ["sound", "Zvukový výstup"], ["source", "Zdroje"],
  ["up", "Nahoru"], ["down", "Dolů"], ["left", "Vlevo"], ["right", "Vpravo"], ["ok", "OK"],
  ["back", "Zpět"], ["exit", "Exit"],
  ...range("app", 4, "Aplikace"),
  ["red", "Červené"], ["green", "Zelené"], ["yellow", "Žluté"], ["blue", "Modré"],
  ["volume_up", "Hlasitost +"], ["volume_down", "Hlasitost −"], ["mute", "Ztlumit"],
  ["channel_up", "Program +"], ["channel_down", "Program −"],
  ["home", "Domů"], ["menu", "Menu (podržení Domů)"], ["info", "Info"],
  ["play", "Přehrát"], ["pause", "Pauza"], ["stop", "Stop"],
  ["rewind", "Zpět přetočit"], ["record", "Nahrávat"], ["forward", "Vpřed přetočit"],
  ...Array.from({ length: 10 }, (_, i) => [`num${i}`, `Číslice ${i}`]),
  ...range("source", 8, "Položka zdrojů"),
  ...range("sound", 8, "Zvuková volba"),
  ...range("channel", 12, "Kanál"),
];

const THEMES = {
  auto: {
    background: "var(--ha-card-background,var(--card-background-color,#fff))",
    buttons: "var(--secondary-background-color,#333)",
    text: "var(--primary-text-color,#ddd)",
  },
  dark: { background: "#181818", buttons: "#333336", text: "#dddde0" },
  light: { background: "#ffffff", buttons: "#f2f0fa", text: "#2c4064" },
};

const APP_ICONS = ["mdi:netflix", "mdi:youtube", "mdi:alpha-p-box", "mdi:alpha-d-box"];
const PANELS = ["channels", "keypad", "sound", "source"];
const REPEAT = ["volume_up", "volume_down", "channel_up", "channel_down", "up", "down", "left", "right"];

class UniversalRemoteCard extends HTMLElement {
  static getConfigElement() { return document.createElement("universal-remote-card-editor"); }
  static getStubConfig() { return { remote: "", device: "samsung_tv", buttons: {} }; }

  setConfig(config) {
    this._config = config;
    this._panel = null;
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    this._updatePower();
  }

  getCardSize() { return 15; }
  disconnectedCallback() { this._stopHold(); }

  _cfg(key) { return this._config.buttons?.[key] || {}; }
  _assigned(key) { const c = this._cfg(key); return Boolean(c.script || c.command || c.service); }

  _btn(key, content, cls = "", style = "") {
    const icon = this._cfg(key).icon;
    const body = icon ? `<ha-icon icon="${this._esc(icon)}"></ha-icon>` : content;
    const name = BUTTONS.find((b) => b[0] === key)?.[1] || key;
    return `<button class="${cls}" style="${style}" data-key="${key}" aria-label="${name}">${body}</button>`;
  }

  _icon(name) { return `<ha-icon icon="${name}"></ha-icon>`; }
  _esc(s) {
    return String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  }

  _list(prefix, count) {
    const items = range(prefix, count, "").map(([key]) => key).filter((k) => this._assigned(k) || this._cfg(k).label);
    if (!items.length) return `<p class="empty">Zatím tu nic není. Přidej položky v nastavení karty.</p>`;
    return items.map((k) => this._btn(k, this._esc(this._cfg(k).label || this._hass?.states[this._cfg(k).script]?.attributes.friendly_name || k), "item")).join("");
  }

  _middle() {
    const back = `<button class="round back" data-close aria-label="Zavřít panel">${this._icon("mdi:undo-variant")}</button>`;
    if (this._panel === "keypad") {
      const n = (i) => this._btn(`num${i}`, i, "key");
      return `<div class="keypad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n).join("")}<span></span>${n(0)}${back.replace("round back", "key")}</div>`;
    }
    if (this._panel === "sound") {
      return `<div class="panel square">${back}<div class="grid2">${this._list("sound", 8)}</div></div>`;
    }
    const b = (key, icon, area) => this._btn(key, this._icon(icon), `round ${area}`);
    const arrow = (key, icon) => this._btn(key, this._icon(icon), `arrow ${key}`);
    return `<div class="cursor">
      <svg viewBox="0 0 80 79"><path d="m30 15a10 10 0 0 1 20 0a15 15 0 0 0 15 15a10 10 0 0 1 0 20a15 15 0 0 0-15 15a10 10 0 0 1-20 0a15 15 0 0 0-15-15a10 10 0 0 1 0-20a15 15 0 0 0 15-15"/></svg>
      ${b("sound", "mdi:speaker", "a-sound")}${arrow("up", "mdi:chevron-up")}${b("source", "mdi:import", "a-source")}
      ${arrow("left", "mdi:chevron-left")}${this._btn("ok", "OK", "okbtn")}${arrow("right", "mdi:chevron-right")}
      ${b("back", "mdi:undo-variant", "a-back")}${arrow("down", "mdi:chevron-down")}${this._btn("exit", "EXIT", "round a-exit")}
    </div>`;
  }

  _lower() {
    if (this._panel === "source" || this._panel === "channels") {
      const [prefix, count] = this._panel === "source" ? ["source", 8] : ["channel", 12];
      return `<div class="panel list"><button class="round back" data-close aria-label="Zavřít panel">${this._icon("mdi:undo-variant")}</button>
        <div class="items">${this._list(prefix, count)}</div></div>`;
    }
    const flat = (key, icon, cls = "") => this._btn(key, this._icon(icon), `pill ${cls}`);
    const apps = APP_ICONS.map((icon, i) => this._btn(`app${i + 1}`, this._icon(icon), "pill")).join("");
    const colors = this._config.color_buttons
      ? `<div class="row4">${["red", "green", "yellow", "blue"].map((c) => this._btn(c, "", "color", `background:${c}`)).join("")}</div>` : "";
    return `${this._middle()}
      <div class="row4 apps">${apps}</div>${colors}
      <div class="controls">
        <div class="rocker">${flat("volume_up", "mdi:plus")}<span>${this._icon("mdi:volume-high")}</span>${flat("volume_down", "mdi:minus")}</div>
        <div class="center">${flat("home", "mdi:home")}${this._btn("mute", this._icon("mdi:volume-mute"), "mute")}${flat("info", "mdi:information-variant")}</div>
        <div class="rocker">${flat("channel_up", "mdi:chevron-up")}<span>${this._icon("mdi:parking")}</span>${flat("channel_down", "mdi:chevron-down")}</div>
      </div>
      <div class="media">
        ${flat("play", "mdi:play")}${flat("pause", "mdi:pause")}${flat("stop", "mdi:stop")}
        ${flat("rewind", "mdi:skip-backward")}${flat("record", "mdi:record", "red")}${flat("forward", "mdi:skip-forward")}
      </div>`;
  }

  _render() {
    this._stopHold();
    const c = this._config;
    const w = Math.round(260 * (Number(c.scale) || 1));
    const colors = { ...(THEMES[c.theme] || THEMES.auto), ...c.colors };
    colors.border = colors.border || colors.text;
    this.shadowRoot.innerHTML = `<style>
      :host{display:flex;justify-content:center;--w:${w}px;--card:${this._esc(colors.background)};--bg:${this._esc(colors.buttons)};--fg:${this._esc(colors.text)};--line:${this._esc(colors.border)}}
      .page{width:var(--w);box-sizing:content-box;background:var(--card);color:var(--fg);
        border:1px solid var(--line);border-radius:calc(var(--w)/7.5);padding:calc(var(--w)/37) calc(var(--w)/15) calc(var(--w)/11)}
      .title,.learn{text-align:center;margin:8px 0 0}.learn{color:var(--warning-color,orange);font-size:13px}
      button{border:0;padding:0;background:var(--bg);color:var(--fg);font:inherit;font-size:calc(var(--w)/19);cursor:pointer;
        display:flex;align-items:center;justify-content:center;touch-action:manipulation;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
      button:active{filter:brightness(1.35)}button:focus-visible{outline:2px solid var(--primary-color)}
      ha-icon{--mdc-icon-size:calc(var(--w)/11);width:calc(var(--w)/11);height:calc(var(--w)/11);pointer-events:none;display:flex}
      .top,.media,.controls,.cursor,.keypad{display:grid;grid-template-columns:repeat(3,1fr);place-items:center}
      .top{height:calc(var(--w)/3)}
      .pill{width:70%;height:calc(var(--w)/8.3);border-radius:calc(var(--w)/10);margin:auto}
      .round{width:calc(var(--w)/4.3);height:calc(var(--w)/4.3);border-radius:50%}
      .power.on,.red{color:red}
      .cursor{height:var(--w);grid-template-rows:repeat(3,1fr)}
      .cursor svg{grid-area:1/1/4/4;width:calc(100% - 10px);height:calc(100% - 10px);fill:var(--bg)}
      .a-sound{grid-area:1/1}.up{grid-area:1/2}.a-source{grid-area:1/3}.left{grid-area:2/1}.okbtn{grid-area:2/2}
      .right{grid-area:2/3}.a-back{grid-area:3/1}.down{grid-area:3/2}.a-exit{grid-area:3/3}
      .arrow{background:transparent;width:70%;height:70%;border-radius:50%;z-index:1}
      .okbtn{width:100%;height:100%;box-sizing:border-box;border-radius:50%;background:transparent;z-index:1;
        border:2px solid var(--card);font-size:calc(var(--w)/17)}
      .row4{display:grid;grid-template-columns:repeat(4,1fr);margin-top:calc(var(--w)/14)}
      .apps .pill{width:calc(var(--w)/5.9)}
      .color{width:70%;height:calc(var(--w)/13);border-radius:calc(var(--w)/10);margin:auto}
      .controls{margin-top:calc(var(--w)/12);height:calc(var(--w)/1.4);align-items:stretch}
      .rocker,.center{display:flex;flex-direction:column;align-items:center;justify-content:space-between;width:70%;height:100%}
      .rocker{background:var(--bg);border-radius:calc(var(--w)/6)}
      .rocker button,.rocker span{width:100%;height:33.3%;margin:0;background:transparent;display:flex;align-items:center;justify-content:center}
      .rocker button{border-radius:calc(var(--w)/6)}
      .center{width:100%}.center .pill{margin:0 auto}
      .mute{width:calc(var(--w)/4.3);height:calc(var(--w)/4.3);border-radius:50%}
      .media{margin-top:calc(var(--w)/12);row-gap:calc(var(--w)/20)}
      .keypad{background:var(--bg);border-radius:35px;height:var(--w);width:90%;margin:auto}
      .key{background:transparent;width:100%;height:100%;font-size:calc(var(--w)/10)}
      .panel{background:var(--bg);border-radius:calc(var(--w)/10);padding:calc(var(--w)/26);box-sizing:border-box}
      .square{min-height:var(--w)}.list{min-height:calc(var(--w)*2)}
      .panel .back{width:calc(var(--w)/6);height:calc(var(--w)/6);margin-bottom:8px}
      .grid2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
      .items{display:grid;gap:8px}
      .item{min-height:calc(var(--w)/7.5);border:2px solid var(--card);border-radius:calc(var(--w)/20);padding:4px 8px}
      .empty{grid-column:1/-1;text-align:center;font-size:14px}
    </style>
    <div class="page">
      ${c.name ? `<p class="title">${this._esc(c.name)}</p>` : ""}
      ${c.learn_mode ? `<p class="learn">Režim učení: stiskni tlačítko a pak na ovladači u Broadlinku.</p>` : ""}
      <div class="top">
        ${this._btn("channels", this._icon("mdi:format-list-numbered"), "pill")}
        ${this._btn("power", this._icon("mdi:power"), "round power")}
        ${this._btn("keypad", "123", "pill")}
      </div>
      ${this._lower()}
    </div>`;
    this.shadowRoot.querySelectorAll("button").forEach((el) => this._bind(el));
    this._updatePower();
  }

  _bind(el) {
    const key = el.dataset.key;
    const close = el.hasAttribute("data-close");
    let pressed = false;
    let held = false;
    const tap = () => {
      if (close) { this._panel = null; return this._render(); }
      // Tlačítko panelu bez příkazu otevře panel, s příkazem ho odešle (panel otevře podržení).
      if (PANELS.includes(key) && !this._assigned(key)) return this._toggle(key);
      this._send(key);
    };
    el.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      this._stopHold();
      pressed = true;
      held = false;
      if (close) return;
      const longAction =
        key === "home" ? () => this._send("menu")
        : PANELS.includes(key) && this._assigned(key) ? () => this._toggle(key)
        : REPEAT.includes(key) && !this._config.learn_mode ? () => {
            this._send(key);
            this._interval = setInterval(() => this._send(key), Number(this._config.repeat_ms) || 400);
          }
        : null;
      if (longAction) this._timer = setTimeout(() => { held = true; longAction(); }, 600);
    });
    el.addEventListener("pointerup", () => {
      this._stopHold();
      if (pressed && !held) tap();
      pressed = false;
    });
    ["pointerleave", "pointercancel"].forEach((t) =>
      el.addEventListener(t, () => { pressed = false; this._stopHold(); }));
    el.addEventListener("click", (e) => { if (e.detail === 0) tap(); }); // klávesnice
    el.addEventListener("contextmenu", (e) => e.preventDefault());
  }

  _stopHold() {
    clearTimeout(this._timer);
    clearInterval(this._interval);
  }

  _toggle(panel) {
    this._panel = this._panel === panel ? null : panel;
    this._render();
  }

  _toast(message) {
    this.dispatchEvent(new CustomEvent("hass-notification", { detail: { message }, bubbles: true, composed: true }));
  }

  async _send(key) {
    if (!this._hass) return;
    const b = this._cfg(key);
    const label = BUTTONS.find((x) => x[0] === key)?.[1] || key;
    const learning = this._config.learn_mode;
    try {
      if (b.script && !learning) {
        return await this._hass.callService("script", "turn_on", { entity_id: b.script });
      }
      if (b.service && !learning) {
        const [domain, service] = b.service.split(".");
        return await this._hass.callService(domain, service, b.data || {});
      }
      if (!b.command) return this._toast(`Tlačítko „${label}“ nemá přiřazený příkaz.`);
      const remote = b.remote || this._config.remote;
      if (!remote) return this._toast("V nastavení karty vyber Broadlink ovladač.");
      const list = String(b.command).split(",").map((s) => s.trim()).filter(Boolean);
      const data = { entity_id: remote, command: list };
      const device = b.device || this._config.device;
      // Surové kódy (b64:...) zařízení nepotřebují.
      if (device && !list.every((s) => s.startsWith("b64:"))) data.device = device;
      if (learning) {
        if (!data.device || list.some((s) => s.startsWith("b64:")))
          return this._toast("Pro učení zadej název zařízení a název příkazu (ne b64 kód).");
        this._toast(`Učím „${label}“, stiskni tlačítko na ovladači.`);
      }
      await this._hass.callService("remote", learning ? "learn_command" : "send_command", data);
    } catch (err) {
      this._stopHold();
      this._toast(`Příkaz se nepodařilo provést: ${err.message || err}`);
    }
  }

  _updatePower() {
    const el = this.shadowRoot?.querySelector(".power");
    if (!el) return;
    const state = this._hass?.states[this._config.state_entity]?.state;
    el.classList.toggle("on", !this._config.state_entity || !["off", "unavailable", "unknown"].includes(state));
  }
}

const LABELS = {
  name: "Název karty", remote: "Broadlink ovladač", device: "Název zařízení (jako při učení)",
  state_entity: "Entita stavu TV (nepovinné, barví tlačítko napájení)", scale: "Velikost",
  theme: "Vzhled",
  color_buttons: "Barevná tlačítka", learn_mode: "Režim učení",
  script: "Skript z Home Assistantu (má přednost před příkazem)",
  command: "Příkaz (název, b64:kód, nebo více oddělených čárkou)", label: "Popisek v seznamu",
  icon: "Vlastní ikona",
};
const remoteSelector = { entity: { filter: { domain: "remote", integration: "broadlink" } } };
const text = { text: {} };

class UniversalRemoteCardEditor extends HTMLElement {
  setConfig(config) { this._config = config; this._key = this._key || "power"; this._update(); }
  set hass(hass) { this._hass = hass; this._update(); }

  _form(onChange) {
    const form = document.createElement("ha-form");
    form.computeLabel = (s) => LABELS[s.name] || s.name;
    form.addEventListener("value-changed", (e) => { e.stopPropagation(); onChange(e.detail.value); });
    return form;
  }

  _emit(config) {
    this._config = config;
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config }, bubbles: true, composed: true }));
    this._update();
  }

  _update() {
    if (!this._hass || !this._config) return;
    if (!this._main) {
      this._main = this._form((v) => this._emit({ ...this._config, ...v }));
      this._picker = this._form((v) => { this._key = v.button || this._key; this._update(); });
      this._picker.computeLabel = () => "Které tlačítko nastavit";
      this._button = this._form((v) => {
        const clean = Object.fromEntries(Object.entries(v).filter(([, x]) => x !== "" && x != null));
        const buttons = { ...this._config.buttons, [this._key]: clean };
        if (!Object.keys(clean).length) delete buttons[this._key];
        this._emit({ ...this._config, buttons });
      });
      this.append(this._main, this._picker, this._button);
    }
    [this._main, this._picker, this._button].forEach((f) => (f.hass = this._hass));
    this._main.schema = [
      { name: "name", selector: text },
      { name: "remote", selector: remoteSelector },
      { name: "device", selector: text },
      { name: "state_entity", selector: { entity: {} } },
      { name: "scale", selector: { number: { min: 0.7, max: 1.6, step: 0.05, mode: "slider" } } },
      { name: "theme", selector: { select: { mode: "dropdown", options: [
        { value: "auto", label: "Podle motivu Home Assistantu" },
        { value: "dark", label: "Černý" },
        { value: "light", label: "Bílý" },
      ] } } },
      { name: "color_buttons", selector: { boolean: {} } },
      { name: "learn_mode", selector: { boolean: {} } },
    ];
    this._main.data = { scale: 1, theme: "auto", ...this._config };
    this._picker.schema = [{
      name: "button",
      selector: { select: { mode: "dropdown", options: BUTTONS.map(([value, label]) => ({
        value, label: (this._config.buttons?.[value] ? "✓ " : "") + label,
      })) } },
    }];
    this._picker.data = { button: this._key };
    this._button.schema = [
      { name: "script", selector: { entity: { domain: "script" } } },
      { name: "command", selector: text },
      ...(/^(source|sound|channel)\d+$/.test(this._key) ? [{ name: "label", selector: text }] : []),
      { name: "icon", selector: { icon: {} } },
      { name: "device", selector: text },
      { name: "remote", selector: remoteSelector },
    ];
    this._button.data = this._config.buttons?.[this._key] || {};
  }
}

customElements.define("universal-remote-card", UniversalRemoteCard);
customElements.define("universal-remote-card-editor", UniversalRemoteCardEditor);
window.customCards = window.customCards || [];
window.customCards.push({
  type: "universal-remote-card",
  name: "Universal Remote Card (Broadlink)",
  description: "Univerzální dálkový ovladač s vlastními příkazy pro každé tlačítko",
});
