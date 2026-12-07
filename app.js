import { renderChordSvg, TUNINGS, transposeChordName } from "./data/chords.js";

const SEGMENTS_STORAGE_KEY = "irish_sesnovka_segments_v1";
const CUSTOM_SETS_KEY = "irish_sesnovka_custom_sets_v1";
const ADDED_TRACKS_KEY = "irish_sesnovka_added_tracks_v1";
const EDITED_TRACKS_KEY = "irish_sesnovka_edited_tracks_v1";
const DELETED_TRACKS_KEY = "irish_sesnovka_deleted_tracks_v1";
const PUBLIC_FOLDERS_KEY = "irish_sesnovka_pub_folders_v1";
const PUBLIC_CHORD_GRIDS_KEY = "irish_sesnovka_pub_grids_v1";

const PRIVATE_SEGMENTS_KEY = "irish_sesnovka_priv_segments_v1";
const PRIVATE_CUSTOM_SETS_KEY = "irish_sesnovka_priv_custom_sets_v1";
const PRIVATE_ADDED_TRACKS_KEY = "irish_sesnovka_priv_added_tracks_v1";
const PRIVATE_EDITED_TRACKS_KEY = "irish_sesnovka_priv_edited_tracks_v1";
const PRIVATE_DELETED_TRACKS_KEY = "irish_sesnovka_priv_deleted_tracks_v1";
const PRIVATE_FOLDERS_KEY = "irish_sesnovka_priv_folders_v1";
const PRIVATE_CHORD_GRIDS_KEY = "irish_sesnovka_priv_grids_v1";

const CLOUD_URL_KEY = "irish_sesnovka_cloud_url_v1";
const THEME_STORAGE_KEY = "irish_sesnovka_theme_v1";

// Paste your Google Apps Script or Firebase Realtime DB (.json) URL here once,
// so all curators sync automatically with zero setup!
const DEFAULT_CLOUD_SYNC_URL = "https://script.google.com/macros/s/AKfycbxuksi-m0N2lz7pGFJyeESRZLdJwPS5ZsRnQZvYCzN1vlenUQRCsOuly1ibXWjuY90/exec";

// SHA-256 hash of the team PIN
const PIN_SHA256 = "158a323a7ba44870f23d96f1516dd70aa48e9a72db4ebb026b0a89e212a208ab";
const PIN_SESSION_KEY = "irish_sesnovka_pin_vunlocked";

const MODE_LABELS = {
  Dmajor: "D major", Gmajor: "G major", Cmajor: "C major", Amajor: "A major",
  Fmajor: "F major", Bbmajor: "Bb major", Emajor: "E major",
  Edorian: "E dorian", Adorian: "A dorian", Ddorian: "D dorian",
  Gdorian: "G dorian", Bdorian: "B dorian", Fdorian: "F dorian",
  Eminor: "E minor", Aminor: "A minor", Bminor: "B minor",
  Dminor: "D minor", Gminor: "G minor", "F#minor": "F# minor",
  Amixolydian: "A mixolydian", Dmixolydian: "D mixolydian",
  Gmixolydian: "G mixolydian", Emixolydian: "E mixolydian"
};

const SHARP_ORDER = ["F#", "C#", "G#", "D#", "A#", "E#", "B#"];
const FLAT_ORDER = ["Bb", "Eb", "Ab", "Db", "Gb", "Cb", "Fb"];
const MAJOR_FIFTHS = {
  Cb: -7, Gb: -6, Db: -5, Ab: -4, Eb: -3, Bb: -2, F: -1,
  C: 0, G: 1, D: 2, A: 3, E: 4, B: 5, "F#": 6, "C#": 7
};
const MODE_OFFSETS = {
  lydian: 1, major: 0, maj: 0, mixolydian: -1, mix: -1,
  dorian: -2, dor: -2, minor: -3, min: -3, aeolian: -3,
  phrygian: -4, locrian: -5
};

function getKeyAccidentals(modeStr) {
  const m = (modeStr || "Dmajor").trim();
  const match = m.match(/^([A-G][#b]?)(.*)$/i);
  if (!match) return [];
  const tonic = match[1].charAt(0).toUpperCase() + match[1].slice(1);
  const modeName = (match[2] || "major").toLowerCase().trim();
  const baseFifths = MAJOR_FIFTHS[tonic];
  if (baseFifths === undefined) return [];
  const offset = MODE_OFFSETS[modeName] ?? 0;
  const fifths = baseFifths + offset;
  if (fifths > 0) return SHARP_ORDER.slice(0, Math.min(7, fifths));
  if (fifths < 0) return FLAT_ORDER.slice(0, Math.min(7, -fifths));
  return [];
}

function formatHarpAccidentals(acc) {
  return acc.length ? acc.join(", ") : "Natural (no #/b)";
}

function getHarpChangeText(prevAcc, currAcc) {
  const changes = [];
  prevAcc.forEach(a => {
    if (!currAcc.includes(a)) {
      changes.push(`${a} → ${a[0]}♮`);
    }
  });
  currAcc.forEach(a => {
    if (!prevAcc.includes(a)) {
      changes.push(`${a[0]}♮ → ${a}`);
    }
  });
  return changes.length ? changes.join(", ") : "";
}

const MODE_CHORDS = {
  Dmajor: ["D", "G", "A", "Bm", "Em"],
  Gmajor: ["G", "C", "D", "Em", "Am"],
  Cmajor: ["C", "F", "G", "Am", "Dm"],
  Amajor: ["A", "D", "E", "F#m", "Bm"],
  Edorian: ["Em", "D", "G", "A", "Bm"],
  Adorian: ["Am", "G", "D", "Em", "C"],
  Ddorian: ["Dm", "C", "G", "Am", "F"],
  Eminor: ["Em", "D", "C", "G", "Am"],
  Aminor: ["Am", "G", "F", "C", "Em"],
  Bminor: ["Bm", "A", "G", "D", "Em"],
  Amixolydian: ["A", "G", "D", "Em"],
  Dmixolydian: ["D", "C", "G", "Am"],
  Gmixolydian: ["G", "F", "C", "Dm"]
};

function loadJson(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback)); }
  catch { return fallback; }
}
function saveJson(key, val) {
  localStorage.setItem(key, JSON.stringify(val));
}

let savedSegmentsMap = loadJson(SEGMENTS_STORAGE_KEY, {});
let savedCustomSets = loadJson(CUSTOM_SETS_KEY, []);
let savedAddedTracks = loadJson(ADDED_TRACKS_KEY, []);
let savedEditedTracks = loadJson(EDITED_TRACKS_KEY, {});
let savedDeletedTracks = loadJson(DELETED_TRACKS_KEY, []);
let savedFolders = loadJson(PUBLIC_FOLDERS_KEY, []);
let savedChordGrids = loadJson(PUBLIC_CHORD_GRIDS_KEY, {});

let privateSegmentsMap = loadJson(PRIVATE_SEGMENTS_KEY, {});
let privateCustomSets = loadJson(PRIVATE_CUSTOM_SETS_KEY, []);
let privateAddedTracks = loadJson(PRIVATE_ADDED_TRACKS_KEY, []);
let privateEditedTracks = loadJson(PRIVATE_EDITED_TRACKS_KEY, {});
let privateDeletedTracks = loadJson(PRIVATE_DELETED_TRACKS_KEY, []);
let privateFolders = loadJson(PRIVATE_FOLDERS_KEY, []);
let privateChordGrids = loadJson(PRIVATE_CHORD_GRIDS_KEY, {});

let currentCapo = 0;

let cloudSyncUrl = localStorage.getItem(CLOUD_URL_KEY) || DEFAULT_CLOUD_SYNC_URL;

// State
let baseItems = [];
let allItems = [];
let activeItem = null;
let activeTuning = "dadgad";
let synthControl = null;

// Bundled BSS 2024 audio path helper
function getLocalAudioUrl(relativePath) {
  if (!relativePath) return "";
  return "./audio/bss/" + relativePath.split("/").map(encodeURIComponent).join("/");
}

// Playback & Loop state
let ytPlayer = null;
let ytApiReady = false;
let pendingVideoId = null;
let loopA = null;
let loopB = null;
let loopEnabled = false;
let loopWatcherId = null;

// Sequence playback state
let seqQueue = [];
let seqPos = 0;
let seqActive = false;

// Custom Set stacked players state
let customSetControllers = []; // { step, idx, getTime, seekTo, play, pause, setRate, cardEl, loopActive }
let customSetSeqActive = false;
let customSetSeqQueue = []; // { stepIdx, repNum, totalReps }
let customSetSeqPos = 0;

// DOM Elements
const headerCountBadge = document.getElementById("header-count-badge");
const btnSessionMode = document.getElementById("btn-session-mode");
const mainPaceLabel = document.getElementById("main-pace-label");

const searchInput = document.getElementById("search-input");
const filterSource = document.getElementById("filter-source");
const filterRhythm = document.getElementById("filter-rhythm");
const filterFolder = document.getElementById("filter-folder");
const assignFolderSelect = document.getElementById("assign-folder-select");
const tuneCountEl = document.getElementById("tune-count");
const tuneListEl = document.getElementById("tune-list");

const tuneTitleEl = document.getElementById("tune-title");
const tuneBadgesEl = document.getElementById("tune-badges");
const sessionLinksEl = document.getElementById("session-links");

const tabModeMain = document.getElementById("tab-mode-main");
const tabModeSynth = document.getElementById("tab-mode-synth");
const panelMain = document.getElementById("panel-main");
const panelSynth = document.getElementById("panel-synth");

const ytPlayerWrap = document.getElementById("yt-player-wrap");
const localPlayerWrap = document.getElementById("local-player-wrap");
const localNowPlaying = document.getElementById("local-now-playing");
const localAudio = document.getElementById("local-audio");
localAudio.preservesPitch = true;
localAudio.addEventListener("error", () => {
  if (localAudio.getAttribute("src")) {
    localNowPlaying.textContent = `Audio not uploaded yet (${activeItem?.relativePath || "missing MP3"}). Use Analog Synth (ABC) or upload this file to audio/bss/.`;
  }
});

const customSetPlayersEl = document.getElementById("custom-set-players");
const basicYtAttachEl = document.getElementById("basic-yt-attach");
const linkBasicYtSearch = document.getElementById("link-basic-yt-search");
const basicYtUrlInput = document.getElementById("basic-yt-url");
const manualAbRow = document.getElementById("manual-ab-row");
const segmentsBox = document.getElementById("segments-box");

const speedButtons = document.querySelectorAll("#main-speed-buttons .speed-btn");
const autoLoopButtonsEl = document.getElementById("auto-loop-buttons");
const btnSetA = document.getElementById("btn-set-a");
const btnSetB = document.getElementById("btn-set-b");
const valAEl = document.getElementById("val-a");
const valBEl = document.getElementById("val-b");
const btnToggleLoop = document.getElementById("btn-toggle-loop");
const btnClearLoop = document.getElementById("btn-clear-loop");

// Segments & Sequence DOM
const segmentsListEl = document.getElementById("segments-list");
const btnAddSegment = document.getElementById("btn-add-segment");
const btnSavePrivate = document.getElementById("btn-save-private");
const btnSavePublic = document.getElementById("btn-save-public");
const btnPlaySequence = document.getElementById("btn-play-sequence");
const btnStopSequence = document.getElementById("btn-stop-sequence");
const sequenceStatusEl = document.getElementById("sequence-status");

