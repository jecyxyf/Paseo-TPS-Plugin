// Orca TPS Plugin v1.6.8 (MIT), 98303ff6ead02d3f1355ad576c2e0f3c1691ad5f. See THIRD_PARTY_NOTICES.md.
import { panelLogo } from "./assets.ts";

export const markup = `<!doctype html>
<html lang="en" dir="ltr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>TPS Plugin</title>
  <style>
    :root {
      color-scheme: light;
      --page: #f2f2f7;
      --surface: #ffffff;
      --ink: #1c1c1e;
      --muted: #6d6d75;
      --line: #e5e5ea;
      --purple: #8f32d6;
      --blue: #0066e6;
      --ladder-own-rank: #8b5a05;
      --orange: #b45300;
      --green: #007f48;
      --usage-wave-low: #267456;
      --cache: #9c6500;
      --speed: #c72e3a;
      --speed-bg: #f0f0f3;
      --tag-bg: #ededf2;
      --heat-0: #ebedf0; --heat-1: #bfdbfe; --heat-2: #7fb6fb; --heat-3: #3b82e6; --heat-4: #1d4fb8;
      --proxy-bg: #e5f7ee;
      --button-bg: #e5f0ff;
      --warning-bg: #fff1dc;
      --error: #c8213a;
      --error-bg: #fff0f3;
      --shadow: 0 3px 12px rgb(39 43 72 / 3%);
    }
    html.dark {
      color-scheme: dark;
      --page: #161618;
      --surface: #262628;
      --ink: #f5f5f7;
      --muted: #b4b4be;
      --line: #3a3a3e;
      --purple: #d38aff;
      --blue: #64b0ff;
      --ladder-own-rank: #f0bf63;
      --orange: #ffb340;
      --green: #4ade80;
      --usage-wave-low: #60a589;
      --cache: #e8b65b;
      --speed: #ff6b72;
      --speed-bg: #303034;
      --tag-bg: #343439;
      --heat-0: #2a2a2e; --heat-1: #1e3a5f; --heat-2: #2e5f94; --heat-3: #4a8fd6; --heat-4: #8cc4ff;
      --proxy-bg: #193829;
      --button-bg: #163552;
      --warning-bg: #46321b;
      --error: #ff8fa5;
      --error-bg: #49232d;
      --shadow: 0 3px 12px rgb(0 0 0 / 6%);
    }
    * { box-sizing: border-box; }
    /* Set the reading direction on text leaves so flex and grid keep their order. */
    :where(html:lang(ar), html:lang(ur)) :is([data-i18n], [data-localized-text]) {
      direction: rtl;
      unicode-bidi: isolate;
      text-align: match-parent;
    }
    [hidden] { display: none !important; }
    html { min-width: 0; min-height: 100%; background: var(--page); }
    body {
      margin: 0;
      min-width: 0;
      padding: 16px;
      color: var(--ink);
      background: var(--page);
      font-family: ui-rounded, "SF Pro Rounded", -apple-system, BlinkMacSystemFont,
        "Segoe UI", "Noto Sans", sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji";
      font-size: 13px;
      line-height: 1.5;
      -webkit-font-smoothing: antialiased;
    }
    button { font: inherit; }
    .panel-header { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
    h1 { margin: 0; font-size: 18px; line-height: 1.4; letter-spacing: -.3px; font-weight: 750; }
    .title-bar { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-height: 32px; }
    .panel-brand { display: flex; align-items: center; gap: 4px; min-width: 0; }
    .panel-title { display: flex; align-items: center; gap: 6px; min-width: 0; white-space: nowrap; }
    .panel-title-link {
      display: inline-flex; align-items: center; gap: 8px; min-width: 0;
      color: inherit; text-decoration: none; border-radius: 6px;
      transition: color .15s ease;
    }
    .panel-title-link:hover { color: var(--blue); }
    .panel-title-link:focus-visible, .panel-star-link:focus-visible {
      outline: 2px solid var(--blue); outline-offset: 2px;
    }
    .panel-logo { flex: none; width: 32px; height: 32px; border-radius: 6px; object-fit: contain; }
    .panel-version { flex: none; color: var(--tab-unselected, var(--muted)); font-size: 12px; font-weight: 600; letter-spacing: 0; }
    .panel-star-link {
      display: inline-grid; place-items: center; flex: none;
      width: 24px; height: 24px; border-radius: 999px;
      color: #e09100; text-decoration: none;
      transition: background-color .15s ease, transform .15s ease;
    }
    html.dark .panel-star-link { color: #ffd147; }
    .panel-star-link:hover { background: rgb(245 183 0 / 16%); transform: scale(1.08); }
    .panel-star-svg { width: 18px; height: 18px; overflow: visible; }
    .panel-star-svg .star-core {
      fill: currentColor; stroke: currentColor; stroke-width: 1.2; stroke-linejoin: round;
      transform-box: fill-box; transform-origin: center;
      animation: star-pulse 2.8s ease-in-out 3 both;
    }
    .panel-star-svg .star-spark {
      fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round;
      transform-box: fill-box; transform-origin: center;
      animation: star-sparkle 2.8s ease-in-out 3 both;
    }
    .panel-star-svg .star-spark-b { animation-delay: 1.4s; }
    .panel-star-link:hover .star-core, .panel-star-link:hover .star-spark,
    .panel-star-link:focus-visible .star-core, .panel-star-link:focus-visible .star-spark { animation-iteration-count: infinite; }
    @keyframes star-pulse {
      0%, 60%, 100% { transform: scale(1); }
      20% { transform: scale(1.14) rotate(-6deg); }
      38% { transform: scale(.98) rotate(3deg); }
    }
    @keyframes star-sparkle {
      0%, 100% { opacity: .25; transform: scale(.7); }
      35% { opacity: 1; transform: scale(1.1); }
      70% { opacity: .35; transform: scale(.8); }
    }
    .title-actions { display: flex; align-items: center; justify-content: flex-end; gap: 6px; flex: 0 1 auto; min-width: 0; }
    .settings-toggle, .settings-close {
      display: inline-grid; place-items: center; flex: none;
      width: 32px; height: 32px; padding: 0;
      border: 0; border-radius: 8px;
      background: transparent; color: var(--icon-color, var(--muted)); cursor: pointer;
      transition: color .15s ease, background-color .15s ease;
    }
    .settings-toggle { color: var(--icon-color, var(--tab-unselected, var(--muted))); }
    .settings-toggle svg, .settings-close svg { width: 16px; height: 16px; transition: transform .22s ease; }
    .settings-toggle:hover, .settings-toggle[aria-expanded="true"], .settings-close:hover {
      background: rgb(128 128 128 / 14%); color: var(--ink);
    }
    .settings-toggle[aria-expanded="true"] svg { transform: scale(1.06); }
    .settings-toggle:focus-visible, .settings-close:focus-visible {
      outline: 2px solid var(--blue); outline-offset: 2px;
    }
    /* No blur or dimming behind the settings sheet, so theme changes can be judged live on the panel. */
    .settings-backdrop {
      position: fixed; inset: 0; z-index: 20;
      display: grid; align-items: start; justify-items: center;
      padding: 16px; overflow-y: auto;
      background: transparent;
    }
    .settings-sheet {
      --surface: #262628;
      --speed-bg: #303034;
      --line: #3a3a3e;
      --ink: #ffffff;
      --muted: rgb(255 255 255 / 80%);
      --blue: #64b0ff;
      --error: #ff8fa5;
      --icon-color: #ffffff;
      color-scheme: dark;
      width: 100%; max-width: 420px; max-height: calc(100dvh - 32px);
      overflow-y: auto; scrollbar-width: thin;
      padding: 14px 16px 16px;
      border: 1px solid var(--line); border-radius: 20px;
      background: var(--surface); color: var(--ink);
      box-shadow: 0 12px 36px rgb(0 0 0 / 28%);
    }
    .settings-head {
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
      padding-bottom: 10px; border-bottom: 1px solid var(--line);
    }
    .settings-title { margin: 0; font-size: 15px; line-height: 1.4; font-weight: 750; color: var(--ink); }
    .settings-close { width: 28px; height: 28px; border-color: transparent; background: transparent; }
    .settings-body { display: grid; gap: 14px; margin-top: 12px; }
    .settings-section { display: grid; gap: 6px; min-width: 0; }
    .panel-bg-layer {
      position: fixed; inset: 0; z-index: 0; pointer-events: none; overflow: hidden;
    }
    .panel-bg-img {
      position: absolute; left: 0; top: 0; width: 100%; height: 100%; max-width: none; max-height: none;
      object-fit: cover; pointer-events: none; user-select: none;
    }
    .panel-bg-layer::after {
      content: ""; position: absolute; inset: 0;
      background: rgb(242 242 247 / 42%);
      transition: opacity .15s ease;
    }
    html.dark .panel-bg-layer::after { background: rgb(22 22 24 / 52%); }
    body.is-bg-editing .panel-bg-layer::after { opacity: 0; }
    main#panel { position: relative; z-index: 1; }
    .settings-bg-card {
      display: grid; gap: 6px; padding: 11px 12px;
      border: 1px solid var(--line); border-radius: 14px; background: var(--speed-bg);
    }
    .settings-bg-row {
      display: flex; align-items: center; justify-content: space-between; gap: 10px; min-width: 0;
    }
    .settings-bg-title {
      min-width: 0; margin: 0; color: var(--ink);
      font-size: 13px; font-weight: 700; overflow-wrap: anywhere;
    }
    .bg-editor {
      position: fixed; inset: 0; z-index: 30;
      display: flex; flex-direction: column; justify-content: flex-end; align-items: center;
      padding: 16px; cursor: grab; touch-action: none; user-select: none;
    }
    .bg-editor.is-dragging { cursor: grabbing; }
    .bg-editor-bar {
      display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 6px;
      max-width: 100%; padding: 8px 10px;
      border: 1px solid rgb(255 255 255 / 22%); border-radius: 16px;
      background: rgb(24 24 28 / 78%); color: #f5f5f7;
      box-shadow: 0 8px 28px rgb(0 0 0 / 32%);
      backdrop-filter: blur(10px);
      cursor: default;
    }
    .bg-editor-hint {
      flex-basis: 100%; margin: 0; text-align: center;
      font-size: 11px; color: rgb(245 245 247 / 82%);
    }
    .bg-editor-zoom {
      min-width: 4.2ch; text-align: center;
      font-size: 12px; font-weight: 700; font-variant-numeric: tabular-nums;
    }
    .bg-editor-btn {
      display: inline-flex; align-items: center; justify-content: center;
      min-height: 30px; padding: 5px 10px; border: 0; border-radius: 9px;
      background: rgb(255 255 255 / 15%); color: #f5f5f7;
      font-size: 12px; font-weight: 650; cursor: pointer;
    }
    .bg-editor-btn:hover:not(:disabled) { background: rgb(255 255 255 / 25%); }
    .bg-editor-btn:disabled { opacity: .45; cursor: default; }
    .bg-editor-btn-primary { background: #0066e6; color: #fff; }
    .bg-editor-btn-primary:hover:not(:disabled) { background: #0066e6; filter: brightness(1.08); }
    .bg-editor-btn:focus-visible { outline: 2px solid #fff; outline-offset: 2px; }
    .settings-bg-actions { display: flex; flex: none; align-items: center; gap: 4px; }
    .settings-bg-btn {
      display: inline-grid; place-items: center; flex: none;
      width: 32px; height: 32px; padding: 0; border: 0; border-radius: 8px;
      background: transparent; color: var(--icon-color, var(--muted)); cursor: pointer;
      transition: color .15s ease, background-color .15s ease;
    }
    .settings-bg-btn svg { width: 16px; height: 16px; }
    .settings-bg-btn:hover:not(:disabled) { background: rgb(128 128 128 / 14%); color: var(--ink); }
    .settings-bg-btn:disabled { opacity: .5; cursor: default; }
    .settings-bg-btn:focus-visible { outline: 2px solid var(--blue); outline-offset: 2px; }
    .settings-bg-hint, .settings-bg-error { margin: 0; font-size: 11px; overflow-wrap: anywhere; }
    .settings-bg-hint { color: var(--muted); }
    .settings-bg-error { color: var(--error); }
    .settings-color-card .settings-bg-row { flex-wrap: wrap; gap: 8px 10px; }
    .settings-color-row {
      display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-start; gap: 6px 12px; min-width: 0;
    }
    .settings-color-item {
      display: inline-flex; align-items: center; gap: 5px; min-width: 0;
    }
    .settings-color-label {
      min-width: 0; margin: 0; color: var(--muted);
      font-size: 12px; font-weight: 600; overflow-wrap: anywhere;
    }
    .settings-color-input {
      width: 32px; height: 32px; padding: 3px;
      border: 1px solid var(--line); border-radius: 8px;
      background: transparent; cursor: pointer;
    }
    .settings-color-input::-webkit-color-swatch-wrapper { padding: 0; }
    .settings-color-input::-webkit-color-swatch { border: 0; border-radius: 5px; }
    .settings-color-input::-moz-color-swatch { border: 0; border-radius: 5px; }
    .settings-color-input:focus-visible { outline: 2px solid var(--blue); outline-offset: 2px; }
    .settings-card-opacity-row {
      display: grid; grid-template-columns: auto minmax(0, 1fr) 3.2em;
      align-items: center; gap: 8px; margin-top: 2px;
    }
    .settings-card-range { width: 100%; min-width: 0; margin: 0; accent-color: var(--blue); cursor: pointer; }
    .settings-card-range:focus-visible { outline: 2px solid var(--blue); outline-offset: 2px; }
    .settings-star-grid {
      display: grid; grid-template-columns: auto minmax(0, 1fr) 3.2em;
      align-items: center; gap: 8px; margin-top: 2px;
    }
    .settings-color-value {
      text-align: end; font-size: 11px; font-weight: 600;
      font-variant-numeric: tabular-nums; color: var(--ink);
    }
    .language-picker {
      position: relative; flex: 0 1 140px; min-width: 0;
      --ink: #1c1c1e; --muted: #6d6d75; --blue: #0066e6;
    }
    html.dark .language-picker {
      --ink: #ffffff; --muted: #b4b4be; --blue: #64b0ff;
    }
    .language-toggle, .language-option {
      display: flex; align-items: center; gap: 7px; min-width: 0; min-height: 32px;
      padding: 4px 8px; border: 1px solid var(--line); border-radius: 8px;
      background: var(--surface); color: var(--ink); cursor: pointer;
    }
    .language-toggle { width: 100%; }
    .language-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .language-toggle .language-name { flex: 1; min-width: 0; text-align: start; }
    .language-flag { flex: none; width: 20px; height: 14px; object-fit: contain; }
    .language-toggle svg { flex: none; width: 12px; height: 12px; color: var(--icon-color, var(--muted)); }
    .language-menu {
      position: absolute; z-index: 4; top: calc(100% + 5px); right: 0;
      width: min(216px, calc(100vw - 32px)); padding: 6px;
      border: 1px solid var(--line); border-radius: 10px;
      background: var(--surface); box-shadow: 0 5px 18px rgb(0 0 0 / 15%);
    }
    .language-search {
      width: 100%; padding: 6px 8px; margin-bottom: 4px;
      border: 1px solid var(--line); border-radius: 6px;
      font: inherit; color: var(--ink); background: var(--page);
    }
    .language-toggle:focus-visible, .language-option:focus-visible, .language-search:focus-visible {
      outline: 2px solid var(--blue); outline-offset: 1px;
    }
    .language-options { max-height: 238px; overflow-y: auto; }
    .language-option { width: 100%; border-color: transparent; text-align: start; }
    .language-option:hover, .language-option[aria-pressed="true"] { background: var(--button-bg); color: var(--blue); }
    .language-message { margin: 4px 6px; color: var(--muted); overflow-wrap: anywhere; }
    .current-updated {
      display: inline-flex; align-items: center; gap: 5px;
      margin: 0; color: var(--tab-unselected, var(--muted));
      font-size: 11px; font-variant-numeric: tabular-nums;
    }
    .current-updated-icon {
      display: inline-grid; place-items: center; flex: none;
      width: 14px; height: 14px;
      color: var(--icon-color, var(--tab-unselected, var(--muted)));
    }
    .current-updated-icon svg { width: 14px; height: 14px; transform-origin: center; }
    .current-updated-icon.is-spinning svg { animation: spin-once .6s cubic-bezier(.22, 1, .36, 1); }
    @keyframes spin-once { to { transform: rotate(360deg); } }
    .refresh {
      display: inline-flex; align-items: center; justify-content: center; gap: 5px;
      flex-shrink: 0; min-height: 34px; padding: 7px 11px; border: 0; border-radius: 13px;
      background: var(--button-bg); color: var(--blue); font-size: 12px; font-weight: 650; cursor: pointer;
    }
    .refresh svg { width: 14px; height: 14px; flex-shrink: 0; }
    .refresh:hover:not(:disabled) { filter: brightness(.96); }
    .refresh:active:not(:disabled) { transform: translateY(1px); }
    .refresh:disabled { cursor: default; opacity: .6; }
    .refresh:focus-visible { outline: 2px solid var(--blue); outline-offset: 3px; }
    .panel-tabs { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); margin-top: 10px; border-bottom: 1px solid var(--line); }
    .panel-tab { min-width: 0; padding: 8px 2px; border: 0; border-bottom: 2px solid transparent; background: transparent; color: var(--tab-unselected, var(--muted)); font-weight: 650; cursor: pointer; }
    .panel-tab[aria-selected="true"] { border-bottom-color: var(--tab-selected, var(--blue)); color: var(--tab-selected, var(--blue)); }
    .panel-tab:focus-visible, .panel-view:focus-visible { outline: 2px solid var(--blue); outline-offset: 2px; }
    .panel-view { margin-top: 12px; }
    #panel:has(> :is(#usage, #current-data, #leaderboard):not([hidden])) {
      display: grid; grid-template: auto auto minmax(0, 1fr) / minmax(0, 1fr);
      block-size: calc(100dvh - 32px);
    }
    #current-data { display: grid; grid-template: auto minmax(96px, 1fr) / minmax(0, 1fr); min-block-size: 0; }
    #usage {
      display: grid;
      grid-template-rows: auto minmax(150px, 1fr) auto;
      gap: 8px;
      min-block-size: 0;
    }
    #war {
      display: flex; flex-direction: column; justify-content: center; gap: 6px;
      padding: 10px 16px; min-block-size: 0;
    }
    .usage-breakdown { display: contents; }
    .usage-ranking { display: flex; flex-direction: column; min-inline-size: 0; min-block-size: 0; }
    .heat { position: relative; display: flex; flex-direction: column; height: clamp(220px, 32dvh, 296px); min-inline-size: 0; min-block-size: 0; }
    .usage-scroll, #current-scroll, .ladder-ranking-scroll { min-inline-size: 0; overflow-y: auto; scrollbar-width: thin; }
    .usage-scroll { flex: 1; min-block-size: 0; }
    #current-scroll { scrollbar-gutter: stable; padding-inline-end: 6px; }
    :is(.usage-scroll, #current-scroll, .ladder-ranking-scroll):focus-visible { outline: 2px solid var(--blue); outline-offset: -2px; }
    .section-head { display: flex; align-items: baseline; justify-content: space-between; flex-wrap: wrap; gap: 2px 8px; }
    .section-title { margin: 0; color: var(--ink); font-size: 13px; line-height: 1.6; font-weight: 700; }
    .usage-breakdown .section-title { font-size: 14px; font-weight: 750; line-height: 1.5; }
    .model-dist-head { padding-bottom: 6px; border-bottom: 1px solid var(--line); align-items: center; }
    .stacked-bar {
      display: flex; height: 11px; margin: 8px 0 6px;
      border-radius: 999px; overflow: hidden; gap: 2px;
      background: var(--tag-bg); flex: none;
    }
    .stacked-seg { height: 100%; min-width: 4px; transition: opacity .15s ease; }
    .stacked-seg:first-child { border-start-start-radius: 999px; border-end-start-radius: 999px; }
    .stacked-seg:last-child { border-start-end-radius: 999px; border-end-end-radius: 999px; }
    .share-dot { flex: none; width: 7px; height: 7px; border-radius: 50%; }
    .ladder-card { padding: 11px 14px; }
    #leaderboard {
      display: flex; flex-direction: column; gap: 8px; min-block-size: 0;
    }
    #leaderboard .ladder-card {
      border-color: color-mix(in srgb, var(--blue) 28%, var(--line));
      box-shadow: inset 0 1px 0 rgb(255 255 255 / 10%), var(--shadow);
    }
    #ladder-controls, .ladder-personal-data { flex: none; }
    #leaderboard #ladder-controls { padding: 12px 13px; }
    .ladder-controls-head {
      display: flex; align-items: center; justify-content: space-between; gap: 8px; min-width: 0;
    }
    .ladder-controls-main { flex: 1; min-width: 0; }
    .ladder-controls-actions { display: flex; align-items: center; gap: 6px; flex: none; min-height: 28px; }
    .ladder-personal-data { min-width: 0; }
    .ladder-rank-card { display: flex; flex: 1; flex-direction: column; min-block-size: 224px; overflow: hidden; padding: 2px 0 0; }
    .ladder-account-meta { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
    .ladder-upload-sub {
      display: inline-flex; align-items: center; gap: 4px; min-width: 0;
      color: var(--muted); font-size: 11px; line-height: 1.2; font-variant-numeric: tabular-nums;
    }
    .ladder-upload-sub::before {
      content: ""; width: 6px; height: 6px; border-radius: 50%; flex: none; background: var(--green);
    }
    .ladder-upload-sub:has([aria-busy="true"])::before { background: var(--blue); }
    .ladder-upload-sub:has(.is-failed) { color: var(--error); }
    .ladder-upload-sub:has(.is-failed)::before { background: var(--error); }
    .ladder-upload-sub .ladder-transfer { width: auto; min-height: 14px; justify-content: center; }
    .ladder-upload-sub .ladder-transfer svg { width: 12.5px; height: 12.5px; }
    .ladder-upload-sub .ladder-toolbar-value { font-size: 11px; line-height: 1.2; color: inherit; }
    .ladder-logout-btn {
      display: inline-grid; place-items: center; flex: none;
      width: 28px; height: 28px; padding: 0;
      border: 0; border-radius: 9px;
      background: var(--tag-bg); color: var(--icon-color, var(--muted));
      cursor: pointer; transition: color .15s ease, background-color .15s ease;
    }
    .ladder-logout-btn svg { width: 14px; height: 14px; }
    .ladder-logout-btn:hover { background: rgb(128 128 128 / 20%); color: var(--ink); }
    .ladder-logout-btn:focus-visible { outline: 2px solid var(--blue); outline-offset: 2px; }
    .ladder-logout-btn:disabled { cursor: default; opacity: .55; }
    #ladder-ranking-notice { overflow-y: auto; scrollbar-width: thin; }
    #ladder-ranking-content { display: flex; flex: 1; flex-direction: column; min-block-size: 0; }
    #ladder-ranking-content > :not(.ladder-ranking-scroll) { flex: none; }
    .ladder-ranking-scroll { flex: 1; min-block-size: 0; }
    .war-tabs.ladder-tabs { grid-template-columns: repeat(4, minmax(0, 1fr)); margin-top: 8px; }
    .ladder-tabs .war-tab { min-width: 0; padding: 6px 4px; font-size: 13px; overflow-wrap: anywhere; }
    html:is(:lang(zh-CN), :lang(zh-TW)) .ladder-tabs { grid-template-columns: minmax(0, 1.2fr) repeat(3, minmax(0, 1fr)); }
    .ladder-actions { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; min-width: 0; }
    .ladder-control { min-height: 28px; padding: 4px 10px; border-radius: 10px; font-size: 12px; font-weight: 700; }
    .ladder-secondary { color: var(--muted); background: var(--tag-bg); }
    .ladder-note { margin: 6px 0 0; color: var(--muted); font-size: 11px; }
    .ladder-notice p { margin: 0; }
    .ladder-notice p + p { margin-top: .6em; }
    .ladder-notice-title { color: var(--ink); }
    .ladder-toolbar {
      --ladder-toolbar-title-width: clamp(62px, 26vw, 106px);
      --ladder-toolbar-action-width: 40px;
      --ladder-toolbar-toggle-width: 28px;
      --ladder-toolbar-icon-size: 16px;
      --ladder-toolbar-label-size: 13px;
      --ladder-toolbar-gap: 3px;
      display: grid;
      grid-template-columns: minmax(0, var(--ladder-toolbar-title-width)) minmax(0, 1fr)
        var(--ladder-toolbar-action-width) max-content;
      grid-template-areas: "title . action last";
      align-items: center; column-gap: var(--ladder-toolbar-gap);
      font-variant-numeric: tabular-nums;
    }
    html:is(:lang(zh-CN), :lang(zh-TW)) .ladder-toolbar { --ladder-toolbar-title-width: 4em; }
    .ladder-rank-toolbar {
      grid-template-areas: "title toggle action last";
    }
    .ladder-rank-toolbar.is-off {
      grid-template-columns: minmax(0, var(--ladder-toolbar-title-width)) var(--ladder-toolbar-toggle-width);
      grid-template-areas: "title toggle";
    }
    .ladder-rank-toolbar.is-off :is(.ladder-transfer, .ladder-toolbar-value) { display: none; }
    .ladder-toolbar .section-title { grid-area: title; font-size: var(--ladder-toolbar-label-size); }
    .ladder-toolbar .ladder-transfer { grid-area: action; }
    .ladder-rank-toggle {
      grid-area: toggle; justify-self: start; display: grid; place-items: center;
      width: var(--ladder-toolbar-toggle-width); height: 28px; padding: 0;
      border: 0; border-radius: 6px; background: transparent; cursor: pointer;
    }
    .ladder-rank-toggle:focus-visible { outline: 2px solid var(--blue); outline-offset: 2px; }
    .ladder-rank-toggle:disabled { cursor: default; opacity: .55; }
    .ladder-rank-toggle span {
      display: flex; align-items: center; width: 24px; height: 14px; padding: 1px;
      border: 1px solid var(--muted); border-radius: 8px; background: var(--tag-bg);
    }
    .ladder-rank-toggle span::before {
      content: ""; width: 10px; height: 10px; border-radius: 50%; background: var(--muted);
    }
    .ladder-rank-toggle[aria-checked="true"] span {
      justify-content: flex-end; background: var(--blue); border-color: var(--blue);
    }
    .ladder-rank-toggle[aria-checked="true"] span::before { background: var(--surface); }
    .ladder-toolbar .section-title, .ladder-toolbar-value {
      min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    }
    .ladder-toolbar-value { grid-area: last; font-size: var(--ladder-toolbar-label-size); }
    .ladder-transfer svg {
      width: var(--ladder-toolbar-icon-size); height: var(--ladder-toolbar-icon-size); flex: none; color: var(--icon-color, var(--muted));
    }
    .ladder-actions .ladder-note { margin: 0; }
    .ladder-status { margin: 8px 0 0; font-size: 12px; overflow-wrap: anywhere; }
    .ladder-status:empty, .ladder-mine:empty { display: none; }
    .ladder-identity { display: flex; justify-content: space-between; gap: 8px; align-items: center; min-width: 0; }
    .ladder-account-name { display: flex; align-items: center; gap: 9px; min-width: 0; min-height: 34px; }
    .ladder-avatar {
      display: inline-grid; place-items: center; flex: none; width: 22px; height: 22px;
      border-radius: 50%; overflow: hidden; background: var(--button-bg);
      color: var(--muted);
    }
    .ladder-avatar img { display: block; width: 100%; height: 100%; object-fit: cover; }
    .ladder-avatar svg { display: block; width: 78%; height: 78%; }
    .ladder-account-name .ladder-avatar { width: 34px; height: 34px; }
    .ladder-user-stats {
      display: grid; grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 0; margin: 11px 0 0; padding-top: 10px;
      border-top: 1px solid color-mix(in srgb, var(--line) 80%, transparent);
    }
    .ladder-user-stat {
      display: flex; flex-direction: column;
      gap: 3px; padding: 0 9px; border-radius: 0;
      background: transparent; line-height: 1.25; min-width: 0;
    }
    .ladder-user-stat:first-child { padding-inline-start: 0; }
    .ladder-user-stat:last-child { padding-inline-end: 0; }
    .ladder-user-stat + .ladder-user-stat { border-inline-start: 1px solid color-mix(in srgb, var(--line) 75%, transparent); }
    .ladder-user-stat-top {
      display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 2px 4px; min-width: 0;
    }
    .ladder-user-stat dt { color: var(--muted); font-size: 11px; font-weight: 650; white-space: nowrap; }
    .ladder-user-stat dd { min-width: 0; margin: 0; font-variant-numeric: tabular-nums; }
    .ladder-user-stat .ladder-badge-slot { align-self: flex-start; margin-top: 1px; }
    .ladder-user-stat .ladder-badge-slot .rank-badge { height: 18px; padding: 0 6px; font-size: 9.5px; }
    .ladder-user-rank { font-size: 11px; font-weight: 800; color: var(--ink); overflow-wrap: anywhere; white-space: nowrap; }
    .ladder-user-tokens { color: var(--blue); font-size: 13.5px; font-weight: 800; text-align: start; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .ladder-mine {
      min-width: 0; margin: 0; color: var(--purple); font-size: 15px; font-weight: 800; line-height: 1.25;
      letter-spacing: -.2px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    }
    .ladder-badge-slot { display: inline-flex; flex: none; }
    .ladder-badge-slot:empty { display: none; }
    .rank-badge {
      display: inline-flex; align-items: center; justify-content: center; gap: 3px; flex: none;
      height: 18px; min-width: var(--ladder-badge-width, 0px);
      padding: 0 7px; border-radius: 999px;
      font-size: 10.5px; font-weight: 850; line-height: 1; letter-spacing: .02em; white-space: nowrap;
      border: 1px solid transparent;
    }
    .rk-1 {
      background: linear-gradient(135deg, #fef08a, #facc15);
      color: #b91c1c; border-color: rgb(239 68 68 / 45%);
      box-shadow: 0 0 8px rgb(250 204 21 / 38%);
    }
    .rk-2 {
      background: linear-gradient(135deg, #ef4444, #991b1b);
      color: #fff7ed; border-color: rgb(251 191 36 / 78%);
      box-shadow: 0 0 7px rgb(239 68 68 / 32%);
    }
    .rk-3 {
      background: linear-gradient(135deg, #c084fc, #7e22ce);
      color: #faf5ff; border-color: rgb(233 213 255 / 72%);
    }
    .rk-4 {
      background: #ffffff;
      color: #dc2626; border-color: rgb(220 38 38 / 38%);
    }
    .rk-5 {
      background: linear-gradient(135deg, #10b981, #047857);
      color: #ffffff; border-color: rgb(167 243 208 / 55%);
    }
    .rk-6 {
      background: #ffffff;
      color: #0284c7; border-color: rgb(2 132 199 / 38%);
    }
    .rk-7 {
      background: linear-gradient(135deg, #fde047, #eab308);
      color: #1c1c1e; border-color: rgb(161 98 7 / 42%);
    }
    .ladder-transfer {
      display: inline-flex; align-items: center; justify-content: flex-end;
      width: var(--ladder-toolbar-action-width); min-height: var(--ladder-toolbar-action-width);
      background: transparent;
    }
    .ladder-preview { padding: 9px 11px; border-radius: 13px; background: var(--button-bg); }
    .ladder-preview p { margin: 0 0 6px; }
    .ladder-preview .ladder-note { margin-bottom: 8px; }
    .ladder-rows { display: flex; flex-direction: column; gap: 8px; margin: 8px 0 0; padding: 0; list-style: none; }
    .ladder-rows:empty { margin: 0; }
    .ladder-rows li {
      --ladder-row-size: 28px;
      --ladder-row-gap: 6px;
      display: grid; grid-template-columns: auto var(--ladder-row-gap) minmax(0, 1fr) auto;
      grid-template-rows: var(--ladder-row-size) auto auto;
      grid-template-areas:
        "rank   .      name   total"
        "recent recent recent recent"
        "time   time   time   time";
      row-gap: 4px; align-items: center; padding: 10px 12px;
      border: 1px solid color-mix(in srgb, var(--blue) 22%, var(--line));
      border-radius: 16px;
      background: color-mix(in srgb, var(--record-card-bg, var(--surface)) var(--record-card-opacity, 100%), transparent);
      backdrop-filter: var(--record-card-blur, none);
      box-shadow: inset 0 1px 0 rgb(255 255 255 / 8%), var(--shadow);
      font-variant-numeric: tabular-nums;
    }
    .ladder-rows li.ladder-self {
      border-color: color-mix(in srgb, var(--blue) 48%, var(--line));
      background: color-mix(in srgb, var(--blue) 11%, color-mix(in srgb, var(--record-card-bg, var(--surface)) var(--record-card-opacity, 100%), transparent));
      box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--blue) 20%, transparent), var(--shadow);
    }
    .ladder-rank {
      grid-area: rank; display: grid; place-items: center; min-width: 2ch; height: 100%;
      padding-inline: 2px; color: var(--muted); font-size: 14px; font-weight: 850;
    }
    .ladder-rank[data-place="1"] { color: #fbbf24; }
    .ladder-rank[data-place="2"] { color: #cbd5e1; }
    .ladder-rank[data-place="3"] { color: #f59e0b; }
    html:not(.dark) .ladder-rank[data-place="1"] { color: #b45309; }
    html:not(.dark) .ladder-rank[data-place="2"] { color: #475569; }
    html:not(.dark) .ladder-rank[data-place="3"] { color: #9a3412; }
    .ladder-self .ladder-rank:not([data-place]) { color: var(--ladder-own-rank); }
    .ladder-row-user { grid-area: name; display: flex; gap: 6px; align-items: center; min-width: 0; margin-inline-end: var(--ladder-row-gap); }
    .ladder-row-user .ladder-avatar {
      --ladder-row-avatar-size: 22px;
      width: var(--ladder-row-avatar-size); height: var(--ladder-row-avatar-size);
    }
    .ladder-name {
      min-width: 0; font-size: 15px; line-height: var(--ladder-row-size); color: var(--purple); font-weight: 800;
      overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    }
    .ladder-total {
      grid-area: total; display: grid; align-content: center; height: 100%;
      padding-inline: 0; border-radius: 0; background: transparent; color: var(--blue);
      font-size: 15px; line-height: 1.15; font-weight: 800; text-align: end; overflow-wrap: anywhere; max-width: 15ch;
    }
    .ladder-time { grid-area: time; color: var(--muted); font-size: 10.5px; }
    .ladder-rows .ladder-speed-row { --ladder-row-size: 28px; }
    .ladder-speed-row .ladder-total { color: var(--speed); white-space: nowrap; }
    .ladder-speed-tokens { flex: none; color: var(--blue); font-weight: 650; white-space: nowrap; }
    .ladder-recent { grid-area: recent; display: flex; flex-direction: column; min-width: 0; }
    .ladder-chart {
      display: block; width: 100%; height: 42px; margin-top: 2px;
      background: transparent; color: var(--blue);
    }
    .ladder-chart-axis { display: flex; justify-content: space-between; color: var(--muted); font-size: 10px; margin-top: 3px; }
    .ladder-recent-meta { order: -1; display: flex; flex-direction: row; align-items: center; justify-content: space-between; gap: 6px; margin: 0 0 4px; font-size: 12px; color: var(--muted); }
    .ladder-speed-row .ladder-recent-meta { margin: 0; }
    .ladder-recent-tools { display: inline-flex; align-items: center; gap: 5px; min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
    .ladder-recent-tools span:last-child { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
    .ladder-recent-tools .war-agent-icon { width: 16px; height: 16px; }
    .ladder-recent-tools .war-agent-icon svg { width: 15px; height: 15px; }
    .ladder-recent-speed { flex: none; color: var(--speed); font-weight: 700; white-space: nowrap; }

    /* Day-1 heartbeat ECG stage + side-profile Royal chibi character */
    .hb-stage {
      display: flex; align-items: center; gap: 8px; margin-top: 1px;
      padding: 2px 0;
    }
    .hb-runner-box {
      position: relative; width: 44px; height: 32px; flex: none;
      display: grid; place-items: center;
    }
    .hb-char { width: 36px; height: 30px; overflow: visible; }
    .hb-ecg-wrap { flex: 1; min-width: 0; position: relative; }
    .hb-ecg-svg { width: 100%; height: 30px; display: block; overflow: visible; }
    .hb-ecg-scan { animation: ecg-sweep var(--ecg-dur, 2.2s) linear infinite; }
    .hb-meta-right {
      flex: none; display: flex; flex-direction: column; align-items: flex-end; justify-content: center;
      font-variant-numeric: tabular-nums;
    }
    .hb-bpm { display: inline-flex; align-items: center; gap: 4px; font-size: 14px; font-weight: 800; line-height: 1.1; }
    .hb-heart { display: inline-block; font-size: 15px; animation: heart-beat var(--beat-dur, .9s) ease-in-out infinite; }
    .hb-bpm.is-flat { color: var(--muted); }
    .hb-bpm.is-flat .hb-heart { animation: none; opacity: .5; }
    .hb-bpm.is-low { color: var(--blue); }
    .hb-bpm.is-walk { color: var(--green); }
    .hb-bpm.is-run { color: var(--orange); }
    .hb-bpm.is-sprint { color: var(--speed); }
    .hb-stage:not(.is-in-view) *, #leaderboard[hidden] .hb-stage * { animation-play-state: paused !important; }
    .pose-sprint .ch-body { transform-origin: 20px 24px; animation: ch-sprint-bob .18s ease-in-out infinite alternate; }
    .pose-sprint .ch-flame { transform-origin: 9px 26px; animation: ch-flame .16s ease-in-out infinite alternate; }
    .pose-sprint .ch-cape { transform-origin: 15px 17px; animation: ch-cape-flap .2s ease-in-out infinite alternate; }
    .pose-sprint .ch-fx { animation: ch-wind-streak .28s linear infinite; }
    .pose-run .ch-body { transform-origin: 20px 26px; animation: ch-car-bob .26s ease-in-out infinite alternate; }
    .pose-run .ch-wheel { transform-box: fill-box; transform-origin: center; animation: ch-wheel .36s linear infinite; }
    .pose-run .ch-cape { transform-origin: 15px 17px; animation: ch-cape-flap .28s ease-in-out infinite alternate; }
    .pose-run .ch-fx { animation: ch-wind-streak .42s linear infinite; }
    .pose-walk .ch-body { transform-origin: 20px 24px; animation: ch-walk-bob .26s ease-in-out infinite alternate; }
    .pose-walk .ch-cape { transform-origin: 15px 17px; animation: ch-cape-flap .24s ease-in-out infinite alternate; }
    .pose-walk .ch-leg-a { transform-origin: 20px 25px; animation: ch-leg-a .26s ease-in-out infinite alternate; }
    .pose-walk .ch-leg-b { transform-origin: 20px 25px; animation: ch-leg-b .26s ease-in-out infinite alternate; }
    .pose-walk .ch-fx { animation: ch-wind-streak .36s linear infinite; }
    .pose-idle .ch-body { transform-origin: 20px 30px; animation: ch-breathe 1.2s ease-in-out infinite; }
    .pose-idle .ch-head { transform-origin: 20px 14px; animation: ch-nod 1.8s ease-in-out infinite; }
    .pose-flat .ch-body { transform-origin: 20px 21px; transform: translate(0, 5px) rotate(-86deg) scale(.86); }
    .pose-flat .ch-zzz { animation: ch-float-zzz 2.2s ease-out infinite; }
    @keyframes ch-sprint-bob { 0% { transform: translateY(0) rotate(-3deg); } 100% { transform: translateY(-2.4px) rotate(-6deg); } }
    @keyframes ch-flame { 0% { transform: scaleX(.85); opacity: .85; } 100% { transform: scaleX(1.25); opacity: 1; } }
    @keyframes ch-car-bob { 0% { transform: translateY(0); } 100% { transform: translateY(-1.3px); } }
    @keyframes ch-wheel { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
    @keyframes ch-walk-bob { 0% { transform: translateY(0) rotate(9deg); } 100% { transform: translateY(-3px) rotate(13deg); } }
    @keyframes ch-cape-flap { 0% { transform: rotate(0deg) scaleX(1); } 100% { transform: rotate(12deg) scaleX(1.12); } }
    @keyframes ch-leg-a { 0% { transform: rotate(-38deg); } 100% { transform: rotate(38deg); } }
    @keyframes ch-leg-b { 0% { transform: rotate(38deg); } 100% { transform: rotate(-38deg); } }
    @keyframes ch-breathe { 0%, 100% { transform: scaleY(1); } 50% { transform: scaleY(.91); } }
    @keyframes ch-nod { 0%, 60%, 100% { transform: rotate(0deg); } 80% { transform: rotate(9deg) translateY(1px); } }
    @keyframes ch-wind-streak { 0% { opacity: .9; transform: translateX(0); } 100% { opacity: 0; transform: translateX(-6px); } }
    @keyframes ch-float-zzz { 0% { opacity: 0; transform: translate(0, 2px) scale(.75); } 35% { opacity: 1; } 100% { opacity: 0; transform: translate(3px, -7px) scale(1.08); } }
    @keyframes heart-beat { 0%, 100% { transform: scale(1); } 20% { transform: scale(1.32); } 40% { transform: scale(.96); } 60% { transform: scale(1.2); } }
    @keyframes ecg-sweep { 0% { stroke-dashoffset: 220; } 100% { stroke-dashoffset: 0; } }
    .ladder-transfer .ladder-transfer-spinner,
    .ladder-transfer .ladder-transfer-error,
    .ladder-transfer.is-spinning .ladder-transfer-icon,
    .ladder-transfer.is-failed .ladder-transfer-icon { display: none; }
    .ladder-transfer.is-failed .ladder-transfer-error { display: block; color: var(--error); }
    .ladder-transfer.is-spinning .ladder-transfer-spinner {
      display: block; animation: spin 1s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
    .messages:empty { display: none; }
    .message { margin-top: 12px; padding: 11px 13px; border-radius: 14px; overflow-wrap: anywhere; font-size: 12px; }
    .message-error { color: var(--error); background: var(--error-bg); }
    .message-warning { color: var(--orange); background: var(--warning-bg); }
    .loading { margin: 12px 2px 0; color: var(--muted); font-size: 12px; }
    .records { display: grid; justify-items: center; gap: 8px; margin: 12px 0 0; padding: 0; list-style: none; }
    .record-card, .war, .heat, .ladder-card, .empty {
      min-width: 0; border: 1px solid var(--line); border-radius: 20px;
      background: color-mix(in srgb, var(--record-card-bg, var(--surface)) var(--record-card-opacity, 100%), transparent);
      backdrop-filter: var(--record-card-blur, none);
      box-shadow: var(--shadow);
    }
    .record-card {
      position: relative;
      width: 95%;
      padding: 10px 12px;
    }
    .record-card.is-entering {
      animation: card-insert .4s cubic-bezier(.22, 1, .36, 1) both;
      will-change: transform, opacity;
    }
    @keyframes card-insert {
      from { opacity: 0; transform: translateY(-18px) scale(.96); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }
    .card-aurora {
      position: absolute; inset: -1.5px; z-index: 2;
      border-radius: 21.5px; padding: 2px; pointer-events: none; overflow: hidden;
      -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
      -webkit-mask-composite: xor;
      mask-composite: exclude;
      opacity: 0;
      animation: aurora-flash 1.45s ease-in-out .34s 1 both;
    }
    .card-aurora::before {
      content: ""; position: absolute; left: -65%; top: -65%; width: 230%; height: 230%;
      background: conic-gradient(from 0deg, transparent 0deg, #38bdf8 55deg, #818cf8 120deg, #e879f9 185deg, #34d399 250deg, #38bdf8 310deg, transparent 360deg);
      animation: aurora-sweep 1.45s cubic-bezier(.35, 0, .2, 1) .34s 1 both;
    }
    .card-aurora-glow {
      position: absolute; inset: -3px; z-index: 1;
      border-radius: 23px; pointer-events: none;
      box-shadow: 0 0 18px rgb(56 189 248 / 38%), 0 0 28px rgb(168 85 247 / 28%);
      opacity: 0;
      animation: aurora-flash 1.45s ease-in-out .34s 1 both;
    }
    @keyframes aurora-sweep {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }
    @keyframes aurora-flash {
      0% { opacity: 0; }
      18% { opacity: 1; }
      58% { opacity: .92; }
      100% { opacity: 0; }
    }
    .card-stars {
      position: absolute; inset: -10px; z-index: 3; pointer-events: none; overflow: visible;
    }
    .card-star {
      position: absolute; left: var(--x, 50%); top: var(--y, 50%);
      width: var(--size, 12px); height: var(--size, 12px);
      color: var(--star-color, #7dd3fc);
      opacity: 0;
      filter: drop-shadow(0 0 4px currentColor);
      animation: star-float var(--dur, 1.4s) cubic-bezier(.22, 1, .36, 1) var(--delay, .38s) 1 both;
    }
    @keyframes star-float {
      0% { opacity: 0; transform: translate(0, 4px) scale(.25) rotate(0deg); }
      24% { opacity: 1; transform: translate(calc(var(--dx, 0px) * .35), calc(var(--dy, -12px) * .35)) scale(1.15) rotate(28deg); }
      68% { opacity: .88; transform: translate(calc(var(--dx, 0px) * .8), calc(var(--dy, -12px) * .8)) scale(.95) rotate(68deg); }
      100% { opacity: 0; transform: translate(var(--dx, 0px), var(--dy, -12px)) scale(.2) rotate(110deg); }
    }
    .card-dust {
      position: absolute; left: var(--x, 50%); top: var(--y, 50%);
      width: var(--size, 3px); height: var(--size, 3px);
      border-radius: 50%; background: var(--dust-color, #7dd3fc);
      box-shadow: 0 0 6px var(--dust-color, #7dd3fc), 0 0 11px color-mix(in srgb, var(--dust-color, #7dd3fc) 55%, transparent);
      opacity: 0;
      animation: dust-float var(--dur, 1.5s) ease-out var(--delay, .4s) 1 both;
    }
    @keyframes dust-float {
      0% { opacity: 0; transform: translate(0, 0) scale(.3); }
      22% { opacity: .95; transform: translate(calc(var(--dx, 0px) * .3), calc(var(--dy, -14px) * .3)) scale(1.2); }
      65% { opacity: .7; transform: translate(calc(var(--dx, 0px) * .78), calc(var(--dy, -14px) * .78)) scale(.85); }
      100% { opacity: 0; transform: translate(var(--dx, 0px), var(--dy, -14px)) scale(.15); }
    }
    .card-top { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 8px; }
    .identity {
      display: grid; grid-template-columns: auto minmax(0, 1fr);
      column-gap: 8px; row-gap: 2px; align-items: center; min-width: 0;
    }
    .model-line { display: flex; align-items: center; gap: 6px; min-width: 0; }
    .model-icon {
      grid-row: 1 / 3; align-self: center;
      display: inline-grid; place-items: center; flex-shrink: 0;
      width: 38px; height: 38px; color: var(--icon-color, var(--ink));
    }
    .model-icon svg { width: 36px; height: 36px; display: block; }
    .record-card:not(.is-entering) .model-icon.is-acting-hop {
      transform-origin: center bottom;
      animation: harness-idle-hop .95s ease-out 1;
    }
    .record-card:not(.is-entering) .model-icon.is-acting-wiggle {
      transform-origin: center bottom;
      animation: harness-idle-wiggle .9s ease-in-out 1;
    }
    .record-card:not(.is-entering) .model-icon.is-acting-peek {
      transform-origin: center bottom;
      animation: harness-idle-peek 1.05s ease-in-out 1;
    }
    .record-card:not(.is-entering) .model-icon.is-acting-spin {
      transform-origin: center center;
      animation: harness-idle-spin .85s cubic-bezier(.22, 1, .36, 1) 1;
    }
    .record-card:not(.is-entering) .model-icon.is-acting-jiggle {
      transform-origin: center bottom;
      animation: harness-idle-jiggle .8s ease-out 1;
    }
    @keyframes harness-idle-hop {
      0%, 100% { transform: translateY(0) scale(1, 1); }
      14% { transform: translateY(2px) scale(1.14, .86); }
      38% { transform: translateY(-8px) scale(.94, 1.1) rotate(-6deg); }
      58% { transform: translateY(1px) scale(1.09, .91); }
      78% { transform: translateY(-4px) scale(.97, 1.05) rotate(5deg); }
    }
    @keyframes harness-idle-wiggle {
      0%, 100% { transform: rotate(0deg); }
      18% { transform: rotate(-13deg) scale(1.06); }
      38% { transform: rotate(12deg) scale(1.06); }
      58% { transform: rotate(-9deg); }
      78% { transform: rotate(6deg); }
    }
    @keyframes harness-idle-peek {
      0%, 100% { transform: translateX(0) rotate(0deg); }
      22%, 34% { transform: translateX(-4px) rotate(-10deg) scale(1.04); }
      62%, 74% { transform: translateX(4px) rotate(10deg) scale(1.04); }
    }
    @keyframes harness-idle-spin {
      0% { transform: scale(1) rotate(0deg); }
      16% { transform: scale(1.12, .88) rotate(-10deg); }
      72% { transform: scale(1.08) rotate(368deg); }
      100% { transform: scale(1) rotate(360deg); }
    }
    @keyframes harness-idle-jiggle {
      0%, 100% { transform: scale(1, 1); }
      20% { transform: scale(1.18, .82); }
      42% { transform: scale(.86, 1.16); }
      64% { transform: scale(1.1, .9); }
      82% { transform: scale(.95, 1.06); }
    }
    .model { min-width: 0; margin: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--purple); font-size: 15px; line-height: 1.45; font-weight: 700; }
    .badge {
      display: inline-grid; place-items: center; flex-shrink: 0;
      width: 20px; height: 18px; padding: 0; border-radius: 999px;
      background: var(--tag-bg); color: var(--icon-color, var(--muted));
    }
    .badge svg { width: 11px; height: 11px; }
    .badge-proxy { background: var(--proxy-bg); color: var(--icon-color, var(--green)); }
    .timestamp {
      color: var(--muted); font-size: 10.5px; line-height: 1.25;
      font-variant-numeric: tabular-nums; white-space: nowrap;
    }
    .speed { display: inline-flex; align-items: baseline; align-self: center; justify-content: center; gap: 4px; min-width: 0; padding: 0; background: transparent; color: var(--speed); white-space: nowrap; }
    .rocket { width: 16px; height: 16px; flex-shrink: 0; align-self: center; color: var(--icon-color, currentColor); }
    .speed-value { min-width: 0; font-size: 20px; font-weight: 750; line-height: 1.15; letter-spacing: -.6px; }
    .speed-unit { font-size: 11px; font-weight: 550; line-height: 1; }
    .metrics { display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1fr); gap: 6px; margin: 8px 0 0; padding-top: 7px; border-top: 1px solid var(--line); }
    .metric { display: flex; align-items: center; gap: 4px; min-width: 0; }
    .metric-icon {
      display: inline-grid; place-items: center; flex: none;
      width: 14px; height: 14px; color: var(--icon-color, currentColor);
    }
    .metric-icon svg { width: 13px; height: 13px; }
    .metric-value-line { display: flex; align-items: baseline; flex-wrap: wrap; gap: 1px 2px; min-width: 0; margin: 0; }
    .metric-value { min-width: 0; max-width: 100%; font-size: 14px; line-height: 1.25; font-weight: 650; letter-spacing: -.3px; overflow-wrap: anywhere; }
    .metric-unit { color: var(--muted); font-size: 10px; }
    .output { color: var(--blue); }
    .record-card .output { color: #0066e6; }
    html.dark .record-card .output { color: #64b0ff; }
    .duration { color: var(--green); }
    .ttft { color: var(--orange); }
    .cache { color: var(--cache); }
    .speed-value, .metric-value { font-variant-numeric: tabular-nums; }
    .metric-value.is-long { font-size: 12.5px; letter-spacing: -.4px; }
    .metric-value.is-very-long { font-size: 11px; }
    .speed-value.is-long { font-size: 16px; }
    .speed-value.is-very-long { font-size: 14px; }
    .empty { margin-top: 16px; padding: 28px 18px; text-align: center; }
    .empty-icon { font-size: 26px; }
    .empty-text { margin: 10px 0 0; color: var(--muted); font-size: 13px; overflow-wrap: anywhere; }
    .war, .heat { padding: 10px 16px; }
    .war-tabs { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 4px; padding: 3px; border-radius: 13px; background: color-mix(in srgb, var(--speed-bg) var(--record-card-opacity, 100%), transparent); }
    .war-controls { display: grid; gap: 6px; justify-items: start; min-width: 0; }
    .war-period-tabs { width: 100%; min-width: 0; grid-template-columns: repeat(4, minmax(0, 1fr)); }
    .war-tab { min-width: 0; padding: 5px 4px; border: 0; border-radius: 10px; background: transparent; color: var(--tab-unselected, var(--muted)); font-size: 11px; font-weight: 650; cursor: pointer; }
    .war-period-tabs .war-tab { padding: 6px 4px; font-size: 13px; }
    .war-tab[aria-selected="true"], .war-tab[aria-pressed="true"] { background: var(--button-bg); color: var(--tab-selected, var(--blue)); }
    .war-tab:focus-visible { outline: 2px solid var(--blue); outline-offset: 2px; }
    .war-mode-tabs { grid-template-columns: repeat(2, minmax(0, 1fr)); min-width: 112px; }
    .war-mode-tabs .war-tab { padding-inline: 12px; overflow-wrap: anywhere; }
    .usage-mode-tabs { flex: none; min-width: 0; }
    .usage-mode-tabs .war-tab { display: inline-grid; place-items: center; width: 32px; height: 28px; padding: 0; }
    .usage-mode-tabs svg { width: 16px; height: 16px; }
    .model-sort-tabs { grid-template-columns: repeat(2, auto); flex: none; margin-inline-start: auto; }
    .model-sort-tabs .war-tab { display: inline-grid; place-items: center; width: 32px; height: 28px; padding: 0; }
    .model-sort-tabs svg { width: 16px; height: 16px; }
    .war-totals {
      display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr);
      gap: 4px; margin-top: 8px; padding-top: 8px; border-top: 1px solid var(--line);
    }
    .war-stat {
      display: flex; align-items: center; justify-content: center; gap: 4px;
      min-width: 0; padding: 3px 1px;
    }
    .war-stat + .war-stat:not([hidden]) { border-inline-start: 1px solid var(--line); padding-inline-start: 4px; }
    .war-stat-icon {
      display: inline-grid; place-items: center; flex: none;
      width: 18px; height: 18px; color: var(--icon-color, currentColor);
    }
    .war-stat-icon svg { width: 17px; height: 17px; }
    .war-stat-icon.tokens { color: var(--icon-color, var(--blue)); }
    .war-stat-icon.requests { color: var(--icon-color, var(--green)); }
    .war-stat-icon.speed-max { color: var(--icon-color, var(--speed)); }
    .war-value {
      min-width: 0; font-size: 20px; line-height: 1.2; font-weight: 750;
      letter-spacing: -.4px; font-variant-numeric: tabular-nums; white-space: nowrap;
      overflow: hidden; text-overflow: ellipsis;
    }
    .war-value.tokens { color: var(--blue); }
    .war-value.requests { color: var(--green); }
    .war-value.speed-max { color: var(--speed); }
    .war-value small { margin-inline-start: 2px; color: var(--muted); font-size: 11px; font-weight: 600; letter-spacing: 0; }
    .war-rows { margin: 2px 0 0; padding: 0; list-style: none; }
    .war-row { position: relative; padding: 8px 2px 7px; border-top: 1px solid var(--line); }
    .war-row:first-child { border-top: 0; }
    .war-row > :not(.war-row-flash) { position: relative; z-index: 1; }
    .war-row-flash {
      position: absolute; inset: 1px 0; z-index: 0; overflow: hidden; border-radius: 10px; pointer-events: none;
      background: linear-gradient(90deg, rgb(16 185 129 / 18%), rgb(250 204 21 / 14%) 55%, rgb(16 185 129 / 6%));
      box-shadow: inset 0 0 0 1px rgb(74 222 128 / 34%);
      animation: war-jackpot-bg 2.4s ease-out 1 both;
    }
    html:not(.dark) .war-row-flash {
      background: linear-gradient(90deg, rgb(0 127 72 / 14%), rgb(217 119 6 / 11%) 55%, rgb(0 127 72 / 4%));
      box-shadow: inset 0 0 0 1px rgb(0 127 72 / 28%);
    }
    .war-row-flash::before {
      content: ""; position: absolute; inset-block: -20%; left: 0; width: 46%;
      background: linear-gradient(90deg, transparent, rgb(110 231 183 / 22%) 36%, rgb(253 224 71 / 42%) 52%, transparent);
      animation: war-jackpot-sweep 1.25s cubic-bezier(.22, 1, .36, 1) 1 both;
    }
    .war-row-head { display: flex; align-items: center; gap: 6px; min-width: 0; }
    .war-agent-icon {
      display: inline-grid; place-items: center; flex: none;
      width: 22px; height: 22px; color: var(--icon-color, var(--ink));
    }
    .war-agent-icon svg { width: 20px; height: 20px; display: block; }
    .war-row.is-jackpot .war-agent-icon,
    .record-card.is-entering .model-icon {
      transform-origin: center bottom;
      animation: war-harness-jump 1.6s ease-out 1;
    }
    .record-card.is-entering .model-icon { animation-delay: .34s; }
    .war-row.is-jackpot .war-agent-icon:nth-of-type(2) { animation-delay: .08s; }
    .war-row.is-jackpot .war-agent-icon:nth-of-type(3) { animation-delay: .16s; }
    .war-model { min-width: 0; flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--purple); font-size: 15px; font-weight: 700; }
    .war-amount { position: relative; flex-shrink: 0; color: var(--blue); font-size: 15px; font-weight: 700; font-variant-numeric: tabular-nums; }
    .war-meta { display: flex; align-items: center; justify-content: space-between; gap: 6px 10px; margin-top: 3px; color: var(--muted); font-size: 12px; font-variant-numeric: tabular-nums; }
    .war-meta-item { position: relative; display: inline-flex; align-items: center; gap: 4px; min-width: 0; white-space: nowrap; }
    .war-meta-item > span:not(.war-delta) { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
    .war-meta-item svg { width: 13px; height: 13px; flex: none; color: var(--icon-color, currentColor); }
    /* Keep every speed icon in a single vertical column sized to the widest row in #war-rows. */
    .war-meta-item.is-speed { min-width: min(var(--war-speed-width, 0px), 55%); }
    .war-meta-item.is-speed svg { color: var(--icon-color, var(--speed)); }
    .war-meta-tokens { position: relative; color: var(--blue); font-weight: 650; }
    .war-value.is-counting, .war-amount.is-counting, .war-meta-tokens.is-counting,
    .war-meta-item.is-counting > span:not(.war-delta) {
      overflow: visible;
      animation: war-value-surge 2s cubic-bezier(.22, 1, .36, 1) 1;
    }
    .war-amount.is-counting, .war-meta-tokens.is-counting { transform-origin: right center; }
    .war-meta-item.is-counting > span:not(.war-delta) { transform-origin: left center; }
    .war-delta {
      position: absolute; top: 50%; right: calc(100% + 7px); z-index: 3;
      padding: 2px 8px; border-radius: 999px; pointer-events: none; white-space: nowrap;
      border: 1px solid color-mix(in srgb, var(--green) 68%, transparent);
      background: var(--proxy-bg); color: var(--green);
      box-shadow: 0 2px 12px color-mix(in srgb, var(--green) 36%, transparent);
      font-size: 12px; line-height: 1.35; font-weight: 800; font-variant-numeric: tabular-nums;
      animation: war-delta-pop 3.2s cubic-bezier(.22, 1, .36, 1) 1 both;
    }
    .war-meta-item .war-delta { right: auto; left: calc(100% + 7px); }
    @keyframes war-jackpot-bg {
      0% { opacity: 0; }
      14% { opacity: 1; }
      68% { opacity: .85; }
      100% { opacity: 0; }
    }
    @keyframes war-jackpot-sweep {
      0% { transform: translateX(-130%) skewX(-20deg); }
      100% { transform: translateX(340%) skewX(-20deg); }
    }
    @keyframes war-harness-jump {
      0%, 100% { transform: translateY(0) scale(1, 1) rotate(0deg); }
      8% { transform: translateY(2px) scale(1.16, .84) rotate(0deg); }
      22% { transform: translateY(-9px) scale(.92, 1.12) rotate(-9deg); filter: drop-shadow(0 0 7px color-mix(in srgb, var(--green) 70%, transparent)); }
      34% { transform: translateY(1.5px) scale(1.13, .87) rotate(0deg); }
      48% { transform: translateY(-7px) scale(.94, 1.09) rotate(9deg); filter: drop-shadow(0 0 6px color-mix(in srgb, var(--green) 60%, transparent)); }
      60% { transform: translateY(1px) scale(1.08, .92) rotate(0deg); }
      74% { transform: translateY(-3px) scale(.97, 1.04) rotate(-4deg); }
      86% { transform: translateY(0) scale(1.03, .98) rotate(0deg); }
    }
    @keyframes war-value-surge {
      0% { transform: scale(1); }
      15% { transform: scale(1.1); color: var(--green); text-shadow: 0 0 12px color-mix(in srgb, var(--green) 58%, transparent); }
      72% { transform: scale(1.03); color: var(--green); text-shadow: 0 0 8px color-mix(in srgb, var(--green) 32%, transparent); }
      100% { transform: scale(1); }
    }
    @keyframes war-delta-pop {
      0% { opacity: 0; transform: translateY(calc(-50% + 6px)) scale(.58); }
      8% { opacity: 1; transform: translateY(calc(-50% - 2px)) scale(1.16); }
      15% { opacity: 1; transform: translateY(-50%) scale(1); }
      78% { opacity: 1; transform: translateY(-50%) scale(1); }
      100% { opacity: 0; transform: translateY(calc(-50% - 10px)) scale(.95); }
    }
    .war-empty { margin: 10px 2px 2px; color: var(--muted); font-size: 12px; text-align: center; }
    .war-empty[hidden] { display: none; }
    .rank-index { flex-shrink: 0; min-width: 16px; color: var(--muted); font-size: 13px; font-weight: 700; font-variant-numeric: tabular-nums; }
    .rank-tps {
      display: inline-flex; align-items: baseline; gap: 2px; flex-shrink: 0;
      min-width: min(var(--war-speed-width, 0px), 45%);
      color: var(--speed); background: transparent; font-size: 15px; font-weight: 700; font-variant-numeric: tabular-nums;
    }
    .rank-tps svg { width: 13px; height: 13px; align-self: center; flex: none; color: var(--icon-color, currentColor); }
    .rank-tps small { margin-inline-start: 1px; color: var(--muted); font-size: 11px; font-weight: 600; }
    .heat-head { flex: none; padding-bottom: 5px; border-bottom: 1px solid var(--line); align-items: center; }
    .heat-active { color: var(--muted); font-size: 12px; font-weight: 650; font-variant-numeric: tabular-nums; }
    .heat-star-box {
      flex: 1; min-block-size: 0; margin-top: 8px;
      container-type: size; display: grid; place-items: center;
    }
    .heat-star-grid {
      display: grid; grid-template-columns: repeat(23, minmax(0, 1fr));
      gap: 3px; width: min(100%, 100cqw, calc(100cqh * 23 / 16));
      align-items: center;
    }
    .heat-cell {
      position: relative; width: 100%; aspect-ratio: 1; border-radius: 50%; background: var(--heat-0);
      transition: transform .12s ease;
    }
    .heat-cell.lv1 { background: #2d4c7c; }
    .heat-cell.lv2 {
      background: #3b82f6; box-shadow: 0 0 3px rgb(59 130 246 / 45%);
      animation: star-twinkle calc(var(--star-dur, 3.6s) / var(--star-speed, 1)) ease-in-out calc(var(--star-delay, 0s) / var(--star-speed, 1)) infinite;
    }
    .heat-cell.lv3 {
      background: #60a5fa; box-shadow: 0 0 5px rgb(96 165 250 / 75%);
      animation: star-twinkle calc(var(--star-dur, 3.2s) / var(--star-speed, 1)) ease-in-out calc(var(--star-delay, 0s) / var(--star-speed, 1)) infinite;
    }
    .heat-cell.lv4 {
      background: #dbeafe; box-shadow: 0 0 7px rgb(125 211 252 / 95%), 0 0 12px rgb(56 189 248 / 50%);
      animation: star-twinkle-bright calc(var(--star-dur, 2.8s) / var(--star-speed, 1)) ease-in-out calc(var(--star-delay, 0s) / var(--star-speed, 1)) infinite;
    }
    .heat-cell.is-still { animation: none; }
    /* The twinkle's peak glow is a fixed layer whose opacity follows the twinkle, so no frame repaints a shadow. */
    .heat-cell.lv2::after, .heat-cell.lv3::after, .heat-cell.lv4::after {
      content: ""; position: absolute; inset: 0; border-radius: 50%; pointer-events: none; opacity: 0;
      box-shadow: 0 0 8px rgb(96 165 250 / 85%);
      animation: star-glow calc(var(--star-dur, 3.6s) / var(--star-speed, 1)) ease-in-out calc(var(--star-delay, 0s) / var(--star-speed, 1)) infinite;
    }
    .heat-cell.lv3::after { animation-duration: calc(var(--star-dur, 3.2s) / var(--star-speed, 1)); }
    .heat-cell.lv4::after {
      box-shadow: 0 0 11px rgb(125 211 252 / 98%), 0 0 18px rgb(56 189 248 / 75%);
      animation-duration: calc(var(--star-dur, 2.8s) / var(--star-speed, 1));
    }
    .heat-cell.is-still::after, .heat-star-grid.is-waking .heat-cell::after { animation: none; opacity: 0; }
    html:not(.dark) .heat-cell { background: var(--heat-0); }
    html:not(.dark) .heat-cell.lv1 { background: var(--heat-1); }
    html:not(.dark) .heat-cell.lv2 { background: var(--heat-2); box-shadow: none; }
    html:not(.dark) .heat-cell.lv3 { background: var(--heat-3); box-shadow: 0 0 3px rgb(59 130 230 / 40%); }
    html:not(.dark) .heat-cell.lv4 { background: var(--heat-4); box-shadow: 0 0 5px rgb(29 79 184 / 55%); }
    .heat-star-grid.is-waking .heat-cell {
      animation: star-fall .45s cubic-bezier(.22, 1, .36, 1) var(--star-order, 0s) both;
    }
    .heat-cell:hover { animation: none; transform: scale(1.45); outline: 1px solid var(--blue); outline-offset: 0; z-index: 2; }
    .heat-cell:hover::before, .heat-cell:hover::after {
      content: ""; position: absolute; inset: -3px; border-radius: 50%;
      border: 2px solid #7dd3fc; box-shadow: 0 0 8px rgb(56 189 248 / 85%);
      pointer-events: none;
      animation: star-ripple 1s ease-out infinite;
    }
    .heat-cell:hover::after { animation-delay: .45s; }
    html:not(.dark) .heat-cell:hover::before, html:not(.dark) .heat-cell:hover::after {
      border-color: var(--blue); box-shadow: 0 0 6px rgb(0 102 230 / 45%);
    }
    @keyframes star-fall {
      0% { opacity: 0; transform: translateY(-26px) scale(.55); }
      72% { opacity: 1; transform: translateY(3px) scale(1.06); }
      100% { opacity: 1; transform: translateY(0) scale(1); }
    }
    @keyframes star-twinkle {
      0%, 100% { opacity: .38; transform: scale(.82); }
      50% { opacity: 1; transform: scale(1.14); }
    }
    @keyframes star-twinkle-bright {
      0%, 100% { opacity: .45; transform: scale(.86); }
      50% { opacity: 1; transform: scale(1.2); }
    }
    @keyframes star-glow {
      0%, 100% { opacity: 0; }
      50% { opacity: 1; }
    }
    @keyframes star-ripple {
      0% { opacity: .95; transform: scale(.85); }
      100% { opacity: 0; transform: scale(2.4); }
    }
    .heat-tip { position: absolute; z-index: 5; width: max-content; max-width: calc(100% - 8px); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; padding: 5px 8px; border-radius: 8px; background: var(--ink); color: var(--surface); font-size: 11px; line-height: 1.4; pointer-events: none; transform: translate(-50%, -100%); box-shadow: var(--shadow); }
    .heat-tip[hidden] { display: none; }
    @media (max-width: 339px) {
      .metrics { gap: 6px; }
      .card-top { gap: 8px; }
      .model-icon { width: 34px; height: 34px; }
      .model-icon svg { width: 32px; height: 32px; }
      .model { font-size: 14px; }
      .speed { gap: 3px; }
      .speed-value { font-size: 17px; }
      .war, .heat, .ladder-card { padding-inline: 12px; }
      .ladder-mine { font-size: 14px; }
      .ladder-account-name .ladder-avatar { width: 30px; height: 30px; }
      .ladder-user-stat { padding: 0 6px; }
      .ladder-user-rank { font-size: 10px; }
      .ladder-user-tokens { font-size: 12px; }
      .ladder-toolbar {
        --ladder-toolbar-action-width: 36px;
        --ladder-toolbar-toggle-width: 24px;
      }
      .ladder-rows li { --ladder-row-gap: 5px; }
      .ladder-rows .ladder-speed-row { --ladder-row-gap: 4px; }
      .ladder-rank { min-width: 1.8ch; font-size: 13px; }
      .ladder-tabs .war-tab { padding: 5px 3px; font-size: 12px; }
      .ladder-total { font-size: 14px; }
      .ladder-name { font-size: 14px; }
      .war-totals { gap: 4px; }
      .war-period-tabs .war-tab { padding: 5px 3px; font-size: 12px; }
      .war-stat { gap: 3px; }
      .war-stat-icon { width: 16px; height: 16px; }
      .war-stat-icon svg { width: 15px; height: 15px; }
      .war-value { font-size: 17px; }
      .war-value small { font-size: 10px; }
      .war-agent-icon { width: 20px; height: 20px; }
      .war-agent-icon svg { width: 18px; height: 18px; }
      .war-model, .war-amount, .rank-tps { font-size: 13px; }
      .rank-tps small { font-size: 10px; }
      .rank-index { min-width: 14px; font-size: 12px; }
      .war-meta { font-size: 11px; }
      .war-meta-item svg { width: 12px; height: 12px; }
      .heat-star-grid { gap: 2px; }
      .settings-sheet { padding: 12px; }
    }
    @media (max-width: 280px) {
      .title-bar { gap: 6px; }
      .panel-brand { gap: 2px; }
      .panel-title, .panel-title-link { gap: 4px; font-size: 15px; }
      .panel-logo { width: 24px; height: 24px; }
      .panel-version { font-size: 11px; }
      .panel-star-link { width: 20px; height: 20px; }
      .panel-star-svg { width: 15px; height: 15px; }
      .title-actions { gap: 4px; }
      .settings-toggle { width: 28px; height: 28px; }
      .language-toggle { column-gap: 3px; min-height: 28px; padding-inline: 4px; }
      .war-period-tabs { grid-template-columns: minmax(0, .85fr) repeat(2, minmax(0, 1fr)) minmax(0, 1.15fr); gap: 2px; }
      .war-period-tabs .war-tab { padding-inline: 1px; font-size: 10px; }
    }
    html.is-motion-paused *, html.is-motion-paused *::before, html.is-motion-paused *::after {
      animation-play-state: paused !important;
    }
    @media (prefers-reduced-motion: reduce) {
      .ladder-transfer.is-spinning .ladder-transfer-spinner, .current-updated-icon.is-spinning svg { animation: none; }
      .record-card.is-entering { animation: none; opacity: 1; }
      .card-aurora, .card-aurora::before, .card-aurora-glow, .card-star, .card-dust { animation: none; opacity: 0; }
      .refresh:active:not(:disabled) { transform: none; }
      .panel-title-link, .panel-star-link, .settings-toggle, .settings-toggle svg, .settings-close { transition: none; }
      .panel-star-link:hover { transform: none; }
      .panel-star-svg .star-core, .panel-star-svg .star-spark { animation: none; }
      .heat-cell, .stacked-seg { transition: none; }
      .heat-cell, .heat-cell:hover::before, .heat-cell:hover::after, .heat-star-grid.is-waking .heat-cell { animation: none !important; }
      .heat-cell::after, .war-delta, .war-row-flash, .war-row-flash::before { animation: none !important; opacity: 0; }
      .war-value.is-counting, .war-amount.is-counting, .war-meta-tokens.is-counting,
      .war-meta-item.is-counting > span:not(.war-delta),
      .war-row.is-jackpot .war-agent-icon, .record-card.is-entering .model-icon,
      .record-card .model-icon[class*="is-acting-"],
      .hb-stage *, .hb-stage .hb-ecg-scan, .hb-stage .hb-heart { animation: none !important; }
    }
  </style>
</head>
<body>
  <svg id="harness-sprite" aria-hidden="true" width="0" height="0" style="position:absolute;width:0;height:0;overflow:hidden;pointer-events:none"></svg>
  <div class="panel-bg-layer" id="panel-bg-layer" aria-hidden="true" hidden><img class="panel-bg-img" id="panel-bg-img" alt=""></div>
  <main id="panel" aria-labelledby="panel-title">
    <div class="title-bar" dir="ltr">
      <div class="panel-brand">
        <h1 class="panel-title" id="panel-title">
          <a class="panel-title-link" id="panel-repo-link" data-testid="panel-repo-link"
             href="https://github.com/jecyxyf/Paseo-TPS-Plugin" target="_blank" rel="noopener noreferrer" data-i18n-title="open-repository">
            <img class="panel-logo" src="${panelLogo}" alt="">TPS Plugin
          </a>
          <span id="panel-version" class="panel-version" hidden></span>
        </h1>
        <a class="panel-star-link" id="panel-star-link" data-testid="panel-star-link"
           href="https://github.com/jecyxyf/Paseo-TPS-Plugin" target="_blank" rel="noopener noreferrer"
           data-i18n-title="star-repository" data-i18n-aria-label="star-repository">
          <svg class="panel-star-svg" viewBox="0 0 24 24" aria-hidden="true">
            <path class="star-core" d="M12 3.2 14.6 8.5l5.9.8-4.3 4.1 1 5.8L12 16.4l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8Z"/>
            <path class="star-spark star-spark-a" d="M19.5 2.5v3M18 4h3"/>
            <path class="star-spark star-spark-b" d="M4.5 17.5v2.6M3.2 18.8h2.6"/>
          </svg>
        </a>
      </div>
      <div class="title-actions">
        <div class="language-picker" id="language-picker" hidden>
          <button class="language-toggle" id="language-toggle" type="button" aria-expanded="false" aria-controls="language-menu">
            <img class="language-flag" id="language-flag" alt="">
            <bdi class="language-name" id="language-name"></bdi>
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="m3 6 5 5 5-5"/></svg>
          </button>
          <div class="language-menu" id="language-menu" hidden>
            <input class="language-search" id="language-search" type="search" autocomplete="off" dir="auto"
                   data-i18n-placeholder="search-languages" data-i18n-aria-label="search-languages">
            <div class="language-options" id="language-options"></div>
            <p class="language-message" id="language-message" role="status" data-localized-text hidden></p>
          </div>
        </div>
        <button class="settings-toggle" id="settings-toggle" data-testid="settings-toggle" type="button"
                aria-expanded="false" aria-controls="settings-dialog" data-i18n-title="theme-title" data-i18n-aria-label="theme-title">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z"/>
            <circle cx="13.5" cy="6.5" r=".75" fill="currentColor"/>
            <circle cx="17.5" cy="10.5" r=".75" fill="currentColor"/>
            <circle cx="6.5" cy="12.5" r=".75" fill="currentColor"/>
            <circle cx="8.5" cy="7.5" r=".75" fill="currentColor"/>
          </svg>
        </button>
      </div>
    </div>
    <div class="panel-tabs" id="panel-tabs" role="tablist" data-i18n-aria-label="panel-tabs">
      <button class="panel-tab" id="tab-current" type="button" role="tab" aria-controls="current-data" aria-selected="false"><span data-i18n="current-data"></span></button>
      <button class="panel-tab" id="tab-usage" type="button" role="tab" aria-controls="usage" aria-selected="false" tabindex="-1"><span data-i18n="personal-stats"></span></button>
      <button class="panel-tab" id="tab-leaderboard" type="button" role="tab" aria-controls="leaderboard" aria-selected="false" tabindex="-1"><span data-i18n="leaderboard"></span></button>
    </div>
    <section class="panel-view" id="leaderboard" role="tabpanel" aria-labelledby="tab-leaderboard" tabindex="0" hidden></section>
    <section class="panel-view" id="usage" role="tabpanel" aria-labelledby="tab-usage" tabindex="0" data-testid="usage-group" hidden>
      <section class="war" id="war" data-i18n-aria-label="usage-overview">
        <div class="war-controls">
          <div class="war-tabs war-mode-tabs usage-mode-tabs" role="group" data-i18n-aria-label="usage-update-mode">
            <button class="war-tab" type="button" data-usage-mode="calendar" aria-pressed="true"
                    data-i18n-title="usage-update-daily" data-i18n-aria-label="usage-update-daily">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <rect x="3" y="4" width="18" height="17" rx="2"/>
                <path d="M8 2v4M16 2v4M3 10h18"/>
              </svg>
            </button>
            <button class="war-tab" type="button" data-usage-mode="hourly" aria-pressed="false"
                    data-i18n-title="usage-update-hourly" data-i18n-aria-label="usage-update-hourly">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="9"/>
                <path d="M12 7v5l3.2 2"/>
              </svg>
            </button>
          </div>
          <div class="war-tabs war-period-tabs" role="tablist" data-i18n-aria-label="usage-period">
            <button class="war-tab" type="button" role="tab" data-range="today" data-days="1" aria-selected="true" data-testid="range-today"><span data-localized-text></span></button>
            <button class="war-tab" type="button" role="tab" data-range="week" data-days="7" aria-selected="false" data-testid="range-week"><span data-localized-text></span></button>
            <button class="war-tab" type="button" role="tab" data-range="month" data-days="30" aria-selected="false" data-testid="range-month"><span data-localized-text></span></button>
            <button class="war-tab" type="button" role="tab" data-range="year" data-days="365" aria-selected="false" data-testid="range-year"><span data-localized-text></span></button>
          </div>
        </div>
        <div class="war-totals">
          <div class="war-stat" data-i18n-title="total-usage">
            <span class="war-stat-icon tokens" role="img" data-i18n-aria-label="total-usage">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/>
                <path d="m3.3 7 8.7 5 8.7-5M12 22V12"/>
              </svg>
            </span>
            <strong class="war-value tokens" id="war-tokens" data-testid="war-tokens">—</strong>
          </div>
          <div class="war-stat" data-i18n-title="request-count">
            <span class="war-stat-icon requests" role="img" data-i18n-aria-label="request-count">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M4 9h16"/>
                <path d="M4 15h16"/>
                <path d="M10 3 8 21"/>
                <path d="M16 3l-2 18"/>
              </svg>
            </span>
            <strong class="war-value requests"><span id="war-requests" data-testid="war-requests">—</span> <small id="war-requests-unit" data-i18n="requests-unit" hidden></small></strong>
          </div>
          <div class="war-stat" id="war-max-speed-row" data-i18n-title="max-speed">
            <span class="war-stat-icon speed-max" role="img" data-i18n-aria-label="max-speed">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M12 15l-3-3c1.3-5 5.2-9 12-9 0 6.8-4 10.7-9 12Z"/>
                <circle cx="16" cy="8" r="1.5"/>
                <path d="m9 12-5-1 4-4 4 1m0 7 1 5 4-4-1-4M8 16c-3-1-5 1-5 5 4 0 6-2 5-5Z"/>
              </svg>
            </span>
            <strong class="war-value speed-max"><span id="war-max-speed" data-testid="war-max-speed">—</span> <small id="war-max-speed-unit" hidden>tokens/s</small></strong>
          </div>
        </div>
      </section>
      <div class="usage-breakdown">
        <section class="war usage-ranking" id="model-dist" aria-labelledby="war-model-title" data-testid="speed">
          <div class="section-head model-dist-head">
            <h2 class="section-title" id="war-model-title"><span data-i18n="model-distribution"></span></h2>
            <div class="war-tabs model-sort-tabs" role="group" data-i18n-aria-label="model-distribution">
              <button class="war-tab" type="button" data-model-sort="usage" aria-pressed="true"
                      data-i18n-title="sort-by-usage" data-i18n-aria-label="sort-by-usage">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/>
                  <path d="m3.3 7 8.7 5 8.7-5M12 22V12"/>
                </svg>
              </button>
              <button class="war-tab" type="button" data-model-sort="speed" aria-pressed="false"
                      data-i18n-title="sort-by-speed" data-i18n-aria-label="sort-by-speed">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z"/>
                </svg>
              </button>
            </div>
          </div>
          <div class="stacked-bar" id="war-share-bar" hidden></div>
          <div class="usage-scroll" tabindex="0" aria-labelledby="war-model-title">
            <ol class="war-rows" id="war-rows" data-testid="war-rows" data-i18n-aria-label="usage-by-agent-model"></ol>
            <p class="war-empty" id="war-empty" data-testid="war-empty" hidden><span data-i18n="empty-usage"></span></p>
          </div>
        </section>
        <section class="heat" id="heat" aria-labelledby="heat-title" data-testid="heatmap">
          <div class="section-head heat-head">
            <h2 class="section-title" id="heat-title"><span data-i18n="usage-heatmap"></span></h2>
            <span class="heat-active" id="heat-total" data-testid="heat-total" data-localized-text></span>
          </div>
          <div class="heat-star-box">
            <div class="heat-star-grid" id="heat-grid" role="img" data-i18n-aria-label="heatmap-label"></div>
          </div>
          <div class="heat-tip" id="heat-tip" role="tooltip" data-localized-text hidden></div>
        </section>
      </div>
    </section>
    <section class="panel-view" id="current-data" role="tabpanel" aria-labelledby="tab-current" tabindex="0" hidden>
      <div class="panel-header">
        <p class="current-updated" id="updated-wrap">
          <span class="current-updated-icon" id="updated-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <path d="M10 2h4"/>
              <path d="M12 14v-4"/>
              <path d="M4 13a8 8 0 0 1 8-7 8 8 0 1 1-5.3 14L4 17.6"/>
              <path d="M9 17H4v5"/>
            </svg>
          </span>
          <span id="updated" data-localized-text>—</span>
        </p>
      </div>
      <div id="current-scroll" role="region" tabindex="0" data-i18n-aria-label="per-request-speeds">
        <div class="message message-error" id="error" data-testid="error" role="alert" data-localized-text hidden></div>
        <div class="messages" id="warnings"></div>
        <p class="loading" id="loading" data-testid="loading" role="status" aria-live="polite" data-localized-text><span data-i18n="reading-conversation"></span></p>
        <ol class="records" id="records" data-i18n-aria-label="per-request-speeds"></ol>
        <div class="empty" id="empty" data-testid="empty" hidden>
          <span class="empty-icon" aria-hidden="true">🚀</span>
          <p class="empty-text" id="empty-text" data-localized-text></p>
        </div>
      </div>
    </section>
  </main>

  <div class="settings-backdrop" id="settings-dialog" data-testid="settings-dialog" role="dialog" aria-modal="true" aria-labelledby="settings-heading" hidden>
    <div class="settings-sheet">
      <div class="settings-head">
        <h2 class="settings-title" id="settings-heading" data-i18n="theme-title"></h2>
        <button class="settings-close" id="settings-close" data-testid="settings-close" type="button"
                data-i18n-title="close-dialog" data-i18n-aria-label="close-dialog">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>
        </button>
      </div>
      <div class="settings-body">
        <section class="settings-section" id="settings-style-section" aria-labelledby="settings-heading">
          <div class="settings-bg-card">
            <div class="settings-bg-row">
              <p class="settings-bg-title" data-i18n="settings-bg-image"></p>
              <input id="settings-bg-input" data-testid="settings-bg-input" type="file"
                     accept=".svg,.jpg,.jpeg,.png,.webp,.gif,image/svg+xml,image/jpeg,image/png,image/webp,image/gif" hidden>
              <div class="settings-bg-actions">
                <button class="settings-bg-btn" id="settings-bg-upload" data-testid="settings-bg-upload" type="button"
                        data-i18n-title="settings-bg-upload" data-i18n-aria-label="settings-bg-upload">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M12 16V4m-4 4 4-4 4 4"/>
                    <path d="M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>
                  </svg>
                </button>
                <button class="settings-bg-btn" id="settings-bg-edit" data-testid="settings-bg-edit" type="button"
                        data-i18n-title="settings-bg-edit" data-i18n-aria-label="settings-bg-edit" hidden>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M12 20h9"/>
                    <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>
                  </svg>
                </button>
                <button class="settings-bg-btn" id="settings-bg-reset" data-testid="settings-bg-reset" type="button"
                        data-i18n-title="settings-bg-reset" data-i18n-aria-label="settings-bg-reset" hidden>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M3 12a9 9 0 1 0 3-6.7L3 8"/>
                    <path d="M3 3v5h5"/>
                  </svg>
                </button>
              </div>
            </div>
            <p class="settings-bg-hint" data-i18n="settings-bg-image-hint"></p>
            <p class="settings-bg-error" id="settings-bg-error" role="alert" data-localized-text hidden></p>
          </div>
          <div class="settings-bg-card settings-color-card" id="settings-color-card">
            <div class="settings-bg-row">
              <p class="settings-bg-title" data-i18n="settings-font-color"></p>
              <div class="settings-color-row">
                <div class="settings-color-item">
                  <label class="settings-color-label" for="settings-color-unselected" data-i18n="settings-color-unselected"></label>
                  <input class="settings-color-input" id="settings-color-unselected" data-testid="settings-color-unselected" type="color" value="#6d6d75">
                </div>
                <div class="settings-color-item">
                  <label class="settings-color-label" for="settings-color-selected" data-i18n="settings-color-selected"></label>
                  <input class="settings-color-input" id="settings-color-selected" data-testid="settings-color-selected" type="color" value="#0066e6">
                </div>
                <button class="settings-bg-btn" id="settings-color-reset" data-testid="settings-color-reset" type="button"
                        data-i18n-title="settings-color-reset" data-i18n-aria-label="settings-color-reset" disabled>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M3 12a9 9 0 1 0 3-6.7L3 8"/>
                    <path d="M3 3v5h5"/>
                  </svg>
                </button>
              </div>
            </div>
          </div>
          <div class="settings-bg-card" id="settings-icon-color-card">
            <div class="settings-bg-row">
              <label class="settings-bg-title" for="settings-color-icon" data-i18n="settings-icon-color"></label>
              <div class="settings-bg-actions">
                <input class="settings-color-input" id="settings-color-icon" data-testid="settings-color-icon" type="color" value="#6d6d75">
                <button class="settings-bg-btn" id="settings-color-icon-reset" data-testid="settings-color-icon-reset" type="button"
                        data-i18n-title="settings-color-reset" data-i18n-aria-label="settings-color-reset" hidden>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M3 12a9 9 0 1 0 3-6.7L3 8"/>
                    <path d="M3 3v5h5"/>
                  </svg>
                </button>
              </div>
            </div>
          </div>
          <div class="settings-bg-card" id="settings-record-card-style">
            <div class="settings-bg-row">
              <p class="settings-bg-title" data-i18n="settings-current-card"></p>
              <div class="settings-color-row">
                <div class="settings-color-item">
                  <label class="settings-color-label" for="settings-card-color" data-i18n="settings-card-color"></label>
                  <input class="settings-color-input" id="settings-card-color" data-testid="settings-card-color" type="color" value="#ffffff">
                </div>
                <button class="settings-bg-btn" id="settings-card-reset" data-testid="settings-card-reset" type="button"
                        data-i18n-title="settings-card-reset" data-i18n-aria-label="settings-card-reset" disabled>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M3 12a9 9 0 1 0 3-6.7L3 8"/>
                    <path d="M3 3v5h5"/>
                  </svg>
                </button>
              </div>
            </div>
            <div class="settings-card-opacity-row">
              <label class="settings-color-label" for="settings-card-opacity" data-i18n="settings-card-opacity"></label>
              <input class="settings-card-range" id="settings-card-opacity" data-testid="settings-card-opacity" type="range" min="0" max="100" step="1" value="100">
              <span class="settings-color-value" id="settings-card-opacity-value">100%</span>
            </div>
          </div>
          <div class="settings-bg-card" id="settings-star-twinkle">
            <div class="settings-bg-row">
              <p class="settings-bg-title" data-i18n="settings-star-twinkle"></p>
              <button class="settings-bg-btn" id="settings-star-reset" data-testid="settings-star-reset" type="button"
                      data-i18n-title="settings-star-reset" data-i18n-aria-label="settings-star-reset" disabled>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M3 12a9 9 0 1 0 3-6.7L3 8"/>
                  <path d="M3 3v5h5"/>
                </svg>
              </button>
            </div>
            <div class="settings-star-grid">
              <label class="settings-color-label" for="settings-star-ratio" data-i18n="settings-star-ratio"></label>
              <input class="settings-card-range" id="settings-star-ratio" data-testid="settings-star-ratio" type="range" min="0" max="100" step="10" value="100">
              <span class="settings-color-value" id="settings-star-ratio-value">100%</span>
              <label class="settings-color-label" for="settings-star-speed" data-i18n="settings-star-speed"></label>
              <input class="settings-card-range" id="settings-star-speed" data-testid="settings-star-speed" type="range" min="0" max="2" step="0.1" value="1">
              <span class="settings-color-value" id="settings-star-speed-value">1.0×</span>
            </div>
          </div>
          <div class="settings-bg-card" id="settings-harness-motion">
            <div class="settings-bg-row">
              <p class="settings-bg-title" data-i18n="settings-harness-motion"></p>
              <button class="settings-bg-btn" id="settings-harness-reset" data-testid="settings-harness-reset" type="button"
                      data-i18n-title="settings-harness-reset" data-i18n-aria-label="settings-harness-reset" disabled>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M3 12a9 9 0 1 0 3-6.7L3 8"/>
                  <path d="M3 3v5h5"/>
                </svg>
              </button>
            </div>
            <div class="settings-star-grid">
              <label class="settings-color-label" for="settings-harness-interval" data-i18n="settings-harness-interval"></label>
              <input class="settings-card-range" id="settings-harness-interval" data-testid="settings-harness-interval" type="range" min="0" max="10" step="1" value="5">
              <span class="settings-color-value" id="settings-harness-interval-value">5s</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  </div>

  <div class="bg-editor" id="bg-editor" data-testid="bg-editor" role="dialog" aria-modal="true" data-i18n-aria-label="settings-bg-edit" hidden>
    <div class="bg-editor-bar" id="bg-editor-bar">
      <p class="bg-editor-hint" data-i18n="settings-bg-drag-hint"></p>
      <button class="bg-editor-btn" id="bg-editor-zoom-out" type="button" data-i18n-aria-label="settings-bg-zoom">−</button>
      <span class="bg-editor-zoom" id="bg-editor-zoom-value">100%</span>
      <button class="bg-editor-btn" id="bg-editor-zoom-in" type="button" data-i18n-aria-label="settings-bg-zoom">+</button>
      <button class="bg-editor-btn" id="bg-editor-reset-pos" data-testid="bg-editor-reset-pos" type="button" data-i18n="settings-bg-reset-position"></button>
      <button class="bg-editor-btn" id="bg-editor-cancel" data-testid="bg-editor-cancel" type="button" data-i18n="cancel"></button>
      <button class="bg-editor-btn bg-editor-btn-primary" id="bg-editor-save" data-testid="bg-editor-save" type="button" data-i18n="settings-bg-save"></button>
    </div>
  </div>

  <template id="record-template">
    <li class="record-card" data-testid="record-card">
      <div class="card-top">
        <div class="identity">
          <span class="model-icon" data-testid="harness-icon" role="img">
            <svg width="36" height="36" aria-hidden="true"><use width="100%" height="100%" href="#harness-default"></use></svg>
          </span>
          <div class="model-line">
            <h2 class="model" data-testid="model"></h2>
            <span class="badge" data-testid="subagent-badge" data-i18n-title="subagent" data-i18n-aria-label="subagent" hidden>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <circle cx="6" cy="6" r="2.5"/>
                <circle cx="18" cy="8" r="2.5"/>
                <circle cx="6" cy="18" r="2.5"/>
                <path d="M6 8.5v7M18 10.5c0 4-6 3.5-12 5"/>
              </svg>
            </span>
            <span class="badge badge-proxy" data-testid="proxy-badge" data-i18n-title="proxy" data-i18n-aria-label="proxy" hidden>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/>
              </svg>
            </span>
          </div>
          <time class="timestamp" data-testid="timestamp"></time>
        </div>
        <div class="speed">
          <svg class="rocket" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15l-3-3c1.3-5 5.2-9 12-9 0 6.8-4 10.7-9 12Z"/><circle cx="16" cy="8" r="1.5"/><path d="m9 12-5-1 4-4 4 1m0 7 1 5 4-4-1-4M8 16c-3-1-5 1-5 5 4 0 6-2 5-5Z"/></svg>
          <span class="speed-value" data-testid="speed-value"></span>
          <span class="speed-unit">tokens/s</span>
        </div>
      </div>
      <dl class="metrics">
        <div class="metric output">
          <dt class="metric-icon" data-i18n-title="output" data-i18n-aria-label="output">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M12 15V3m-4 4 4-4 4 4"/>
              <path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>
            </svg>
          </dt>
          <dd class="metric-value-line"><span class="metric-value" data-testid="output-value"></span><span class="metric-unit">tokens</span></dd>
        </div>
        <div class="metric ttft" data-testid="ttft">
          <dt class="metric-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z"/></svg>
          </dt>
          <dd class="metric-value-line"><span class="metric-value" data-testid="ttft-value"></span><span class="metric-unit" data-testid="ttft-unit" hidden><span data-i18n="seconds-unit"></span></span></dd>
        </div>
        <div class="metric duration">
          <dt class="metric-icon" data-i18n-title="duration" data-i18n-aria-label="duration">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M6 2h12M6 22h12"/>
              <path d="M8 2v4l4 4 4-4V2M8 22v-4l4-4 4 4v4"/>
            </svg>
          </dt>
          <dd class="metric-value-line"><span class="metric-value" data-testid="duration-value"></span><span class="metric-unit"><span data-i18n="seconds-unit"></span></span></dd>
        </div>
        <div class="metric cache">
          <dt class="metric-icon" data-i18n-title="cache-hit" data-i18n-aria-label="cache-hit">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M3 5a9 3 0 1 0 18 0a9 3 0 1 0-18 0"/>
              <path d="M3 5v14a9 3 0 0 0 18 0V5"/>
              <path d="M3 12a9 3 0 0 0 18 0"/>
            </svg>
          </dt>
          <dd class="metric-value-line"><span class="metric-value" data-testid="cache-value"></span></dd>
        </div>
      </dl>
    </li>
  </template>

</body>
</html>
`;
