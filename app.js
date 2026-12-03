/* 独享朋友圈 (SoloMoments) — 静奢天光自动配色引擎 + 光学石英液态玻璃 + 自定义字体工坊 */
(function () {
  "use strict";

  const DB_NAME = "SoloMomentsLocalDB";
  const DB_VERSION = 1;
  const MONTHS_UPPER = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

  // 9 组清透大师色盘（首位为 #01 HAOQI 雾蓝百叶阳光动态着色器旗舰色盘）
  const MASTER_PALETTES = [
    {
      id: "haoqi-mist",
      name: "雾蓝百叶",
      period: "百叶晴光",
      aura1: "#88A8D9",
      aura2: "#3080D8",
      accent: "#1e56a0",
      canvasLight: "#BFDDF0",
      canvasDark: "#0c1421"
    },
    {
      id: "lapis-dusk",
      name: "暮海群青",
      period: "蓝调时刻",
      aura1: "#4a66b8",
      aura2: "#b8a4e3",
      accent: "#284070",
      canvasLight: "#f8f9fd",
      canvasDark: "#0b0e15"
    },
    {
      id: "ru-celadon",
      name: "天青汝窑",
      period: "破晓晨雾",
      aura1: "#5296a5",
      aura2: "#a8dec9",
      accent: "#335568",
      canvasLight: "#f7fbfb",
      canvasDark: "#0a0f12"
    },
    {
      id: "venetian-salt",
      name: "晴空海盐",
      period: "午前晴光",
      aura1: "#4d86c6",
      aura2: "#8ed2e6",
      accent: "#294f78",
      canvasLight: "#f7fafd",
      canvasDark: "#0a0e14"
    },
    {
      id: "xuan-indigo",
      name: "宣纸花青",
      period: "午后书房",
      aura1: "#4e6e9e",
      aura2: "#e2c9a6",
      accent: "#2d4461",
      canvasLight: "#fbf9f5",
      canvasDark: "#0e0f12"
    },
    {
      id: "nordic-fjord",
      name: "北欧峡湾",
      period: "清冷海风",
      aura1: "#487e96",
      aura2: "#9ab8e8",
      accent: "#2c4757",
      canvasLight: "#f7f9fc",
      canvasDark: "#090d11"
    },
    {
      id: "water-lilies",
      name: "莫奈睡莲",
      period: "微醺暮色",
      aura1: "#746ab8",
      aura2: "#ddaed3",
      accent: "#424a75",
      canvasLight: "#faf8fd",
      canvasDark: "#0c0c14"
    },
    {
      id: "cypress-mist",
      name: "松烟墨翠",
      period: "雨后山庭",
      aura1: "#478778",
      aura2: "#a3d9be",
      accent: "#2d4d44",
      canvasLight: "#f7fbf9",
      canvasDark: "#090e0d"
    },
    {
      id: "titanium-ice",
      name: "钛金冷银",
      period: "极简静物",
      aura1: "#6d7b94",
      aura2: "#b5c7e3",
      accent: "#3a404a",
      canvasLight: "#f8f9fc",
      canvasDark: "#0b0c0e"
    }
  ];

  const CJK_FONTS = [
    {
      id: "apple-sans",
      name: "苹果原生黑体",
      sample: "克制干净 · 现代阅读",
      stack: '-apple-system, BlinkMacSystemFont, "PingFang SC", "Noto Sans SC", "HarmonyOS Sans SC", sans-serif'
    },
    {
      id: "editorial-serif",
      name: "书卷雅宋",
      sample: "人文衬线 · 刊物呼吸感",
      stack: '"STSongti-SC-Regular", "Songti SC", "Noto Serif SC", "Source Han Serif SC", serif'
    },
    {
      id: "warm-kai",
      name: "温润楷体",
      sample: "手写笔意 · 私人书信",
      stack: '"STKaitiSC-Regular", "Kaiti SC", "STKaiti", "LXGW WenKai TC", "KaiTi", serif'
    },
    {
      id: "custom-uploaded",
      name: "自导入字体",
      sample: "导入本地 .ttf / .otf",
      stack: '"UserUploadedFont", -apple-system, "PingFang SC", sans-serif'
    }
  ];

  const LATIN_FONTS = [
    { id: "times", name: "Times New Roman", stack: '"TimesEditorial"' },
    { id: "sf-sans", name: "SF 无衬线", stack: '-apple-system, BlinkMacSystemFont, "Helvetica Neue"' },
    { id: "mono", name: "Mono 等宽", stack: 'ui-monospace, "SF Mono", Menlo, monospace' }
  ];

  const WEATHER_LIST = ["晴空", "微云", "听雨", "海风", "初雪", "晚风"];
  const MOOD_LIST = ["单曲循环", "深夜独处", "放空片刻", "散步吹风", "读完一章", "小确幸"];

  const ICONS = {
    search: `<svg class="ico" viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.8"/><line x1="19.5" y1="19.5" x2="16" y2="16"/></svg>`,
    shuffle: `<svg class="ico" viewBox="0 0 24 24"><polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/><line x1="4" y1="4" x2="9" y2="9"/></svg>`,
    plus: `<svg class="ico" style="width:20px;height:20px;stroke-width:2" viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
    more: `<svg class="ico" style="width:16px;height:16px" viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.4" fill="currentColor"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/><circle cx="19" cy="12" r="1.4" fill="currentColor"/></svg>`,
    heart: `<svg class="ico" style="width:15.5px;height:15.5px" viewBox="0 0 24 24"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`,
    heartFill: `<svg class="ico" style="width:15.5px;height:15.5px;fill:currentColor;stroke:none" viewBox="0 0 24 24"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`,
    bubble: `<svg class="ico" style="width:15px;height:15px" viewBox="0 0 24 24"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>`,
    arrowUpRight: `<svg class="ico" style="width:14px;height:14px" viewBox="0 0 24 24"><line x1="7" y1="17" x2="17" y2="7"/><polyline points="7 7 17 7 17 17"/></svg>`,
    feedTab: `<svg class="ico" style="width:16px;height:16px" viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="3.5"/><line x1="8" y1="9" x2="16" y2="9"/><line x1="8" y1="14" x2="13" y2="14"/></svg>`,
    discTab: `<svg class="ico" style="width:16px;height:16px" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.8"/><circle cx="12" cy="12" r="2.3"/></svg>`,
    sliderTab: `<svg class="ico" style="width:16px;height:16px" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
    music: `<svg class="ico" style="width:18px;height:18px" viewBox="0 0 24 24"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`
  };

  // 根据一天中真实时刻挑选对应的天光大师色盘
  function findPaletteById(id) {
    return MASTER_PALETTES.find((p) => p.id === id) || MASTER_PALETTES[0];
  }

  function pickCircadianPalette() {
    const h = new Date().getHours();
    if (h >= 5 && h < 9) return findPaletteById("ru-celadon");     // 破晓 · 天青汝窑
    if (h >= 9 && h < 14) return findPaletteById("haoqi-mist");    // 午前 · 雾蓝百叶
    if (h >= 14 && h < 17) return findPaletteById("xuan-indigo");  // 午后 · 宣纸花青
    if (h >= 17 && h < 20) return findPaletteById("lapis-dusk");   // 傍晚 · 暮海群青
    if (h >= 20 && h < 23) return findPaletteById("water-lilies"); // 夜读 · 莫奈睡莲
    return findPaletteById("nordic-fjord");                        // 子夜 · 北欧峡湾
  }

  function loadAppearance() {
    try {
      const saved = JSON.parse(localStorage.getItem("solomoments.appearance_v4") || "{}");
      const migratedHaoqi = localStorage.getItem("solomoments.haoqiDefaultV1") === "1";
      if (!migratedHaoqi) {
        localStorage.setItem("solomoments.haoqiDefaultV1", "1");
        const upgraded = {
          themeMode: saved.themeMode || "light",
          autoColorMode: "manual",
          paletteId: "haoqi-mist",
          customAura1: saved.customAura1 || "#88A8D9",
          customAura2: saved.customAura2 || "#3080D8",
          useCustomHex: false,
          auraStrength: typeof saved.auraStrength === "number" ? saved.auraStrength : 0.22,
          glassOpacity: typeof saved.glassOpacity === "number" ? saved.glassOpacity : 0.74,
          cjkFontId: saved.cjkFontId || "apple-sans",
          latinFontId: saved.latinFontId || "times",
          fontSize: typeof saved.fontSize === "number" ? saved.fontSize : 15.2,
          customFontName: saved.customFontName || ""
        };
        localStorage.setItem("solomoments.appearance_v4", JSON.stringify(upgraded));
        return upgraded;
      }

      const autoMode = saved.autoColorMode || "manual"; // circadian | shuffle | manual
      let palette = MASTER_PALETTES.find((p) => p.id === saved.paletteId) || findPaletteById("haoqi-mist");

      if (autoMode === "circadian") {
        palette = pickCircadianPalette();
      } else if (autoMode === "shuffle" && !window.__smShuffledOnce) {
        window.__smShuffledOnce = true;
        const others = MASTER_PALETTES.filter((p) => p.id !== saved.paletteId);
        palette = others[Math.floor(Math.random() * others.length)] || MASTER_PALETTES[0];
      }

      return {
        themeMode: saved.themeMode || "light",
        autoColorMode: autoMode,
        paletteId: palette.id,
        customAura1: saved.customAura1 || palette.aura1,
        customAura2: saved.customAura2 || palette.aura2,
        useCustomHex: Boolean(saved.useCustomHex),
        auraStrength: typeof saved.auraStrength === "number" ? saved.auraStrength : 0.22,
        glassOpacity: typeof saved.glassOpacity === "number" ? saved.glassOpacity : 0.74,
        cjkFontId: saved.cjkFontId || "apple-sans",
        latinFontId: saved.latinFontId || "times",
        fontSize: typeof saved.fontSize === "number" ? saved.fontSize : 15.2,
        customFontName: saved.customFontName || ""
      };
    } catch (_) {
      const p = findPaletteById("haoqi-mist");
      return {
        themeMode: "light",
        autoColorMode: "manual",
        paletteId: p.id,
        customAura1: p.aura1,
        customAura2: p.aura2,
        useCustomHex: false,
        auraStrength: 0.22,
        glassOpacity: 0.74,
        cjkFontId: "apple-sans",
        latinFontId: "times",
        fontSize: 15.2,
        customFontName: ""
      };
    }
  }

  function loadBackupMeta() {
    try {
      const raw = JSON.parse(localStorage.getItem("solomoments.backupMeta_v1") || "null");
      return {
        lastBackupAt: (raw && raw.lastBackupAt) || "",
        unbackedCount: (raw && typeof raw.unbackedCount === "number") ? raw.unbackedCount : 0
      };
    } catch (_) {
      return { lastBackupAt: "", unbackedCount: 0 };
    }
  }

  function saveBackupMeta(meta) {
    localStorage.setItem("solomoments.backupMeta_v1", JSON.stringify(meta));
  }

  const state = {
    tab: "feed",
    heroCollapsed: localStorage.getItem("solomoments.heroCollapsed") === "1",
    appearance: loadAppearance(),
    backupMeta: loadBackupMeta(),
    lockEnabled: localStorage.getItem("solomoments.lockEnabled") === "1",
    secureScreenEnabled: localStorage.getItem("solomoments.secureScreen") !== "0",
    isUnlocked: localStorage.getItem("solomoments.lockEnabled") !== "1",
    hasPasskey: Boolean(localStorage.getItem("solomoments.passkeyCredId")),
    hasPinCode: Boolean(localStorage.getItem("solomoments.lockPin")),
    showPinSetupModal: false,
    showPinUnlockInput: false,
    showGuideModal: false,
    restoreMode: "merge",
    showSearchDrawer: false,
    searchQuery: "",
    feedFilter: "all",
    vinylFilter: "all",
    showOtdSheet: false,
    actionSheetMomentId: null,
    openCommentForId: null,
    commentDraftText: "",
    activeAudioId: null,
    audioProgress: 0,
    profile: {
      nickname: "林屿",
      signature: "不看别人，也不被看，只把日子留给自己。",
      avatarDataUrl: "",
      coverDataUrl: "",
      recentLocations: [
        "周五傍晚的地铁 2 号线",
        "刚洗完澡的沙发上",
        "深夜书桌前",
        "海边步道"
      ]
    },
    moments: [],
    showCompose: false,
    composeDraft: null,
    isParsingLink: false,
    isRecordingVoice: false,
    recordingSeconds: 0,
    snapshotCardModal: null,
    randomWalkMomentId: null,
    vinylMomentModalId: null,
    lightboxImageSrc: null,
    toastText: ""
  };

  // URL 参数支持（供多色盘效果截图）
  const params = new URLSearchParams(window.location.search);
  if (params.get("tab")) state.tab = params.get("tab");
  if (params.get("theme")) state.appearance.themeMode = params.get("theme");
  if (params.get("palette")) {
    const found = MASTER_PALETTES.find((p) => p.id === params.get("palette"));
    if (found) {
      state.appearance.paletteId = found.id;
      state.appearance.useCustomHex = false;
    }
  }
  if (params.get("cjk")) state.appearance.cjkFontId = params.get("cjk");
  if (params.get("hero") === "0") state.heroCollapsed = true;
  if (params.get("hero") === "1") state.heroCollapsed = false;
  const isGlassRefractionDemo = params.get("glassDemo") === "1";

  let dbInstance = null;
  let currentAudio = null;
  let mediaRecorder = null;
  let recordedChunks = [];
  let recordTimer = null;

  function hexToRgb(hex) {
    const clean = String(hex || "#4a6499").replace("#", "");
    const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
    const num = parseInt(full, 16) || 0x4a6499;
    return `${(num >> 16) & 255}, ${(num >> 8) & 255}, ${num & 255}`;
  }

  function currentPaletteObj() {
    return MASTER_PALETTES.find((p) => p.id === state.appearance.paletteId) || MASTER_PALETTES[0];
  }

  function saveAppearance() {
    localStorage.setItem("solomoments.appearance_v4", JSON.stringify(state.appearance));
  }

  function applyAppearanceVariables() {
    const ap = state.appearance;
    let effective = ap.themeMode;
    if (effective === "system") {
      effective = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    }
    const pal = currentPaletteObj();
    const a1 = ap.useCustomHex ? ap.customAura1 : pal.aura1;
    const a2 = ap.useCustomHex ? ap.customAura2 : pal.aura2;
    const accent = ap.useCustomHex ? ap.customAura1 : pal.accent;
    const canvas = effective === "dark" ? pal.canvasDark : pal.canvasLight;

    const root = document.documentElement;
    if (window.navigator.standalone || (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches)) {
      root.classList.add("ios-standalone");
    }
    root.setAttribute("data-theme", effective);
    root.style.setProperty("--canvas-bg", canvas);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute("content", canvas);
    root.style.setProperty("--aura-1-rgb", hexToRgb(a1));
    root.style.setProperty("--aura-2-rgb", hexToRgb(a2));
    root.style.setProperty("--accent-ink", accent);
    root.style.setProperty("--accent-rgb", hexToRgb(accent));
    root.style.setProperty("--aura-strength", String(ap.auraStrength));
    root.style.setProperty("--glass-opacity", String(ap.glassOpacity));
    root.style.setProperty("--body-size", ap.fontSize + "px");

    const cjkObj = CJK_FONTS.find((f) => f.id === ap.cjkFontId) || CJK_FONTS[0];
    const latObj = LATIN_FONTS.find((f) => f.id === ap.latinFontId) || LATIN_FONTS[0];
    root.style.setProperty("--cjk-stack", cjkObj.stack);
    root.style.setProperty("--latin-stack", latObj.stack);

    if (window.AndroidBridge && window.AndroidBridge.syncStatusBarTheme) {
      try {
        window.AndroidBridge.syncStatusBarTheme(effective === "dark");
      } catch (_) {}
    }
  }

  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
    if (state.appearance.themeMode === "system") applyAppearanceVariables();
  });

  // MARK: - IndexedDB

  function openDB() {
    return new Promise((resolve, reject) => {
      if (dbInstance) return resolve(dbInstance);
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains("kv")) db.createObjectStore("kv");
      };
      req.onsuccess = (e) => {
        dbInstance = e.target.result;
        resolve(dbInstance);
      };
      req.onerror = () => reject(req.error);
    });
  }

  async function dbGet(key) {
    try {
      const db = await openDB();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction("kv", "readonly");
        const req = tx.objectStore("kv").get(key);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
    } catch (_) {
      return null;
    }
  }

  async function dbSet(key, val) {
    try {
      const db = await openDB();
      await new Promise((resolve, reject) => {
        const tx = db.transaction("kv", "readwrite");
        tx.objectStore("kv").put(val, key);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch (_) {}
  }

  async function persistAll() {
    await dbSet("moments", state.moments);
    await dbSet("profile", state.profile);
  }

  function markDirtyForBackup(delta = 1) {
    state.backupMeta.unbackedCount = Math.max(0, (state.backupMeta.unbackedCount || 0) + delta);
    saveBackupMeta(state.backupMeta);
  }

  function markBackupSuccess() {
    state.backupMeta.lastBackupAt = new Date().toISOString();
    state.backupMeta.unbackedCount = 0;
    saveBackupMeta(state.backupMeta);
  }

  function formatBackupTime(iso) {
    if (!iso) return "尚未导出备份";
    const d = new Date(iso);
    if (isNaN(d.getTime())) return "尚未导出备份";
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  async function performBackupExport(preferDirectDownload = false) {
    const nowIso = new Date().toISOString();
    const payload = JSON.stringify({
      appName: "SoloMoments",
      schemaVersion: 1,
      exportedAt: nowIso,
      appearance: state.appearance,
      profile: state.profile,
      moments: state.moments
    }, null, 2);
    const pad = (n) => String(n).padStart(2, "0");
    const d = new Date(nowIso);
    const stamp = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}_${pad(d.getHours())}${pad(d.getMinutes())}`;
    const fileName = `独享朋友圈备份_${stamp}.json`;

    if (window.AndroidBridge && window.AndroidBridge.saveBackupJson) {
      window.AndroidBridge.saveBackupJson(fileName, payload);
      return;
    }

    const blob = new Blob([payload], { type: "application/json" });
    if (!preferDirectDownload && typeof File === "function" && navigator.share && navigator.canShare) {
      try {
        const backupFile = new File([blob], fileName, { type: "application/json" });
        if (navigator.canShare({ files: [backupFile] })) {
          await navigator.share({
            files: [backupFile],
            title: "独享朋友圈备份包"
          });
          markBackupSuccess();
          render();
          showToast("备份已调起保存（选“存储到文件”可直存 iCloud 云盘）");
          return;
        }
      } catch (err) {
        if (err && err.name === "AbortError") {
          return;
        }
      }
    }

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 3000);
    markBackupSuccess();
    render();
    showToast("已导出完整备份包 (.json)");
  }

  function bytesToBase64Url(bytes) {
    let bin = "";
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
  }

  function base64UrlToBytes(str) {
    const b64 = String(str || "").replace(/-/g, "+").replace(/_/g, "/");
    const padded = b64 + "===".slice((b64.length + 3) % 4);
    const bin = atob(padded);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function canUseWebAuthnPlatform() {
    return Boolean(
      window.isSecureContext &&
      window.PublicKeyCredential &&
      navigator.credentials &&
      typeof navigator.credentials.create === "function"
    );
  }

  async function registerWebAuthnPasskey() {
    if (!canUseWebAuthnPlatform()) return false;
    try {
      const challenge = crypto.getRandomValues(new Uint8Array(32));
      const userId = crypto.getRandomValues(new Uint8Array(16));
      const cred = await navigator.credentials.create({
        publicKey: {
          challenge,
          rp: { name: "独享朋友圈" },
          user: {
            id: userId,
            name: state.profile.nickname || "SoloMoments",
            displayName: state.profile.nickname || "独享朋友圈"
          },
          pubKeyCredParams: [
            { type: "public-key", alg: -7 },
            { type: "public-key", alg: -257 }
          ],
          authenticatorSelection: {
            authenticatorAttachment: "platform",
            userVerification: "required",
            residentKey: "preferred"
          },
          timeout: 60000
        }
      });
      if (cred && cred.rawId) {
        localStorage.setItem("solomoments.passkeyCredId", bytesToBase64Url(new Uint8Array(cred.rawId)));
        state.hasPasskey = true;
        return true;
      }
    } catch (_) {}
    return false;
  }

  async function verifyWebAuthnPasskey() {
    if (!canUseWebAuthnPlatform()) return false;
    try {
      const challenge = crypto.getRandomValues(new Uint8Array(32));
      const credIdStr = localStorage.getItem("solomoments.passkeyCredId");
      const pubOpts = {
        challenge,
        userVerification: "required",
        timeout: 60000
      };
      if (credIdStr) {
        pubOpts.allowCredentials = [{ type: "public-key", id: base64UrlToBytes(credIdStr) }];
      }
      const assertion = await navigator.credentials.get({ publicKey: pubOpts });
      return Boolean(assertion);
    } catch (_) {
      return false;
    }
  }

  let lastBackgroundedAt = 0;
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      lastBackgroundedAt = Date.now();
      if (state.secureScreenEnabled) {
        document.body.classList.add("privacy-curtain-active");
      }
    } else {
      document.body.classList.remove("privacy-curtain-active");
      if (state.lockEnabled && lastBackgroundedAt > 0 && Date.now() - lastBackgroundedAt > 20000) {
        state.isUnlocked = false;
        state.showPinUnlockInput = false;
        render();
      }
    }
  });

  async function registerCustomFontDataUrl(dataUrl, fontLabel) {
    try {
      const face = new FontFace("UserUploadedFont", `url(${dataUrl})`);
      await face.load();
      document.fonts.add(face);
      state.appearance.customFontName = fontLabel;
      state.appearance.cjkFontId = "custom-uploaded";
      saveAppearance();
      await dbSet("customFontDataUrl", { dataUrl, fontLabel });
      render();
      showToast(`已切换至字体：${fontLabel}`);
    } catch (_) {
      showToast("字体解析失败，请选择有效 .ttf / .otf 文件");
    }
  }

  // MARK: - 摄影级胶片感初始演示动态

  function createSeedMoments() {
    const now = Date.now();
    const day = 86400 * 1000;
    const oneYearAgo = new Date(now);
    oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
    const fourMonthsAgo = new Date(now - 112 * day);
    const twelveDaysAgo = new Date(now - 12 * day);

    return [
      {
        id: "seed-1",
        createdAt: fourMonthsAgo.toISOString(),
        text: "下班出地铁刚好赶上蓝调时刻的晚风，耳机里随机到这首老歌，站在天桥上安静听完了整首。",
        mediaItems: [],
        voiceNote: {
          id: "v-1",
          durationSeconds: 14,
          dataUrl: "",
          waveform: [0.22, 0.48, 0.82, 0.56, 0.94, 0.62, 0.30, 0.52, 0.88, 0.72, 0.38, 0.66, 0.78, 0.44, 0.28, 0.60, 0.70, 0.34, 0.46, 0.25]
        },
        sharedLink: {
          id: "card-1",
          platform: "appleMusic",
          originalURL: "https://music.apple.com/cn/new",
          deepLinkURL: "music://",
          title: "晴天",
          subtitle: "周杰伦 · 叶惠美",
          coverDataUrl: "img/cover_blue_hour.jpg",
          previewAudioURL: "",
          snapshotText: "傍晚 18:40 天桥上的海风与深蓝色天际线。",
          snapshotImages: ["img/cover_blue_hour.jpg"],
          savedAt: fourMonthsAgo.toISOString()
        },
        locationText: "周五傍晚的地铁 2 号线",
        weather: "海风",
        mood: "单曲循环",
        likes: [{ id: "l-1", createdAt: fourMonthsAgo.toISOString() }],
        comments: [
          {
            id: "c-1",
            createdAt: new Date(now - 3600 * 4000).toISOString(),
            content: "入冬之后再翻回来听这首，居然已经过去 3 个多月了。"
          }
        ],
        isPinned: true,
        isSeedDemo: true
      },
      {
        id: "seed-2",
        createdAt: twelveDaysAgo.toISOString(),
        text: "存一篇深夜一人食做法，怕以后原帖被删找不到了，把配料步骤直接留在本地快照里。",
        mediaItems: [{ id: "m-2", kind: "image", dataUrl: "img/still_ceramic.jpg" }],
        voiceNote: null,
        sharedLink: {
          id: "card-2",
          platform: "xiaohongshu",
          originalURL: "https://www.xiaohongshu.com",
          deepLinkURL: "xhsdiscover://home",
          title: "海盐黄油菌菇乌冬面",
          subtitle: "小红书 · 已存离线快照",
          coverDataUrl: "img/still_ceramic.jpg",
          previewAudioURL: "",
          snapshotText: "1. 口蘑与蟹味菇切片，15g 黄油小火煎至边缘微焦。\n2. 淋一勺生抽与现磨海盐黑胡椒翻匀。\n3. 拌入煮熟的乌冬面，起锅配一颗溏心蛋。",
          snapshotImages: ["img/still_ceramic.jpg"],
          savedAt: twelveDaysAgo.toISOString()
        },
        locationText: "深夜书桌前",
        weather: "晚风",
        mood: "深夜独处",
        likes: [],
        comments: [],
        isPinned: false,
        isSeedDemo: true
      },
      {
        id: "seed-3",
        createdAt: new Date(now - 46 * day).toISOString(),
        text: "夜跑 5 公里回来洗完澡，循环这首歌把书架重新理了一遍。",
        mediaItems: [],
        voiceNote: null,
        sharedLink: {
          id: "card-3",
          platform: "neteaseMusic",
          originalURL: "https://music.163.com",
          deepLinkURL: "orpheus://",
          title: "想去海边",
          subtitle: "夏日入侵企画 · 网易云音乐",
          coverDataUrl: "img/cover_fjord.jpg",
          previewAudioURL: "",
          snapshotText: "",
          snapshotImages: ["img/cover_fjord.jpg"],
          savedAt: new Date(now - 46 * day).toISOString()
        },
        locationText: "刚洗完澡的沙发上",
        weather: "",
        mood: "小确幸",
        likes: [],
        comments: [],
        isPinned: false,
        isSeedDemo: true
      },
      {
        id: "seed-otd",
        createdAt: oneYearAgo.toISOString(),
        text: "给自己开了这个不用分组、不用纠结措辞的角落。以后开心的、不想发出去营业的瞬间都放这儿。",
        mediaItems: [],
        voiceNote: null,
        sharedLink: null,
        locationText: "海边步道",
        weather: "晴空",
        mood: "",
        likes: [{ id: "l-otd", createdAt: oneYearAgo.toISOString() }],
        comments: [
          {
            id: "c-otd",
            createdAt: new Date(now - 180 * day).toISOString(),
            content: "半年后再翻回来，没有观众的感觉真的自在很多。"
          }
        ],
        isPinned: false,
        isSeedDemo: true
      }
    ];
  }

  // MARK: - 日期与时间差算法

  function startOfLocalDay(d) {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  }

  function computeTimeSpanBadge(momentIso, commentIso) {
    const mDate = new Date(momentIso);
    const cDate = new Date(commentIso);
    const diffSec = (cDate.getTime() - mDate.getTime()) / 1000;
    if (diffSec <= 120) return "刚发完";

    const sDay = startOfLocalDay(mDate);
    const eDay = startOfLocalDay(cDate);
    const dayDiff = Math.round((eDay.getTime() - sDay.getTime()) / 86400000);
    if (dayDiff <= 0) {
      const hrs = Math.floor(diffSec / 3600);
      return hrs >= 1 ? `${hrs} 小时后的我` : "当时的我";
    }

    let years = eDay.getFullYear() - sDay.getFullYear();
    let months = eDay.getMonth() - sDay.getMonth();
    let days = eDay.getDate() - sDay.getDate();
    if (days < 0) {
      months -= 1;
      days += new Date(eDay.getFullYear(), eDay.getMonth(), 0).getDate();
    }
    if (months < 0) {
      years -= 1;
      months += 12;
    }

    if (years > 0) return months > 0 ? `${years} 年 ${months} 个月后的我` : `${years} 年后的我`;
    if (months > 0) return days > 0 && months < 6 ? `${months} 个月零 ${days} 天后的我` : `${months} 个月后的我`;
    return `${dayDiff} 天后的我`;
  }

  function formatShortDate(iso) {
    const d = new Date(iso);
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`;
  }

  function sortMoments(list) {
    return [...list].sort((a, b) => {
      if (Boolean(a.isPinned) !== Boolean(b.isPinned)) return a.isPinned ? -1 : 1;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getOnThisDayMoments() {
    const now = new Date();
    return state.moments.filter((m) => {
      const d = new Date(m.createdAt);
      return d.getFullYear() < now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate();
    });
  }

  function showToast(msg) {
    state.toastText = msg;
    render();
    setTimeout(() => {
      if (state.toastText === msg) {
        state.toastText = "";
        render();
      }
    }, 2200);
  }

  // MARK: - 静奢手记卡片渲染

  function renderMomentCard(m) {
    const d = new Date(m.createdAt);
    const pad = (n) => String(n).padStart(2, "0");
    const dayNum = pad(d.getDate());
    const monCaps = `${MONTHS_UPPER[d.getMonth()]} ${d.getFullYear()}`;
    const wk = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"][d.getDay()];
    const clockStr = `${wk} ${pad(d.getHours())}:${pad(d.getMinutes())}${m.isPinned ? " · 置顶" : ""}`;

    let galleryHtml = "";
    if (m.mediaItems && m.mediaItems.length > 0) {
      const cnt = m.mediaItems.length;
      const cls = cnt === 1 ? "single" : (cnt === 2 || cnt === 4 ? "grid-2" : "grid-3");
      galleryHtml = `<div class="gallery-frame ${cls}">` +
        m.mediaItems.map((it) =>
          it.kind === "video"
            ? `<div class="gallery-item"><video src="${it.dataUrl}" controls playsinline></video></div>`
            : `<div class="gallery-item" data-action="lightbox" data-src="${it.dataUrl}"><img src="${it.dataUrl}" alt="" /></div>`
        ).join("") +
        `</div>`;
    }

    let voiceHtml = "";
    if (m.voiceNote) {
      const vid = "voice-" + m.voiceNote.id;
      const active = state.activeAudioId === vid;
      const bars = m.voiceNote.waveform || [0.3, 0.6, 0.85, 0.55, 0.7, 0.42, 0.65, 0.4, 0.75, 0.5];
      const sec = Math.max(1, Math.round(m.voiceNote.durationSeconds));
      const mmss = `0:${String(sec).padStart(2, "0")}`;
      voiceHtml = `
        <div class="acoustic-capsule" data-action="play-voice" data-mid="${esc(m.id)}">
          <div class="acoustic-play">${active ? "❚❚" : "▶"}</div>
          <div class="needle-wave">
            ${bars.map((v, idx) => {
              const ratio = idx / Math.max(1, bars.length - 1);
              return `<span class="needle ${active && ratio <= state.audioProgress ? "played" : ""}" style="height:${Math.max(3, Math.round(v * 17))}px"></span>`;
            }).join("")}
          </div>
          <span class="times-num" style="font-size:12px;color:var(--ink-2)">${mmss}</span>
        </div>
      `;
    }

    let platterHtml = "";
    if (m.sharedLink) {
      const c = m.sharedLink;
      const coverNode = c.coverDataUrl ? `<img src="${c.coverDataUrl}" alt="" />` : ICONS.music;
      const playNode = c.previewAudioURL
        ? `<button class="platter-play-overlay" data-action="play-preview" data-mid="${esc(m.id)}">${state.activeAudioId === "music-" + c.id ? "❚❚" : "▶"}</button>`
        : "";
      platterHtml = `
        <div class="platter-card" data-action="card-click" data-mid="${esc(m.id)}">
          <div class="platter-cover">${coverNode}${playNode}</div>
          <div class="platter-info">
            <div class="platter-title">${esc(c.title)}</div>
            <div class="platter-sub">${esc(c.subtitle)}</div>
          </div>
          <span style="color:var(--ink-3);display:flex">${ICONS.arrowUpRight}</span>
        </div>
      `;
    }

    const tailParts = [m.locationText, m.weather, m.mood].filter((x) => x && String(x).trim());
    const isLiked = m.likes && m.likes.length > 0;
    const isCommenting = state.openCommentForId === m.id;
    const hasComments = m.comments && m.comments.length > 0;

    let marginaliaHtml = "";
    if (hasComments || isCommenting) {
      marginaliaHtml = `
        <div class="marginalia-section">
          ${(m.comments || []).map((c) => {
            const spanText = computeTimeSpanBadge(m.createdAt, c.createdAt);
            return `
              <div class="marginalia-note">
                <div class="marginalia-head">
                  <div>
                    <span class="marginalia-span">— ${esc(spanText)}</span>
                    <span class="times-num" style="font-size:11px;color:var(--ink-3);margin-left:6px">${formatShortDate(c.createdAt)}</span>
                  </div>
                  <button class="marginalia-del" data-action="del-comment" data-mid="${esc(m.id)}" data-cid="${esc(c.id)}">×</button>
                </div>
                <div class="marginalia-text selectable">${esc(c.content)}</div>
              </div>
            `;
          }).join("")}
          ${isCommenting ? `
            <div class="composer-inline">
              <input id="commentInput-${esc(m.id)}" type="text" placeholder="写一句留给此刻的追评…" value="${esc(state.commentDraftText)}" />
              <button class="obsidian-pill-btn" data-action="submit-comment" data-mid="${esc(m.id)}">留存</button>
            </div>
          ` : ""}
        </div>
      `;
    }

    return `
      <article class="moment-sheet-card quartz-glass">
        <div class="entry-dateline">
          <div class="dateline-left">
            <span class="day-numeral">${dayNum}</span>
            <div class="month-stack">
              <span class="month-caps">${monCaps}</span>
              <span class="weekday-clock">${clockStr}</span>
            </div>
          </div>
          <button class="quiet-dots-btn" data-action="open-card-menu" data-mid="${esc(m.id)}">${ICONS.more}</button>
        </div>

        ${m.text ? `<div class="entry-prose selectable">${esc(m.text)}</div>` : ""}
        ${galleryHtml}
        ${voiceHtml}
        ${platterHtml}

        <div class="entry-footnote">
          <div class="footnote-place">${esc(tailParts.join(" · "))}</div>
          <div class="footnote-actions">
            <button class="subtle-act-btn ${isLiked ? "liked" : ""}" data-action="toggle-like" data-mid="${esc(m.id)}">
              ${isLiked ? ICONS.heartFill : ICONS.heart}
            </button>
            <button class="subtle-act-btn" data-action="open-comment" data-mid="${esc(m.id)}">
              ${ICONS.bubble}${hasComments ? `<span class="times-num">${m.comments.length}</span>` : ""}
            </button>
          </div>
        </div>

        ${marginaliaHtml}
      </article>
    `;
  }

  // MARK: - 主页面视图

  function renderFeedView() {
    const pal = currentPaletteObj();
    const otdList = getOnThisDayMoments();
    const now = new Date();
    const kickerStr = `${MONTHS_UPPER[now.getMonth()]} ${now.getFullYear()} · PRIVATE JOURNAL`;

    const avatarNode = state.profile.avatarDataUrl
      ? `<img src="${state.profile.avatarDataUrl}" alt="" />`
      : `<span style="font-size:13px;font-weight:600">${esc(state.profile.nickname.slice(0, 1) || "我")}</span>`;

    const filtered = sortMoments(state.moments).filter((m) => {
      if (state.feedFilter === "music" && !(m.sharedLink && (m.sharedLink.platform === "appleMusic" || m.sharedLink.platform === "neteaseMusic"))) return false;
      if (state.feedFilter === "snapshot" && !(m.sharedLink && m.sharedLink.platform !== "appleMusic" && m.sharedLink.platform !== "neteaseMusic")) return false;
      if (state.feedFilter === "voice" && !m.voiceNote) return false;

      const q = state.searchQuery.trim().toLowerCase();
      if (!q) return true;
      const hay = [
        m.text,
        m.locationText,
        m.sharedLink ? m.sharedLink.title : "",
        m.sharedLink ? m.sharedLink.subtitle : "",
        m.sharedLink ? m.sharedLink.snapshotText : "",
        ...(m.comments || []).map((c) => c.content)
      ].join(" ").toLowerCase();
      return hay.includes(q);
    });

    const modeBadge = state.appearance.useCustomHex ? "自定光晕" : pal.name;

    return `
      <div id="momentsStreamAnchor" class="top-utility-bar">
        <button class="palette-prism-pill quartz-glass" title="轻点切换下一组大师色盘" data-action="cycle-palette">
          <span class="prism-dot"></span>
          <span>${esc(modeBadge)}</span>
        </button>

        <div class="utility-circles">
          <button class="circle-icon-btn quartz-glass" title="随机漫步旧时光" data-action="open-random">${ICONS.shuffle}</button>
          <button class="circle-icon-btn quartz-glass ${state.showSearchDrawer ? "active" : ""}" title="检索与筛选" data-action="toggle-search">${ICONS.search}</button>
          <button class="circle-icon-btn quartz-glass" title="更换头像" data-action="pick-avatar">${avatarNode}</button>
        </div>
      </div>

      ${state.heroCollapsed ? `
        <div class="hero-collapsed-ribbon-row">
          <button class="hero-collapsed-ribbon quartz-glass" data-action="toggle-hero-collapse">
            <span class="hero-ribbon-arrow">↓</span>
            <span>HELLO · 展开首屏 3D 光影扉页</span>
          </button>
        </div>
      ` : ""}

      <header class="editorial-masthead">
        <div class="masthead-kicker">${kickerStr}</div>
        <div class="masthead-name-row">
          <h1 class="masthead-name">${esc(state.profile.nickname)}</h1>
        </div>
        <p class="masthead-sig">${esc(state.profile.signature)}</p>

        ${otdList.length > 0 && !state.showSearchDrawer ? `
          <button class="otd-whisper-btn" data-action="open-otd-sheet">
            <span>那年今日 · 往年留存 <span class="times-num">${otdList.length}</span> 则记忆</span>
            ${ICONS.arrowUpRight}
          </button>
        ` : ""}
      </header>

      ${state.showSearchDrawer ? `
        <div class="search-drawer">
          <div class="search-input-shell quartz-glass">
            <span style="color:var(--ink-3);display:flex">${ICONS.search}</span>
            <input id="feedSearchInput" type="text" placeholder="搜索文字、曲目、地点或追评…" value="${esc(state.searchQuery)}" />
          </div>
          <div class="filter-strip">
            ${[
              { id: "all", label: "全部" },
              { id: "music", label: "音乐" },
              { id: "snapshot", label: "快照" },
              { id: "voice", label: "语音" }
            ].map((f) => `<button class="filter-pill quartz-glass ${state.feedFilter === f.id ? "active" : ""}" data-action="set-filter" data-filter="${f.id}">${f.label}</button>`).join("")}
          </div>
        </div>
      ` : ""}

      <section class="moments-stream">
        ${filtered.length === 0
          ? `<div style="text-align:center;padding:72px 24px;color:var(--ink-2)">轻点下方圆钮，写下第一则私密手记</div>`
          : filtered.map(renderMomentCard).join("")}
      </section>
    `;
  }

  function renderVinylView() {
    const musicList = sortMoments(state.moments).filter((m) => {
      if (!m.sharedLink) return false;
      const p = m.sharedLink.platform;
      if (p !== "appleMusic" && p !== "neteaseMusic") return false;
      if (state.vinylFilter !== "all" && p !== state.vinylFilter) return false;
      return true;
    });

    const featured = musicList[0] || null;

    return `
      <div class="top-utility-bar">
        <button class="palette-prism-pill quartz-glass" data-action="cycle-palette">
          <span class="prism-dot"></span>
          <span>${esc(currentPaletteObj().name)}</span>
        </button>
        <div class="filter-strip">
          <button class="filter-pill quartz-glass ${state.vinylFilter === "all" ? "active" : ""}" data-action="set-vinyl-filter" data-vf="all">全部</button>
          <button class="filter-pill quartz-glass ${state.vinylFilter === "appleMusic" ? "active" : ""}" data-action="set-vinyl-filter" data-vf="appleMusic">Apple Music</button>
          <button class="filter-pill quartz-glass ${state.vinylFilter === "neteaseMusic" ? "active" : ""}" data-action="set-vinyl-filter" data-vf="neteaseMusic">网易云</button>
        </div>
      </div>

      <header class="editorial-masthead" style="padding-bottom:12px">
        <div class="masthead-kicker">SOUNDTRACK ARCHIVE</div>
        <h1 class="masthead-name">私享唱片馆</h1>
        <p class="masthead-sig">共典藏 <span class="times-num">${musicList.length}</span> 首带有生活现场记忆的曲目</p>
      </header>

      ${featured ? `
        <div class="vinyl-featured-hero quartz-glass" data-action="open-vinyl-detail" data-mid="${esc(featured.id)}">
          <div class="hero-vinyl-assembly">
            <div class="hero-disc"></div>
            <div class="hero-sleeve">
              ${featured.sharedLink.coverDataUrl
                ? `<img src="${featured.sharedLink.coverDataUrl}" alt="" />`
                : `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;color:#fff">${ICONS.music}</div>`}
            </div>
          </div>
          <div class="hero-quote-col">
            <div class="hero-tag">Featured Memory · ${formatShortDate(featured.createdAt)}</div>
            <div class="hero-song">${esc(featured.sharedLink.title)}</div>
            <div class="platter-sub">${esc(featured.sharedLink.subtitle)}</div>
            ${featured.text ? `<div class="hero-excerpt">“${esc(featured.text)}”</div>` : ""}
          </div>
        </div>
      ` : ""}

      ${musicList.length === 0 ? `
        <div style="text-align:center;padding:64px 30px;color:var(--ink-2)">分享 Apple Music 或网易云单曲后，唱片封面会自动收入馆藏</div>
      ` : `
        <section class="vinyl-grid">
          ${musicList.map((m) => {
            const c = m.sharedLink;
            return `
              <div class="vinyl-cell quartz-glass" data-action="open-vinyl-detail" data-mid="${esc(m.id)}">
                <div class="cell-stage">
                  <div class="cell-disc"></div>
                  <div class="cell-sleeve">
                    ${c.coverDataUrl ? `<img src="${c.coverDataUrl}" alt="" />` : `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;color:#fff">${ICONS.music}</div>`}
                  </div>
                </div>
                <div class="platter-title">${esc(c.title)}</div>
                <div class="platter-sub">${esc(c.subtitle)}</div>
                <div class="times-num" style="font-size:11px;color:var(--ink-3);margin-top:5px">${formatShortDate(m.createdAt)}</div>
              </div>
            `;
          }).join("")}
        </section>
      `}
    `;
  }

  function renderAtelierView() {
    const ap = state.appearance;
    const totalComments = state.moments.reduce((s, m) => s + (m.comments ? m.comments.length : 0), 0);
    const hasDemo = state.moments.some((m) => m.isSeedDemo);

    return `
      <header class="editorial-masthead" style="padding-top:calc(20px + var(--safe-top))">
        <div class="masthead-kicker">ATELIER & VAULT</div>
        <h1 class="masthead-name">美学与偏好</h1>
        <p class="masthead-sig">自动天光色盘、光学液态玻璃与字体排印工坊</p>
      </header>

      <section class="atelier-stack">
        <!-- 0. 首屏 3D 光影扉页开关 -->
        <div class="atelier-card quartz-glass">
          <div class="atelier-title">首屏 3D 光影扉页（hello · 雾蓝百叶）</div>
          <div class="seg-control" style="grid-template-columns:1fr 1fr">
            <button class="seg-btn ${!state.heroCollapsed ? "active" : ""}" data-action="set-hero-collapse" data-hc="0">展开完整首屏</button>
            <button class="seg-btn ${state.heroCollapsed ? "active" : ""}" data-action="set-hero-collapse" data-hc="1">收起为窄刊头</button>
          </div>
          <div style="font-size:12px;color:var(--ink-2);margin-top:8px;line-height:1.55">
            开启后首页顶部展示半透明折射玻璃 <code>hello</code> 与钴蓝跟随箭头，上滑或点击箭头即可直达下方手记流。
          </div>
        </div>

        <!-- 1. 自动色彩流转引擎与大师色卡 -->
        <div class="atelier-card quartz-glass">
          <div class="atelier-title">自动色彩搭配引擎</div>

          <div class="seg-control">
            <button class="seg-btn ${ap.autoColorMode === "circadian" && !ap.useCustomHex ? "active" : ""}" data-action="set-auto-mode" data-am="circadian">随昼夜天光流转</button>
            <button class="seg-btn ${ap.autoColorMode === "shuffle" && !ap.useCustomHex ? "active" : ""}" data-action="set-auto-mode" data-am="shuffle">每次打开偶遇</button>
            <button class="seg-btn ${ap.autoColorMode === "manual" || ap.useCustomHex ? "active" : ""}" data-action="set-auto-mode" data-am="manual">锁定自选色</button>
          </div>

          <div class="master-palette-grid">
            ${MASTER_PALETTES.map((p) => {
              const active = !ap.useCustomHex && ap.paletteId === p.id;
              return `
                <button class="swatch-tile ${active ? "active" : ""}" data-action="pick-master-palette" data-pid="${p.id}">
                  <span class="dual-stone" style="background:linear-gradient(135deg, ${p.aura1}, ${p.aura2})"></span>
                  <span>${p.name}</span>
                </button>
              `;
            }).join("")}
          </div>

          <div class="custom-wells-row">
            <label class="well-box">
              <span>自定义主光晕</span>
              <input id="aura1Input" type="color" value="${esc(ap.customAura1)}" />
            </label>
            <label class="well-box">
              <span>自定义副光晕</span>
              <input id="aura2Input" type="color" value="${esc(ap.customAura2)}" />
            </label>
          </div>

          <div class="range-block">
            <div class="range-head">
              <span>天光漫射柔和度</span>
              <span class="times-num">${Math.round(ap.auraStrength * 100)}%</span>
            </div>
            <input id="auraStrengthInput" class="fine-range" type="range" min="6" max="42" value="${Math.round(ap.auraStrength * 100)}" />
          </div>

          <div class="range-block">
            <div class="range-head">
              <span>石英玻璃通透度</span>
              <span class="times-num">${Math.round((1 - ap.glassOpacity) * 100)}%</span>
            </div>
            <input id="glassOpacityInput" class="fine-range" type="range" min="48" max="90" value="${Math.round(ap.glassOpacity * 100)}" />
          </div>

          <div style="margin-top:13px" class="seg-control">
            <button class="seg-btn ${ap.themeMode === "system" ? "active" : ""}" data-action="set-theme" data-theme="system">跟随系统</button>
            <button class="seg-btn ${ap.themeMode === "light" ? "active" : ""}" data-action="set-theme" data-theme="light">素瓷浅色</button>
            <button class="seg-btn ${ap.themeMode === "dark" ? "active" : ""}" data-action="set-theme" data-theme="dark">曜石暗夜</button>
          </div>
        </div>

        <!-- 2. 字体与字号工坊 -->
        <div class="atelier-card quartz-glass">
          <div class="atelier-title">中英文字体排印</div>

          <div class="font-grid">
            ${CJK_FONTS.map((f) => `
              <button class="font-tile ${ap.cjkFontId === f.id ? "active" : ""}" data-action="set-cjk-font" data-fid="${f.id}">
                <div style="font-size:13.5px;font-weight:600;font-family:${f.stack}">${f.id === "custom-uploaded" && ap.customFontName ? esc(ap.customFontName) : f.name}</div>
                <div style="font-size:11px;color:var(--ink-2);margin-top:2px">${f.sample}</div>
              </button>
            `).join("")}
          </div>

          <button class="atelier-btn subtle" data-action="upload-custom-font">导入手机里的字体文件 (.ttf / .otf)</button>

          <div style="margin-top:12px" class="seg-control">
            ${LATIN_FONTS.map((lf) => `
              <button class="seg-btn ${ap.latinFontId === lf.id ? "active" : ""}" data-action="set-latin-font" data-lfid="${lf.id}">${lf.name}</button>
            `).join("")}
          </div>

          <div class="range-block">
            <div class="range-head">
              <span>阅读字号</span>
              <span class="times-num">${ap.fontSize}px</span>
            </div>
            <input id="fontSizeInput" class="fine-range" type="range" min="14" max="18" step="0.4" value="${ap.fontSize}" />
          </div>
        </div>

        <!-- 3. 个人资料 -->
        <div class="atelier-card quartz-glass">
          <div class="atelier-title">个人刊头署名</div>
          <div style="display:flex;gap:9px;margin-bottom:4px">
            <input id="setNickname" class="clean-field" value="${esc(state.profile.nickname)}" placeholder="署名" />
            <input id="setSignature" class="clean-field" value="${esc(state.profile.signature)}" placeholder="卷首语" />
          </div>
          <button class="atelier-btn subtle" data-action="save-profile">保存署名设置</button>
        </div>

        <!-- 4. iCloud 云盘与本地备份 -->
        <div class="atelier-card quartz-glass">
          <div class="atelier-title">iCloud 云盘与本地备份（零服务器）</div>
          <div class="kv-line">
            <span>本地馆藏记录</span>
            <span style="color:var(--ink-2)"><span class="times-num">${state.moments.length}</span> 则手记 · <span class="times-num">${totalComments}</span> 条追评</span>
          </div>
          <div class="kv-line">
            <span>上次备份时间</span>
            <span class="times-num" style="color:var(--ink-2);font-size:12.5px">${esc(formatBackupTime(state.backupMeta.lastBackupAt))}</span>
          </div>
          ${state.backupMeta.unbackedCount > 0 ? `
            <div class="backup-nudge-pill">
              <span>距上次备份新增 <strong class="times-num">${state.backupMeta.unbackedCount}</strong> 处记录，建议存入 iCloud 云盘</span>
            </div>
          ` : ""}
          <button class="atelier-btn solid" data-action="export-backup">一键备份到 iCloud 云盘 / 系统文件</button>
          <div style="font-size:11.5px;color:var(--ink-3);margin-top:6px;line-height:1.5">
            iPhone 点击后会弹出系统菜单，选「存储到“文件”」即可直接存进你的个人 iCloud 云盘（含全部高清图文与语音）。
          </div>
          <button class="atelier-btn subtle" style="margin-top:8px" data-action="export-backup-direct">浏览器直接下载备份包 (.json)</button>
          <div class="seg-control" style="grid-template-columns:1fr 1fr;margin-top:10px">
            <button class="seg-btn ${state.restoreMode === "merge" ? "active" : ""}" data-action="set-restore-mode" data-rm="merge">合并恢复</button>
            <button class="seg-btn ${state.restoreMode === "overwrite" ? "active" : ""}" data-action="set-restore-mode" data-rm="overwrite">覆盖恢复</button>
          </div>
          <button class="atelier-btn subtle" data-action="trigger-restore">从 iCloud 云盘 / 本地备份恢复…</button>
        </div>

        <!-- 5. 主屏幕安装与分享给朋友 -->
        <div class="atelier-card quartz-glass">
          <div class="atelier-title">全屏桌面应用 &amp; 分享给朋友</div>
          <div style="font-size:12.5px;color:var(--ink-2);line-height:1.65;margin-bottom:10px">
            无需服务器：把同一个网址分享给任何朋友，每个人打开的都是<strong>全新、独立、空白</strong>的私密朋友圈，所有照片与文字只保存在各自手机本地与各自 iCloud 云盘中，彼此完全不可见。
          </div>
          <button class="atelier-btn solid" data-action="share-app-url">分享网址给朋友</button>
          <button class="atelier-btn subtle" style="margin-top:8px" data-action="open-install-guide">iPhone 添加到桌面 &amp; 音乐一键分享教程</button>
        </div>

        <!-- 6. 隐私保护 -->
        <div class="atelier-card quartz-glass">
          <div class="atelier-title">私密面容锁与防窥</div>
          <div class="kv-line">
            <span>开启 Face ID / 指纹 / 口令锁</span>
            <input type="checkbox" ${state.lockEnabled ? "checked" : ""} data-action="toggle-lock" style="width:18px;height:18px;accent-color:var(--ink-1)" />
          </div>
          ${state.lockEnabled ? `
            <div class="kv-line" style="font-size:12.5px;color:var(--ink-2)">
              <span>当前解锁方式</span>
              <span>${state.hasPasskey ? "Face ID / 指纹" : ""}${state.hasPasskey && state.hasPinCode ? " + " : ""}${state.hasPinCode ? "4 位口令" : (!state.hasPasskey ? "待设口令" : "")}</span>
            </div>
            <div style="display:flex;gap:8px;margin-top:6px;margin-bottom:4px">
              ${!window.AndroidBridge && canUseWebAuthnPlatform() ? `<button class="atelier-btn subtle" style="margin-top:0" data-action="bind-passkey">${state.hasPasskey ? "重新绑定 Face ID" : "启用真机 Face ID"}</button>` : ""}
              <button class="atelier-btn subtle" style="margin-top:0" data-action="open-pin-setup">${state.hasPinCode ? "修改 4 位备用口令" : "设置 4 位数字口令"}</button>
            </div>
          ` : ""}
          <div class="kv-line">
            <span>切入后台多任务时模糊防窥</span>
            <input type="checkbox" ${state.secureScreenEnabled ? "checked" : ""} data-action="toggle-secure" style="width:18px;height:18px;accent-color:var(--ink-1)" />
          </div>
          ${hasDemo ? `<button class="atelier-btn subtle" style="color:var(--crimson)" data-action="clear-demo">清空首次安装示例手记</button>` : ""}
        </div>
      </section>
    `;
  }

  // MARK: - 弹窗渲染

  function renderComposeSheet() {
    if (!state.showCompose || !state.composeDraft) return "";
    const d = state.composeDraft;

    return `
      <div class="modal-veil" data-action="close-compose">
        <div class="sheet-card">
          <div class="grabber"></div>
          <div class="sheet-top">
            <button class="subtle-act-btn" style="font-size:14px" data-action="close-compose">取消</button>
            <span style="font-weight:600">新记录</span>
            <button class="obsidian-pill-btn" style="padding:6px 16px;border-radius:999px" data-action="publish-compose">留存</button>
          </div>
          <div class="sheet-content">
            <textarea id="composeText" class="clean-area" rows="4" placeholder="记下此刻的想法…">${esc(d.text)}</textarea>

            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button class="filter-pill quartz-glass" data-action="pick-moment-media">照片 / 视频 (${d.mediaItems.length}/9)</button>
              <button class="filter-pill quartz-glass" data-action="toggle-record-voice">${state.isRecordingVoice ? `结束录音 (${state.recordingSeconds}s)` : (d.voiceNote ? "重录语音" : "录制语音")}</button>
            </div>

            ${d.mediaItems.length > 0 ? `
              <div class="gallery-frame grid-3">
                ${d.mediaItems.map((it, idx) => `
                  <div class="gallery-item" style="position:relative">
                    ${it.kind === "video" ? `<video src="${it.dataUrl}"></video>` : `<img src="${it.dataUrl}" />`}
                    <button data-action="rm-draft-media" data-idx="${idx}" style="position:absolute;top:5px;right:5px;border:none;border-radius:50%;width:22px;height:22px;background:rgba(0,0,0,0.55);color:#fff">×</button>
                  </div>
                `).join("")}
              </div>
            ` : ""}

            <div class="atelier-card quartz-glass" style="padding:14px">
              <div style="font-size:12px;color:var(--ink-2);margin-bottom:8px">分享 Apple Music / 网易云 / 小红书链接</div>
              <div style="display:flex;gap:8px">
                <input id="composeLinkRaw" class="clean-field" placeholder="粘贴链接或口令…" value="${esc(d.rawLinkInput)}" />
                <button class="obsidian-pill-btn" data-action="parse-link" style="flex-shrink:0">${state.isParsingLink ? "…" : "解析"}</button>
              </div>
              ${d.sharedLink ? `
                <div style="margin-top:10px;display:flex;flex-direction:column;gap:8px">
                  <input id="cardTitleEdit" class="clean-field" value="${esc(d.sharedLink.title)}" placeholder="标题" />
                  <textarea id="cardSnapEdit" class="clean-area" rows="3" placeholder="离线防删快照正文…">${esc(d.sharedLink.snapshotText)}</textarea>
                  <div style="display:flex;justify-content:space-between">
                    <button class="filter-pill quartz-glass" data-action="pick-snap-imgs">附加原帖截图 (${(d.sharedLink.snapshotImages || []).length})</button>
                    <button class="subtle-act-btn" style="color:var(--crimson)" data-action="clear-draft-link">移除</button>
                  </div>
                </div>
              ` : ""}
            </div>

            <input id="composeLocation" class="clean-field" placeholder="手写地点（如：周五傍晚的地铁 2 号线）" value="${esc(d.locationText)}" />

            <div class="filter-strip">
              ${WEATHER_LIST.map((w) => `<button class="filter-pill quartz-glass ${d.weather === w ? "active" : ""}" data-action="pick-weather" data-w="${w}">${w}</button>`).join("")}
              ${MOOD_LIST.map((md) => `<button class="filter-pill quartz-glass ${d.mood === md ? "active" : ""}" data-action="pick-mood" data-m="${md}">${md}</button>`).join("")}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderCardActionSheet() {
    if (!state.actionSheetMomentId) return "";
    const m = state.moments.find((x) => x.id === state.actionSheetMomentId);
    if (!m) return "";
    return `
      <div class="modal-veil" data-action="close-card-menu">
        <div class="sheet-card" style="padding:8px 18px 28px">
          <div class="grabber" style="margin-bottom:12px"></div>
          <button class="atelier-btn subtle" data-action="toggle-pin" data-mid="${esc(m.id)}">${m.isPinned ? "取消置顶" : "置顶这则手记"}</button>
          <button class="atelier-btn subtle" style="color:var(--crimson)" data-action="del-moment" data-mid="${esc(m.id)}">删除这则手记</button>
          <button class="atelier-btn subtle" style="color:var(--ink-2)" data-action="close-card-menu">取消</button>
        </div>
      </div>
    `;
  }

  function renderSnapshotSheet() {
    const c = state.snapshotCardModal;
    if (!c) return "";
    const imgs = c.snapshotImages && c.snapshotImages.length ? c.snapshotImages : (c.coverDataUrl ? [c.coverDataUrl] : []);
    return `
      <div class="modal-veil" data-action="close-snapshot">
        <div class="sheet-card">
          <div class="grabber"></div>
          <div class="sheet-top">
            <span class="times-num" style="font-size:12px;color:var(--ink-2)">${formatShortDate(c.savedAt)}</span>
            <span style="font-weight:600">离线快照</span>
            <button class="subtle-act-btn" data-action="close-snapshot">完成</button>
          </div>
          <div class="sheet-content">
            <div style="font-size:19px;font-weight:650" class="selectable">${esc(c.title)}</div>
            <div style="font-size:13px;color:var(--ink-2)">${esc(c.subtitle)}</div>
            ${imgs.map((src) => `<img src="${src}" style="width:100%;border-radius:16px;display:block" />`).join("")}
            ${c.snapshotText ? `<div class="atelier-card quartz-glass selectable" style="white-space:pre-wrap;line-height:1.78">${esc(c.snapshotText)}</div>` : ""}
            <button class="atelier-btn solid" data-action="jump-card-direct">跳转原应用查看</button>
          </div>
        </div>
      </div>
    `;
  }

  function renderDetailOrOtdSheet() {
    if (state.showOtdSheet) {
      const list = getOnThisDayMoments();
      return `
        <div class="modal-veil" data-action="close-otd-sheet">
          <div class="sheet-card">
            <div class="grabber"></div>
            <div class="sheet-top">
              <span></span><span style="font-weight:600">那年今日</span>
              <button class="subtle-act-btn" data-action="close-otd-sheet">完成</button>
            </div>
            <div class="sheet-content">
              ${list.map(renderMomentCard).join("")}
            </div>
          </div>
        </div>
      `;
    }

    const targetId = state.randomWalkMomentId || state.vinylMomentModalId;
    if (!targetId) return "";
    const isRandom = Boolean(state.randomWalkMomentId);
    const m = state.moments.find((x) => x.id === targetId);
    if (!m) return "";

    return `
      <div class="modal-veil" data-action="close-detail-modal">
        <div class="sheet-card">
          <div class="grabber"></div>
          <div class="sheet-top">
            <span></span>
            <span style="font-weight:600">${isRandom ? "随机漫步" : "听歌现场"}</span>
            <button class="subtle-act-btn" data-action="close-detail-modal">完成</button>
          </div>
          <div class="sheet-content">
            ${renderMomentCard(m)}
            ${isRandom && state.moments.length > 1 ? `<button class="atelier-btn solid" data-action="reroll-random">再漫步一则</button>` : ""}
          </div>
        </div>
      </div>
    `;
  }

  function renderPinSetupSheet() {
    if (!state.showPinSetupModal) return "";
    return `
      <div class="modal-veil" data-action="close-pin-setup">
        <div class="sheet-card">
          <div class="grabber"></div>
          <div class="sheet-top">
            <button class="subtle-act-btn" data-action="close-pin-setup">取消</button>
            <span style="font-weight:600">设置 4 位私密口令</span>
            <button class="obsidian-pill-btn" style="padding:6px 16px;border-radius:999px" data-action="save-pin-code">保存</button>
          </div>
          <div class="sheet-content" style="align-items:center;padding-bottom:36px">
            <div style="font-size:13px;color:var(--ink-2);text-align:center">用于解锁你的独享朋友圈（可与 Face ID 搭配作为备用口令）</div>
            <input id="pinSetupInput" class="pin-input-box" type="password" inputmode="numeric" maxlength="4" placeholder="••••" />
          </div>
        </div>
      </div>
    `;
  }

  function renderInstallGuideSheet() {
    if (!state.showGuideModal) return "";
    const shareBase = window.location.origin + window.location.pathname;
    const shortcutTemplate = `${shareBase}?text=`;
    return `
      <div class="modal-veil" data-action="close-install-guide">
        <div class="sheet-card">
          <div class="grabber"></div>
          <div class="sheet-top">
            <span></span>
            <span style="font-weight:600">iPhone 桌面安装与分享指南</span>
            <button class="subtle-act-btn" data-action="close-install-guide">完成</button>
          </div>
          <div class="sheet-content">
            <div class="guide-step-box">
              <div style="font-weight:650;margin-bottom:4px">一、添加到桌面变成全屏独立应用（永久免签）</div>
              <div>1. 用 iPhone 自带的 <strong>Safari 浏览器</strong>打开本网址；</div>
              <div>2. 点击屏幕底部的<strong>「分享」图标</strong>（方框向上箭头）→ 下滑点击<strong>「添加到主屏幕」</strong>；</div>
              <div>3. 从桌面图标点开即隐藏浏览器地址栏，断网也可正常读写，永不过期。</div>
            </div>

            <div class="guide-step-box">
              <div style="font-weight:650;margin-bottom:4px">二、把网址发给朋友会串数据吗？</div>
              <div><strong>绝对不会，也无需任何服务器。</strong>本应用是纯静态离线架构，每个人打开同一个网址看到的都是专属他自己的空白朋友圈，图文与语音 100% 存在各自手机本机与各自 iCloud 云盘里，彼此完全隔离。</div>
            </div>

            <div class="guide-step-box">
              <div style="font-weight:650;margin-bottom:4px">三、可选：在音乐 / 小红书系统分享面板一键直达</div>
              <div>打开 iPhone 自带<strong>「快捷指令」App</strong> → 右上角 <code>+</code> 新建 → 点底部 <code>i</code> 开启「在共享表单中显示」→ 添加两个动作：</div>
              <div>① <strong>URL 编码</strong>（将「快捷指令输入」进行编码）；</div>
              <div>② <strong>打开 URL</strong>：填入下方前缀并在末尾拼接「URL 编码后的文本」：</div>
              <button class="atelier-btn subtle" style="margin-top:8px" data-action="copy-shortcut-url" data-url="${esc(shortcutTemplate)}">复制快捷指令跳转前缀</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function render() {
    applyAppearanceVariables();
    const root = document.getElementById("app");
    let mainView = "";
    if (state.tab === "feed") mainView = renderFeedView();
    else if (state.tab === "vinyl") mainView = renderVinylView();
    else mainView = renderAtelierView();

    const lightbox = state.lightboxImageSrc ? `
      <div class="modal-veil" style="align-items:center;background:rgba(6,8,12,0.9)" data-action="close-lightbox">
        <img src="${state.lightboxImageSrc}" style="max-width:94vw;max-height:86vh;border-radius:16px;object-fit:contain" />
      </div>
    ` : "";

    const toast = state.toastText ? `
      <div class="dock-glass-pill" style="position:fixed;bottom:86px;left:50%;transform:translateX(-50%);z-index:120;padding:8px 18px;border-radius:999px;font-size:12.5px;font-weight:550;white-space:nowrap">${esc(state.toastText)}</div>
    ` : "";

    const canBio = Boolean((window.AndroidBridge && window.AndroidBridge.requestBiometricAuth) || (state.hasPasskey && canUseWebAuthnPlatform()));
    const showPinField = state.showPinUnlockInput || (!canBio && state.hasPinCode);

    const lock = (state.lockEnabled && !state.isUnlocked) ? `
      <div class="lock-veil">
        <div class="times-num" style="font-style:italic;font-size:13px;color:var(--ink-3)">Private Archive</div>
        <div style="font-size:21px;font-weight:650">独享朋友圈已锁定</div>
        ${canBio ? `
          <button class="atelier-btn solid" style="width:auto;padding:11px 28px;border-radius:999px" data-action="unlock-biometric">使用 Face ID / 指纹解锁</button>
        ` : ""}
        ${showPinField ? `
          <div style="display:flex;flex-direction:column;align-items:center;gap:10px;margin-top:4px">
            <input id="pinUnlockInput" class="pin-input-box" type="password" inputmode="numeric" maxlength="4" placeholder="••••" />
            <button class="obsidian-pill-btn" style="padding:8px 24px;border-radius:999px" data-action="verify-pin-unlock">确认口令解锁</button>
          </div>
        ` : (state.hasPinCode ? `
          <button class="subtle-act-btn" style="font-size:12.5px;margin-top:4px" data-action="show-pin-unlock">改用 4 位数字口令解锁</button>
        ` : "")}
      </div>
    ` : "";

    const needBackupDot = (state.backupMeta.unbackedCount || 0) >= 3;

    root.innerHTML = `
      ${mainView}
      <div class="floating-dock">
        <nav class="dock-capsule dock-glass-pill">
          <button class="dock-item ${state.tab === "feed" ? "active" : ""}" data-action="switch-tab" data-tab="feed">
            ${ICONS.feedTab}<span>手记</span>
          </button>
          <button class="dock-item ${state.tab === "vinyl" ? "active" : ""}" data-action="switch-tab" data-tab="vinyl">
            ${ICONS.discTab}<span>唱片</span>
          </button>
          <button class="dock-item ${state.tab === "settings" ? "active" : ""}" data-action="switch-tab" data-tab="settings">
            ${ICONS.sliderTab}<span>美学</span>${needBackupDot ? `<span class="dock-badge-dot" title="有尚未备份到 iCloud 云盘的新手记"></span>` : ""}
          </button>
        </nav>
        <button class="compose-jewel" title="新记录" data-action="open-compose">${ICONS.plus}</button>
      </div>
      ${renderComposeSheet()}
      ${renderCardActionSheet()}
      ${renderSnapshotSheet()}
      ${renderDetailOrOtdSheet()}
      ${renderPinSetupSheet()}
      ${renderInstallGuideSheet()}
      ${lightbox}
      ${toast}
      ${lock}
    `;

    bindInteractiveControls();

    if (window.HaoqiStageController) {
      let effectiveTheme = state.appearance.themeMode;
      if (effectiveTheme === "system") {
        effectiveTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
      }
      const sorted = sortMoments(state.moments);
      const latestWithWeather = sorted.find((m) => m.weather && String(m.weather).trim());
      window.HaoqiStageController.sync({
        showHeroStage: state.tab === "feed" && !state.heroCollapsed,
        useHaoqiSky: !state.appearance.useCustomHex && state.appearance.paletteId === "haoqi-mist",
        isDark: effectiveTheme === "dark",
        nickname: state.profile.nickname,
        weather: latestWithWeather ? latestWithWeather.weather : "晴空",
        entriesCount: state.moments.length
      });
    }
  }

  function bindInteractiveControls() {
    const searchEl = document.getElementById("feedSearchInput");
    if (searchEl) {
      searchEl.oninput = (e) => {
        state.searchQuery = e.target.value;
        const pos = e.target.selectionStart;
        render();
        const next = document.getElementById("feedSearchInput");
        if (next) {
          next.focus();
          next.setSelectionRange(pos, pos);
        }
      };
    }

    const c1 = document.getElementById("aura1Input");
    if (c1) {
      c1.oninput = (e) => {
        state.appearance.customAura1 = e.target.value;
        state.appearance.useCustomHex = true;
        state.appearance.autoColorMode = "manual";
        saveAppearance();
        applyAppearanceVariables();
      };
      c1.onchange = () => render();
    }

    const c2 = document.getElementById("aura2Input");
    if (c2) {
      c2.oninput = (e) => {
        state.appearance.customAura2 = e.target.value;
        state.appearance.useCustomHex = true;
        state.appearance.autoColorMode = "manual";
        saveAppearance();
        applyAppearanceVariables();
      };
      c2.onchange = () => render();
    }

    const as = document.getElementById("auraStrengthInput");
    if (as) {
      as.oninput = (e) => {
        state.appearance.auraStrength = Number(e.target.value) / 100;
        saveAppearance();
        applyAppearanceVariables();
      };
      as.onchange = () => render();
    }

    const go = document.getElementById("glassOpacityInput");
    if (go) {
      go.oninput = (e) => {
        state.appearance.glassOpacity = Number(e.target.value) / 100;
        saveAppearance();
        applyAppearanceVariables();
      };
      go.onchange = () => render();
    }

    const fs = document.getElementById("fontSizeInput");
    if (fs) {
      fs.oninput = (e) => {
        state.appearance.fontSize = Number(e.target.value);
        saveAppearance();
        applyAppearanceVariables();
      };
      fs.onchange = () => render();
    }
  }

  function syncComposeDraft() {
    if (!state.composeDraft) return;
    const t = document.getElementById("composeText");
    if (t) state.composeDraft.text = t.value;
    const l = document.getElementById("composeLinkRaw");
    if (l) state.composeDraft.rawLinkInput = l.value;
    const loc = document.getElementById("composeLocation");
    if (loc) state.composeDraft.locationText = loc.value;
    if (state.composeDraft.sharedLink) {
      const ct = document.getElementById("cardTitleEdit");
      const cp = document.getElementById("cardSnapEdit");
      if (ct) state.composeDraft.sharedLink.title = ct.value;
      if (cp) state.composeDraft.sharedLink.snapshotText = cp.value;
    }
  }

  // MARK: - 外链智能解析

  async function fetchImageAsDataUrl(imgUrl) {
    if (!imgUrl) return "";
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 3500);
      const res = await fetch(imgUrl, { signal: ctrl.signal });
      clearTimeout(timer);
      if (!res.ok) return imgUrl;
      const blob = await res.blob();
      return await readFileAsDataUrl(blob);
    } catch (_) {
      return imgUrl;
    }
  }

  async function parseLinkInput(rawInput) {
    const urlMatch = rawInput.match(/https?:\/\/[^\s，,！!]+/i);
    if (!urlMatch) {
      showToast("未识别到有效链接");
      return null;
    }
    const url = urlMatch[0];
    state.isParsingLink = true;
    render();

    try {
      if (window.AndroidBridge && window.AndroidBridge.fetchLinkMetadataJson) {
        const jsonStr = window.AndroidBridge.fetchLinkMetadataJson(rawInput);
        if (jsonStr) {
          const parsed = JSON.parse(jsonStr);
          state.isParsingLink = false;
          return {
            id: "card-" + Date.now(),
            platform: parsed.platform || "other",
            originalURL: parsed.originalURL || url,
            deepLinkURL: parsed.deepLinkURL || "",
            title: parsed.title || "链接分享",
            subtitle: parsed.subtitle || "",
            coverDataUrl: parsed.coverDataUrl || "",
            previewAudioURL: parsed.previewAudioURL || "",
            snapshotText: parsed.snapshotText || "",
            snapshotImages: parsed.coverDataUrl ? [parsed.coverDataUrl] : [],
            savedAt: new Date().toISOString()
          };
        }
      }

      const lower = url.toLowerCase();
      let platform = "other";
      if (lower.includes("music.apple.com") || lower.includes("itunes.apple.com")) platform = "appleMusic";
      else if (lower.includes("163.com") || lower.includes("163cn.tv") || rawInput.includes("网易云")) platform = "neteaseMusic";
      else if (lower.includes("xiaohongshu.com") || lower.includes("xhslink.com") || rawInput.includes("小红书")) platform = "xiaohongshu";

      if (platform === "appleMusic") {
        const idMatch = url.match(/[?&]i=(\d+)/) || url.match(/\/(\d+)(?:\?|$)/);
        const regionMatch = url.match(/music\.apple\.com\/([a-z]{2})\//i);
        const primaryRegion = regionMatch ? regionMatch[1].toLowerCase() : "cn";
        if (idMatch) {
          const tryRegions = primaryRegion === "us" ? ["us", "cn"] : [primaryRegion, "us"];
          for (const cc of tryRegions) {
            try {
              const resp = await fetch(`https://itunes.apple.com/lookup?id=${idMatch[1]}&country=${cc}&entity=song`);
              const data = await resp.json();
              const item = (data.results || []).find((r) => r.trackId || r.collectionId) || (data.results || [])[0];
              if (item) {
                const hiArt = (item.artworkUrl100 || "").replace("100x100bb", "1000x1000bb");
                const offlineCover = await fetchImageAsDataUrl(hiArt);
                state.isParsingLink = false;
                return {
                  id: "card-" + Date.now(),
                  platform: "appleMusic",
                  originalURL: item.trackViewUrl || url,
                  deepLinkURL: url.replace(/^https?:\/\//i, "music://"),
                  title: item.trackName || item.collectionName || "Apple Music",
                  subtitle: [item.artistName, item.collectionName].filter(Boolean).join(" · "),
                  coverDataUrl: offlineCover || hiArt,
                  previewAudioURL: item.previewUrl || "",
                  snapshotText: "",
                  snapshotImages: (offlineCover || hiArt) ? [offlineCover || hiArt] : [],
                  savedAt: new Date().toISOString()
                };
              }
            } catch (_) {}
          }
        }
      }

      const neMatch = rawInput.match(/分享(.+?)的单曲《(.+?)》/) || rawInput.match(/单曲《(.+?)》/);
      const neIdMatch = url.match(/[?&]id=(\d+)/) || url.match(/\/song\/(\d+)/);
      const cleanedCaption = rawInput
        .replace(url, "")
        .replace(/，?复制本条信息，打开【小红书】App查看精彩内容！/g, "")
        .replace(/发布了一篇小红书笔记，快来看吧！.*/g, "")
        .replace(/\(来自@网易云音乐\)/g, "")
        .trim();

      let fallbackTitle = "";
      let fallbackSub = "";
      let fallbackCover = "";
      try {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 2600);
        const oembedRes = await fetch(`https://noembed.com/embed?url=${encodeURIComponent(url)}`, { signal: ctrl.signal });
        clearTimeout(timer);
        if (oembedRes.ok) {
          const oe = await oembedRes.json();
          if (oe && oe.title && !oe.error) {
            fallbackTitle = oe.title;
            fallbackSub = oe.author_name || oe.provider_name || "";
            if (oe.thumbnail_url) fallbackCover = await fetchImageAsDataUrl(oe.thumbnail_url);
          }
        }
      } catch (_) {}

      const firstLine = cleanedCaption.split(/\r?\n/)[0].trim();
      const computedTitle = (neMatch && neMatch[2]) ? neMatch[2]
        : ((neMatch && neMatch[1]) ? neMatch[1] : (fallbackTitle || firstLine.slice(0, 38) || "分享卡片"));
      const computedSub = (neMatch && neMatch[2]) ? neMatch[1]
        : (fallbackSub || (platform === "xiaohongshu" ? "小红书 · 本地防删快照" : (platform === "neteaseMusic" ? "网易云音乐" : "链接收藏")));

      state.isParsingLink = false;
      return {
        id: "card-" + Date.now(),
        platform,
        originalURL: url,
        deepLinkURL: platform === "neteaseMusic"
          ? (neIdMatch ? `orpheus://song/${neIdMatch[1]}` : "orpheus://")
          : (platform === "xiaohongshu" ? "xhsdiscover://home" : ""),
        title: computedTitle,
        subtitle: computedSub,
        coverDataUrl: fallbackCover,
        previewAudioURL: "",
        snapshotText: cleanedCaption,
        snapshotImages: fallbackCover ? [fallbackCover] : [],
        savedAt: new Date().toISOString()
      };
    } catch (_) {
      state.isParsingLink = false;
      return null;
    }
  }

  function jumpToCardOrigin(card) {
    if (!card) return;
    if (window.AndroidBridge && window.AndroidBridge.openExternalLink) {
      window.AndroidBridge.openExternalLink(card.deepLinkURL || "", card.originalURL || "");
    } else if (card.originalURL) {
      window.open(card.originalURL, "_blank");
    }
  }

  function playAudioSource(itemId, src) {
    if (currentAudio) {
      currentAudio.pause();
      currentAudio = null;
    }
    if (state.activeAudioId === itemId) {
      state.activeAudioId = null;
      state.audioProgress = 0;
      render();
      return;
    }
    if (!src) {
      state.activeAudioId = itemId;
      state.audioProgress = 0;
      render();
      const timer = setInterval(() => {
        if (state.activeAudioId !== itemId) return clearInterval(timer);
        state.audioProgress += 0.1;
        if (state.audioProgress >= 1) {
          state.activeAudioId = null;
          state.audioProgress = 0;
          clearInterval(timer);
        }
        render();
      }, 200);
      return;
    }

    const audio = new Audio(src);
    currentAudio = audio;
    state.activeAudioId = itemId;
    state.audioProgress = 0;
    audio.ontimeupdate = () => {
      if (audio.duration > 0) {
        state.audioProgress = audio.currentTime / audio.duration;
        render();
      }
    };
    audio.onended = () => {
      state.activeAudioId = null;
      state.audioProgress = 0;
      render();
    };
    audio.play().catch(() => {
      state.activeAudioId = null;
      showToast("暂无法播放音频");
    });
    render();
  }

  async function toggleVoiceRecording() {
    syncComposeDraft();
    if (state.isRecordingVoice && mediaRecorder) {
      mediaRecorder.stop();
      return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      showToast("未开启麦克风权限");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      recordedChunks = [];
      const preferredTypes = ["audio/mp4", "audio/webm;codecs=opus", "audio/webm", "audio/aac"];
      const chosenMime = (typeof MediaRecorder !== "undefined" && typeof MediaRecorder.isTypeSupported === "function")
        ? (preferredTypes.find((t) => MediaRecorder.isTypeSupported(t)) || "")
        : "";
      mediaRecorder = chosenMime ? new MediaRecorder(stream, { mimeType: chosenMime }) : new MediaRecorder(stream);
      const startedAt = Date.now();
      state.isRecordingVoice = true;
      state.recordingSeconds = 0;
      recordTimer = setInterval(() => {
        state.recordingSeconds = Math.round((Date.now() - startedAt) / 1000);
        render();
      }, 500);
      mediaRecorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) recordedChunks.push(e.data);
      };
      mediaRecorder.onstop = () => {
        clearInterval(recordTimer);
        stream.getTracks().forEach((t) => t.stop());
        state.isRecordingVoice = false;
        const dur = Math.max(1, (Date.now() - startedAt) / 1000);
        const finalMime = (recordedChunks[0] && recordedChunks[0].type) || mediaRecorder.mimeType || chosenMime || "audio/mp4";
        const blob = new Blob(recordedChunks, { type: finalMime });
        const reader = new FileReader();
        reader.onload = () => {
          const wave = Array.from({ length: 20 }, () => Number((0.22 + Math.random() * 0.72).toFixed(2)));
          if (state.composeDraft) {
            state.composeDraft.voiceNote = { id: "v-" + Date.now(), durationSeconds: dur, dataUrl: reader.result, waveform: wave };
            render();
          }
        };
        reader.readAsDataURL(blob);
      };
      mediaRecorder.start();
      render();
    } catch (_) {
      showToast("请允许麦克风访问");
    }
  }

  // MARK: - 点击事件委托

  document.addEventListener("click", async (e) => {
    const btn = e.target.closest("[data-action]");
    if (!btn) return;
    if (btn.classList.contains("modal-veil") && e.target !== btn && btn.getAttribute("data-action") !== "close-lightbox") {
      return;
    }
    const action = btn.getAttribute("data-action");
    const mid = btn.getAttribute("data-mid");

    if (action === "switch-tab") {
      const nextTab = btn.getAttribute("data-tab");
      const changed = state.tab !== nextTab;
      state.tab = nextTab;
      render();
      if (changed) window.scrollTo(0, 0);
    } else if (action === "hero-scroll-feed") {
      if (window.HaoqiStageController) window.HaoqiStageController.scrollToFeed();
    } else if (action === "toggle-hero-collapse") {
      state.heroCollapsed = !state.heroCollapsed;
      localStorage.setItem("solomoments.heroCollapsed", state.heroCollapsed ? "1" : "0");
      render();
      if (!state.heroCollapsed) window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (action === "set-hero-collapse") {
      state.heroCollapsed = btn.getAttribute("data-hc") === "1";
      localStorage.setItem("solomoments.heroCollapsed", state.heroCollapsed ? "1" : "0");
      render();
      showToast(state.heroCollapsed ? "已收起首屏为窄刊头" : "已展开首屏 3D 光影扉页");
    } else if (action === "cycle-palette") {
      const idx = MASTER_PALETTES.findIndex((p) => p.id === state.appearance.paletteId);
      const next = MASTER_PALETTES[(idx + 1) % MASTER_PALETTES.length];
      state.appearance.paletteId = next.id;
      state.appearance.useCustomHex = false;
      saveAppearance();
      render();
      showToast(`天光色盘 · ${next.name}`);
    } else if (action === "set-auto-mode") {
      const am = btn.getAttribute("data-am");
      state.appearance.autoColorMode = am;
      state.appearance.useCustomHex = false;
      if (am === "circadian") {
        state.appearance.paletteId = pickCircadianPalette().id;
      } else if (am === "shuffle") {
        const pool = MASTER_PALETTES.filter((p) => p.id !== state.appearance.paletteId);
        state.appearance.paletteId = pool[Math.floor(Math.random() * pool.length)].id;
      }
      saveAppearance();
      render();
    } else if (action === "pick-master-palette") {
      state.appearance.paletteId = btn.getAttribute("data-pid");
      state.appearance.useCustomHex = false;
      state.appearance.autoColorMode = "manual";
      saveAppearance();
      render();
    } else if (action === "toggle-search") {
      state.showSearchDrawer = !state.showSearchDrawer;
      if (!state.showSearchDrawer) {
        state.searchQuery = "";
        state.feedFilter = "all";
      }
      render();
    } else if (action === "set-filter") {
      state.feedFilter = btn.getAttribute("data-filter");
      render();
    } else if (action === "set-vinyl-filter") {
      state.vinylFilter = btn.getAttribute("data-vf");
      render();
    } else if (action === "open-otd-sheet") {
      state.showOtdSheet = true;
      render();
    } else if (action === "close-otd-sheet") {
      state.showOtdSheet = false;
      render();
    } else if (action === "open-card-menu") {
      state.actionSheetMomentId = mid;
      render();
    } else if (action === "close-card-menu") {
      state.actionSheetMomentId = null;
      render();
    } else if (action === "toggle-like") {
      const m = state.moments.find((x) => x.id === mid);
      if (m) {
        m.likes = (m.likes && m.likes.length > 0) ? [] : [{ id: "l-" + Date.now(), createdAt: new Date().toISOString() }];
        await persistAll();
        render();
      }
    } else if (action === "open-comment") {
      state.openCommentForId = state.openCommentForId === mid ? null : mid;
      state.commentDraftText = "";
      render();
      if (state.openCommentForId) {
        const inp = document.getElementById("commentInput-" + mid);
        if (inp) inp.focus();
      }
    } else if (action === "submit-comment") {
      const inp = document.getElementById("commentInput-" + mid);
      const val = inp ? inp.value.trim() : "";
      if (!val) return;
      const m = state.moments.find((x) => x.id === mid);
      if (m) {
        m.comments = m.comments || [];
        m.comments.push({ id: "c-" + Date.now(), createdAt: new Date().toISOString(), content: val });
        state.openCommentForId = null;
        state.commentDraftText = "";
        markDirtyForBackup(1);
        await persistAll();
        render();
      }
    } else if (action === "del-comment") {
      const cid = btn.getAttribute("data-cid");
      const m = state.moments.find((x) => x.id === mid);
      if (m && m.comments) {
        m.comments = m.comments.filter((c) => c.id !== cid);
        await persistAll();
        render();
      }
    } else if (action === "toggle-pin") {
      const m = state.moments.find((x) => x.id === mid);
      if (m) {
        m.isPinned = !m.isPinned;
        state.actionSheetMomentId = null;
        await persistAll();
        render();
      }
    } else if (action === "del-moment") {
      state.moments = state.moments.filter((x) => x.id !== mid);
      state.actionSheetMomentId = null;
      await persistAll();
      render();
      showToast("已删除");
    } else if (action === "play-voice") {
      const m = state.moments.find((x) => x.id === mid);
      if (m && m.voiceNote) playAudioSource("voice-" + m.voiceNote.id, m.voiceNote.dataUrl);
    } else if (action === "play-preview") {
      e.stopPropagation();
      const m = state.moments.find((x) => x.id === mid);
      if (m && m.sharedLink) playAudioSource("music-" + m.sharedLink.id, m.sharedLink.previewAudioURL);
    } else if (action === "card-click") {
      const m = state.moments.find((x) => x.id === mid);
      if (m && m.sharedLink) {
        if (m.sharedLink.platform === "xiaohongshu" || (m.sharedLink.snapshotText && m.sharedLink.snapshotText.trim())) {
          state.snapshotCardModal = m.sharedLink;
          render();
        } else {
          jumpToCardOrigin(m.sharedLink);
        }
      }
    } else if (action === "close-snapshot") {
      state.snapshotCardModal = null;
      render();
    } else if (action === "jump-card-direct") {
      jumpToCardOrigin(state.snapshotCardModal);
    } else if (action === "open-random") {
      if (state.moments.length === 0) return showToast("暂无手记可漫步");
      const pick = state.moments[Math.floor(Math.random() * state.moments.length)];
      state.randomWalkMomentId = pick.id;
      render();
    } else if (action === "reroll-random") {
      const pool = state.moments.filter((x) => x.id !== state.randomWalkMomentId);
      const next = (pool.length ? pool : state.moments)[Math.floor(Math.random() * (pool.length || state.moments.length))];
      state.randomWalkMomentId = next.id;
      render();
    } else if (action === "open-vinyl-detail") {
      state.vinylMomentModalId = mid;
      render();
    } else if (action === "close-detail-modal") {
      state.randomWalkMomentId = null;
      state.vinylMomentModalId = null;
      render();
    } else if (action === "lightbox") {
      state.lightboxImageSrc = btn.getAttribute("data-src");
      render();
    } else if (action === "close-lightbox") {
      state.lightboxImageSrc = null;
      render();
    } else if (action === "open-compose") {
      state.composeDraft = {
        text: "",
        mediaItems: [],
        voiceNote: null,
        rawLinkInput: "",
        sharedLink: null,
        locationText: "",
        weather: "",
        mood: ""
      };
      state.showCompose = true;
      render();
    } else if (action === "close-compose") {
      state.showCompose = false;
      state.composeDraft = null;
      render();
    } else if (action === "pick-moment-media") {
      syncComposeDraft();
      document.getElementById("momentMediaInput").click();
    } else if (action === "rm-draft-media") {
      syncComposeDraft();
      state.composeDraft.mediaItems.splice(Number(btn.getAttribute("data-idx")), 1);
      render();
    } else if (action === "toggle-record-voice") {
      toggleVoiceRecording();
    } else if (action === "parse-link") {
      syncComposeDraft();
      const card = await parseLinkInput(state.composeDraft.rawLinkInput);
      if (card && state.composeDraft) state.composeDraft.sharedLink = card;
      render();
    } else if (action === "pick-snap-imgs") {
      syncComposeDraft();
      document.getElementById("snapshotImgInput").click();
    } else if (action === "clear-draft-link") {
      syncComposeDraft();
      state.composeDraft.sharedLink = null;
      render();
    } else if (action === "pick-weather") {
      syncComposeDraft();
      const w = btn.getAttribute("data-w");
      state.composeDraft.weather = state.composeDraft.weather === w ? "" : w;
      render();
    } else if (action === "pick-mood") {
      syncComposeDraft();
      const m = btn.getAttribute("data-m");
      state.composeDraft.mood = state.composeDraft.mood === m ? "" : m;
      render();
    } else if (action === "publish-compose") {
      syncComposeDraft();
      const d = state.composeDraft;
      if (!d.text.trim() && d.mediaItems.length === 0 && !d.voiceNote && !d.sharedLink) {
        return showToast("写点内容再留存吧");
      }
      state.moments.unshift({
        id: "m-" + Date.now(),
        createdAt: new Date().toISOString(),
        text: d.text.trim(),
        mediaItems: d.mediaItems,
        voiceNote: d.voiceNote,
        sharedLink: d.sharedLink,
        locationText: d.locationText.trim(),
        weather: d.weather,
        mood: d.mood,
        likes: [],
        comments: [],
        isPinned: false,
        isSeedDemo: false
      });
      state.showCompose = false;
      state.composeDraft = null;
      markDirtyForBackup(1);
      await persistAll();
      render();
    } else if (action === "set-theme") {
      state.appearance.themeMode = btn.getAttribute("data-theme");
      saveAppearance();
      render();
    } else if (action === "set-cjk-font") {
      const fid = btn.getAttribute("data-fid");
      if (fid === "custom-uploaded" && !state.appearance.customFontName) {
        document.getElementById("customFontInput").click();
        return;
      }
      state.appearance.cjkFontId = fid;
      saveAppearance();
      render();
    } else if (action === "upload-custom-font") {
      document.getElementById("customFontInput").click();
    } else if (action === "set-latin-font") {
      state.appearance.latinFontId = btn.getAttribute("data-lfid");
      saveAppearance();
      render();
    } else if (action === "pick-avatar") {
      document.getElementById("avatarFileInput").click();
    } else if (action === "save-profile") {
      const nn = document.getElementById("setNickname");
      const sg = document.getElementById("setSignature");
      if (nn) state.profile.nickname = nn.value.trim() || "我";
      if (sg) state.profile.signature = sg.value.trim();
      await persistAll();
      render();
      showToast("已更新署名");
    } else if (action === "toggle-lock") {
      const wantOn = btn.checked;
      if (window.AndroidBridge && window.AndroidBridge.requestBiometricAuth) {
        window.onBiometricResult = (ok) => {
          if (ok) {
            state.lockEnabled = wantOn;
            state.isUnlocked = true;
            localStorage.setItem("solomoments.lockEnabled", wantOn ? "1" : "0");
          }
          render();
        };
        window.AndroidBridge.requestBiometricAuth("验证身份");
      } else if (!wantOn) {
        state.lockEnabled = false;
        state.isUnlocked = true;
        localStorage.setItem("solomoments.lockEnabled", "0");
        render();
        showToast("已关闭私密锁");
      } else {
        if (state.hasPasskey || state.hasPinCode) {
          state.lockEnabled = true;
          state.isUnlocked = true;
          localStorage.setItem("solomoments.lockEnabled", "1");
          render();
          showToast("已开启私密锁");
        } else if (canUseWebAuthnPlatform()) {
          const ok = await registerWebAuthnPasskey();
          if (ok) {
            state.lockEnabled = true;
            state.isUnlocked = true;
            localStorage.setItem("solomoments.lockEnabled", "1");
            render();
            showToast("已绑定真机 Face ID / 指纹锁");
          } else {
            state.showPinSetupModal = true;
            render();
            const pIn = document.getElementById("pinSetupInput");
            if (pIn) pIn.focus();
          }
        } else {
          state.showPinSetupModal = true;
          render();
          const pIn = document.getElementById("pinSetupInput");
          if (pIn) pIn.focus();
        }
      }
    } else if (action === "bind-passkey") {
      const ok = await registerWebAuthnPasskey();
      if (ok) {
        state.lockEnabled = true;
        localStorage.setItem("solomoments.lockEnabled", "1");
        render();
        showToast("已绑定真机 Face ID / 指纹");
      } else {
        showToast("未能启用系统面容验证，可设置 4 位口令");
      }
    } else if (action === "open-pin-setup") {
      state.showPinSetupModal = true;
      render();
      const pIn = document.getElementById("pinSetupInput");
      if (pIn) pIn.focus();
    } else if (action === "close-pin-setup") {
      state.showPinSetupModal = false;
      render();
    } else if (action === "save-pin-code") {
      const pIn = document.getElementById("pinSetupInput");
      const val = pIn ? pIn.value.trim() : "";
      if (!/^\d{4}$/.test(val)) {
        return showToast("请输入 4 位数字口令");
      }
      localStorage.setItem("solomoments.lockPin", val);
      localStorage.setItem("solomoments.lockEnabled", "1");
      state.hasPinCode = true;
      state.lockEnabled = true;
      state.isUnlocked = true;
      state.showPinSetupModal = false;
      render();
      showToast("4 位私密口令已保存");
    } else if (action === "toggle-secure") {
      state.secureScreenEnabled = btn.checked;
      localStorage.setItem("solomoments.secureScreen", state.secureScreenEnabled ? "1" : "0");
      if (window.AndroidBridge && window.AndroidBridge.setSecureScreen) {
        window.AndroidBridge.setSecureScreen(state.secureScreenEnabled);
      }
      render();
    } else if (action === "unlock-biometric") {
      if (window.AndroidBridge && window.AndroidBridge.requestBiometricAuth) {
        window.onBiometricResult = (ok) => {
          if (ok) {
            state.isUnlocked = true;
            render();
          }
        };
        window.AndroidBridge.requestBiometricAuth("解锁独享朋友圈");
      } else if (state.hasPasskey && canUseWebAuthnPlatform()) {
        const ok = await verifyWebAuthnPasskey();
        if (ok) {
          state.isUnlocked = true;
          state.showPinUnlockInput = false;
          render();
        } else if (state.hasPinCode) {
          state.showPinUnlockInput = true;
          render();
        } else {
          showToast("面容验证未通过，请重试");
        }
      } else if (state.hasPinCode) {
        state.showPinUnlockInput = true;
        render();
      } else {
        state.isUnlocked = true;
        render();
      }
    } else if (action === "show-pin-unlock") {
      state.showPinUnlockInput = true;
      render();
      const uIn = document.getElementById("pinUnlockInput");
      if (uIn) uIn.focus();
    } else if (action === "verify-pin-unlock") {
      const uIn = document.getElementById("pinUnlockInput");
      const val = uIn ? uIn.value.trim() : "";
      const savedPin = localStorage.getItem("solomoments.lockPin") || "";
      if (val && val === savedPin) {
        state.isUnlocked = true;
        state.showPinUnlockInput = false;
        render();
      } else {
        if (uIn) uIn.value = "";
        showToast("口令不正确");
      }
    } else if (action === "export-backup") {
      await performBackupExport(false);
    } else if (action === "export-backup-direct") {
      await performBackupExport(true);
    } else if (action === "share-app-url") {
      const shareUrl = window.location.origin + window.location.pathname;
      if (navigator.share && /^https?:/i.test(window.location.protocol)) {
        try {
          await navigator.share({
            title: "独享朋友圈",
            text: "送你一个只给自己看的私密朋友圈（数据 100% 存在你手机本地，彼此不可见）",
            url: shareUrl
          });
          return;
        } catch (err) {
          if (err && err.name === "AbortError") return;
        }
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareUrl).catch(() => {});
        showToast("已复制网址，可直接发给朋友");
      } else {
        showToast(shareUrl);
      }
    } else if (action === "open-install-guide") {
      state.showGuideModal = true;
      render();
    } else if (action === "close-install-guide") {
      state.showGuideModal = false;
      render();
    } else if (action === "copy-shortcut-url") {
      const u = btn.getAttribute("data-url") || (window.location.origin + window.location.pathname + "?text=");
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(u).catch(() => {});
        showToast("已复制快捷指令跳转前缀");
      } else {
        showToast(u);
      }
    } else if (action === "set-restore-mode") {
      state.restoreMode = btn.getAttribute("data-rm");
      render();
    } else if (action === "trigger-restore") {
      document.getElementById("restoreBackupInput").click();
    } else if (action === "clear-demo") {
      state.moments = state.moments.filter((m) => !m.isSeedDemo);
      await persistAll();
      render();
      showToast("已清空演示手记");
    }
  });

  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(r.result);
      r.onerror = reject;
      r.readAsDataURL(file);
    });
  }

  async function compressImageFile(file, maxEdge = 1920, quality = 0.86) {
    if (!file || !file.type || !file.type.startsWith("image/") || file.type === "image/gif" || file.size < 320 * 1024) {
      return readFileAsDataUrl(file);
    }
    return new Promise((resolve) => {
      const objUrl = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        try {
          let w = img.naturalWidth || img.width;
          let h = img.naturalHeight || img.height;
          if (w > maxEdge || h > maxEdge) {
            if (w >= h) {
              h = Math.round((h * maxEdge) / w);
              w = maxEdge;
            } else {
              w = Math.round((w * maxEdge) / h);
              h = maxEdge;
            }
          }
          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, w, h);
          const out = canvas.toDataURL("image/jpeg", quality);
          URL.revokeObjectURL(objUrl);
          resolve(out);
        } catch (_) {
          URL.revokeObjectURL(objUrl);
          readFileAsDataUrl(file).then(resolve);
        }
      };
      img.onerror = () => {
        URL.revokeObjectURL(objUrl);
        readFileAsDataUrl(file).then(resolve);
      };
      img.src = objUrl;
    });
  }

  document.getElementById("customFontInput").onchange = async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    const dataUrl = await readFileAsDataUrl(f);
    await registerCustomFontDataUrl(dataUrl, f.name.replace(/\.(ttf|otf|woff2?)$/i, ""));
    e.target.value = "";
  };

  document.getElementById("avatarFileInput").onchange = async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    state.profile.avatarDataUrl = await compressImageFile(f, 512, 0.88);
    await persistAll();
    render();
  };

  document.getElementById("momentMediaInput").onchange = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!state.composeDraft || files.length === 0) return;
    for (const f of files.slice(0, 9 - state.composeDraft.mediaItems.length)) {
      const isVideo = f.type.startsWith("video/");
      const dataUrl = isVideo ? await readFileAsDataUrl(f) : await compressImageFile(f, 1920, 0.86);
      state.composeDraft.mediaItems.push({
        id: "med-" + Date.now() + Math.random(),
        kind: isVideo ? "video" : "image",
        dataUrl
      });
    }
    e.target.value = "";
    render();
  };

  document.getElementById("snapshotImgInput").onchange = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!state.composeDraft || !state.composeDraft.sharedLink || files.length === 0) return;
    for (const f of files) {
      const dataUrl = await compressImageFile(f, 1600, 0.86);
      state.composeDraft.sharedLink.snapshotImages = state.composeDraft.sharedLink.snapshotImages || [];
      state.composeDraft.sharedLink.snapshotImages.push(dataUrl);
      if (!state.composeDraft.sharedLink.coverDataUrl) state.composeDraft.sharedLink.coverDataUrl = dataUrl;
    }
    e.target.value = "";
    render();
  };

  document.getElementById("restoreBackupInput").onchange = async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    try {
      const parsed = JSON.parse(await f.text());
      const incoming = Array.isArray(parsed) ? parsed : parsed.moments;
      if (!Array.isArray(incoming)) throw new Error("无效备份");

      if (state.restoreMode === "overwrite") {
        state.moments = incoming;
        if (parsed.profile) state.profile = parsed.profile;
        if (parsed.appearance) {
          state.appearance = { ...state.appearance, ...parsed.appearance };
          saveAppearance();
        }
      } else {
        const map = new Map(state.moments.map((m) => [m.id, m]));
        for (const inc of incoming) {
          if (map.has(inc.id)) {
            const cur = map.get(inc.id);
            const cIds = new Set((cur.comments || []).map((c) => c.id));
            cur.comments = [...(cur.comments || []), ...(inc.comments || []).filter((c) => !cIds.has(c.id))];
          } else {
            map.set(inc.id, inc);
          }
        }
        state.moments = Array.from(map.values());
      }
      await persistAll();
      render();
      showToast(`已恢复 ${state.moments.length} 则记录`);
    } catch (_) {
      showToast("备份文件无效");
    }
    e.target.value = "";
  };

  window.receiveAndroidSharedText = async function (sharedText) {
    if (!sharedText) return;
    state.tab = "feed";
    state.composeDraft = {
      text: "",
      mediaItems: [],
      voiceNote: null,
      rawLinkInput: sharedText,
      sharedLink: null,
      locationText: "",
      weather: "",
      mood: ""
    };
    state.showCompose = true;
    render();
    const card = await parseLinkInput(sharedText);
    if (card && state.composeDraft) {
      state.composeDraft.sharedLink = card;
      render();
    }
  };

  window.onBackupSavedResult = function (ok) {
    if (ok) {
      markBackupSuccess();
      render();
    }
    showToast(ok ? "备份已保存" : "已取消");
  };

  async function bootstrap() {
    if (state.moments.length === 0 && !localStorage.getItem("solomoments.seeded_v4")) {
      state.moments = createSeedMoments();
    }
    if (isGlassRefractionDemo && state.moments.length > 0) {
      // 在光学折射特写演示模式下，为首条动态附上海景胶片大图，使悬浮胶囊正好压在海平线色彩交界处展示凸透镜折射
      state.moments[0].mediaItems = [{ id: "m-sea-demo", kind: "image", dataUrl: "img/cover_blue_hour.jpg" }];
    }
    render();

    const savedFont = await dbGet("customFontDataUrl");
    if (savedFont && savedFont.dataUrl) {
      try {
        const face = new FontFace("UserUploadedFont", `url(${savedFont.dataUrl})`);
        await face.load();
        document.fonts.add(face);
      } catch (_) {}
    }

    const savedProfile = await dbGet("profile");
    if (savedProfile) state.profile = savedProfile;

    const savedMoments = await dbGet("moments");
    if (Array.isArray(savedMoments) && savedMoments.length > 0 && localStorage.getItem("solomoments.seeded_v4")) {
      state.moments = savedMoments;
    } else if (!localStorage.getItem("solomoments.seeded_v4")) {
      localStorage.setItem("solomoments.seeded_v4", "1");
      state.moments = createSeedMoments();
      await persistAll();
    }
    if (isGlassRefractionDemo && state.moments.length > 0) {
      state.moments[0].mediaItems = [{ id: "m-sea-demo", kind: "image", dataUrl: "img/cover_blue_hour.jpg" }];
    }
    render();

    // iOS 桌面 Web App (PWA) 持久化存储保护与离线 Service Worker 注册
    try {
      if (navigator.storage && typeof navigator.storage.persist === "function") {
        navigator.storage.persist().catch(function () {});
      }
      if ("serviceWorker" in navigator && /^https?:$/i.test(window.location.protocol)) {
        navigator.serviceWorker.register("./sw.js").catch(function () {});
      }
      const params = new URLSearchParams(window.location.search);
      const sharedPayload = [params.get("title"), params.get("text"), params.get("url")]
        .filter(Boolean)
        .join("\n")
        .trim();
      if (sharedPayload) {
        window.history.replaceState({}, document.title, window.location.pathname);
        window.receiveAndroidSharedText(sharedPayload);
      }
    } catch (_) {}
  }

  bootstrap();
})();