// Synth DOM
const synthTuneSelect = document.getElementById("synth-tune-select");
const synthInstrumentEl = document.getElementById("synth-instrument");
const synthAccompEl = document.getElementById("synth-accomp");
const synthBodhranEl = document.getElementById("synth-bodhran");
const tempoSlider = document.getElementById("tempo-slider");
const tempoPercentEl = document.getElementById("tempo-percent");
const tempoBpmEl = document.getElementById("tempo-bpm");
const btnResetTempo = document.getElementById("btn-reset-tempo");
const audioStatusEl = document.getElementById("audio-status");

const papersContainer = document.getElementById("papers-container");
const sheetEditVisibility = document.getElementById("sheet-edit-visibility");
const chordsSourceNoteEl = document.getElementById("chords-source-note");
const capoSelect = document.getElementById("capo-select");
const chordDiagramsEl = document.getElementById("chord-diagrams");
const tuningTabBtns = document.querySelectorAll(".tab-btn");

// Mobile Drawer & Sticky Transport DOM
const sidebarEl = document.getElementById("sidebar");
const btnToggleDrawer = document.getElementById("btn-toggle-drawer");
const mobileCurrentTitle = document.getElementById("mobile-current-title");
const mobilePaceBadge = document.getElementById("mobile-pace-badge");
const btnMobilePlaySeq = document.getElementById("btn-mobile-play-seq");
const btnMobileStopSeq = document.getElementById("btn-mobile-stop-seq");
const btnMobileMet = document.getElementById("btn-mobile-met");

// Metronome & Count-in DOM
const countInToggle = document.getElementById("count-in-toggle");
const metRhythmEl = document.getElementById("met-rhythm");
const metBpmSlider = document.getElementById("met-bpm-slider");
const btnMetMinus = document.getElementById("btn-met-minus");
const btnMetPlus = document.getElementById("btn-met-plus");
const metBpmDisplay = document.getElementById("met-bpm-display");
const btnMetToggle = document.getElementById("btn-met-toggle");

// DADGAD Cheatsheet DOM
const dadgadCheatsheetModal = document.getElementById("dadgad-cheatsheet-modal");
const dadgadCheatsheetBody = document.getElementById("dadgad-cheatsheet-body");

// Custom Set Builder DOM
const setBuilderModal = document.getElementById("set-builder-modal");
const btnOpenSetBuilder = document.getElementById("btn-open-set-builder");
const customSetNameEl = document.getElementById("custom-set-name");
const builderTrackSelect = document.getElementById("builder-track-select");
const builderTrackRepeats = document.getElementById("builder-track-repeats");
const btnBuilderAdd = document.getElementById("btn-builder-add");
const builderQueueEl = document.getElementById("builder-queue");
const btnBuilderSave = document.getElementById("btn-builder-save");
let builderSteps = [];

// YouTube IFrame API
window.onYouTubeIframeAPIReady = () => {
  ytApiReady = true;
  if (pendingVideoId) {
    createOrLoadYtPlayer(pendingVideoId);
    pendingVideoId = null;
  }
};

(function injectYtScript() {
  const tag = document.createElement("script");
  tag.src = "https://www.youtube.com/iframe_api";
  document.head.appendChild(tag);
})();

function formatTime(sec) {
  if (sec === null || !isFinite(sec)) return "--:--.--";
  const m = Math.floor(sec / 60);
  const rem = sec - m * 60;
  const s = rem.toFixed(2).padStart(5, "0");
  return `${m}:${s}`;
}

function parseTimeStr(str) {
  const clean = String(str || "").trim();
  if (/^\d+(\.\d+)?$/.test(clean)) return Number(clean);
  const parts = clean.split(":");
  if (parts.length === 2) {
    return (Number(parts[0]) || 0) * 60 + (Number(parts[1]) || 0);
  }
  return 0;
}

function getActiveDuration() {
  if (!activeItem) return 180;
  if (activeItem.sourceType === "youtube" && ytPlayer && typeof ytPlayer.getDuration === "function") {
    const d = ytPlayer.getDuration();
    if (d > 0) return d;
  }
  if (isFinite(localAudio.duration) && localAudio.duration > 0) {
    return localAudio.duration;
  }
  return activeItem.durationSeconds || 180;
}

function getCurrentTime() {
  if (!activeItem) return 0;
  if (activeItem.sourceType === "youtube" || (activeItem.sourceType === "custom-set" && !ytPlayerWrap.classList.contains("hidden"))) {
    if (ytPlayer && typeof ytPlayer.getCurrentTime === "function") return ytPlayer.getCurrentTime();
  }
  if (!localPlayerWrap.classList.contains("hidden")) {
    return localAudio.currentTime || 0;
  }
  return 0;
}

function seekTo(sec) {
  if (!activeItem) return;
  if (!ytPlayerWrap.classList.contains("hidden") && ytPlayer && typeof ytPlayer.seekTo === "function") {
    ytPlayer.seekTo(sec, true);
    if (typeof ytPlayer.playVideo === "function") ytPlayer.playVideo();
  } else if (!localPlayerWrap.classList.contains("hidden")) {
    localAudio.currentTime = sec;
    if (localAudio.src) localAudio.play();
  }
}

function updateLoopUI() {
  valAEl.textContent = formatTime(loopA);
  valBEl.textContent = formatTime(loopB);
  btnToggleLoop.textContent = loopEnabled ? "Loop: ON" : "Loop: OFF";
  btnToggleLoop.classList.toggle("btn-loop-on", loopEnabled);
}

function startWatcher() {
  if (loopWatcherId) clearInterval(loopWatcherId);
  loopWatcherId = setInterval(() => {
    // 0. Custom Set stacked players watcher
    if (activeItem?.sourceType === "custom-set") {
      if (customSetSeqActive && customSetSeqQueue.length) {
        const entry = customSetSeqQueue[customSetSeqPos];
        const ctrl = customSetControllers[entry.stepIdx];
        if (ctrl && ctrl.step.end > ctrl.step.start && ctrl.getTime() >= ctrl.step.end) {
          ctrl.pause();
          customSetSeqPos = (customSetSeqPos + 1) % customSetSeqQueue.length;
          const nextEntry = customSetSeqQueue[customSetSeqPos];
          const nextCtrl = customSetControllers[nextEntry.stepIdx];
          if (nextCtrl) {
            customSetControllers.forEach((c, i) => c.cardEl.classList.toggle("active-step", i === nextEntry.stepIdx));
            nextCtrl.setRate(nextCtrl.step.rate || 1.0);
            nextCtrl.seekTo(nextCtrl.step.start || 0);
            nextCtrl.play();
          }
        }
        return;
      }
      // Individual per-card loops
      customSetControllers.forEach(ctrl => {
        if (ctrl.loopActive && ctrl.step.end > ctrl.step.start) {
          const ct = ctrl.getTime();
          if (ct >= ctrl.step.end || ct < ctrl.step.start - 0.1) {
            ctrl.seekTo(ctrl.step.start);
          }
        }
      });
      return;
    }

    const t = getCurrentTime();

    // 1. Sequence playback mode (e.g. 3x Tune 1 -> 3x Tune 2)
    if (seqActive && seqQueue.length) {
      const currentEntry = seqQueue[seqPos];
      if (t >= currentEntry.seg.end) {
        seqPos++;
        if (seqPos >= seqQueue.length) {
          seqPos = 0;
        }
        const nextEntry = seqQueue[seqPos];
        updateSequenceUI();
        seekTo(nextEntry.seg.start);
      }
      return;
    }

    // 2. Standard A-B loop mode
    if (loopEnabled && loopA !== null && loopB !== null && loopB > loopA) {
      if (t >= loopB || t < loopA - 0.1) {
        seekTo(loopA);
      }
    }
  }, 40);
}

function activateAutoLoop(startSec, endSec) {
  stopSequence();
  loopA = Math.max(0, startSec);
  loopB = Math.max(loopA + 1, endSec);
  loopEnabled = true;
  updateLoopUI();
  seekTo(loopA);
  startWatcher();
}

function createOrLoadYtPlayer(videoId) {
  ytPlayerWrap.classList.remove("hidden");
  if (!ytApiReady || !window.YT || !window.YT.Player) {
    pendingVideoId = videoId;
    return;
  }
  if (ytPlayer) {
    ytPlayer.loadVideoById(videoId);
    return;
  }
  ytPlayer = new window.YT.Player("yt-player", {
    videoId,
    playerVars: { rel: 0, modestbranding: 1 },
    events: {
      onReady: () => {
        const activeRateBtn = document.querySelector("#main-speed-buttons .speed-btn.active");
        if (activeRateBtn) ytPlayer.setPlaybackRate(Number(activeRateBtn.dataset.rate));
        startWatcher();
      }
    }
  });
}

// Segments Logic (Private overrides Public)
function getSegmentsForItem(item) {
  if (privateSegmentsMap[item.id] && privateSegmentsMap[item.id].length) {
    return privateSegmentsMap[item.id];
  }
  if (savedSegmentsMap[item.id] && savedSegmentsMap[item.id].length) {
    return savedSegmentsMap[item.id];
  }
  const dur = item.durationSeconds || 180;
  const tunes = item.tunes || [];
  const defaults = [];

  if (tunes.length > 1) {
    const segLen = Math.round(dur / tunes.length);
    tunes.forEach((t, idx) => {
      defaults.push({
        label: `Tune ${idx + 1}: ${t.title}`,
        start: idx * segLen,
        end: (idx + 1) * segLen,
        repeats: 3
      });
    });
  } else {
    defaults.push({
      label: `Tune 1: ${tunes[0]?.title || item.title}`,
      start: 0,
      end: dur,
      repeats: 3
    });
  }
  return defaults;
}

function saveSegmentsForActive(segs, asPublic = false) {
  if (!activeItem) return;
  if (asPublic) {
    savedSegmentsMap[activeItem.id] = segs;
    saveJson(SEGMENTS_STORAGE_KEY, savedSegmentsMap);
    delete privateSegmentsMap[activeItem.id];
    saveJson(PRIVATE_SEGMENTS_KEY, privateSegmentsMap);
    autoPushCloudSync();
  } else {
    privateSegmentsMap[activeItem.id] = segs;
    saveJson(PRIVATE_SEGMENTS_KEY, privateSegmentsMap);
  }
}

function renderSegmentsEditor() {
  if (!activeItem) return;
  const segs = getSegmentsForItem(activeItem);
  segmentsListEl.innerHTML = "";

  segs.forEach((seg, idx) => {
    const row = document.createElement("div");
    row.className = "segment-row";
    if (seqActive && seqQueue[seqPos]?.segIndex === idx) {
      row.classList.add("active-seg");
    }

    row.innerHTML = `
      <input type="text" class="seg-label-input" value="${seg.label}" aria-label="Segment name" />
      <div class="seg-time-group">
        <span>Start:</span>
        <input type="text" class="seg-time-input seg-start" value="${formatTime(seg.start)}" />
        <button type="button" class="btn btn-small btn-now-start" title="Capture current time">Now</button>
      </div>
      <div class="seg-time-group">
        <span>End:</span>
        <input type="text" class="seg-time-input seg-end" value="${formatTime(seg.end)}" />
        <button type="button" class="btn btn-small btn-now-end" title="Capture current time">Now</button>
      </div>
      <div class="seg-time-group">
        <span>×</span>
        <input type="number" class="seg-rep-input" min="0" max="20" value="${seg.repeats}" title="Repeats in sequence" />
      </div>
      <div style="display: flex; gap: 0.25rem; flex-wrap: wrap;">
        <button type="button" class="btn btn-small btn-move-up" title="Move Up" ${idx === 0 ? "disabled" : ""}>Up</button>
        <button type="button" class="btn btn-small btn-move-down" title="Move Down" ${idx === segs.length - 1 ? "disabled" : ""}>Down</button>
        <button type="button" class="btn btn-small btn-insert-below" title="Insert Segment Below">+ Below</button>
        <button type="button" class="btn btn-small btn-loop-seg" title="Loop this segment">Loop</button>
        <button type="button" class="btn btn-small btn-del-seg" title="Remove segment">Del</button>
      </div>
    `;

    const labelIn = row.querySelector(".seg-label-input");
    const startIn = row.querySelector(".seg-start");
    const endIn = row.querySelector(".seg-end");
    const repIn = row.querySelector(".seg-rep-input");

    const sync = (chainNextEnd = false) => {
      const newStart = parseTimeStr(startIn.value);
      const newEnd = parseTimeStr(endIn.value);
      segs[idx] = {
        label: labelIn.value.trim() || `Segment ${idx + 1}`,
        start: newStart,
        end: newEnd,
        repeats: Math.max(0, Number(repIn.value) || 0)
      };
      if (chainNextEnd && idx + 1 < segs.length) {
        segs[idx + 1].start = newEnd;
        if (segs[idx + 1].end <= newEnd) {
          segs[idx + 1].end = newEnd + 16;
        }
      }
      saveSegmentsForActive(segs);
      renderAutoLoopButtons(activeItem);
      if (chainNextEnd) {
        renderSegmentsEditor();
      }
    };

    labelIn.addEventListener("change", () => sync(false));
    startIn.addEventListener("change", () => sync(false));
    endIn.addEventListener("change", () => sync(true));
    repIn.addEventListener("change", () => sync(false));

    row.querySelector(".btn-now-start").addEventListener("click", () => {
      const t = Number(getCurrentTime().toFixed(2));
      startIn.value = formatTime(t);
      sync(false);
    });

    row.querySelector(".btn-now-end").addEventListener("click", () => {
      const t = Number(getCurrentTime().toFixed(2));
      endIn.value = formatTime(t);
      sync(true);
    });

    row.querySelector(".btn-loop-seg").addEventListener("click", () => {
      sync(false);
      activateAutoLoop(segs[idx].start, segs[idx].end);
    });

    row.querySelector(".btn-move-up").addEventListener("click", () => {
      if (idx === 0) return;
      [segs[idx - 1], segs[idx]] = [segs[idx], segs[idx - 1]];
      saveSegmentsForActive(segs);
      renderSegmentsEditor();
      renderAutoLoopButtons(activeItem);
    });

    row.querySelector(".btn-move-down").addEventListener("click", () => {
      if (idx >= segs.length - 1) return;
      [segs[idx], segs[idx + 1]] = [segs[idx + 1], segs[idx]];
      saveSegmentsForActive(segs);
      renderSegmentsEditor();
      renderAutoLoopButtons(activeItem);
    });

    row.querySelector(".btn-insert-below").addEventListener("click", () => {
      const refStart = segs[idx].start;
      const refEnd = segs[idx].end;
      const mid = Number(((refStart + refEnd) / 2).toFixed(2));
      segs.splice(idx + 1, 0, {
        label: `Section after ${segs[idx].label}`,
        start: mid,
        end: refEnd,
        repeats: 2
      });
      saveSegmentsForActive(segs);
      renderSegmentsEditor();
      renderAutoLoopButtons(activeItem);
    });

    row.querySelector(".btn-del-seg").addEventListener("click", () => {
      segs.splice(idx, 1);
      saveSegmentsForActive(segs);
      renderSegmentsEditor();
      renderAutoLoopButtons(activeItem);
    });

    segmentsListEl.appendChild(row);
  });
}

btnAddSegment.addEventListener("click", () => {
  if (!activeItem) return;
  const segs = getSegmentsForItem(activeItem);
  const lastEnd = segs.length ? segs[segs.length - 1].end : 0;
  segs.push({
    label: `Segment ${segs.length + 1}`,
    start: lastEnd,
    end: lastEnd + 16,
    repeats: 3
  });
  saveSegmentsForActive(segs);
  renderSegmentsEditor();
  renderAutoLoopButtons(activeItem);
});

btnSavePrivate.addEventListener("click", () => {
  if (!activeItem) return;
  if (activeItem.sourceType === "custom-set") {
    saveJson(PRIVATE_CUSTOM_SETS_KEY, privateCustomSets);
    saveJson(CUSTOM_SETS_KEY, savedCustomSets);
  } else {
    const segs = getSegmentsForItem(activeItem);
    saveSegmentsForActive(segs, false);
  }
  const orig = btnSavePrivate.textContent;
  btnSavePrivate.textContent = "Saved Privately";
  setTimeout(() => { btnSavePrivate.textContent = orig; }, 1500);
});

btnSavePublic.addEventListener("click", async () => {
  if (!activeItem) return;
  if (activeItem.sourceType === "custom-set") {
    if (activeItem.isPrivate) {
      // Promote private set to public
      privateCustomSets = privateCustomSets.filter(x => x.id !== activeItem.id);
      activeItem.isPrivate = false;
      savedCustomSets.unshift(activeItem);
      saveJson(PRIVATE_CUSTOM_SETS_KEY, privateCustomSets);
    }
    saveJson(CUSTOM_SETS_KEY, savedCustomSets);
  } else {
    const segs = getSegmentsForItem(activeItem);
    saveSegmentsForActive(segs, true);
  }
  const orig = btnSavePublic.textContent;
  btnSavePublic.textContent = "Syncing…";
  await autoPushCloudSync();
  btnSavePublic.textContent = "Saved Public";
  setTimeout(() => { btnSavePublic.textContent = orig; }, 1500);
});

function updateSequenceUI() {
  if (!seqActive || !seqQueue.length) {
    sequenceStatusEl.textContent = "";
    btnPlaySequence.classList.remove("hidden");
    btnStopSequence.classList.add("hidden");
    btnMobilePlaySeq.classList.remove("hidden");
    btnMobileStopSeq.classList.add("hidden");
    renderSegmentsEditor();
    return;
  }
  const cur = seqQueue[seqPos];
  const next = seqQueue[(seqPos + 1) % seqQueue.length];
  sequenceStatusEl.textContent = `Sequence: "${cur.seg.label}" (rep ${cur.repNum}/${cur.totalReps}) → next: "${next.seg.label}"`;
  btnPlaySequence.classList.add("hidden");
  btnStopSequence.classList.remove("hidden");
  btnMobilePlaySeq.classList.add("hidden");
  btnMobileStopSeq.classList.remove("hidden");
  renderSegmentsEditor();
}

function stopSequence() {
  seqActive = false;
  seqQueue = [];
  seqPos = 0;
  customSetSeqActive = false;
  customSetSeqQueue = [];
  customSetSeqPos = 0;
  customSetControllers.forEach(c => {
    c.pause();
    c.cardEl.classList.remove("active-step");
  });
  btnPlaySequence.classList.remove("hidden");
  btnStopSequence.classList.add("hidden");
  btnMobilePlaySeq.classList.remove("hidden");
  btnMobileStopSeq.classList.add("hidden");
  updateSequenceUI();
}

btnPlaySequence.addEventListener("click", async () => {
  if (!activeItem) return;

  if (activeItem.sourceType === "custom-set") {
    const q = [];
    customSetControllers.forEach((ctrl, stepIdx) => {
      const reps = Math.max(0, Number(ctrl.step.repeats) || 0);
      for (let r = 1; r <= reps; r++) {
        q.push({ stepIdx, repNum: r, totalReps: reps });
      }
    });
    if (!q.length) {
      alert("Set at least 1 repeat on a track in your custom set.");
      return;
    }
    await runCountInIfEnabled();
    customSetControllers.forEach(c => { c.loopActive = false; c.pause(); });
    customSetSeqQueue = q;
    customSetSeqPos = 0;
    customSetSeqActive = true;
    const first = customSetControllers[q[0].stepIdx];
    first.cardEl.classList.add("active-step");
    first.setRate(first.step.rate || 1.0);
    first.seekTo(first.step.start || 0);
    first.play();
    btnPlaySequence.classList.add("hidden");
    btnStopSequence.classList.remove("hidden");
    btnMobilePlaySeq.classList.add("hidden");
    btnMobileStopSeq.classList.remove("hidden");
    sequenceStatusEl.textContent = `Playing Custom Set Sequence (${q.length} total parts)...`;
    startWatcher();
    return;
  }

  const segs = getSegmentsForItem(activeItem);
  const queue = [];
  segs.forEach((seg, segIndex) => {
    if (seg.repeats > 0 && seg.end > seg.start) {
      for (let r = 1; r <= seg.repeats; r++) {
        queue.push({ segIndex, seg, repNum: r, totalReps: seg.repeats });
      }
    }
  });
  if (!queue.length) {
    alert("Add at least one segment with End > Start and Repeats > 0.");
    return;
  }
  await runCountInIfEnabled();
  loopEnabled = false;
  updateLoopUI();
  seqQueue = queue;
  seqPos = 0;
  seqActive = true;
  updateSequenceUI();
  seekTo(seqQueue[0].seg.start);
  startWatcher();
});

btnStopSequence.addEventListener("click", stopSequence);

// Custom Set Builder
function populateBuilderSelect() {
  builderTrackSelect.innerHTML = "";
  const sorted = [...baseItems].sort((a, b) => {
    if (a.sourceType === "local" && b.sourceType !== "local") return -1;
    if (a.sourceType !== "local" && b.sourceType === "local") return 1;
    return a.title.localeCompare(b.title);
  });
  sorted.forEach(item => {
    const opt = document.createElement("option");
    opt.value = item.id;
    opt.textContent = `${item.title} (${item.rhythm})`;
    builderTrackSelect.appendChild(opt);
  });
}

function renderBuilderQueue() {
  builderQueueEl.innerHTML = "";
  if (!builderSteps.length) {
    builderQueueEl.innerHTML = `<p class="muted" style="font-size: 0.82rem;">No tracks added yet.</p>`;
    return;
  }
  builderSteps.forEach((step, idx) => {
    const div = document.createElement("div");
    div.className = "builder-item";
    div.innerHTML = `
      <span>${idx + 1}. <strong>${step.title}</strong> (${step.repeats}×)</span>
      <button type="button" class="btn btn-small">Remove</button>
    `;
    div.querySelector("button").addEventListener("click", () => {
      builderSteps.splice(idx, 1);
      renderBuilderQueue();
    });
    builderQueueEl.appendChild(div);
  });
}

btnOpenSetBuilder.addEventListener("click", () => {
  builderSteps = [];
  customSetNameEl.value = "";
  populateBuilderSelect();
  renderBuilderQueue();
  setBuilderModal.showModal();
});

btnBuilderAdd.addEventListener("click", () => {
  const item = baseItems.find(x => x.id === builderTrackSelect.value);
  if (!item) return;
  builderSteps.push({
    itemId: item.id,
    title: item.title,
    repeats: Math.max(1, Number(builderTrackRepeats.value) || 3),
    sourceType: item.sourceType,
    videoId: item.videoId || null,
    relativePath: item.relativePath || null,
    tunes: item.tunes || [],
    rhythm: item.rhythm
  });
  renderBuilderQueue();
});

btnBuilderSave.addEventListener("click", () => {
  if (!builderSteps.length) {
    alert("Add at least one track to your custom set.");
    return;
  }
  const isPublic = document.getElementById("custom-set-visibility").value === "public";
  const combinedTunes = builderSteps.flatMap(s => s.tunes || []);
  const newSet = {
    id: `cset-${Date.now()}`,
    title: customSetNameEl.value.trim() || `Custom Set (${builderSteps.map(s => s.title).join(" / ")})`,
    sourceType: "custom-set",
    sourceLabel: "Custom Sets",
    rhythm: builderSteps[0].rhythm || "Reel",
    durationSeconds: builderSteps.length * 120,
    steps: builderSteps,
    tunes: combinedTunes,
    isPrivate: !isPublic
  };
  if (isPublic) {
    savedCustomSets.unshift(newSet);
    saveJson(CUSTOM_SETS_KEY, savedCustomSets);
    autoPushCloudSync();
  } else {
    privateCustomSets.unshift(newSet);
    saveJson(PRIVATE_CUSTOM_SETS_KEY, privateCustomSets);
  }
  rebuildAllItems();
  selectItem(newSet);
  setBuilderModal.close();
});

function renderCustomSetPlayers(item) {
  customSetPlayersEl.innerHTML = "";
  customSetControllers = [];
  const steps = item.steps || [];

  steps.forEach((step, idx) => {
    if (typeof step.start !== "number") step.start = 0;
    if (typeof step.end !== "number") step.end = 32;
    if (typeof step.rate !== "number") step.rate = 1.0;

    const card = document.createElement("div");
    card.className = "custom-set-player-card";
    card.innerHTML = `
      <div class="custom-set-card-header">
        <strong>${idx + 1}. ${step.title}</strong>
        <span class="badge secondary">${step.sourceType === "youtube" ? "YouTube" : "BSS MP3"}</span>
      </div>
      <div class="custom-set-card-media"></div>
      <div class="custom-set-card-controls">
        <div class="seg-time-group">
          <span>Start:</span>
          <input type="text" class="seg-time-input step-start" value="${formatTime(step.start)}" />
          <button type="button" class="btn btn-small step-now-start">Now</button>
        </div>
        <div class="seg-time-group">
          <span>End:</span>
          <input type="text" class="seg-time-input step-end" value="${formatTime(step.end)}" />
          <button type="button" class="btn btn-small step-now-end">Now</button>
        </div>
        <div class="seg-time-group">
          <span>×</span>
          <input type="number" class="seg-rep-input step-rep" min="0" max="20" value="${step.repeats || 3}" />
        </div>
        <div class="seg-time-group">
          <span>Speed:</span>
          <input type="number" class="seg-rep-input step-rate" min="0.5" max="1.25" step="0.05" value="${step.rate.toFixed(2)}" title="Match tempo across set" />
        </div>
        <button type="button" class="btn btn-small step-loop-btn">Loop: OFF</button>
      </div>
    `;

    const mediaBox = card.querySelector(".custom-set-card-media");
    let ctrl = {
      step,
      idx,
      cardEl: card,
      loopActive: false,
      getTime: () => 0,
      seekTo: () => {},
      play: () => {},
      pause: () => {},
      setRate: () => {}
    };

    if (step.sourceType === "youtube" && step.videoId) {
      const ytDiv = document.createElement("div");
      ytDiv.id = `cset-yt-${idx}`;
      ytDiv.className = "yt-video-box";
      mediaBox.appendChild(ytDiv);
      let stepYt = null;
      if (ytApiReady && window.YT && window.YT.Player) {
        stepYt = new window.YT.Player(ytDiv.id, {
          videoId: step.videoId,
          playerVars: { rel: 0, modestbranding: 1 }
        });
      }
      ctrl.getTime = () => (stepYt && typeof stepYt.getCurrentTime === "function" ? stepYt.getCurrentTime() : 0);
      ctrl.seekTo = (s) => { if (stepYt && typeof stepYt.seekTo === "function") stepYt.seekTo(s, true); };
      ctrl.play = () => { if (stepYt && typeof stepYt.playVideo === "function") stepYt.playVideo(); };
      ctrl.pause = () => { if (stepYt && typeof stepYt.pauseVideo === "function") stepYt.pauseVideo(); };
      ctrl.setRate = (r) => { if (stepYt && typeof stepYt.setPlaybackRate === "function") stepYt.setPlaybackRate(r); };
    } else {
      const audio = document.createElement("audio");
      audio.controls = true;
      audio.style.width = "100%";
      audio.preservesPitch = true;
      audio.src = getLocalAudioUrl(step.relativePath);
      const activeRateBtn = document.querySelector("#main-speed-buttons .speed-btn.active");
      if (activeRateBtn) audio.playbackRate = Number(activeRateBtn.dataset.rate);
      audio.addEventListener("loadedmetadata", () => {
        if (step.end === 32 && isFinite(audio.duration) && audio.duration > 0) {
          step.end = Number(audio.duration.toFixed(2));
          card.querySelector(".step-end").value = formatTime(step.end);
        }
      });
      mediaBox.appendChild(audio);
      ctrl.getTime = () => audio.currentTime || 0;
      ctrl.seekTo = (s) => { audio.currentTime = s; };
      ctrl.play = () => { audio.play(); };
      ctrl.pause = () => { audio.pause(); };
      ctrl.setRate = (r) => { audio.playbackRate = r; };
    }

    const startIn = card.querySelector(".step-start");
    const endIn = card.querySelector(".step-end");
    const repIn = card.querySelector(".step-rep");
    const rateIn = card.querySelector(".step-rate");
    const loopBtn = card.querySelector(".step-loop-btn");

    const syncStep = () => {
      step.start = parseTimeStr(startIn.value);
      step.end = parseTimeStr(endIn.value);
      step.repeats = Math.max(0, Number(repIn.value) || 0);
      step.rate = Math.min(1.25, Math.max(0.5, Number(rateIn.value) || 1.0));
      ctrl.setRate(step.rate);
      saveJson(PRIVATE_CUSTOM_SETS_KEY, privateCustomSets);
      saveJson(CUSTOM_SETS_KEY, savedCustomSets);
    };

    startIn.addEventListener("change", syncStep);
    endIn.addEventListener("change", syncStep);
    repIn.addEventListener("change", syncStep);
    rateIn.addEventListener("change", syncStep);

    card.querySelector(".step-now-start").addEventListener("click", () => {
      const t = Number(ctrl.getTime().toFixed(2));
      startIn.value = formatTime(t);
      syncStep();
    });

    card.querySelector(".step-now-end").addEventListener("click", () => {
      const t = Number(ctrl.getTime().toFixed(2));
      endIn.value = formatTime(t);
      syncStep();
    });

    loopBtn.addEventListener("click", () => {
      syncStep();
      ctrl.loopActive = !ctrl.loopActive;
      loopBtn.textContent = ctrl.loopActive ? "Loop: ON" : "Loop: OFF";
      loopBtn.classList.toggle("btn-loop-on", ctrl.loopActive);
      if (ctrl.loopActive) {
        ctrl.seekTo(step.start);
        ctrl.play();
        startWatcher();
      }
    });

    customSetControllers.push(ctrl);
    customSetPlayersEl.appendChild(card);
  });
}

// Filters (no parenthetical counts in sidebar dropdowns)
function initFilters() {
  const prevSrc = filterSource.value || "all";
  const prevRhythm = filterRhythm.value || "all";
  const prevFolder = filterFolder.value || "all";

  const sources = [];
  const rhythmCounts = {};
  allItems.forEach(item => {
    if (!sources.includes(item.sourceLabel)) sources.push(item.sourceLabel);
    rhythmCounts[item.rhythm] = (rhythmCounts[item.rhythm] || 0) + 1;
  });

  filterSource.innerHTML = `<option value="all">All sources</option>`;
  sources.forEach(s => {
    const opt = document.createElement("option");
    opt.value = s;
    opt.textContent = s;
    filterSource.appendChild(opt);
  });
  if ([...filterSource.options].some(o => o.value === prevSrc)) filterSource.value = prevSrc;

  filterRhythm.innerHTML = `<option value="all">All rhythms</option>`;
  Object.keys(rhythmCounts).sort((a, b) => rhythmCounts[b] - rhythmCounts[a]).forEach(r => {
    const opt = document.createElement("option");
    opt.value = r;
    opt.textContent = r;
    filterRhythm.appendChild(opt);
  });
  if ([...filterRhythm.options].some(o => o.value === prevRhythm)) filterRhythm.value = prevRhythm;

  const allFolders = [
    ...privateFolders.map(f => ({ ...f, isPrivate: true })),
    ...savedFolders
  ];
  filterFolder.innerHTML = `<option value="all">All tunebooks</option>`;
  assignFolderSelect.innerHTML = `<option value="">+ Add to Tunebook…</option>`;
  allFolders.forEach(f => {
    const label = f.isPrivate ? `${f.name} [Private]` : f.name;
    const opt1 = document.createElement("option");
    opt1.value = f.id;
    opt1.textContent = label;
    filterFolder.appendChild(opt1);

    const opt2 = document.createElement("option");
    opt2.value = f.id;
    opt2.textContent = label;
    assignFolderSelect.appendChild(opt2);
  });
  if ([...filterFolder.options].some(o => o.value === prevFolder)) filterFolder.value = prevFolder;
}

function getFilteredItems() {
  const q = searchInput.value.trim().toLowerCase();
  const src = filterSource.value;
  const r = filterRhythm.value;
  const fld = filterFolder.value;

  let folderTrackIds = null;
  if (fld !== "all") {
    const folderObj = [...privateFolders, ...savedFolders].find(f => f.id === fld);
    folderTrackIds = new Set(folderObj ? folderObj.trackIds : []);
  }

  return allItems.filter(item => {
    if (src !== "all" && item.sourceLabel !== src) return false;
    if (r !== "all" && item.rhythm !== r) return false;
    if (folderTrackIds && !folderTrackIds.has(item.id)) return false;
    if (q) {
      const inTitle = item.title.toLowerCase().includes(q);
      const inTunes = (item.tunes || []).some(t => t.title.toLowerCase().includes(q));
      if (!inTitle && !inTunes) return false;
    }
    return true;
  });
}

function renderList() {
  const filtered = getFilteredItems();
  tuneCountEl.textContent = `Showing ${filtered.length} of ${allItems.length} tracks`;
  tuneListEl.innerHTML = "";

  if (!filtered.length) {
    tuneListEl.innerHTML = `<li class="tune-item"><div class="tune-item-meta">No tracks match your filter.</div></li>`;
    return;
  }

  const fragment = document.createDocumentFragment();
  filtered.forEach(item => {
    const li = document.createElement("li");
    li.className = `tune-item ${activeItem && item.id === activeItem.id ? "active" : ""}`;
    const tuneCount = item.tunes?.length || 0;
    const keysSummary = [...new Set((item.tunes || []).map(t => MODE_LABELS[t.mode] || t.mode))].join(" → ");
    li.innerHTML = `
      <div class="tune-item-title">
        <span>${item.title}</span>
        ${item.isPrivate || item.hasPrivateEdits ? `<span class="badge private-stamp">Private</span>` : ""}
        ${tuneCount ? `<span class="yt-saved-dot" title="${tuneCount} matched tune(s)">${tuneCount} tune(s)</span>` : ""}
      </div>
      <div class="tune-item-meta">${item.rhythm}${keysSummary ? ` • ${keysSummary}` : ""}</div>
    `;
    li.addEventListener("click", () => selectItem(item));
    fragment.appendChild(li);
  });
  tuneListEl.appendChild(fragment);
}

function renderAutoLoopButtons(item) {
  autoLoopButtonsEl.innerHTML = "";
  const segs = getSegmentsForItem(item);

  if (item.sourceType !== "custom-set") {
    segs.forEach(seg => {
      const btn = document.createElement("button");
      btn.className = "btn btn-small";
      btn.type = "button";
      btn.textContent = `Loop ${seg.label} (${formatTime(seg.start)}–${formatTime(seg.end)})`;
      btn.addEventListener("click", () => activateAutoLoop(seg.start, seg.end));
      autoLoopButtonsEl.appendChild(btn);
    });
  }
}

function extractChordsFromAbc(abcText) {
  const matches = abcText.match(/"([^"]+)"/g) || [];
  const unique = [];
  matches.forEach(raw => {
    const clean = raw.replace(/"/g, "").trim();
    if (!clean || /^[<>^_@]/.test(clean)) return;
    if (!unique.includes(clean)) unique.push(clean);
  });
  return unique;
}

function renderChordDiagrams(item) {
  const tunes = item.tunes || [];
  let chords = [];
  let fromInline = false;

  tunes.forEach((t) => {
    const inline = extractChordsFromAbc(t.abc);
    if (inline.length) {
      fromInline = true;
      inline.forEach(c => { if (!chords.includes(c)) chords.push(c); });
    } else {
      (MODE_CHORDS[t.mode] || []).forEach(c => { if (!chords.includes(c)) chords.push(c); });
    }
  });

  if (!chords.length) chords = ["D", "G", "A", "Em"];
  chordsSourceNoteEl.textContent = currentCapo
    ? `Capo ${currentCapo}: showing played shapes (sounding chords transposed).`
    : (fromInline ? "Chords extracted from ABC notation." : "Suggested chords across all keys in this tune / set.");

  chordDiagramsEl.innerHTML = chords.map(ch => {
    const shape = currentCapo ? transposeChordName(ch, -currentCapo) : ch;
    const label = currentCapo && shape !== ch ? `${shape} (${ch})` : ch;
    return renderChordSvg(shape, activeTuning, label);
  }).join("");
}

function saveActiveTunesList(newTunesList, isPublic) {
  if (!activeItem) return;
  const targetMap = isPublic ? savedEditedTracks : privateEditedTracks;
  targetMap[activeItem.id] = {
    ...(targetMap[activeItem.id] || {}),
    tunes: newTunesList
  };
  saveJson(isPublic ? EDITED_TRACKS_KEY : PRIVATE_EDITED_TRACKS_KEY, targetMap);
  rebuildAllItems();
  const updated = allItems.find(x => x.id === activeItem.id);
  if (updated) selectItem(updated);
  if (isPublic) autoPushCloudSync();
}

function renderSheetMusicForSet(item) {
  papersContainer.innerHTML = "";
  const tunes = item.tunes || [];

  if (!tunes.length) {
    papersContainer.innerHTML = `<p class="muted">No sheet music attached yet. Use "+ Search &amp; Add from The Session" above.</p>`;
    return;
  }

  tunes.forEach((t, idx) => {
    const block = document.createElement("div");
    block.className = "set-tune-block";
    const keyLabel = MODE_LABELS[t.mode] || t.mode;
    const acc = getKeyAccidentals(t.mode);
    const harpLabel = formatHarpAccidentals(acc);
    const prevAcc = idx > 0 ? getKeyAccidentals(tunes[idx - 1].mode) : null;
    const changeText = prevAcc ? getHarpChangeText(prevAcc, acc) : "";

    block.innerHTML = `
      <div class="set-tune-header">
        <span class="set-tune-title">${tunes.length > 1 ? `Tune ${idx + 1}: ` : ""}${t.title}</span>
        <div class="badges">
          <span class="badge">${t.rhythm || item.rhythm}</span>
          <span class="badge secondary">${keyLabel}</span>
          <span class="badge secondary" title="Harp key signature">Harp: ${harpLabel}</span>
          ${changeText ? `<span class="badge private-stamp" title="Harp lever change from previous tune">Change: ${changeText}</span>` : ""}
          <button type="button" class="btn btn-small btn-replace-tune" title="Replace this sheet music 1-to-1">Replace</button>
          <button type="button" class="btn btn-small btn-delete-tune" title="Remove this sheet music">Delete</button>
          <a href="https://thesession.org/tunes/${t.tuneId}" target="_blank" rel="noopener" class="ext-link">The Session ↗</a>
        </div>
      </div>
      <div id="paper-${idx}" class="paper"></div>
    `;

    block.querySelector(".btn-replace-tune").addEventListener("click", () => {
      openSessionSearchModal(idx, t.title);
    });

    block.querySelector(".btn-delete-tune").addEventListener("click", () => {
      const updatedTunes = tunes.filter((_, i) => i !== idx);
      const isPublic = sheetEditVisibility.value === "public";
      saveActiveTunesList(updatedTunes, isPublic);
    });

    papersContainer.appendChild(block);

    ABCJS.renderAbc(`paper-${idx}`, t.abc, {
      responsive: "resize",
      add_classes: true
    });
  });
}

function injectMidiDirectives(abcText, programNumber, accompVal, bodhranOn = false) {
  const directives = [`%%MIDI program ${programNumber}`];
  if (accompVal === "mute") {
    directives.push("%%MIDI chordvol 0", "%%MIDI bassvol 0");
  } else {
    directives.push(`%%MIDI chordprog ${accompVal}`, `%%MIDI bassprog ${accompVal}`);
  }
  if (bodhranOn) {
    directives.push("%%MIDI drumon", "%%MIDI drum d2d2 41 43 90 60");
  }
  const lines = abcText.split(/\r?\n/);
  const keyIdx = lines.findIndex(line => /^\s*K:/i.test(line));
  if (keyIdx !== -1) {
    lines.splice(keyIdx + 1, 0, ...directives);
    return lines.join("\n");
  }
  return directives.join("\n") + "\n" + abcText;
}

function initSynthIfNeeded() {
  if (synthControl) return;
  if (!window.ABCJS || !ABCJS.synth.supportsAudio()) {
    audioStatusEl.textContent = "This browser does not support Web Audio API.";
    return;
  }
  synthControl = new ABCJS.synth.SynthController();
  synthControl.load("#audio-controls", null, {
    displayLoop: true,
    displayRestart: true,
    displayPlay: true,
    displayProgress: true,
    displayWarp: true
  });
}

async function renderSynthForSelectedTune() {
  const tunes = activeItem?.tunes || [];
  const idx = Number(synthTuneSelect.value || 0);
  const tune = tunes[idx];
  if (!tune) {
    audioStatusEl.textContent = "No ABC notation available for this track.";
    return;
  }

  initSynthIfNeeded();
  if (!synthControl) return;

  const program = synthInstrumentEl.value;
  const accompVal = synthAccompEl.value;
  const bodhranOn = synthBodhranEl.checked;
  const muteChords = accompVal === "mute";
  const preparedAbc = injectMidiDirectives(tune.abc, program, accompVal, bodhranOn);

  const tempDiv = document.createElement("div");
  const visualObjs = ABCJS.renderAbc(tempDiv, preparedAbc);

  audioStatusEl.textContent = "Loading soundfonts…";
  try {
    await synthControl.setTune(visualObjs[0], false, { chordsOff: muteChords });
    await synthControl.setWarp(Number(tempoSlider.value));
    audioStatusEl.textContent = `Ready: ${tune.title} (${muteChords ? "melody only" : "melody + accompaniment"}).`;
  } catch (err) {
    console.error(err);
    audioStatusEl.textContent = "Could not preload synth audio.";
  }
}

function renderActiveItem() {
  if (!activeItem) return;

  stopSequence();
  tuneTitleEl.textContent = activeItem.title;
  const keysList = [...new Set((activeItem.tunes || []).map(t => MODE_LABELS[t.mode] || t.mode))];
  tuneBadgesEl.innerHTML = `
    <span class="badge">${activeItem.rhythm}</span>
    <span class="badge secondary">${activeItem.sourceLabel}</span>
    ${activeItem.isPrivate || activeItem.hasPrivateEdits ? `<span class="badge private-stamp">Private</span>` : ""}
    ${keysList.map(k => `<span class="badge secondary">${k}</span>`).join("")}
  `;

  sessionLinksEl.innerHTML = (activeItem.tunes || [])
    .map(t => `<a href="https://thesession.org/tunes/${t.tuneId}" target="_blank" rel="noopener" class="ext-link">${t.title} ↗</a>`)
    .join("");

  loopA = null;
  loopB = null;
  loopEnabled = false;
  updateLoopUI();

  if (activeItem.sourceType === "custom-set") {
    ytPlayerWrap.classList.add("hidden");
    localPlayerWrap.classList.add("hidden");
    basicYtAttachEl.classList.add("hidden");
    localAudio.pause();
    if (ytPlayer && typeof ytPlayer.pauseVideo === "function") ytPlayer.pauseVideo();
    customSetPlayersEl.classList.remove("hidden");
    manualAbRow.classList.add("hidden");
    segmentsListEl.classList.add("hidden");
    btnAddSegment.classList.add("hidden");
    renderCustomSetPlayers(activeItem);
  } else if (activeItem.sourceType === "youtube" && activeItem.videoId) {
    customSetPlayersEl.classList.add("hidden");
    basicYtAttachEl.classList.add("hidden");
    manualAbRow.classList.remove("hidden");
    segmentsListEl.classList.remove("hidden");
    btnAddSegment.classList.remove("hidden");
    localPlayerWrap.classList.add("hidden");
    localAudio.pause();
    createOrLoadYtPlayer(activeItem.videoId);
  } else if (activeItem.sourceType === "basic" || !activeItem.relativePath) {
    customSetPlayersEl.classList.add("hidden");
    ytPlayerWrap.classList.add("hidden");
    localPlayerWrap.classList.add("hidden");
    localAudio.pause();
    if (ytPlayer && typeof ytPlayer.pauseVideo === "function") ytPlayer.pauseVideo();
    manualAbRow.classList.remove("hidden");
    segmentsListEl.classList.remove("hidden");
    btnAddSegment.classList.remove("hidden");
    basicYtAttachEl.classList.remove("hidden");
    basicYtUrlInput.value = "";
    linkBasicYtSearch.href = `https://www.youtube.com/results?search_query=${encodeURIComponent(activeItem.title + " irish")}`;
  } else {
    customSetPlayersEl.classList.add("hidden");
    basicYtAttachEl.classList.add("hidden");
    manualAbRow.classList.remove("hidden");
    segmentsListEl.classList.remove("hidden");
    btnAddSegment.classList.remove("hidden");
    ytPlayerWrap.classList.add("hidden");
    if (ytPlayer && typeof ytPlayer.pauseVideo === "function") ytPlayer.pauseVideo();
    localPlayerWrap.classList.remove("hidden");

    localNowPlaying.textContent = `Ready: ${activeItem.relativePath}`;
    localAudio.src = getLocalAudioUrl(activeItem.relativePath);
    const activeRateBtn = document.querySelector("#main-speed-buttons .speed-btn.active");
    if (activeRateBtn) localAudio.playbackRate = Number(activeRateBtn.dataset.rate);
    startWatcher();
  }

  renderAutoLoopButtons(activeItem);
  renderSegmentsEditor();
  renderSheetMusicForSet(activeItem);
  renderChordDiagrams(activeItem);

  synthTuneSelect.innerHTML = "";
  (activeItem.tunes || []).forEach((t, idx) => {
    const opt = document.createElement("option");
    opt.value = idx;
    opt.textContent = `${t.title} (${MODE_LABELS[t.mode] || t.mode})`;
    synthTuneSelect.appendChild(opt);
  });
  renderSynthForSelectedTune();
}

function selectItem(item) {
  activeItem = item;
  mobileCurrentTitle.textContent = item.title;
  sidebarEl.classList.remove("mobile-open");
  renderList();
  renderActiveItem();
}

function attachYoutubeToBasicTune(isPublic) {
  if (!activeItem) return;
  const vid = extractYoutubeIdSimple(basicYtUrlInput.value);
  if (!vid) {
    alert("Please enter a valid YouTube URL or 11-character Video ID.");
    return;
  }
  const targetMap = isPublic ? savedEditedTracks : privateEditedTracks;
  targetMap[activeItem.id] = {
    ...(targetMap[activeItem.id] || {}),
    videoId: vid,
    sourceType: "youtube"
  };
  saveJson(isPublic ? EDITED_TRACKS_KEY : PRIVATE_EDITED_TRACKS_KEY, targetMap);
  rebuildAllItems();
  const updated = allItems.find(x => x.id === activeItem.id);
  if (updated) selectItem(updated);
  if (isPublic) autoPushCloudSync();
}

document.getElementById("btn-basic-yt-priv").addEventListener("click", () => attachYoutubeToBasicTune(false));
document.getElementById("btn-basic-yt-pub").addEventListener("click", () => attachYoutubeToBasicTune(true));

// Mobile Drawer & Sticky Transport
btnToggleDrawer.addEventListener("click", () => {
  sidebarEl.classList.toggle("mobile-open");
});

btnMobilePlaySeq.addEventListener("click", () => btnPlaySequence.click());
btnMobileStopSeq.addEventListener("click", () => btnStopSequence.click());
btnMobileMet.addEventListener("click", () => btnMetToggle.click());

// Web Audio Metronome & Count-in
let audioCtx = null;
let metIntervalId = null;
let metStep = 0;

function ensureAudioCtx() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === "suspended") audioCtx.resume();
  return audioCtx;
}

function playClick(accent = false) {
  const ctx = ensureAudioCtx();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "triangle";
  osc.frequency.value = accent ? 980 : 660;
  gain.gain.setValueAtTime(accent ? 0.35 : 0.18, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.045);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 0.05);
}

function getMetronomeConfig() {
  const bpm = Number(metBpmSlider.value) || 105;
  const r = metRhythmEl.value;
  if (r === "jig") return { intervalMs: (60000 / bpm) / 3, stepsPerBar: 6, accents: [0, 3] };
  if (r === "slipjig") return { intervalMs: (60000 / bpm) / 3, stepsPerBar: 9, accents: [0, 3, 6] };
  if (r === "polka") return { intervalMs: 60000 / bpm, stepsPerBar: 2, accents: [0] };
  return { intervalMs: 60000 / bpm, stepsPerBar: 4, accents: [0, 2] };
}

function updateMetBpmDisplay() {
  const bpm = Number(metBpmSlider.value);
  let label = "Steady";
  if (bpm <= 75) label = "Slow";
  else if (bpm <= 95) label = "Practice";
  else if (bpm > 115) label = "Festival";
  metBpmDisplay.textContent = `${bpm} BPM (${label})`;
}

function startMetronome() {
  stopMetronome();
  metStep = 0;
  const cfg = getMetronomeConfig();
  playClick(cfg.accents.includes(0));
  metStep = 1;
  metIntervalId = setInterval(() => {
    const c = getMetronomeConfig();
    playClick(c.accents.includes(metStep % c.stepsPerBar));
    metStep++;
  }, cfg.intervalMs);
  btnMetToggle.textContent = "Stop Metronome";
  btnMetToggle.classList.add("btn-loop-on");
  btnMobileMet.textContent = "Stop Met";
  btnMobileMet.classList.add("btn-loop-on");
}

function stopMetronome() {
  if (metIntervalId) {
    clearInterval(metIntervalId);
    metIntervalId = null;
  }
  btnMetToggle.textContent = "Start Metronome";
  btnMetToggle.classList.remove("btn-loop-on");
  btnMobileMet.textContent = "Metronome";
  btnMobileMet.classList.remove("btn-loop-on");
}

btnMetToggle.addEventListener("click", () => {
  if (metIntervalId) stopMetronome();
  else startMetronome();
});

metBpmSlider.addEventListener("input", () => {
  updateMetBpmDisplay();
  if (metIntervalId) startMetronome();
});

metRhythmEl.addEventListener("change", () => {
  if (metIntervalId) startMetronome();
});

btnMetMinus.addEventListener("click", () => {
  metBpmSlider.value = String(Math.max(50, Number(metBpmSlider.value) - 5));
  updateMetBpmDisplay();
  if (metIntervalId) startMetronome();
});

btnMetPlus.addEventListener("click", () => {
  metBpmSlider.value = String(Math.min(160, Number(metBpmSlider.value) + 5));
  updateMetBpmDisplay();
  if (metIntervalId) startMetronome();
});

async function runCountInIfEnabled() {
  if (!countInToggle.checked) return;
  const cfg = getMetronomeConfig();
  for (let i = 0; i < cfg.stepsPerBar; i++) {
    playClick(cfg.accents.includes(i));
    await new Promise(res => setTimeout(res, cfg.intervalMs));
  }
}

// Capo & DADGAD Cheatsheet
capoSelect.addEventListener("change", () => {
  currentCapo = Number(capoSelect.value) || 0;
  if (activeItem) {
    renderChordDiagrams(activeItem);
  }
});

document.getElementById("btn-open-dadgad-cheatsheet").addEventListener("click", () => {
  const chords = TUNINGS.dadgad.chords;
  const groups = { D: [], G: [], A: [], Other: [] };
  Object.entries(chords).forEach(([name, info]) => {
    const g = info.group || "Other";
    if (!groups[g]) groups[g] = [];
    groups[g].push(name);
  });

  dadgadCheatsheetBody.innerHTML = Object.entries(groups)
    .filter(([, list]) => list.length)
    .map(([gName, list]) => `
      <div>
        <h4 class="cheatsheet-group-title">${gName} Family</h4>
        <div class="cheatsheet-grid">
          ${list.map(ch => renderChordSvg(ch, "dadgad")).join("")}
        </div>
      </div>
    `).join("");

  dadgadCheatsheetModal.showModal();
});

// Mode tabs
tabModeMain.addEventListener("click", () => {
  tabModeMain.classList.add("active");
  tabModeSynth.classList.remove("active");
  panelMain.classList.add("active");
  panelSynth.classList.remove("active");
});

tabModeSynth.addEventListener("click", () => {
  tabModeSynth.classList.add("active");
  tabModeMain.classList.remove("active");
  panelSynth.classList.add("active");
  panelMain.classList.remove("active");
});

function getPaceLabel(rate) {
  if (rate <= 0.7) return `Slow Learning (${rate}×)`;
  if (rate <= 0.9) return `Practice Pace (${rate}×)`;
  if (rate <= 1.05) return `Steady Session (${rate}×)`;
  return `Festival Pace (${rate}×)`;
}

// Speed & Loop Listeners
speedButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    speedButtons.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    const rate = Number(btn.dataset.rate);
    mainPaceLabel.textContent = getPaceLabel(rate);
    mobilePaceBadge.textContent = `${rate}×`;
    if (ytPlayer && typeof ytPlayer.setPlaybackRate === "function") ytPlayer.setPlaybackRate(rate);
    localAudio.playbackRate = rate;
    customSetControllers.forEach(c => c.setRate(rate));
  });
});

btnSetA.addEventListener("click", () => {
  loopA = getCurrentTime();
  updateLoopUI();
});

btnSetB.addEventListener("click", () => {
  loopB = getCurrentTime();
  updateLoopUI();
});

btnToggleLoop.addEventListener("click", () => {
  if (loopA === null || loopB === null || loopB <= loopA) {
    alert("Set Point A and Point B first (or use an Auto Loop button above).");
    return;
  }
  stopSequence();
  loopEnabled = !loopEnabled;
  updateLoopUI();
  if (loopEnabled) startWatcher();
});

btnClearLoop.addEventListener("click", () => {
  loopA = null;
  loopB = null;
  loopEnabled = false;
  updateLoopUI();
});

// Filters & Synth Listeners
searchInput.addEventListener("input", renderList);
filterSource.addEventListener("change", renderList);
filterRhythm.addEventListener("change", renderList);
filterFolder.addEventListener("change", renderList);

// Tunebook / Folder Modal & Assignment
const folderModal = document.getElementById("folder-modal");
const newFolderNameEl = document.getElementById("new-folder-name");
const newFolderVisEl = document.getElementById("new-folder-visibility");

document.getElementById("btn-open-folder-modal").addEventListener("click", () => {
  newFolderNameEl.value = "";
  folderModal.showModal();
});

document.getElementById("btn-create-folder").addEventListener("click", () => {
  const name = newFolderNameEl.value.trim();
  if (!name) {
    alert("Please enter a tunebook name.");
    return;
  }
  const isPublic = newFolderVisEl.value === "public";
  const folder = {
    id: `fld-${Date.now()}`,
    name,
    isPrivate: !isPublic,
    trackIds: activeItem ? [activeItem.id] : []
  };
  if (isPublic) {
    savedFolders.push(folder);
    saveJson(PUBLIC_FOLDERS_KEY, savedFolders);
    autoPushCloudSync();
  } else {
    privateFolders.push(folder);
    saveJson(PRIVATE_FOLDERS_KEY, privateFolders);
  }
  initFilters();
  filterFolder.value = folder.id;
  renderList();
  folderModal.close();
});

assignFolderSelect.addEventListener("change", () => {
  const fldId = assignFolderSelect.value;
  if (!fldId || !activeItem) return;
  let target = savedFolders.find(f => f.id === fldId);
  let isPublic = true;
  if (!target) {
    target = privateFolders.find(f => f.id === fldId);
    isPublic = false;
  }
  if (target && !target.trackIds.includes(activeItem.id)) {
    target.trackIds.push(activeItem.id);
    if (isPublic) {
      saveJson(PUBLIC_FOLDERS_KEY, savedFolders);
      autoPushCloudSync();
    } else {
      saveJson(PRIVATE_FOLDERS_KEY, privateFolders);
    }
  }
  assignFolderSelect.value = "";
});

synthTuneSelect.addEventListener("change", renderSynthForSelectedTune);
synthInstrumentEl.addEventListener("change", renderSynthForSelectedTune);
synthAccompEl.addEventListener("change", renderSynthForSelectedTune);
synthBodhranEl.addEventListener("change", renderSynthForSelectedTune);

function formatTradBpm(pct) {
  const bpm = Math.round((105 * pct) / 100);
  if (bpm <= 75) return `(Slow Learning - ${bpm} BPM)`;
  if (bpm <= 95) return `(Practice Pace - ${bpm} BPM)`;
  if (bpm <= 115) return `(Steady Session - ${bpm} BPM)`;
  return `(Festival Pace - ${bpm} BPM)`;
}

tempoSlider.addEventListener("input", async () => {
  const pct = Number(tempoSlider.value);
  tempoPercentEl.textContent = `${pct} %`;
  tempoBpmEl.textContent = formatTradBpm(pct);
  if (synthControl) await synthControl.setWarp(pct);
});

btnResetTempo.addEventListener("click", async () => {
  tempoSlider.value = "100";
  tempoPercentEl.textContent = "100 %";
  tempoBpmEl.textContent = formatTradBpm(100);
  if (synthControl) await synthControl.setWarp(100);
});

tuningTabBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    tuningTabBtns.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    activeTuning = btn.dataset.tuning;
    if (activeItem) renderChordDiagrams(activeItem);
  });
});

// Manual Search & Attach / Replace from The Session
const sessionSearchModal = document.getElementById("session-search-modal");
const sessionSearchInput = document.getElementById("session-search-input");
const sessionSearchStatus = document.getElementById("session-search-status");
const sessionSearchResults = document.getElementById("session-search-results");
let sessionReplaceIdx = null;

function openSessionSearchModal(replaceIdx = null, prefill = "") {
  sessionReplaceIdx = replaceIdx;
  sessionSearchInput.value = prefill || (activeItem ? activeItem.title.split(/[/,&-]/)[0].trim() : "");
  document.getElementById("session-attach-visibility").value = sheetEditVisibility.value || "private";
  sessionSearchResults.innerHTML = "";
  sessionSearchStatus.textContent = replaceIdx !== null
    ? `Replacing Tune ${replaceIdx + 1}. Search and select the replacement tune.`
    : "Enter a tune name and click Search.";
  sessionSearchModal.showModal();
  if (replaceIdx !== null && sessionSearchInput.value) {
    runSessionSearch();
  }
}

document.getElementById("btn-open-session-search").addEventListener("click", () => {
  openSessionSearchModal(null, "");
});

async function runSessionSearch() {
  const q = sessionSearchInput.value.trim();
  if (!q) return;
  sessionSearchStatus.textContent = `Searching thesession.org for "${q}"…`;
  sessionSearchResults.innerHTML = "";

  try {
    const res = await fetch(`https://thesession.org/tunes/search?q=${encodeURIComponent(q)}&format=json`);
    const data = await res.json();
    const tunes = data.tunes || [];
    if (!tunes.length) {
      sessionSearchStatus.textContent = "No tunes found on The Session.";
      return;
    }
    sessionSearchStatus.textContent = `Found ${tunes.length} tune(s):`;
    tunes.slice(0, 15).forEach(t => {
      const row = document.createElement("div");
      row.className = "builder-item";
      row.innerHTML = `
        <span><strong>${t.name}</strong> <span class="muted">(${t.type || "tune"})</span></span>
        <button type="button" class="btn btn-primary btn-small">${sessionReplaceIdx !== null ? "Replace" : "+ Attach"}</button>
      `;
      row.querySelector("button").addEventListener("click", async () => {
        if (!activeItem) return;
        sessionSearchStatus.textContent = `Fetching ABC for "${t.name}"…`;
        const detRes = await fetch(`https://thesession.org/tunes/${t.id}?format=json`);
        const detData = await detRes.json();
        const setting = (detData.settings || [])[0];
        if (!setting) {
          sessionSearchStatus.textContent = "No ABC setting found for this tune.";
          return;
        }
        const mode = (setting.key || "Dmajor").replace(/\s+/g, "");
        const meter = detData.meter || "4/4";
        const abcFull = `X: ${t.id}\nT: ${detData.name}\nR: ${detData.type || ""}\nM: ${meter}\nL: 1/8\nK: ${mode}\n${setting.abc}`;
        const newTuneObj = {
          tuneId: Number(t.id),
          title: detData.name,
          rhythm: (detData.type || "").replace(/^\w/, c => c.toUpperCase()),
          mode,
          abc: abcFull
        };

        const currentTunes = [...(activeItem.tunes || [])];
        if (sessionReplaceIdx !== null && sessionReplaceIdx < currentTunes.length) {
          currentTunes[sessionReplaceIdx] = newTuneObj;
        } else {
          currentTunes.push(newTuneObj);
        }
        const isPublic = document.getElementById("session-attach-visibility").value === "public";
        saveActiveTunesList(currentTunes, isPublic);
        sessionSearchModal.close();
      });
      sessionSearchResults.appendChild(row);
    });
  } catch (err) {
    console.error(err);
    sessionSearchStatus.textContent = "Error searching thesession.org.";
  }
}

document.getElementById("btn-session-search-go").addEventListener("click", runSessionSearch);
sessionSearchInput.addEventListener("keydown", e => {
  if (e.key === "Enter") {
    e.preventDefault();
    runSessionSearch();
  }
});

// Boot
async function sha256Hex(text) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
}

function initPinGate() {
  const gate = document.getElementById("pin-gate");
  const form = document.getElementById("pin-form");
  const input = document.getElementById("pin-input");
  const errEl = document.getElementById("pin-error");

  if (sessionStorage.getItem(PIN_SESSION_KEY) === "1") {
    gate.classList.add("hidden");
    return;
  }

  form.addEventListener("submit", async e => {
    e.preventDefault();
    const hash = await sha256Hex(input.value.trim());
    if (hash === PIN_SHA256) {
      sessionStorage.setItem(PIN_SESSION_KEY, "1");
      gate.classList.add("hidden");
    } else {
      errEl.classList.remove("hidden");
      input.value = "";
      input.focus();
    }
  });
}

// Add / Edit Track Modal
const trackEditorModal = document.getElementById("track-editor-modal");
const trackEditorTitle = document.getElementById("track-editor-title");
const teTitle = document.getElementById("te-title");
const teRhythm = document.getElementById("te-rhythm");
const teYt = document.getElementById("te-yt");
const teAbc = document.getElementById("te-abc");
let editingTrackId = null;

function extractYoutubeIdSimple(input) {
  const val = (input || "").trim();
  if (!val) return "";
  if (/^[a-zA-Z0-9_-]{11}$/.test(val)) return val;
  try {
    const url = new URL(val);
    if (url.hostname.includes("youtu.be")) return url.pathname.slice(1, 12);
    if (url.searchParams.get("v")) return url.searchParams.get("v").slice(0, 11);
  } catch { /* ignore */ }
  return "";
}

function parseAbcBlocks(rawText, defaultRhythm) {
  if (!rawText.trim()) return [];
  const blocks = rawText.split(/(?=^X:\s*\d+)/m).map(b => b.trim()).filter(Boolean);
  return blocks.map((block, idx) => {
    const tMatch = block.match(/^T:\s*(.+)$/m);
    const kMatch = block.match(/^K:\s*(.+)$/m);
    const rMatch = block.match(/^R:\s*(.+)$/m);
    return {
      tuneId: 0,
      title: tMatch ? tMatch[1].trim() : `Tune ${idx + 1}`,
      rhythm: rMatch ? rMatch[1].trim() : defaultRhythm,
      mode: kMatch ? kMatch[1].trim().replace(/\s+/g, "") : "Dmajor",
      abc: block
    };
  });
}

document.getElementById("btn-open-add-track").addEventListener("click", () => {
  editingTrackId = null;
  trackEditorTitle.textContent = "Add New Track / Set";
  teTitle.value = "";
  teRhythm.value = "Reel";
  teYt.value = "";
  teAbc.value = "";
  trackEditorModal.showModal();
});

document.getElementById("btn-edit-track").addEventListener("click", () => {
  if (!activeItem) return;
  editingTrackId = activeItem.id;
  trackEditorTitle.textContent = `Edit: ${activeItem.title}`;
  teTitle.value = activeItem.title;
  teRhythm.value = activeItem.rhythm || "Reel";
  teYt.value = activeItem.videoId ? `https://youtu.be/${activeItem.videoId}` : "";
  teAbc.value = (activeItem.tunes || []).map(t => t.abc).join("\n\n");
  trackEditorModal.showModal();
});

document.getElementById("btn-delete-track").addEventListener("click", () => {
  if (!activeItem) return;
  const targetId = activeItem.id;
  const targetTitle = activeItem.title;
  if (!confirm(`Delete "${targetTitle}" completely?`)) return;

  const isPrivateOnly = Boolean(activeItem.isPrivate);
  let publicChanged = false;

  if (isPrivateOnly) {
    privateAddedTracks = privateAddedTracks.filter(x => x.id !== targetId);
    privateCustomSets = privateCustomSets.filter(x => x.id !== targetId);
    delete privateEditedTracks[targetId];
    delete privateSegmentsMap[targetId];
    delete privateChordGrids[targetId];
    privateFolders.forEach(f => {
      if (Array.isArray(f.trackIds)) f.trackIds = f.trackIds.filter(id => id !== targetId);
    });
    saveJson(PRIVATE_ADDED_TRACKS_KEY, privateAddedTracks);
    saveJson(PRIVATE_CUSTOM_SETS_KEY, privateCustomSets);
    saveJson(PRIVATE_EDITED_TRACKS_KEY, privateEditedTracks);
    saveJson(PRIVATE_SEGMENTS_KEY, privateSegmentsMap);
    saveJson(PRIVATE_CHORD_GRIDS_KEY, privateChordGrids);
    saveJson(PRIVATE_FOLDERS_KEY, privateFolders);
  } else {
    const beforeAdded = savedAddedTracks.length;
    const beforeSets = savedCustomSets.length;
    savedAddedTracks = savedAddedTracks.filter(x => x.id !== targetId);
    savedCustomSets = savedCustomSets.filter(x => x.id !== targetId);
    if (savedAddedTracks.length !== beforeAdded) {
      saveJson(ADDED_TRACKS_KEY, savedAddedTracks);
      publicChanged = true;
    }
    if (savedCustomSets.length !== beforeSets) {
      saveJson(CUSTOM_SETS_KEY, savedCustomSets);
      publicChanged = true;
    }
    if (baseItems.some(b => b.id === targetId) && !savedDeletedTracks.includes(targetId)) {
      savedDeletedTracks.push(targetId);
      saveJson(DELETED_TRACKS_KEY, savedDeletedTracks);
      publicChanged = true;
    }
    if (savedEditedTracks[targetId]) {
      delete savedEditedTracks[targetId];
      saveJson(EDITED_TRACKS_KEY, savedEditedTracks);
      publicChanged = true;
    }
    if (savedSegmentsMap[targetId]) {
      delete savedSegmentsMap[targetId];
      saveJson(SEGMENTS_STORAGE_KEY, savedSegmentsMap);
      publicChanged = true;
    }
    if (savedChordGrids[targetId]) {
      delete savedChordGrids[targetId];
      saveJson(PUBLIC_CHORD_GRIDS_KEY, savedChordGrids);
      publicChanged = true;
    }
    savedFolders.forEach(f => {
      if (Array.isArray(f.trackIds) && f.trackIds.includes(targetId)) {
        f.trackIds = f.trackIds.filter(id => id !== targetId);
        publicChanged = true;
      }
    });
    if (publicChanged) {
      saveJson(PUBLIC_FOLDERS_KEY, savedFolders);
      autoPushCloudSync();
    }

    delete privateEditedTracks[targetId];
    delete privateSegmentsMap[targetId];
    delete privateChordGrids[targetId];
    privateFolders.forEach(f => {
      if (Array.isArray(f.trackIds)) f.trackIds = f.trackIds.filter(id => id !== targetId);
    });
    saveJson(PRIVATE_EDITED_TRACKS_KEY, privateEditedTracks);
    saveJson(PRIVATE_SEGMENTS_KEY, privateSegmentsMap);
    saveJson(PRIVATE_CHORD_GRIDS_KEY, privateChordGrids);
    saveJson(PRIVATE_FOLDERS_KEY, privateFolders);
  }

  const currentIndex = allItems.findIndex(x => x.id === targetId);
  rebuildAllItems();
  if (allItems.length > 0) {
    const nextIdx = Math.min(Math.max(currentIndex, 0), allItems.length - 1);
    selectItem(allItems[nextIdx]);
  } else {
    activeItem = null;
    tuneTitleEl.textContent = "No tracks";
    tuneBadgesEl.innerHTML = "";
    sessionLinksEl.innerHTML = "";
  }
});

async function autoMatchSessionByTitle(rawTitle) {
  const parts = rawTitle
    .split(/[/|;,\n]| & | - | – | and /i)
    .map(p => p.replace(/\([^)]*\)/g, "").trim())
    .filter(p => p.length >= 3);
  const results = [];
  const seen = new Set();

  for (const part of parts) {
    try {
      const res = await fetch(`https://thesession.org/tunes/search?q=${encodeURIComponent(part)}&format=json`);
      const data = await res.json();
      const first = (data.tunes || [])[0];
      if (!first || seen.has(first.id)) continue;
      seen.add(first.id);
      const detRes = await fetch(`https://thesession.org/tunes/${first.id}?format=json`);
      const detData = await detRes.json();
      const setting = (detData.settings || [])[0];
      if (!setting) continue;
      const mode = (setting.key || "Dmajor").replace(/\s+/g, "");
      const meter = detData.meter || "4/4";
      results.push({
        tuneId: Number(first.id),
        title: detData.name,
        rhythm: (detData.type || "").replace(/^\w/, c => c.toUpperCase()),
        mode,
        abc: `X: ${first.id}\nT: ${detData.name}\nR: ${detData.type || ""}\nM: ${meter}\nL: 1/8\nK: ${mode}\n${setting.abc}`
      });
    } catch { /* ignore individual lookup errors */ }
  }
  return results;
}

document.getElementById("btn-te-save").addEventListener("click", async () => {
  const title = teTitle.value.trim();
  if (!title) {
    alert("Please enter a track title.");
    return;
  }
  const saveBtn = document.getElementById("btn-te-save");
  const origText = saveBtn.textContent;
  const rhythm = teRhythm.value;
  const videoId = extractYoutubeIdSimple(teYt.value);
  let parsedTunes = parseAbcBlocks(teAbc.value, rhythm);

  if (!parsedTunes.length && !editingTrackId) {
    saveBtn.textContent = "Matching The Session…";
    saveBtn.disabled = true;
    parsedTunes = await autoMatchSessionByTitle(title);
    saveBtn.disabled = false;
    saveBtn.textContent = origText;
  }

  const isPublic = document.getElementById("te-visibility").value === "public";

  if (editingTrackId) {
    const patch = {
      title,
      rhythm,
      ...(videoId ? { videoId, sourceType: "youtube" } : {}),
      ...(parsedTunes.length ? { tunes: parsedTunes } : {})
    };
    if (isPublic) {
      savedEditedTracks[editingTrackId] = { ...(savedEditedTracks[editingTrackId] || {}), ...patch };
      saveJson(EDITED_TRACKS_KEY, savedEditedTracks);
      autoPushCloudSync();
    } else {
      privateEditedTracks[editingTrackId] = { ...(privateEditedTracks[editingTrackId] || {}), ...patch };
      saveJson(PRIVATE_EDITED_TRACKS_KEY, privateEditedTracks);
    }
    rebuildAllItems();
    const updated = allItems.find(x => x.id === editingTrackId);
    if (updated) selectItem(updated);
  } else {
    const newItem = {
      id: `cur-${Date.now()}`,
      title,
      rhythm,
      sourceType: videoId ? "youtube" : "basic",
      sourceLabel: isPublic ? "Other tunes" : "Private Tracks",
      videoId: videoId || undefined,
      durationSeconds: 180,
      tunes: parsedTunes,
      isPrivate: !isPublic
    };
    if (isPublic) {
      savedAddedTracks.unshift(newItem);
      saveJson(ADDED_TRACKS_KEY, savedAddedTracks);
      autoPushCloudSync();
    } else {
      privateAddedTracks.unshift(newItem);
      saveJson(PRIVATE_ADDED_TRACKS_KEY, privateAddedTracks);
    }
    rebuildAllItems();
    selectItem(newItem);
  }
  trackEditorModal.close();
});

// Simple 1-URL Team Cloud Sync (Google Apps Script or Firebase Realtime DB)
const syncBadgeEl = document.getElementById("sync-badge");
const syncModal = document.getElementById("sync-modal");
const cloudSyncUrlEl = document.getElementById("cloud-sync-url");
const ghSyncStatusEl = document.getElementById("gh-sync-status");
const curationJsonBox = document.getElementById("curation-json-box");

function getCurrentCurationPayload() {
  return {
    addedTracks: savedAddedTracks,
    editedTracks: savedEditedTracks,
    deletedTracks: savedDeletedTracks,
    segments: savedSegmentsMap,
    customSets: savedCustomSets,
    folders: savedFolders,
    chordGrids: savedChordGrids
  };
}

function applyCurationPayload(remote) {
  if (!remote || typeof remote !== "object") return;
  if (Array.isArray(remote.addedTracks)) {
    savedAddedTracks = remote.addedTracks;
    saveJson(ADDED_TRACKS_KEY, savedAddedTracks);
  }
  if (remote.editedTracks) {
    savedEditedTracks = { ...savedEditedTracks, ...remote.editedTracks };
    saveJson(EDITED_TRACKS_KEY, savedEditedTracks);
  }
  if (Array.isArray(remote.deletedTracks)) {
    savedDeletedTracks = [...new Set(remote.deletedTracks)];
    saveJson(DELETED_TRACKS_KEY, savedDeletedTracks);
  }
  if (remote.segments) {
    savedSegmentsMap = { ...savedSegmentsMap, ...remote.segments };
    saveJson(SEGMENTS_STORAGE_KEY, savedSegmentsMap);
  }
  if (Array.isArray(remote.customSets)) {
    savedCustomSets = remote.customSets;
    saveJson(CUSTOM_SETS_KEY, savedCustomSets);
  }
  if (Array.isArray(remote.folders)) {
    savedFolders = remote.folders;
    saveJson(PUBLIC_FOLDERS_KEY, savedFolders);
  }
  if (remote.chordGrids) {
    savedChordGrids = { ...savedChordGrids, ...remote.chordGrids };
    saveJson(PUBLIC_CHORD_GRIDS_KEY, savedChordGrids);
  }
}

function updateSyncBadge(text, ok = false) {
  syncBadgeEl.textContent = text;
  syncBadgeEl.classList.toggle("connected", ok);
}

async function pullCloudSync() {
  if (!cloudSyncUrl) {
    updateSyncBadge("Local mode", false);
    return false;
  }
  updateSyncBadge("Syncing…", false);
  try {
    const res = await fetch(cloudSyncUrl);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    applyCurationPayload(data);
    updateSyncBadge("Team Synced", true);
    return true;
  } catch (err) {
    console.warn("Cloud pull failed:", err);
    updateSyncBadge("Sync offline", false);
    return false;
  }
}

async function autoPushCloudSync() {
  if (!cloudSyncUrl) return;
  updateSyncBadge("Saving…", false);
  try {
    const isFirebase = cloudSyncUrl.includes(".firebaseio.com") || cloudSyncUrl.includes("firebasedatabase.app");
    const res = await fetch(cloudSyncUrl, {
      method: isFirebase ? "PUT" : "POST",
      headers: { "Content-Type": isFirebase ? "application/json" : "text/plain" },
      body: JSON.stringify(getCurrentCurationPayload())
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    updateSyncBadge("Team Synced", true);
  } catch (err) {
    console.warn("Cloud push failed:", err);
    updateSyncBadge("Save failed", false);
  }
}

document.getElementById("btn-open-sync").addEventListener("click", () => {
  cloudSyncUrlEl.value = cloudSyncUrl;
  ghSyncStatusEl.textContent = "";
  curationJsonBox.value = JSON.stringify(getCurrentCurationPayload(), null, 2);
  syncModal.showModal();
});

document.getElementById("btn-cloud-save").addEventListener("click", async () => {
  const url = cloudSyncUrlEl.value.trim();
  if (!url) {
    ghSyncStatusEl.textContent = "Paste a Firebase or Google Apps Script URL first.";
    return;
  }
  cloudSyncUrl = url;
  localStorage.setItem(CLOUD_URL_KEY, url);
  ghSyncStatusEl.textContent = "Syncing…";
  await autoPushCloudSync();
  ghSyncStatusEl.textContent = "Saved & synced.";
});

document.getElementById("btn-cloud-pull").addEventListener("click", async () => {
  const url = cloudSyncUrlEl.value.trim();
  if (url) {
    cloudSyncUrl = url;
    localStorage.setItem(CLOUD_URL_KEY, url);
  }
  ghSyncStatusEl.textContent = "Pulling latest…";
  const ok = await pullCloudSync();
  if (ok) {
    rebuildAllItems();
    if (activeItem) renderActiveItem();
    curationJsonBox.value = JSON.stringify(getCurrentCurationPayload(), null, 2);
    ghSyncStatusEl.textContent = "Pulled latest team data.";
  } else {
    ghSyncStatusEl.textContent = "Could not pull from URL.";
  }
});

document.getElementById("btn-import-curation").addEventListener("click", () => {
  try {
    const parsed = JSON.parse(curationJsonBox.value);
    applyCurationPayload(parsed);
    rebuildAllItems();
    if (activeItem) renderActiveItem();
    autoPushCloudSync();
    syncModal.close();
  } catch {
    alert("Invalid JSON format.");
  }
});

function initTheme() {
  const savedTheme = localStorage.getItem(THEME_STORAGE_KEY) || "light";
  applyTheme(savedTheme);
  btnSessionMode.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(next);
    localStorage.setItem(THEME_STORAGE_KEY, next);
  });
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  btnSessionMode.textContent = theme === "dark" ? "Theme: dark" : "Theme: light";
}

function applyAllEdits(item) {
  const pubPatch = savedEditedTracks[item.id];
  const privPatch = privateEditedTracks[item.id];
  let merged = item;
  if (pubPatch) merged = { ...merged, ...pubPatch };
  if (privPatch) merged = { ...merged, ...privPatch, hasPrivateEdits: true };
  return merged;
}

function rebuildAllItems() {
  const deletedSet = new Set([...savedDeletedTracks, ...privateDeletedTracks]);
  const mergedPrivCustom = privateCustomSets.map(x => applyAllEdits({ ...x, isPrivate: true }));
  const mergedPubCustom = savedCustomSets.map(x => applyAllEdits(x));
  const mergedPrivAdded = privateAddedTracks.map(x => applyAllEdits({ ...x, isPrivate: true }));
  const mergedPubAdded = savedAddedTracks.map(x => applyAllEdits(x));
  const mergedBase = baseItems.map(x => applyAllEdits(x));

  allItems = [...mergedPrivCustom, ...mergedPubCustom, ...mergedPrivAdded, ...mergedPubAdded, ...mergedBase]
    .filter(item => !deletedSet.has(item.id));
  headerCountBadge.textContent = `${allItems.length} tracks`;
  initFilters();
  renderList();
}

async function boot() {
  initTheme();
  initPinGate();
  try {
    const [tunesRes, curRes] = await Promise.all([
      fetch("./data/tunes.json"),
      fetch("./data/curation.json").catch(() => null)
    ]);
    baseItems = await tunesRes.json();

    if (curRes && curRes.ok) {
      const remoteCur = await curRes.json();
      if (Array.isArray(remoteCur.addedTracks) && !savedAddedTracks.length) {
        savedAddedTracks = remoteCur.addedTracks;
      }
      if (remoteCur.editedTracks) {
        savedEditedTracks = { ...remoteCur.editedTracks, ...savedEditedTracks };
      }
      if (Array.isArray(remoteCur.deletedTracks) && !savedDeletedTracks.length) {
        savedDeletedTracks = remoteCur.deletedTracks;
      }
      if (remoteCur.segments) {
        savedSegmentsMap = { ...remoteCur.segments, ...savedSegmentsMap };
      }
      if (Array.isArray(remoteCur.customSets) && !savedCustomSets.length) {
        savedCustomSets = remoteCur.customSets;
      }
    }

    if (cloudSyncUrl) {
      await pullCloudSync();
    } else {
      updateSyncBadge("Local mode", false);
    }

    rebuildAllItems();
    activeItem = allItems[0];
    if (activeItem) mobileCurrentTitle.textContent = activeItem.title;
    updateMetBpmDisplay();
    renderList();
    renderActiveItem();
  } catch (err) {
    console.error("Failed to load tunes.json", err);
    tuneCountEl.textContent = "Error loading database.";
  }
}

boot();
