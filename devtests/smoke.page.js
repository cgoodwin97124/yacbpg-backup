const {__panelOverrideSet, addLibraryEntryByType, addPage, addPanel, applyKeepAwake, applyLibraryDelete, applyLibraryRename, applyPreset, buildPanelGrid, buildPanelPrompt, clearLibSelection, clearPanelSeed, clearPanelSelection, closeAnalysis, closeJsonEditor, closeSingleView, closeStoryboard, closeUserManual, copyFromPrevPanel, copySeedFromPrevPanel, countLibReferences, deletePage, deletePanel, duplicatePanel, exportSettings, exportZip, ghClose, ghPush, ghSaveSettings, jsonEditorApply, jsonEditorFindChanged, jsonEditorInput, jsonEditorReplaceAll, jsonEditorUndoApply, keepAwakeStateText, loadLibraryObjects, movePanelToPage, newPanelLibraryEntry, onPanelSelectClick, onPrefBgGenerateChange, onPrefKeepAwakeChange, openAnalysis, openFocusPanels, openGhBackup, openJsonEditor, openSingleView, openStoryboard, openUserManual, panelCopyAction, panelCutAction, panelPasteAction, panelSameSeedOn, projectKeptArray, projectLibraryArray, refreshPanelLineBase, renderLibrary, resequencePanel, resetEverything, revertPanelPrompt, saveKept, saveLibraryObjects, savePanelDescription, selectAllPanels, setPanelSameSeed, singleNav, stopKeepAwake, storyboardNavDelta, switchMenu, switchPage, toggleLayout, togglePromptEditor, undoStructuralOp, clearGenQueue, closeGenMenu, enqueueQueueItems, openGenMenu, queueHasPending, syncGenFaces, updatePanelVisibility} = window.__dbg;
window.confirm = () => true;
window.alert = () => {};
window.__smokePrompts = [];
window.prompt = () => (window.__smokePrompts.length ? window.__smokePrompts.shift() : null);

const $ = (id) => document.getElementById(id);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const settle = () => sleep(450);

const GROUPS = {
  G0: "boot, identity, storage shape, overlay parenting",
  G1: "factory reset and project-level settings",
  G2: "pages",
  G3: "panels, ordering and reflow",
  G4: "panel content, library seeding, the freeze rule",
  G5: "prompt composition, overrides and invalidation",
  G6: "seeds and determinism",
  G7: "keywords, presets and per-panel overrides",
  G8: "library objects",
  G9: "export, zip and import round-trips",
  G10: "the project JSON editor",
  G11: "the analysis matrix",
  G12: "views, layout, theme and the manual",
  G13: "destructive confirmations and protection flags",
  G14: "preferences, the background-generation gate and keep-awake",
  G15: "panel selection, copy / cut / paste",
  G16: "panel identity (the id on every panel)",
  G17: "renaming a library character/location and propagating it",
  G18: "the kept-image hook (the project's own kept array)",
  G19: "the GitHub backup (the served page read back, the eighteen files)",
  G20: "Panel Descriptions in the library (the shared pool, the picker, the pill)",
  G21: "library multi-select (batch copy to My catalogue, batch delete)",
  G23: "reference images on Characters/Locations (thumbnails, viewer, copy ask, JSON lock, delete note)",
  G22: "persistent manual Prompt edits, the revert chip, structural undo",
  G24: "vertical image slots, hover preview above the view overlays, custom art styles",
  G25: "the generation queue controls (split buttons, menu, sticky faces, run panel, Commands)",
  MAN: "not automatable against the unmodified build - manual check",
};

const T = [];
async function t(name, fn) {
  const skips = window.__smokeSkip || [];
  if (skips.some((s) => name.includes(s))) {
    T.push({ g: name.slice(0, 3), n: name, ok: null, d: "skipped by request" });
    return;
  }
  try {
    try { sessionStorage.setItem("__smoke_at", name); } catch (e) {}
    const r = await fn();
    if (r && r.skip) { T.push({ g: name.slice(0, 3), n: name, ok: null, d: String(r.skip) }); return; }
    const good = r === undefined ? true : r && typeof r === "object" ? !!r.ok : !!r;
    T.push({ g: name.slice(0, 3), n: name, ok: good, d: r && typeof r === "object" && r.d !== undefined ? String(r.d).slice(0, 260) : "" });
  } catch (e) {
    T.push({ g: name.slice(0, 3), n: name, ok: false, d: "THROW " + (e && e.message) });
  }
}
const ok = (d) => ({ ok: true, d: d === undefined ? "" : d });
const no = (d) => ({ ok: false, d: d === undefined ? "" : d });
const eq = (a, b, what) => (a === b ? ok(what + " = " + JSON.stringify(a)) : no(what + ": expected " + JSON.stringify(b) + ", got " + JSON.stringify(a)));
const eqArr = (a, b, what) => (JSON.stringify(a) === JSON.stringify(b) ? ok(what + " = " + JSON.stringify(a)) : no(what + ": expected " + JSON.stringify(b) + ", got " + JSON.stringify(a)));

const rawState = () => { try { return JSON.parse(localStorage.getItem("comicGen.panelState") || "{}"); } catch (e) { return { parseError: e.message }; } };
const pageKeys = (s) => Object.keys((s || rawState()).pages || {}).map(Number).sort((a, b) => a - b);
const cardsShown = () => [...document.querySelectorAll('[id^="panel-card-"]')].filter((el) => el.style.display !== "none").length;
const libObjs = () => (__dbg.projectLibraryArray ? __dbg.projectLibraryArray() : []);
const catLog = () => { try { return JSON.parse(localStorage.getItem("comicGen.libObjects") || "[]"); } catch (e) { return []; } };
const setVal = (id, v) => {
  const el = $(id);
  if (!el) return null;
  el.value = v;
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return el;
};
const getVal = (id) => { const el = $(id); return el ? el.value : null; };
const setPanelCount = (n) => { const sel = $("panelCount"); sel.value = String(n); sel.dispatchEvent(new Event("change")); updatePanelVisibility(); };
const dialogOpen = () => { const ov = $("choiceOverlay"); return !!ov && !ov.hidden; };
const dialogTitle = () => (dialogOpen() ? $("choiceTitle").textContent : "");
const dialogText = () => (dialogOpen() ? $("choiceBody").textContent + " " + $("choiceHint").textContent : "");
const dialogButtons = () => (dialogOpen() ? [...$("choiceBtns").children].map((b) => b.textContent) : []);
const answer = (match) => {
  if (!dialogOpen()) return "no-dialog";
  const btns = [...$("choiceBtns").children];
  const b = match === undefined ? btns[0] : btns.find((x) => x.textContent.toLowerCase().includes(String(match).toLowerCase()));
  if (!b) return "no-button:" + btns.map((x) => x.textContent).join("|").slice(0, 90);
  b.click();
  return b.textContent.trim().slice(0, 60);
};
const clickButtonText = (root, text) => {
  const b = [...root.querySelectorAll("button")].find((x) => x.textContent.toLowerCase().includes(text.toLowerCase()));
  if (!b) return null;
  b.click();
  return b.textContent.trim().slice(0, 50);
};
const libRowByName = (nm) => {
  const inp = [...document.querySelectorAll("#libObjects .lib-row .lib-name-input")].find((i) => i.value === nm);
  return inp ? inp.closest(".lib-row") : null;
};

const pageCount = (pd) => (pd && pd.panelCountSel === "custom" ? Number(pd.panelCountCustom || 0) : Number((pd && pd.panelCountSel) || 0));
const canon = (v) => {
  if (Array.isArray(v)) return "[" + v.map(canon).join(",") + "]";
  if (v && typeof v === "object") return "{" + Object.keys(v).sort().map((k) => JSON.stringify(k) + ":" + canon(v[k])).join(",") + "}";
  return JSON.stringify(v);
};
const cap = { blobs: [], restore: null };
function captureDownloads() {
  cap.blobs = [];
  const origCreate = URL.createObjectURL;
  const origClick = HTMLAnchorElement.prototype.click;
  URL.createObjectURL = function (blob) { cap.blobs.push(blob); return origCreate.call(URL, blob); };
  HTMLAnchorElement.prototype.click = function () {};
  cap.restore = () => { URL.createObjectURL = origCreate; HTMLAnchorElement.prototype.click = origClick; };
}

async function run() {
  await t("G0: 1 version stamp is a single current heading", () => {
    const txt = ($("embeddedVersion").textContent || "").trim();
    const heads = (txt.match(/^## /gm) || []).length;
    const m = txt.match(/^## (\d{4}\.\d{2}\.\d{2}\.\d+)/m);
    return heads === 1 && m ? ok("stamp " + m[1]) : no("headings=" + heads + " first=" + txt.split("\n")[0]);
  });

  await t("G0: 2 no stray __ keys before the walk", () => {
    const strays = Object.keys(localStorage).filter((k) => k.startsWith("__") && k !== "__test_backup_v10" && k !== "__test_backup_v10b");
    return strays.length ? no(JSON.stringify(strays)) : ok("clean");
  });

  await t("G0: 3 the saved project has the documented top-level shape", () => {
    const s = rawState();
    const want = ["version", "projectName", "imageSizeSel", "guidanceScale", "globalPos", "globalNeg", "nsfw", "currentPage", "pages"];
    const missing = want.filter((k) => !(k in s));
    return missing.length ? no("missing " + missing.join(",")) : ok(Object.keys(s).length + " keys");
  });

  await t("G0: 4 every overlay is a direct child of #output-container", () => {
    const ovs = [...document.querySelectorAll('[id$="Overlay"]')];
    const bad = ovs.filter((el) => !el.parentElement || el.parentElement.id !== "output-container");
    return bad.length ? no(bad.map((e) => e.id + "<" + (e.parentElement && e.parentElement.id) + ">").join(",")) : ok(ovs.length + " overlays");
  });

  await t("G0: 5 no perchance error surface on load", () => {
    const er = document.querySelector(".perchance-error, #perchanceError, [id*=perchanceError]");
    return er ? no(er.id || er.className) : ok();
  });

  await t("G1: 6 resetEverything(true,{delLib:true}) gives the factory page", async () => {
    await resetEverything(true, { delLib: true });
    await settle();
    const s = rawState();
    const details = { panels: cardsShown(), pages: pageKeys(s).length, preset: getVal("presetStyle"), size: getVal("imageSizeSel"), guidance: getVal("guidanceScaleInput"), nsfw: $("nsfwCheck").checked, lib: libObjs().length };
    const good = details.panels === 4 && details.pages === 1 && details.lib === 0 && details.guidance === "7";
    return good ? ok(JSON.stringify(details)) : no(JSON.stringify(details));
  });

  await t("G1: 7 the project name reaches the header and the save", async () => {
    setVal("projectNameInput", "P0 Project");
    await settle();
    return eqArr([rawState().projectName, $("projectNameEl").textContent], ["P0 Project", "P0 Project"], "name");
  });

  await t("G1: 8 the page seed is saved and drives panel placeholders", async () => {
    setVal("seedInput", "1000");
    await settle();
    const s = rawState();
    return eqArr([s.pages[1].seed, $("panel-seed-2").placeholder.indexOf("1001") >= 0], ["1000", true], "seed,placeholder2");
  });

  await t("G1: 9 the global image size and guidance are saved", async () => {
    setVal("imageSizeSel", "custom");
    setVal("imgSizeW", "640");
    setVal("imgSizeH", "480");
    setVal("guidanceScaleInput", "9");
    await settle();
    const s = rawState();
    return eqArr([s.imageSizeSel, s.guidanceScale, s.imageSizeW, s.imageSizeH], ["custom", "9", "640", "480"], "size,guidance");
  });

  await t("G1: 10 the NSFW flag is saved", async () => {
    $("nsfwCheck").checked = true;
    $("nsfwCheck").dispatchEvent(new Event("change", { bubbles: true }));
    await settle();
    return eq(rawState().nsfw, true, "nsfw");
  });

  await t("G2: 11 addPage adds a page and switches to it", async () => {
    const before = pageKeys().length;
    addPage();
    await settle();
    const s = rawState();
    return eqArr([pageKeys(s).length - before, s.currentPage === Math.max(...pageKeys(s))], [1, true], "added,currentIsNew");
  });

  await t("G2: 12 switchPage loads that page's own panels", async () => {
    switchPage(1);
    await settle();
    return eqArr([rawState().currentPage, cardsShown()], [1, 4], "current,shown");
  });

  await t("G2: 13 page name and summary are stored per page", async () => {
    setVal("pageNameInput", "Page One Name");
    setVal("pageSummaryInput", "Page one summary");
    await settle();
    const s = rawState();
    return eqArr([s.pages[1].name, s.pages[1].summary], ["Page One Name", "Page one summary"], "page1 name,summary");
  });

  await t("G2: 14 deletePage(noConfirm) removes a page and keeps the rest", async () => {
    const before = pageKeys().length;
    deletePage(true);
    await settle();
    const s = rawState();
    return eqArr([pageKeys(s).length, s.currentPage, cardsShown()], [before - 1, pageKeys(s)[0], cardsShown()], "pages,current");
  });

  await t("G2: 15 deleting the last page resets the project", async () => {
    deletePage(true);
    await settle();
    const s = rawState();
    return eqArr([pageKeys(s).length, (s.pages[1].name || "").length], [1, 0], "pages,nameCleared");
  });

  await t("G3: 16 the panel count drives the visible cards and the save", async () => {
    setVal("projectNameInput", "P0 Project");
    setPanelCount(24);
    await settle();
    const a = { shown: cardsShown(), sel: rawState().pages[1].panelCountSel };
    setPanelCount(6);
    await settle();
    const b = { shown: cardsShown(), sel: rawState().pages[1].panelCountSel };
    return eqArr([a.shown, a.sel, b.shown, b.sel], [24, "24", 6, "6"], "24/6");
  });

  await t("G3: 17 a custom panel count is honoured", async () => {
    $("panelCount").value = "custom";
    $("panelCount").dispatchEvent(new Event("change"));
    setVal("panelCountCustom", "9");
    updatePanelVisibility();
    await settle();
    const s = rawState();
    return eqArr([cardsShown(), s.pages[1].panelCountSel, s.pages[1].panelCountCustom], [9, "custom", "9"], "custom 9");
  });

  await t("G3: 18 adding to a full page cascades onto a new page", async () => {
    setPanelCount(24);
    await settle();
    const pagesBefore = pageKeys().length;
    addPanel(24);
    await sleep(250);
    answer("add anyway");
    await settle();
    const s = rawState();
    const keys = pageKeys(s);
    const newPage = keys[keys.length - 1];
    return eqArr([keys.length - pagesBefore, pageCount(s.pages[newPage]), cardsShown()], [1, 1, 24], "newPages,overflowCount,shown");
  });

  await t("G3: 19 duplicating on a full page fills it then cascades", async () => {
    const s1 = rawState();
    const keys1 = pageKeys(s1);
    if (keys1.length !== 2) return no("precondition: pages=" + JSON.stringify(keys1));
    const p2Before = pageCount(s1.pages[2]);
    duplicatePanel(23);
    await sleep(250);
    answer("duplicate anyway");
    await settle();
    const s2 = rawState();
    return eqArr([pageCount(s2.pages[1]), pageCount(s2.pages[2]) - p2Before], [24, 1], "page1,page2Growth");
  });

  await t("G3: 20 deletePanel shifts later panels up and renumbers", async () => {
    setVal("panel-act-3", "SENTINEL-THREE");
    await settle();
    const before = cardsShown();
    deletePanel(2);
    await sleep(250);
    answer("delete panel 2");
    await settle();
    return eqArr([getVal("panel-act-2"), cardsShown()], ["SENTINEL-THREE", before - 1], "act2,shown");
  });

  await t("G3: 21 resequencePanel reorders the block and carries content", async () => {
    setVal("panel-act-2", "A2");
    await settle();
    const before = cardsShown();
    resequencePanel(2, 4);
    await settle();
    return eqArr([getVal("panel-act-4"), cardsShown()], ["A2", before], "act4,count");
  });

  await t("G3: 22 movePanelToPage carries content across pages", async () => {
    setVal("panel-act-2", "MOVE-ME");
    await settle();
    const pagesBefore = pageKeys().length;
    const shownBefore = cardsShown();
    movePanelToPage(2, 2);
    await settle();
    const s = rawState();
    if (pageKeys(s).length !== pagesBefore) return no("page count changed: " + JSON.stringify(pageKeys(s)));
    switchPage(2);
    await settle();
    const found = [...document.querySelectorAll('[id^="panel-act-"]')].some((el) => el.value === "MOVE-ME");
    switchPage(1);
    await settle();
    return eqArr([found, cardsShown()], [true, shownBefore - 1], "foundOnPage2,page1Shrunk");
  });

  await t("MAN: 22b reflow renumbers the in-memory images", () => {
    return { skip: "reflowInsertOnFullPage/cascadePageSequence are private; covered indirectly by G3:18-22 and by the P1 core extraction" };
  });

  await t("G4: 23 the panel title never enters the prompt", async () => {
    setVal("panel-title-1", "TITLE-SHOULD-NOT-APPEAR");
    setVal("panel-act-1", "an action");
    await settle();
    const p = await buildPanelPrompt(1);
    return p.fullPrompt.includes("TITLE-SHOULD") ? no(p.fullPrompt.slice(0, 160)) : ok("title excluded");
  });

  await t("G4: 24 selecting a library character seeds the Basic Description", async () => {
    window.__smokePrompts = ["P0 Hero", "a bold hero in a red cape"];
    addLibraryEntryByType("Character");
    await sleep(200);
    const hero = libObjs().find((o) => o.name === "P0 Hero");
    if (!hero) return no("library entry not created: " + JSON.stringify(libObjs()).slice(0, 140));
    const sel = $("panel-char-select-1-1");
    const hadOption = [...sel.options].some((o) => o.value === "lib:char:" + hero.id);
    setVal("panel-char-select-1-1", "lib:char:" + hero.id);
    await sleep(250);
    return eqArr([hadOption, getVal("panel-char-base-1-1")], [true, "a bold hero in a red cape"], "optionAdded,baseSeeded");
  });

  await t("G4: 25 editing the Basic Description marks it edited", async () => {
    setVal("panel-char-base-1-1", "a custom hero of my own");
    await sleep(250);
    const chip = $("panel-char-basediff-1-1");
    const shown = chip && !chip.hidden && (chip.textContent || "").trim().length > 0;
    return shown ? ok("diff chip: " + chip.textContent.trim()) : no("chip hidden=" + (chip && chip.hidden) + " text=" + (chip && chip.textContent));
  });

  await t("G4: 26 a library edit does not retroactively change a frozen line", async () => {
    const rows = [...document.querySelectorAll("#libObjects .lib-row-proj")];
    const row = rows.find((r) => (r.querySelector(".lib-name-input") || {}).value === "P0 Hero");
    if (!row) return no("library row not found (" + rows.length + " rows)");
    const desc = row.querySelector("textarea.lib-desc");
    desc.value = "a CHANGED library description";
    desc.dispatchEvent(new Event("input", { bubbles: true }));
    await sleep(300);
    const stillFrozen = getVal("panel-char-base-1-1") === "a custom hero of my own";
    const chip = $("panel-char-basediff-1-1");
    return eqArr([stillFrozen, !!chip && !chip.hidden], [true, true], "frozen,diffMarked");
  });

  await t("G4: 27 refresh from library pulls the new text in", async () => {
    refreshPanelLineBase("char", 1, 1);
    await sleep(300);
    return eq(getVal("panel-char-base-1-1"), "a CHANGED library description", "refreshed");
  });

  await t("G4: 28 each description appears once, in composition order", async () => {
    setVal("panel-char-base-1-1", "BASE-ALPHA");
    setVal("panel-char-extra-1-1", "EXTRA-BETA");
    const locSel = $("panel-loc-select-1");
    const locVal = [...locSel.options].map((o) => o.value).find((v) => v && v !== "none" && v.indexOf("lib:") !== 0);
    setVal("panel-loc-select-1", locVal);
    setVal("panel-loc-base-1", "LOC-GAMMA");
    setVal("panel-loc-extra-1", "LOCEXTRA-DELTA");
    setVal("panel-act-1", "ACTION-EPSILON");
    await settle();
    const f = (await buildPanelPrompt(1)).fullPrompt;
    const idx = ["BASE-ALPHA", "EXTRA-BETA", "LOC-GAMMA", "LOCEXTRA-DELTA", "ACTION-EPSILON"].map((s) => f.indexOf(s));
    const counts = ["BASE-ALPHA", "LOC-GAMMA", "ACTION-EPSILON"].map((s) => f.split(s).length - 1);
    const ordered = idx.every((v, i) => v >= 0 && (i === 0 || v > idx[i - 1]));
    return eqArr([ordered, counts], [true, [1, 1, 1]], "ordered,onceEach idx=" + idx.join(","));
  });

  await t("G4: 29 copy-from-previous walks back to the nearest set panel", async () => {
    setVal("panel-char-select-2-1", "none");
    setVal("panel-char-base-2-1", "");
    await settle();
    copyFromPrevPanel(2, "char", 1);
    await sleep(300);
    return eqArr([getVal("panel-char-select-2-1"), getVal("panel-char-base-2-1")], [$("panel-char-select-1-1").value, "BASE-ALPHA"], "select,base");
  });

  await t("G4: 30 panel 1 has no copy-from-previous source", () => {
    const chip = $("char-copy-prev-1-1");
    if (!chip) return no("chip missing");
    const off = chip.disabled || chip.hidden || chip.classList.contains("disabled") || chip.getAttribute("aria-disabled") === "true";
    return off ? ok("unavailable (disabled=" + chip.disabled + " hidden=" + chip.hidden + ")") : no("chip looks available");
  });

  await t("G5: 31 the prompt order is globals, characters, location, action", async () => {
    setVal("globalPos", "GLOBAL-ZETA");
    await settle();
    const f = (await buildPanelPrompt(1)).fullPrompt;
    const i = { g: f.indexOf("GLOBAL-ZETA"), c: f.indexOf("BASE-ALPHA"), l: f.indexOf("LOC-GAMMA"), a: f.indexOf("ACTION-EPSILON") };
    const ordered = i.g >= 0 && i.g < i.c && i.c < i.l && i.l < i.a;
    return ordered ? ok(JSON.stringify(i)) : no(JSON.stringify(i) + " | " + f.slice(0, 200));
  });

  await t("G5: 32 a prompt override wins while it exists", async () => {
    togglePromptEditor(1);
    await sleep(200);
    setVal("prompt-pos-1", "OVERRIDE-ETA");
    await sleep(200);
    const p = await buildPanelPrompt(1);
    return p.fullPrompt === "OVERRIDE-ETA" ? ok("override active") : no(p.fullPrompt.slice(0, 140));
  });

  await t("G5: 33 changing a global input discards the override", async () => {
    setVal("globalNeg", "NEG-THETA");
    await settle();
    const p = await buildPanelPrompt(1);
    return p.fullPrompt.includes("OVERRIDE-ETA") ? no("override survived: " + p.fullPrompt.slice(0, 120)) : ok("rebuilt from inputs");
  });

  await t("G5: 34 the safety negatives appear only while NSFW is off", async () => {
    $("nsfwCheck").checked = false;
    $("nsfwCheck").dispatchEvent(new Event("change", { bubbles: true }));
    await settle();
    const off = (await buildPanelPrompt(1)).negativePrompt;
    const withOff = off.includes("nsfw") && off.includes("nudity") && off.includes("explicit");
    $("nsfwCheck").checked = true;
    $("nsfwCheck").dispatchEvent(new Event("change", { bubbles: true }));
    await settle();
    const on = (await buildPanelPrompt(1)).negativePrompt;
    const cleanOn = !/\bnudity\b/.test(on) && !/\bexplicit\b/.test(on);
    return eqArr([withOff, cleanOn], [true, true], "off,on");
  });

  await t("G6: 35 the page seed drives an unseeded panel's placeholder", async () => {
    switchPage(1);
    await settle();
    setVal("seedInput", "5000");
    await settle();
    return eqArr([$("panel-seed-1").placeholder.indexOf("5000") >= 0, $("panel-seed-3").placeholder.indexOf("5002") >= 0], [true, true], "p1,p3");
  });

  await t("G6: 36 a per-panel seed wins over the page seed and is saved", async () => {
    setVal("panel-seed-2", "777");
    await settle();
    const saved = JSON.stringify(rawState().pages[1]).includes("777");
    return eqArr([getVal("panel-seed-2"), saved], ["777", true], "value,saved");
  });

  await t("G6: 37 clearPanelSeed empties the box and the save", async () => {
    clearPanelSeed(2);
    await settle();
    return eqArr([getVal("panel-seed-2"), JSON.stringify(rawState().pages[1]).includes("777")], ["", false], "value,notSaved");
  });

  await t("G6: 38 copySeedFromPrevPanel copies the raw previous seed", async () => {
    setVal("panel-seed-1", "4242");
    await settle();
    copySeedFromPrevPanel(2);
    await settle();
    return eq(getVal("panel-seed-2"), "4242", "copied");
  });

  await t("G6: 39 the same-seed-for-every-image flag toggles", async () => {
    const before = panelSameSeedOn(3);
    setPanelSameSeed(3, !before);
    await settle();
    return eq(panelSameSeedOn(3), !before, "toggled from " + before);
  });

  await t("MAN: 40 per-image seed offsets and -1 scrubbing", () => {
    return { skip: "getPanelSeed/pinPanelSeedForRun/scrubMinusOneSeeds are private in the page; the offsets and the -1 scrub are automated in gen.page.js G15:3 and G15:5, and P1 core/seeds.js makes them directly callable" };
  });

  await t("G7: 41 applyPreset replaces the global keyword fields", async () => {
    setVal("presetStyle", "comic");
    setVal("presetPalette", "vibrant");
    applyPreset();
    await sleep(300);
    const pos = getVal("globalPos");
    setVal("presetStyle", "photo");
    applyPreset();
    await sleep(300);
    const pos2 = getVal("globalPos");
    setVal("presetStyle", "comic");
    setVal("presetPalette", "vibrant");
    applyPreset();
    await sleep(300);
    return eqArr([pos.length > 0, pos2 !== pos, localStorage.getItem("comicGen.preset") !== null], [true, true, true], "applied,replaced,remembered");
  });

  await t("G7: 42 the effective keyword chips are populated", async () => {
    const chips = $("kwPosChips").textContent.trim().length;
    const neg = $("kwNegChips").textContent.trim().length;
    return chips > 0 && neg > 0 ? ok("pos " + chips + " chars, neg " + neg + " chars") : no("pos=" + chips + " neg=" + neg);
  });

  await t("G7: 43 a per-panel style override changes only that panel's prompt", async () => {
    const sel = $("panel-style-1");
    if (!sel) return no("no per-panel style select");
    const globalStyle = getVal("presetStyle");
    const other = [...sel.options].map((o) => o.value).find((v) => v && v !== "default" && v !== globalStyle);
    if (!other) return no("options: " + JSON.stringify([...sel.options].map((o) => o.value)));
    setVal("panel-style-1", other);
    await settle();
    const p1 = (await buildPanelPrompt(1)).fullPrompt;
    const p2 = (await buildPanelPrompt(2)).fullPrompt;
    return p1 !== p2 ? ok("override '" + other + "' changed panel 1 only") : no("prompts identical");
  });

  await t("G7: 47 a per-panel palette override changes only that panel's prompt", async () => {
    const sel = $("panel-palette-1");
    if (!sel) return no("no per-panel palette select");
    const other = [...sel.options].map((o) => o.value).find((v) => v && v !== getVal("presetPalette"));
    if (!other) return no("options: " + JSON.stringify([...sel.options].map((o) => o.value)));
    const before = (await buildPanelPrompt(1)).fullPrompt;
    setVal("panel-palette-1", other);
    await settle();
    const after = (await buildPanelPrompt(1)).fullPrompt;
    const p2 = (await buildPanelPrompt(2)).fullPrompt;
    setVal("panel-palette-1", "");
    await settle();
    return (after !== before && after.length > 0 && before !== p2) ? ok("override '" + other + "' changed panel 1 only") : no("before=" + before.slice(0, 60) + " after=" + after.slice(0, 60));
  });

  await t("G8: 44 a new library object is stored and rendered", async () => {
    switchMenu("library");
    await sleep(150);
    window.__smokePrompts = ["P0 Place", "a windswept cliff at dawn"];
    addLibraryEntryByType("Location");
    await sleep(350);
    const place = libObjs().find((o) => o.name === "P0 Place");
    const rowNames = [...document.querySelectorAll("#libObjects .lib-row-proj .lib-name-input")].map((el) => el.value);
    return eqArr([!!place, rowNames.includes("P0 Place"), libObjs().length], [true, true, 2], "stored,rendered,count rows=" + JSON.stringify(rowNames));
  });

  await t("G8: 45 the new object appears in the panel dropdowns", async () => {
    const place = libObjs().find((o) => o.name === "P0 Place");
    const has = [...$("panel-loc-select-2").options].some((o) => o.value === "lib:loc:" + place.id);
    return has ? ok("option present") : no([...$("panel-loc-select-2").options].map((o) => o.value).join(",").slice(0, 160));
  });

  await t("G8: 46 deleting through the library row warns, then leaves the text or clears it", async () => {
    switchMenu("library");
    await sleep(150);
    const hero = libObjs().find((o) => o.name === "P0 Hero");
    if (!hero) return no("P0 Hero missing from this project's library");
    const rows = [...document.querySelectorAll("#libObjects .lib-row-proj")];
    const row = rows.find((r) => (r.querySelector(".lib-name-input") || {}).value === "P0 Hero");
    if (!row) return no("library row not found (" + rows.length + " rows)");
    const refs = JSON.stringify(rawState()).split("lib:char:" + hero.id).length - 1;
    const beforeText = getVal("panel-char-base-1-1");
    row.querySelector(".btn-del-lib").click();
    await sleep(300);
    const txt = dialogText();
    const warned = refs > 0 ? (txt.includes(String(refs)) && /panel slot/i.test(txt)) : /no panel/i.test(txt);
    const offered = dialogButtons().some((x) => /leave/i.test(x)) === (refs > 0);
    if (refs > 0) answer("leave"); else answer();
    await sleep(400);
    const keptText = refs > 0 ? getVal("panel-char-base-1-1") === beforeText : true;
    const fellBack = refs > 0 ? getVal("panel-char-select-1-1") === "none" : true;
    const gone = !libObjs().some((o) => o.id === hero.id);

    window.__smokePrompts = ["P0 Hero2", "a replacement hero"];
    addLibraryEntryByType("Character");
    await sleep(250);
    const hero2 = libObjs().find((o) => o.name === "P0 Hero2");
    if (!hero2) return no("second library entry not created");
    setVal("panel-char-select-1-2", "lib:char:" + hero2.id);
    await sleep(250);
    const seeded = getVal("panel-char-base-1-2");
    const cleared = __dbg.applyLibraryDelete(hero2.id, true);
    await sleep(250);
    return eqArr(
      [warned, offered, keptText, fellBack, gone, cleared && cleared.cleared, seeded, getVal("panel-char-base-1-2"), getVal("panel-char-select-1-2")],
      [true, true, true, true, true, true, "a replacement hero", "", "none"],
      "warned,offered,keptText,fellBack,deleted,clearedPath"
    );
  });

  await t("G8: 47 the settings export carries THIS PROJECT's library, not the browser catalogue", async () => {
    captureDownloads();
    exportSettings();
    await sleep(350);
    cap.restore();
    if (!cap.blobs.length) return no("nothing captured");
    const txt = await cap.blobs[cap.blobs.length - 1].text();
    window.__smokeExportText = txt;
    let doc = null;
    try { doc = JSON.parse(txt); } catch (e) {}
    if (!doc) return no("the export is not JSON");
    const settingsLib = doc.settings && Array.isArray(doc.settings.library) ? doc.settings.library : null;
    if (!settingsLib) return no("settings.library is missing from the export: " + Object.keys(doc.settings || {}).join(","));
    const mirrorSame = JSON.stringify(doc.libObjects) === JSON.stringify(settingsLib);
    const catUntouched = catLog().length === 0;
    const inDom = [...document.querySelectorAll("#libObjects .lib-row-proj .lib-name-input")].length;
    await sleep(450);
    const savedLib = Array.isArray(rawState().library) ? rawState().library : null;
    const savedSame = !!savedLib && JSON.stringify(savedLib) === JSON.stringify(settingsLib);
    return eqArr([settingsLib.length, mirrorSame, catUntouched, inDom, savedSame], [libObjs().length, true, true, libObjs().length, true], "settingsLib,mirror,catalogueUntouched,rows,saved");
  });

  await t("G9: 48 the captured export is a versioned wrapper around a project", async () => {
    let doc = null;
    try { doc = JSON.parse(window.__smokeExportText || "null"); } catch (e) {}
    const good = doc && doc.version && doc.settings && doc.settings.pages;
    return good ? ok("version " + doc.version + ", wrapper keys " + Object.keys(doc).length + ", pages " + pageKeys(doc.settings).length) : no(String(window.__smokeExportText || "").slice(0, 140));
  });

  await t("G9: 49 the zip export is a real zip carrying the settings document", async () => {
    captureDownloads();
    exportZip();
    await sleep(1200);
    cap.restore();
    const zip = cap.blobs[cap.blobs.length - 1];
    if (!zip) return no("nothing captured");
    const bytes = new Uint8Array(await zip.arrayBuffer());
    const sig = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]);
    const names = (new TextDecoder("latin1").decode(bytes).match(/comic-generator-settings\.json/g) || []).length;
    let inflate = "not-attempted";
    try {
      const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
      let off = 0;
      while (off < bytes.length - 30) {
        if (view.getUint32(off, true) !== 0x04034b50) break;
        const method = view.getUint16(off + 8, true);
        const csize = view.getUint32(off + 18, true);
        const nlen = view.getUint16(off + 26, true);
        const elen = view.getUint16(off + 28, true);
        const name = new TextDecoder().decode(bytes.slice(off + 30, off + 30 + nlen));
        const data = bytes.slice(off + 30 + nlen + elen, off + 30 + nlen + elen + csize);
        if (name === "comic-generator-settings.json") {
          if (method === 0) inflate = "stored ok";
          else if (typeof DecompressionStream === "function") {
            const txt = await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).text();
            const d = JSON.parse(txt);
            inflate = "deflated ok, name=" + d.projectName;
          } else inflate = "no-decompressionstream";
        }
        off += 30 + nlen + elen + csize;
      }
    } catch (e) { inflate = "read failed: " + e.message; }
    return eqArr([sig === "PK\u0003\u0004", names >= 2, inflate === "stored ok" || inflate === "deflated ok, name=P0 Project" || inflate === "no-decompressionstream"], [true, true, true], "sig=" + JSON.stringify(sig) + " settingsEntries=" + names + " " + inflate);
  });

  await t("G9: 50 a fresh export imports back to the identical project, menu state included", async () => {
    captureDownloads();
    exportSettings();
    await sleep(600);
    cap.restore();
    if (!cap.blobs.length) return no("nothing captured");
    const text = await cap.blobs[cap.blobs.length - 1].text();
    const doc = JSON.parse(text);
    const want = canon(doc.settings);
    setVal("projectNameInput", "P0 Mutated");
    setPanelCount(3);
    await settle();
    const changed = canon(JSON.parse(localStorage.getItem("comicGen.panelState"))) !== want;
    const input = $("importSettingsInput");
    const dt = new DataTransfer();
    dt.items.add(new File([text], "p0.json", { type: "application/json" }));
    input.files = dt.files;
    input.dispatchEvent(new Event("change", { bubbles: true }));
    await sleep(700);
    let clicked = "";
    if ($("importConfirmOverlay") && !$("importConfirmOverlay").hidden) clicked = clickButtonText($("importConfirmOverlay"), "continue") || "no-continue";
    if (dialogOpen()) clicked += "|choice:" + answer();
    await sleep(1200);
    switchPage(1);
    await settle();
    captureDownloads();
    exportSettings();
    await sleep(600);
    cap.restore();
    let same = false;
    let back = null;
    let diffWhy = "";
    const stripUi = (o) => { const c = { ...o, exportedAt: 0 }; return canon(c); };
    try {
      back = JSON.parse(await cap.blobs[cap.blobs.length - 1].text());
      same = canon(back.settings) === want && stripUi(back) === stripUi(doc);
      if (!same) {
        const bits = [];
        for (const k of Object.keys({ ...doc, ...back })) {
          if (k === "settings" || k === "exportedAt") continue;
          if (canon(doc[k]) !== canon(back[k])) bits.push(k + "=" + canon(doc[k]) + ">" + canon(back[k]));
        }
        if (canon(back.settings) !== want) bits.unshift("settings differ");
        diffWhy = bits.join(" ");
      }
    } catch (e) { diffWhy = "read failed: " + e.message; }
    const nameOk = getVal("projectNameInput") === doc.settings.projectName;
    return eqArr([changed, same, nameOk], [true, true, true], "changed,exportIdempotent,nameRestored panels=" + cardsShown() + " via " + clicked + (diffWhy ? " | " + diffWhy : ""));
  });

  await t("G10: 51 openJsonEditor shows the project as JSON", async () => {
    openJsonEditor();
    await sleep(400);
    const txt = $("jsonArea").value;
    let parses = false;
    try { JSON.parse(txt); parses = true; } catch (e) {}
    return eqArr([!$("jsonEditorOverlay").hidden, parses, txt.includes("P0 Project")], [true, true, true], "visible,parses,hasName");
  });

  await t("G10: 52 editing a value and applying it changes the project", async () => {
    const area = $("jsonArea");
    area.value = area.value.replace('"P0 Project"', '"P0 Via JSON"');
    jsonEditorApply();
    await settle();
    return eqArr([rawState().projectName, getVal("projectNameInput")], ["P0 Via JSON", "P0 Via JSON"], "applied");
  });

  await t("G10: 53 invalid JSON is refused and reported", async () => {
    const area = $("jsonArea");
    const good = area.value;
    area.value = good.replace('"P0 Via JSON"', '"P0 Broken"').replace(/"pages"\s*:/, '"pages":::');
    jsonEditorInput();
    await sleep(300);
    jsonEditorApply();
    await sleep(300);
    const status = $("jsonStatusEl").textContent;
    const unchanged = rawState().projectName;
    area.value = good;
    jsonEditorInput();
    await sleep(250);
    return eqArr([unchanged, status.length > 0], ["P0 Via JSON", true], "unchanged,status=" + status.slice(0, 50));
  });

  await t("G10: 54 key names are locked against find and replace", async () => {
    $("jsonFindInput").value = "projectName";
    $("jsonReplaceInput").value = "projectNameHACKED";
    jsonEditorFindChanged();
    await sleep(250);
    jsonEditorReplaceAll();
    await sleep(400);
    return $("jsonArea").value.includes("projectNameHACKED") ? no("a key name was replaced") : ok("keys untouched");
  });

  await t("G10: 55 an unapplied edit can be undone", async () => {
    const area = $("jsonArea");
    area.value = area.value.replace('"P0 Via JSON"', '"P0 Undo Test"');
    jsonEditorInput();
    await sleep(250);
    jsonEditorApply();
    await settle();
    const applied = rawState().projectName;
    jsonEditorUndoApply();
    await settle();
    return eqArr([applied, rawState().projectName], ["P0 Undo Test", "P0 Via JSON"], "applied,undone");
  });

  await t("G11: 56 openAnalysis builds a matrix with a globals bar", async () => {
    openAnalysis();
    await sleep(450);
    const rows = $("analysisWrap").querySelectorAll("tr").length;
    const cells = $("analysisWrap").querySelectorAll("td").length;
    return eqArr([!$("analysisOverlay").hidden, rows >= 2, cells > 4, !!$("analysisGlobalBar")], [true, true, true, true], "rows=" + rows + ",cells=" + cells);
  });

  await t("G11: 57 the matrix globals bar edits the global NSFW flag", async () => {
    const before = $("nsfwCheck").checked;
    const box = $("analysisGlobalNsfw");
    box.checked = !before;
    box.dispatchEvent(new Event("change", { bubbles: true }));
    await settle();
    return eqArr([rawState().nsfw, $("nsfwCheck").checked], [!before, !before], "nsfw");
  });

  await t("G11: 58 an add button writes a library object into a panel", async () => {
    const place = libObjs().find((o) => o.name === "P0 Place");
    if (!place) { closeAnalysis(); return { skip: "no library object left after G8" }; }
    const addBtn = [...$("analysisWrap").querySelectorAll("button.an-add")].find((b) => /P0 Place/i.test(b.title || ""));
    if (!addBtn) { closeAnalysis(); return { skip: "no add button in the matrix (all cells occupied or read-only)" }; }
    const pg = Number(getVal("analysisPageSel") || 1);
    const panelIdx = Number((addBtn.title.match(/panel (\d+)/) || [])[1]);
    addBtn.click();
    await settle();
    const saved = (rawState().pages[pg] || {})[panelIdx] || {};
    const domVal = panelIdx <= 24 ? getVal("panel-loc-select-" + panelIdx) : null;
    const good = saved.loc === "lib:loc:" + place.id;
    const res = good ? ok("page " + pg + " panel " + panelIdx + " location = the library object (dom " + domVal + ")") : no("saved loc " + saved.loc + ", dom " + domVal);
    closeAnalysis();
    await sleep(120);
    return res;
  });

  await t("G12: 59 the focus view opens, navigates and closes", async () => {
    openSingleView(1);
    await sleep(300);
    const open = !$("singleOverlay").hidden;
    const first = getVal("singlePanelSel");
    singleNav(1);
    await sleep(250);
    const stays = getVal("singlePanelSel");
    closeSingleView();
    await sleep(200);
    const gridOk = $("comicGrid").children.length === 24;
    openFocusPanels([3, 1]);
    await sleep(300);
    const multi = getVal("singlePanelSel");
    singleNav(1);
    await sleep(250);
    const stepped = getVal("singlePanelSel");
    singleNav(1);
    await sleep(250);
    const wrapped = getVal("singlePanelSel");
    closeSingleView();
    await sleep(200);
    const order = [...$("comicGrid").children].every((c, n) => c.id === "panel-card-" + (n + 1));
    return eqArr([open, first, stays, multi, stepped, wrapped, $("singleOverlay").hidden, gridOk, order], [true, "1", "1", "3", "1", "3", true, true, true], "open,single-stays,multi,step,wrap,closed,grid");
  });

  await t("G12: 60 the storyboard renders the page and closes", async () => {
    openStoryboard();
    await sleep(450);
    const cells = $("storyboardGrid").children.length;
    storyboardNavDelta(1);
    await sleep(200);
    closeStoryboard();
    await sleep(200);
    return eqArr([cells >= 1, $("storyboardOverlay").hidden], [true, true], "cells=" + cells);
  });

  await t("G12: 61 the theme and accent apply and persist", async () => {
    setVal("themeModeSel", "dark");
    await settle();
    setVal("themeAccentInput", "#3366cc");
    $("themeAccentInput").dispatchEvent(new Event("change", { bubbles: true }));
    await settle();
    const attr = document.documentElement.getAttribute("data-theme") || document.body.className;
    return eqArr([localStorage.getItem("comicGen.themeMode"), localStorage.getItem("comicGen.accent")], ["dark", "#3366cc"], "theme,accent attr=" + String(attr).slice(0, 40));
  });

  await t("G12: 62 the layout toggle persists and reverses", async () => {
    const before = localStorage.getItem("comicGen.layoutMode");
    toggleLayout();
    await settle();
    const after = localStorage.getItem("comicGen.layoutMode");
    toggleLayout();
    await settle();
    return eqArr([before !== after, localStorage.getItem("comicGen.layoutMode")], [true, before], "toggled,restored");
  });

  await t("G12: 63 the manual opens in its overlay and closes", async () => {
    openUserManual();
    await sleep(500);
    const open = !$("manualOverlay").hidden;
    closeUserManual();
    await sleep(200);
    return eqArr([open, $("manualOverlay").hidden], [true, true], "opened,closed");
  });

  await t("G13: 64 cancelling a destructive choice changes nothing", async () => {
    setVal("panel-act-1", "KEEP-ME");
    await settle();
    const before = JSON.stringify(rawState());
    window.confirm = () => false;
    const p = deletePanel(1);
    await sleep(200);
    const ttl = dialogTitle();
    answer("cancel");
    await p;
    await settle();
    window.confirm = () => true;
    return eqArr([before === JSON.stringify(rawState()), getVal("panel-act-1")], [true, "KEEP-ME"], "unchanged,title=" + ttl.slice(0, 40));
  });

  await t("G13: 65 deletePanel confirms before the effect", async () => {
    let asked = 0;
    const before = cardsShown();
    window.confirm = () => { asked++; return false; };
    deletePanel(1);
    await sleep(300);
    const wasAsked = asked > 0 || dialogOpen();
    answer("cancel");
    window.confirm = () => true;
    await settle();
    return eqArr([wasAsked, cardsShown()], [true, before], "confirmed(confirmCalls=" + asked + "),unchanged");
  });

  await t("G13: 66 resetEverything asks first when not forced", async () => {
    const before = getVal("projectNameInput");
    const p = resetEverything(false, { delLib: false });
    await sleep(250);
    const asked = dialogOpen() && /reset/i.test(dialogTitle());
    answer("cancel");
    await p;
    await settle();
    return eqArr([asked, getVal("projectNameInput")], [true, before], "asked,unchanged");
  });

  await t("MAN: 67 protected slots are never written", () => {
    return { skip: "needs a stubbed image service - see gen.page.js" };
  });

  await t("G14: 68 the background-generation preference defaults to on", () => {
    const stored = localStorage.getItem("comicGen.bgGenerate");
    const checked = $("prefBgGenerate").checked;
    const on = stored === null || stored === "1";
    return on && checked === true ? ok("stored=" + JSON.stringify(stored) + " means on, checkbox on") : no("stored=" + JSON.stringify(stored) + ", checked=" + checked);
  });

  await t("G14: 69 the preference persists in both directions", async () => {
    const box = $("prefBgGenerate");
    box.checked = false;
    onPrefBgGenerateChange();
    await settle();
    const off = localStorage.getItem("comicGen.bgGenerate");
    box.checked = true;
    onPrefBgGenerateChange();
    await settle();
    return eqArr([off, localStorage.getItem("comicGen.bgGenerate")], ["0", "1"], "off,on");
  });

  await t("G14: 70 the GitHub backup dialog reads and writes its settings", () => {
    const ownerBefore = localStorage.getItem("comicGen.githubOwner");
    openGhBackup();
    const open = $("ghBackupOverlay") && !$("ghBackupOverlay").hidden;
    const prefill = getVal("ghOwnerInput");
    $("ghOwnerInput").value = "p0-owner";
    $("ghRepoInput").value = "p0-repo";
    ghSaveSettings();
    const saved = localStorage.getItem("comicGen.githubOwner");
    ghClose();
    if (ownerBefore !== null) localStorage.setItem("comicGen.githubOwner", ownerBefore);
    else localStorage.removeItem("comicGen.githubOwner");
    return eqArr([open, prefill === (ownerBefore || ""), saved], [true, true, "p0-owner"], "open,prefill,saved");
  });

  await t("G14: 76 the keep-awake preference reads an absent key as off and reports its state", () => {
    const saved = localStorage.getItem("comicGen.keepAwake");
    localStorage.removeItem("comicGen.keepAwake");
    stopKeepAwake();
    applyKeepAwake(localStorage.getItem("comicGen.keepAwake") === "1");
    const box = $("prefKeepAwake");
    const stateMissing = keepAwakeStateText();
    applyKeepAwake(false);
    const storedOff = localStorage.getItem("comicGen.keepAwake");
    const checkedOff = box.checked;
    const stateOff = keepAwakeStateText();
    const labelOff = ($("keepAwakeState").textContent || "").trim();
    if (saved !== null) localStorage.setItem("comicGen.keepAwake", saved);
    else localStorage.removeItem("comicGen.keepAwake");
    const good = stateMissing === "off" && storedOff === "0" && checkedOff === false && stateOff === "off" && labelOff === "\u25cf off";
    return good
      ? ok("absent key => off, applyKeepAwake(false) => stored=\"" + storedOff + "\", unchecked, label=\u201c" + labelOff + "\u201d")
      : no("absent-key-state=" + stateMissing + ", stored=" + JSON.stringify(storedOff) + ", checked=" + checkedOff + ", state=" + stateOff + ", label=\u201c" + labelOff + "\u201d");
  });

  await t("G14: 77 the keep-awake preference starts a silent loop and stops it again", async () => {
    const box = $("prefKeepAwake");
    box.checked = true;
    onPrefKeepAwakeChange();
    await settle();
    const storedOn = localStorage.getItem("comicGen.keepAwake");
    const stateOn = keepAwakeStateText();
    const labelOn = ($("keepAwakeState").textContent || "").trim();
    const statusOn = ($("statusEl").textContent || "").slice(0, 2);
    const started = stateOn === "running" || stateOn === "starting";
    box.checked = false;
    onPrefKeepAwakeChange();
    await settle();
    const storedOff = localStorage.getItem("comicGen.keepAwake");
    const stateOff = keepAwakeStateText();
    return eqArr([storedOn, started, labelOn.length > 2, statusOn === "\ud83d\udd0a", storedOff, stateOff],
      ["1", true, true, true, "0", "off"], "on,started,label,statusOn,off,stateOff");
  });

  await t("G15: 72 the panel selection lives in the DOM and is never saved", async () => {
    switchPage(1);
    setPanelCount(4);
    await settle();
    clearPanelSelection();
    await settle();
    const before = JSON.stringify(rawState());
    selectAllPanels();
    const barShown = !!$("selectionBar") && !$("selectionBar").hidden;
    const count = ($("selectionBarCount") || {}).textContent;
    const dup = (($("panel-dup-btn-1") || {}).textContent || "").trim();
    const marked = document.querySelectorAll(".panel-selected").length;
    const after = JSON.stringify(rawState());
    const selKey = /"(panelSelection|selected|selectedPanels|selection)"/.test(after);
    clearPanelSelection();
    await settle();
    const clearedBar = $("selectionBar").hidden;
    const clearedMarks = document.querySelectorAll(".panel-selected").length;
    const dupBack = ($("panel-dup-btn-1").textContent || "").trim();
    return eqArr([barShown, count, dup, marked, before === after, selKey, clearedBar, clearedMarks, dupBack],
      [true, "4 panels selected", "\u29c9 Duplicate 4 Panels", 4, true, false, true, 0, "\u29c9 Duplicate"],
      "bar,count,dup,marked,unchangedSave,selKey,clearedBar,clearedMarks,dupReset");
  });

  await t("G15: 73 copy and paste carry a panel into another slot", async () => {
    switchPage(1);
    setPanelCount(6);
    await settle();
    clearPanelSelection();
    setVal("panel-act-1", "COPY-SRC");
    setVal("panel-title-1", "COPY-TITLE");
    await settle();
    onPanelSelectClick(1, { target: { checked: true } });
    panelCopyAction();
    await settle();
    const copied = $("statusEl").textContent || "";
    const chipShown = $("panel-paste-btn-3").hidden === false;
    const chipText = ($("panel-paste-btn-3").textContent || "").trim();
    clearPanelSelection();
    const before = cardsShown();
    panelPasteAction(3);
    await settle();
    return eqArr([/Copied 1 panel/.test(copied), chipShown, chipText, before, cardsShown(), /Pasted 1 panel/.test($("statusEl").textContent || ""), getVal("panel-act-3"), getVal("panel-title-3"), getVal("panel-act-1")],
      [true, true, "\ud83d\udccb Paste 1", 6, 7, true, "COPY-SRC", "COPY-TITLE", "COPY-SRC"],
      "copied,chip,chipText,before,after,pasted,act3,title3,act1");
  });

  await t("G15: 74 a cut removes the panel and empties the clipboard when pasted", async () => {
    switchPage(1);
    setPanelCount(6);
    await settle();
    clearPanelSelection();
    setVal("panel-act-2", "CUT-ME");
    await settle();
    onPanelSelectClick(2, { target: { checked: true } });
    panelCutAction();
    await settle();
    const cut = /Cut 1 panel/.test($("statusEl").textContent || "");
    const gone = getVal("panel-act-2") !== "CUT-ME";
    const chip = ($("panel-paste-btn-1").textContent || "").trim();
    const afterCut = cardsShown();
    panelPasteAction(1);
    await settle();
    const chipHidden = $("panel-paste-btn-1").hidden;
    return eqArr([cut, gone, chip, afterCut, chipHidden, getVal("panel-act-1")],
      [true, true, "\ud83d\udccb Paste 1", 5, true, "CUT-ME"],
      "cut,gone,chip,afterCut,chipHidden,restored");
  });

  await t("MAN: 75 ghTest and ghPush against the real repo", () => {
    return { skip: "network + a live token; verified by hand at the end of every release instead" };
  });

  await t("G16: 78 every panel carries a unique id and the DOM agrees with the save", async () => {
    switchPage(1);
    setPanelCount(6);
    await settle();
    const p1 = rawState().pages[1];
    const ids = [1, 2, 3, 4, 5, 6].map((i) => (p1[i] || {}).id);
    const dom = [1, 2, 3, 4, 5, 6].map((i) => { const c = $("panel-card-" + i); return c ? c.dataset.panelId : null; });
    const shaped = ids.every((x) => typeof x === "string" && /^p-[0-9a-z]+-[0-9a-z]+$/.test(x));
    const unique = new Set(ids).size === ids.length;
    return eqArr([shaped, unique, dom.join() === ids.join()], [true, true, true], "ids " + ids.map((x) => String(x).slice(0, 9)).join(","));
  });

  await t("G16: 79 an id survives a grid rebuild and a duplicate gets a fresh one", async () => {
    switchPage(1);
    setPanelCount(6);
    await settle();
    const id1 = rawState().pages[1][1].id;
    buildPanelGrid();
    await settle();
    const domAfterRebuild = $("panel-card-1").dataset.panelId;
    setVal("panel-title-1", "ID-KEEP");
    await settle();
    const savedAfterRebuild = rawState().pages[1][1].id;
    duplicatePanel(1);
    await settle();
    const p1 = rawState().pages[1];
    const ids = [1, 2, 3].map((i) => p1[i].id);
    return eqArr([domAfterRebuild === id1, savedAfterRebuild === id1, ids[0] === id1, ids[1] !== id1, typeof ids[1] === "string", new Set(ids).size], [true, true, true, true, true, 3], "kept,domRebuild,savedRebuild,originalKept,copyIsNew,threeDistinct");
  });

  await t("G16: 80 adding a panel mints an id and leaves its neighbours alone", async () => {
    switchPage(1);
    setPanelCount(6);
    await settle();
    const before = [1, 2, 3, 4].map((i) => rawState().pages[1][i].id);
    addPanel(2);
    await settle();
    const p1 = rawState().pages[1];
    const after = [1, 2, 3, 4].map((i) => p1[i].id);
    return eqArr([after[0] === before[0], after[1] === before[1], after[2] !== before[2], !before.includes(after[2]), after[3] === before[2], typeof after[2] === "string" && after[2].length > 4], [true, true, true, true, true, true], "neighboursKept,insertIsNew,shifted");
  });

  await t("G16: 81 an export carries every id", async () => {
    switchPage(1);
    await settle();
    captureDownloads();
    exportSettings();
    await settle();
    cap.restore();
    const doc = JSON.parse(await cap.blobs[0].text());
    const ids = [];
    for (const pg in doc.settings.pages) for (let i = 1; i <= 24; i++) { const p = doc.settings.pages[pg][i]; if (p) ids.push(p.id); }
    const live = rawState().pages[1][1].id;
    return eqArr([ids.length > 0, ids.every((x) => typeof x === "string" && x.length > 4), new Set(ids).size === ids.length, ids.includes(live)], [true, true, true, true], ids.length + " ids in the export");
  });

  await t("G16: 82 ids survive a switch away from the page and back", async () => {
    switchPage(1);
    setPanelCount(4);
    await settle();
    const before = [1, 2, 3, 4].map((i) => rawState().pages[1][i].id);
    const pagesBefore = pageKeys(rawState()).length;
    addPage();
    await settle();
    const created = rawState().currentPage;
    const pages = pageKeys(rawState()).length;
    switchPage(1);
    await settle();
    const after = [1, 2, 3, 4].map((i) => rawState().pages[1][i].id);
    switchPage(created);
    await settle();
    deletePage(true);
    switchPage(1);
    await settle();
    return eqArr([pages > pagesBefore, before.join() === after.join(), pageKeys(rawState()).length === pagesBefore], [true, true, true], "pagesSeen,stableBackOnPage1,cleanedUp");
  });

  await t("G16: 83 the panel id is a locked field in the project JSON editor", async () => {
    switchPage(1);
    await settle();
    const idBefore = rawState().pages[1][1].id;
    openJsonEditor();
    await sleep(600);
    const area = $("jsonArea");
    const txt = area.value;
    const mine = (txt.match(/"id": "p-[0-9a-z-]+"/) || [])[0];
    if (!mine) { closeJsonEditor(); return no("no panel id in the document"); }
    area.value = txt.replace(mine, '"id": "hacked-id"');
    area.dispatchEvent(new Event("input", { bubbles: true }));
    await sleep(300);
    jsonEditorApply();
    await sleep(400);
    const status = ($("jsonStatusEl") || {}).textContent || "";
    area.value = txt;
    area.dispatchEvent(new Event("input", { bubbles: true }));
    await sleep(200);
    closeJsonEditor();
    await settle();
    return eqArr([/problem/i.test(status), rawState().pages[1][1].id === idBefore], [true, true], "refused,unchanged :: " + status.slice(0, 70));
  });

  await t("G17: 84 the ✎ dialog previews the sweep and refuses a duplicate name", async () => {
    switchPage(1);
    setPanelCount(4);
    await settle();
    window.__smokePrompts = ["RNameAlpha", "The brave RNameAlpha guards the gate."];
    addLibraryEntryByType("Character");
    await sleep(250);
    window.__smokePrompts = ["RCollideAlpha", "A decoy RNameAlpha."];
    addLibraryEntryByType("Character");
    await sleep(250);
    switchMenu("library");
    await sleep(200);
    const alpha = libObjs().find((o) => o.name === "RNameAlpha");
    const rows = [...document.querySelectorAll("#libObjects .lib-row-proj")];
    const row = rows.find((r) => (r.querySelector(".lib-name-input") || {}).value === "RNameAlpha");
    if (!alpha || !row) return no("no row for RNameAlpha (" + rows.length + " rows)");
    const rb = row.querySelector(".btn-rename-lib");
    if (!rb) return no("no ✎ button on the row");
    rb.click();
    await sleep(280);
    if (!dialogOpen()) return no("rename dialog did not open");
    const input = $("renameInput");
    const goBtn = document.querySelector("#choiceBtns button");
    const setRename = (v) => { input.value = v; input.dispatchEvent(new Event("input", { bubbles: true })); };
    setRename("RNameBeta");
    await sleep(150);
    const goodText = ($("renamePreview") || {}).textContent || "";
    const goodEnabled = !!goBtn && !goBtn.disabled;
    setRename("RCollideAlpha");
    await sleep(150);
    const clashText = ($("renamePreview") || {}).textContent || "";
    const clashDisabled = !!goBtn && goBtn.disabled;
    answer("cancel");
    await sleep(250);
    const unchanged = libObjs().some((o) => o.name === "RNameAlpha");
    return eqArr([goodEnabled, /RNameBeta/.test(goodText) && /replace/i.test(goodText), clashDisabled, /already named/i.test(clashText), unchanged], [true, true, true, true, true], "enabled,preview,blocked,unchanged :: " + goodText);
  });

  await t("G17: 85 the rename sweeps whole words, case-sensitively, and only that item's fields", async () => {
    switchPage(1);
    setPanelCount(4);
    await settle();
    const alpha = libObjs().find((o) => o.name === "RNameAlpha");
    const collide = libObjs().find((o) => o.name === "RCollideAlpha");
    if (!alpha || !collide) return no("entries missing");
    setVal("panel-char-select-1-1", "lib:char:" + alpha.id);
    setVal("panel-char-select-2-1", "lib:char:" + alpha.id);
    setVal("panel-char-select-1-2", "lib:char:" + collide.id);
    await settle();
    setVal("panel-char-base-1-1", "OLD RNameAlpha holds the gate. RNameAlphaX watches. rnamealpha whispers.");
    setVal("panel-char-extra-1-1", "Extra: RNameAlpha again.");
    setVal("panel-act-1", "RNameAlpha charges.");
    setVal("panel-char-base-2-1", "Panel two: RNameAlpha waits.");
    await settle();
    const blocked = applyLibraryRename(alpha.id, "RCollideAlpha") === null;
    const blockedKept = libObjs().some((o) => o.name === "RNameAlpha");
    const res = applyLibraryRename(alpha.id, "RNameBeta");
    await sleep(250);
    const obj = libObjs().find((o) => o.id === alpha.id);
    return eqArr([
      blocked, blockedKept,
      !!res, res && res.stats.descs, res && res.stats.acts, res && res.stats.panels,
      getVal("panel-char-base-1-1"), getVal("panel-char-extra-1-1"), getVal("panel-act-1"), getVal("panel-char-base-2-1"),
      getVal("panel-char-base-1-2"), obj && obj.name, obj && obj.desc
    ], [
      true, true,
      true, 3, 1, 2,
      "OLD RNameBeta holds the gate. RNameAlphaX watches. rnamealpha whispers.",
      "Extra: RNameBeta again.",
      "RNameBeta charges.",
      "Panel two: RNameBeta waits.",
      "A decoy RNameAlpha.",
      "RNameBeta",
      "The brave RNameBeta guards the gate."
    ], "blocked,counts,fields,decoy,name,desc");
  });

  await t("G17: 86 the slot label and the composed prompt follow the rename", async () => {
    const alpha = libObjs().find((o) => o.name === "RNameBeta");
    const opt = [...$("panel-char-select-1-1").options].find((o) => o.value === "lib:char:" + alpha.id);
    const label = opt ? opt.textContent.trim() : "(none)";
    const f = (await buildPanelPrompt(1)).fullPrompt;
    const betaCount = f.split("RNameBeta").length - 1;
    const alphaWhole = (f.match(/(^|[^A-Za-z0-9_])RNameAlpha(?![A-Za-z0-9_])/g) || []).length;
    return eqArr([label, betaCount > 0, alphaWhole], ["RNameBeta", true, 1], "label,prompt,decoyOnly :: label=" + label + " beta=" + betaCount + " alpha=" + alphaWhole);
  });

  await t("G17: 87 the sweep reaches a panel on another page", async () => {
    const beforeKeys = pageKeys();
    addPage();
    await settle();
    const newNo = pageKeys().find((k) => !beforeKeys.includes(k));
    if (!newNo) return no("no new page");
    const alpha = libObjs().find((o) => o.name === "RNameBeta");
    setVal("panel-char-select-1-1", "lib:char:" + alpha.id);
    await settle();
    setVal("panel-char-base-1-1", "Page two says RNameBeta here.");
    setVal("panel-act-1", "RNameBeta acts on page two.");
    await settle();
    switchPage(1);
    await settle();
    const res = applyLibraryRename(alpha.id, "RNameGamma");
    switchPage(newNo);
    await settle();
    const stored = rawState().pages[newNo] && rawState().pages[newNo][1];
    return eqArr([!!res, res && res.stats.panels >= 1, getVal("panel-char-base-1-1"), getVal("panel-act-1"), stored && stored.action], [true, true, "Page two says RNameGamma here.", "RNameGamma acts on page two.", "RNameGamma acts on page two."], "renamed,panel,page2 base+act+saved");
  });

  await t("G17: 88 the library description is swept as well", async () => {
    switchPage(1);
    switchMenu("library");
    await settle();
    const alpha = libObjs().find((o) => o.name === "RNameGamma");
    if (!alpha) return no("entry missing");
    const rows = [...document.querySelectorAll("#libObjects .lib-row-proj")];
    const row = rows.find((r) => (r.querySelector(".lib-name-input") || {}).value === "RNameGamma");
    if (!row) return no("row missing");
    const ta = row.querySelector("textarea.lib-desc");
    ta.value = "Desc mentions RNameGamma once.";
    ta.dispatchEvent(new Event("input", { bubbles: true }));
    await sleep(250);
    const res = applyLibraryRename(alpha.id, "RNameDelta");
    await sleep(200);
    const obj = libObjs().find((o) => o.id === alpha.id);
    const rowAfter = [...document.querySelectorAll("#libObjects .lib-row-proj")].map((r) => (r.querySelector(".lib-name-input") || {}).value);
    return eqArr([!!res, res && res.libDescChanged, obj && obj.name, obj && obj.desc, rowAfter.includes("RNameDelta")], [true, true, "RNameDelta", "Desc mentions RNameDelta once.", true], "libDesc,name,rendered");
  });

  await t("G18: 89 the saved project and the export carry the project's kept list", async () => {
    captureDownloads();
    exportSettings();
    await sleep(500);
    cap.restore();
    const text = cap.blobs.length ? await cap.blobs[cap.blobs.length - 1].text() : "";
    let doc = null;
    try { doc = JSON.parse(text); } catch (e) {}
    setVal("projectNameInput", getVal("projectNameInput"));
    await settle();
    const st = rawState();
    const live = __dbg.projectKeptArray();
    const exp = doc && doc.settings ? doc.settings.kept : null;
    return eqArr([
      typeof __dbg.projectKeptArray, Array.isArray(live), live.length,
      Array.isArray(exp), Array.isArray(exp) ? exp.length : -1,
      Array.isArray(st.kept), Array.isArray(st.kept) ? st.kept.length : -1
    ], ["function", true, 0, true, 0, true, 0], "type,live,export,saved");
  });

  await t("G18: 90 a kept entry survives the save and the export/import round trip", async () => {
    const entry = { id: "k-smoke-1", panel: "p-smoke", slot: 2, image: "data:image/png;base64,AAA", prompt: "a cow at dusk", seed: "17" };
    __dbg.saveKept([entry]);
    await settle();
    const live = __dbg.projectKeptArray();
    const savedAfter = (rawState().kept || []).length;
    captureDownloads();
    exportSettings();
    await sleep(500);
    cap.restore();
    const text = await cap.blobs[cap.blobs.length - 1].text();
    const doc = JSON.parse(text);
    const exported = (doc.settings && doc.settings.kept) || [];
    __dbg.saveKept([]);
    await settle();
    const cleared = __dbg.projectKeptArray().length;
    const input = $("importSettingsInput");
    const dt = new DataTransfer();
    dt.items.add(new File([text], "kept.json", { type: "application/json" }));
    input.files = dt.files;
    input.dispatchEvent(new Event("change", { bubbles: true }));
    await sleep(700);
    if ($("importConfirmOverlay") && !$("importConfirmOverlay").hidden) clickButtonText($("importConfirmOverlay"), "continue");
    if (dialogOpen()) answer();
    await sleep(1200);
    const back = __dbg.projectKeptArray();
    const savedBack = (rawState().kept || []).length;
    __dbg.saveKept([]);
    await settle();
    return eqArr([
      live.length, live[0] && live[0].prompt, live[0] && live[0].slot, savedAfter,
      exported.length, exported[0] && exported[0].seed, cleared,
      back.length, back[0] && back[0].prompt, savedBack
    ], [1, "a cow at dusk", 2, 1, 1, "17", 0, 1, "a cow at dusk", 1], "live,saved,export,cleared,imported");
  });

  await t("G18: 91 the JSON editor shows kept and refuses to change it", async () => {
    openJsonEditor();
    await sleep(400);
    const txt = $("jsonArea").value;
    const hasKept = /"kept":/.test(txt);
    const edited = txt.replace(/"kept": \[\]/, '"kept": [{"hand":"edited"}]');
    $("jsonArea").value = edited;
    $("jsonArea").dispatchEvent(new Event("input", { bubbles: true }));
    await sleep(250);
    const dirty = edited !== txt;
    jsonEditorApply();
    await sleep(350);
    const status = $("jsonStatusEl") ? $("jsonStatusEl").textContent : "";
    const unchanged = __dbg.projectKeptArray().length === 0;
    closeJsonEditor(true);
    await sleep(200);
    return eqArr([hasKept, dirty, /problem/i.test(status), unchanged], [true, true, true, true], "hasKept,edited,refused,unchanged status=" + status.slice(0, 70));
  });

  await t("G24: 118 the vertical-slots preference stacks slots in one column and persists", async () => {
    __dbg.applyVerticalSlots(true);
    await sleep(150);
    const cols = getComputedStyle(document.querySelector('.panel-imgs')).gridTemplateColumns;
    const on = [document.body.classList.contains('slots-vertical'), $("prefVerticalSlots").checked, localStorage.getItem('comicGen.verticalSlots'), cols.split(" ").filter(Boolean).length];
    __dbg.applyVerticalSlots(false);
    await sleep(150);
    const off = [document.body.classList.contains('slots-vertical'), $("prefVerticalSlots").checked, localStorage.getItem('comicGen.verticalSlots')];
    try { localStorage.removeItem('comicGen.verticalSlots'); } catch (e) {}
    return eqArr([on[0], on[1], on[2], on[3], off[0], off[1], off[2]], [true, true, "1", 1, false, false, "0"], "on:class,checked,stored,cols off:class,checked,stored");
  });

  await t("G24: 119 the hover preview renders above the Storyboard and Focus overlays", () => {
    const z = (id) => parseInt(getComputedStyle($(id)).zIndex, 10);
    const pv = z('imgPreview'), so = z('singleOverlay'), bo = z('storyboardOverlay');
    return eqArr([pv > so, pv > bo], [true, true], "preview=" + pv + " single=" + so + " board=" + bo);
  });

  await t("G24: 120 a custom art style is created, listed, resolved and saved with its fields", async () => {
    window.__smokePrompts.push("G24 Toon", "suite note");
    const id = __dbg.addLibraryEntryByType("Style");
    await settle();
    const objs = __dbg.loadLibraryObjects();
    const item = objs.find(o => o.id === id);
    const shaped = !!item && item.type === "Style" && item.base === "none" && item.pos === "" && item.neg === "";
    item.pos = "g24 extra keywords";
    item.neg = "g24 extra negatives";
    __dbg.saveLibraryObjects(objs);
    await settle();
    __dbg.renderLibrary();
    __dbg.updatePanelSelects();
    await sleep(200);
    const inGlobal = [...$("presetStyle").options].some(o => o.value === id);
    const inPanel = [...$("panel-style-1").options].some(o => o.value === id);
    const row = !!document.querySelector(".lib-row-style");
    const e = __dbg.resolveStyleEntry(id);
    const kw = !!e && e.kind === "custom" && e.label === "G24 Toon" && !e.keywords.includes("comic book art") && e.keywords.includes("g24 extra keywords");
    const neg = !!e && String(e.negatives || "").includes("g24 extra negatives");
    const saved = ((rawState().library || []).find(x => x.id === id)) || {};
    const kept = saved.base === "none" && saved.pos === "g24 extra keywords" && saved.neg === "g24 extra negatives";
    __dbg.applyStyleDelete(id);
    await settle();
    const gone = !__dbg.customStyleItems().some(o => o.id === id);
    return eqArr([typeof id, shaped, inGlobal, inPanel, row, kw, neg, kept, gone], ["string", true, true, true, true, true, true, true, true], "created,listed,row,resolved,saved,cleaned");
  });

  await t("G24: 121 deleting a style in use falls back to the global style", async () => {
    window.__smokePrompts.push("G24 Doomed", "doomed note");
    const id = __dbg.addLibraryEntryByType("Style");
    await settle();
    $("panel-style-1").value = id;
    __dbg.onPanelStyleChange(1);
    await settle();
    const used = __dbg.countStyleUsage(id) >= 1;
    const res = __dbg.applyStyleDelete(id);
    await settle();
    return eqArr([used, res && res.panels >= 1, $("panel-style-1").value, __dbg.resolveStyleEntry(id)], [true, true, "", null], "used,remapped,select-cleared,unresolvable");
  });

  await t("G24: 122 a None style sends only its own keywords and keeps the default negative safety net", async () => {
    window.__smokePrompts.push("G24 Bare", "bare note");
    const id = __dbg.addLibraryEntryByType("Style");
    await settle();
    const objs = __dbg.loadLibraryObjects();
    objs.find(o => o.id === id).pos = "g24 bare keywords";
    __dbg.saveLibraryObjects(objs);
    __dbg.updatePanelSelects();
    await settle();
    const e = __dbg.resolveStyleEntry(id);
    $("panel-style-1").value = id;
    __dbg.onPanelStyleChange(1);
    await settle();
    const eff = __dbg.getPanelKeywords(1);
    const posOk = !!e && e.keywords.join(", ") === "g24 bare keywords" && eff.positive.includes("g24 bare keywords") && !eff.positive.includes("comic book art");
    const negOk = e.negatives === null && eff.negative.includes("photorealistic");
    $("panel-style-1").value = "";
    __dbg.onPanelStyleChange(1);
    __dbg.applyStyleDelete(id);
    await settle();
    const gone = !__dbg.customStyleItems().some(o => o.id === id);
    return eqArr([posOk, negOk, gone], [true, true, true], "own-keywords-only,safety-net,cleaned");
  });

  await t("G25: 123 every generate control is a split button with its own menu action", () => {
    const cards = document.querySelectorAll('[id^="panel-card-"]');
    const n = cards.length;
    const pc = document.querySelectorAll('[data-action="w2-79"]').length;
    const sc = document.querySelectorAll('[data-action="w2-80"]').length;
    const dup = document.querySelectorAll('[data-action="w2-64"]').length;
    const add = document.querySelectorAll('[data-action="w2-65"]').length;
    const bits = [$("selMenuGenBtn"), $("selMenuGenCaret"), $("runPanelQueueGo"), $("runPanelClear"), $("menuQueueBtn"), $("focusQueueBtn"), $("genSplitMenu")].map((b) => !!b);
    const acts = [$("runPanelQueueGo"), $("runPanelClear"), $("menuQueueBtn"), $("focusQueueBtn")].map((b) => b && b.dataset.action);
    return eqArr([n > 0, pc, sc, dup, add, bits, acts], [true, n * 2, n * 4, n, n, [true, true, true, true, true, true, true], ["w1-192", "w1-194", "w1-192", "w1-192"]], "cards=" + n + " panelCarets,slotCarets,dup,add,bits,acts");
  });

  await t("G25: 124 the carets open the generate menu with the two choices", async () => {
    document.querySelector('[data-action="w2-79"]').click();
    await sleep(250);
    const m = $("genSplitMenu");
    const panel = [!m.hidden, [...m.querySelectorAll(".gen-choice")].map((b) => b.textContent).join("/")];
    closeGenMenu();
    document.querySelector('[data-action="w2-80"]').click();
    await sleep(250);
    const slot = [!m.hidden, [...m.querySelectorAll(".gen-choice")].map((b) => b.textContent).join("/")];
    closeGenMenu();
    return eqArr([panel, slot, m.hidden], [[true, "⚡ Generate now/📥 Add to queue"], [true, "⚡ Reroll now/📥 Queue this slot"], true], "panel,slot,closed");
  });

  await t("G25: 125 the sticky faces follow the stored preference and clean up", async () => {
    try { localStorage.setItem("comicGen.genPanelDefault", "queue"); localStorage.setItem("comicGen.genSlotDefault", "queue"); } catch (e) {}
    syncGenFaces();
    await sleep(150);
    const q = [[...document.querySelectorAll('[data-gen="panel"]')].every((b) => b.textContent === "📥 Queue"), [...document.querySelectorAll('[data-gen="slot"]')].every((b) => b.textContent === "📥 Queue"), $("selMenuGenBtn").textContent.indexOf("📥 Queue") === 0];
    try { localStorage.setItem("comicGen.genPanelDefault", "now"); localStorage.setItem("comicGen.genSlotDefault", "now"); } catch (e) {}
    syncGenFaces();
    await sleep(150);
    const nw = [[...document.querySelectorAll('[data-gen="panel"]')].every((b) => b.textContent === "🔄 Generate"), [...document.querySelectorAll('[data-gen="slot"]')].every((b) => b.textContent === "🔄 Generate")];
    try { localStorage.removeItem("comicGen.genPanelDefault"); localStorage.removeItem("comicGen.genSlotDefault"); } catch (e) {}
    syncGenFaces();
    return eqArr([q, nw], [[true, true, true], [true, true]], "queueFaces,nowFaces");
  });

  await t("G25: 126 queueing a blank panel skips it without touching the image service", async () => {
    if (!$("panel-card-1")) return { skip: "no panel 1 after the earlier groups" };
    const orig = root.generateImage;
    let calls = 0;
    root.generateImage = async (o) => { calls++; return { dataUrl: "data:,x", inputs: o }; };
    try {
      try { revertPanelPrompt(1); } catch (e) {}
      for (let s = 1; s <= 3; s++) { setVal("panel-char-select-1-" + s, "none"); setVal("panel-char-base-1-" + s, ""); setVal("panel-char-extra-1-" + s, ""); }
      setVal("panel-loc-select-1", "none");
      setVal("panel-loc-base-1", "");
      setVal("panel-loc-extra-1", "");
      setVal("panel-act-1", "");
      await settle();
      clearGenQueue();
      const r = await enqueueQueueItems([{ panel: 1, slot: null }]);
      for (let w = 0; w < 150 && queueHasPending(); w++) await sleep(100);
      await sleep(300);
      const rows = [...document.querySelectorAll('#runPanelRows .run-row')].map((d) => d.querySelector('.run-name').textContent + '|' + d.querySelector('.run-state').textContent);
      const good = r.added === 1 && !queueHasPending() && calls === 0 && rows.length === 1 && rows[0] === "Panel 1|skipped";
      clearGenQueue();
      return good ? ok("rows=" + JSON.stringify(rows)) : no("added=" + r.added + " calls=" + calls + " rows=" + JSON.stringify(rows));
    } finally {
      root.generateImage = orig;
      clearGenQueue();
    }
  });

  await t("G25: 127 the run-panel queue buttons answer on an empty queue", async () => {
    clearGenQueue();
    await sleep(150);
    $("runPanelQueueGo").click();
    await sleep(250);
    const empty = ($("statusEl") || {}).textContent || "";
    $("runPanelClear").click();
    await sleep(250);
    const cleared = ($("statusEl") || {}).textContent || "";
    return eqArr([/queue is empty/.test(empty), /Queue cleared/.test(cleared)], [true, true], "go=" + empty.slice(0, 60) + " clear=" + cleared.slice(0, 40));
  });

  await t("G25: 128 the command palette lists Generate queued and Clear queue", async () => {
    document.querySelector('[data-action="w1-146"]').click();
    await sleep(300);
    const input = $("cmdInput");
    if (!input) return { skip: "palette did not open" };
    input.value = "queue";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    await sleep(300);
    const names = [...document.querySelectorAll('#cmdList .cmd-row')].map((r) => r.textContent);
    const hasGo = names.some((x) => x.indexOf("Generate queued") !== -1);
    const hasClear = names.some((x) => x.indexOf("Clear queue") !== -1);
    const closer = document.querySelector('[data-action="w1-147"]');
    if (closer) closer.click();
    await sleep(200);
    return eqArr([hasGo, hasClear], [true, true], "rows=" + names.join("/").slice(0, 160));
  });

  await t("G19: 92 the backup assembles all eighteen files (the served page read back with a cache-buster)", async () => {
    const realFetch = window.fetch;
    const puts = [];
    window.fetch = function (url, opts) {
      const u = String(url && url.url ? url.url : url);
      if (u.indexOf("api.github.com/repos/") !== -1) {
        if (opts && opts.method === "PUT") {
          let n = 0;
          try { n = JSON.parse(opts.body).content.length; } catch (e) {}
          puts.push({ path: u.split("/contents/")[1], len: n });
          return Promise.resolve(new Response(JSON.stringify({ content: { sha: "stub" } }), { status: 200, headers: { "Content-Type": "application/json" } }));
        }
        return Promise.resolve(new Response(JSON.stringify({ sha: "stub" }), { status: 200, headers: { "Content-Type": "application/json" } }));
      }
      return realFetch.apply(window, arguments);
    };
    try {
      openGhBackup();
      await sleep(150);
      const tok = $("ghTokenInput") ? $("ghTokenInput").value : "";
      if (!tok) { ghClose(); return { skip: "no token in this browser" }; }
      await __dbg.ghPush();
      const status = $("ghStatusEl").textContent;
      const names = puts.map((p) => p.path);
      const want = ["main.pjs", "index.html", "src/manual.html", "src/question-form.html", "src/refactor-form.html", "src/round2-form.html", "src/refimages-form.html", "src/batch-form.html", "src/core/zip.js", "src/core/jsontext.js", "src/core/keywords.js", "src/core/seeds.js", "src/core/prompt.js", "src/core/library-core.js", "src/core/schema.js", "src/state/store.js", "src/state/commands.js", "src/state/images.js"];
      const order = want.every((p, i) => names[i] === p);
      const idxLen = names.indexOf("index.html") >= 0 ? puts[names.indexOf("index.html")].len : 0;
      const sizes = puts.every((p) => p.len > 900);
      ghClose();
      await sleep(120);
      return eqArr([names.length, order, sizes, /Pushed 18 files/.test(status), idxLen > 500000], [18, true, true, true, true], "files=" + names.length + " idxB64=" + idxLen + " status=" + status.slice(0, 60));
    } finally {
      window.fetch = realFetch;
    }
  });

  await t("G20: 93 the Panel Specific Description box saves its text to the library as a named entry", async () => {
    const box = $("panel-char-extra-1-1");
    const pick = $("panel-char-extra-pick-1-1");
    if (!box || !pick) return no("missing box/pick");
    setVal("panel-char-extra-1-1", "wearing a torn jacket");
    await settle();
    const badgeCustom = ($("panel-char-extra-badge-1-1") || {}).textContent || "";
    window.__smokePrompts = ["Torn jacket"];
    const saved = __dbg.savePanelDescription("char", 1, 1);
    await settle();
    const item = libObjs().find((o) => o.type === "Panel Specific Description" && o.name === "Torn jacket");
    const badgeName = ($("panel-char-extra-badge-1-1") || {}).textContent || "";
    const offered = [...(($("panel-char-extra-pick-1-2") || {}).options || [])].some((o) => o.textContent === "Torn jacket");
    return eqArr([
      saved, !!item, item && item.desc,
      /not in your library/.test(badgeCustom), /Torn jacket/.test(badgeName), offered
    ], [true, true, "wearing a torn jacket", true, true, true], "saved,item,desc,badgeCustom,badgeName,offered");
  });

  await t("G20: 94 picking a saved Panel Specific Description copies its text into the box", async () => {
    const item = libObjs().find((o) => o.type === "Panel Specific Description");
    if (!item) return no("no saved panel description");
    if (!$("panel-char-extra-pick-2-1")) return no("panel 2 char slot 1 not on screen");
    setVal("panel-char-extra-pick-2-1", "lib:pd:" + item.id);
    await settle();
    const badge = ($("panel-char-extra-badge-2-1") || {}).textContent || "";
    const cleared = getVal("panel-char-extra-pick-2-1");
    return eqArr([getVal("panel-char-extra-2-1"), /Torn jacket/.test(badge), cleared], ["wearing a torn jacket", true, ""], "box,badge,pickReset");
  });

  await t("G20: 95 editing the library copy never rewrites a panel that already took the text", async () => {
    const row = [...document.querySelectorAll("#libObjects .lib-row-proj")].find((r) => (r.querySelector(".lib-name-input") || {}).value === "Torn jacket");
    if (!row) return no("library row not found");
    const ta = row.querySelector("textarea.lib-desc");
    if (!ta) return no("no desc box");
    ta.value = "CHANGED in the library";
    ta.dispatchEvent(new Event("input", { bubbles: true }));
    await settle();
    const badge = ($("panel-char-extra-badge-1-1") || {}).textContent || "";
    return eqArr([getVal("panel-char-extra-1-1"), /not in your library/.test(badge)], ["wearing a torn jacket", true], "boxFrozen,badgeFlipped");
  });

  await t("G20: 96 the main Library bucket exists and its creation dialog can make a Panel Specific Description", async () => {
    const buckets = [...document.querySelectorAll("#libObjects .lib-bucket")].map((h) => h.textContent);
    window.__smokePrompts = ["P22 Hero", "a bold hero", "Torn jacket"];
    addLibraryEntryByType("Character");
    await settle();
    const hero = libObjs().find((o) => o.name === "P22 Hero");
    const poolAfterReuse = libObjs().filter((o) => o.type === "Panel Specific Description").length;
    window.__smokePrompts = ["P22 Place", "a windy cliff", "at dusk", "Dusk"];
    addLibraryEntryByType("Location");
    await settle();
    const place = libObjs().find((o) => o.name === "P22 Place");
    const dusk = libObjs().find((o) => o.type === "Panel Specific Description" && o.name === "Dusk");
    return eqArr([
      buckets.some((b) => /Panel Specific Descriptions/.test(b)), !!hero, poolAfterReuse, !!place, !!dusk, dusk && dusk.desc
    ], [true, true, 1, true, true, "at dusk"], "bucket,hero,reused,place,newPd,newPdText");
  });

  await t("G20: 97 a new character made from a panel carries its Panel Specific Description in", async () => {
    if (!$("panel-char-extra-2-1")) return no("panel 2 not on screen");
    window.__smokePrompts = ["P22 Local", "a local hero", "duelling at dawn", "Dawn duel"];
    __dbg.newPanelLibraryEntry("char", 2, 1);
    await settle();
    const local = libObjs().find((o) => o.name === "P22 Local");
    const pd = libObjs().find((o) => o.type === "Panel Specific Description" && o.name === "Dawn duel");
    const sel = getVal("panel-char-select-2-1");
    const badge = ($("panel-char-extra-badge-2-1") || {}).textContent || "";
    return eqArr([
      !!local, !!pd, pd && pd.desc,
      sel === (local ? "lib:char:" + local.id : "x"),
      getVal("panel-char-extra-2-1"), /Dawn duel/.test(badge)
    ], [true, true, "duelling at dawn", true, "duelling at dawn", true], "local,pd,sel,box,badge");
  });

  await t("G20: 98 the box is labelled Panel Specific Description and the old wording is gone", async () => {
    const card = $("panel-card-1");
    if (!card) return no("no panel 1");
    const labels = [...card.querySelectorAll(".pl-line-label")].map((e) => e.textContent.trim());
    const clone = document.body.cloneNode(true);
    for (const stripId of ["embeddedVersion", "changelogCtn", "changelogStatusEl", "aboutVersion", "manualBody"]) {
      const el = clone.querySelector("#" + stripId);
      if (el) el.remove();
    }
    const html = clone.innerHTML;
    return eqArr([
      labels.filter((l) => l === "Panel Specific Description").length,
      labels.filter((l) => /extra description/i.test(l)).length,
      /This panel — extra description/.test(html)
    ], [4, 0, false], "renamed,oldGone," + labels.join("/"));
  });

  const libRows = () => [...document.querySelectorAll("#libObjects .lib-row")];
  const libRowOf = (name, cat) => libRows().find((r) => (r.classList.contains("lib-row-cat") === !!cat) && (r.querySelector(".lib-name-input") || {}).value === name);
  const tickLib = (row, shift) => { const cb = row.querySelector(".lib-select-cb"); cb.checked = true; cb.onclick({ target: cb, shiftKey: !!shift }); };
  const untickLib = (row, shift) => { const cb = row.querySelector(".lib-select-cb"); cb.checked = false; cb.onclick({ target: cb, shiftKey: !!shift }); };
  const libSelCount = () => document.querySelectorAll("#libObjects .lib-row.lib-selected").length;

  await t("G21: 99 every library row has a checkbox and ticking one selects only that row", async () => {
    __dbg.clearLibSelection();
    const rows = libRows();
    const withCb = rows.filter((r) => r.querySelector(".lib-select-cb")).length;
    const first = rows[0];
    tickLib(first);
    const sel = libSelCount();
    const checked = rows.filter((r) => r.querySelector(".lib-select-cb").checked).length;
    const relabel = (first.querySelector(".btn-del-lib") || {}).textContent;
    const hintShown = !$("libSelHint").hidden;
    const clearShown = [...document.querySelectorAll(".btn-lib-clearsel")].every((b) => !b.hidden);
    __dbg.clearLibSelection();
    return eqArr([withCb === rows.length, rows.length > 1, sel, checked, relabel, hintShown, clearShown], [true, true, 1, 1, "🗑", true, true], "allRows,cb,selected,checked,relabel,hint,clear");
  });

  await t("G21: 100 shift-click selects a range and the chips relabel for the batch", async () => {
    __dbg.clearLibSelection();
    const rows = libRows();
    tickLib(rows[0]);
    tickLib(rows[rows.length - 1], true);
    const all = libSelCount();
    const up = rows[0].querySelector(".btn-copy-up");
    const del = rows[0].querySelector(".btn-del-lib");
    const labels = [up && up.textContent, del && del.textContent];
    untickLib(rows[rows.length - 1], true);
    const after = libSelCount();
    __dbg.clearLibSelection();
    return eqArr([all, labels, after], [rows.length, ["⤒ Copy " + rows.length, "🗑 Delete " + rows.length], 0], "range,labels,rangeUntick");
  });

  await t("G21: 101 the selection is DOM-only and never reaches the save", async () => {
    __dbg.clearLibSelection();
    const before = localStorage.getItem("comicGen.panelState");
    const keysBefore = Object.keys(localStorage).sort().join(",");
    tickLib(libRows()[0]);
    await settle();
    const after = localStorage.getItem("comicGen.panelState");
    const keysAfter = Object.keys(localStorage).sort().join(",");
    const selected = libSelCount();
    __dbg.clearLibSelection();
    return eqArr([selected, before === after, keysBefore === keysAfter, /select/i.test(after || "")], [1, true, true, false], "selected,savedIdentical,keysSame,noSelectKey");
  });

  await t("G21: 102 Select all covers one section only", async () => {
    __dbg.clearLibSelection();
    const projRows = [...document.querySelectorAll("#libObjects .lib-row-proj")];
    const btn = document.querySelector("#libObjects .lib-scope-row .btn-lib-selectall");
    if (!btn || !projRows.length) return no("no select-all chip");
    btn.click();
    const selProj = document.querySelectorAll("#libObjects .lib-row-proj.lib-selected").length;
    const selCat = document.querySelectorAll("#libObjects .lib-row-cat.lib-selected").length;
    __dbg.clearLibSelection();
    return eqArr([selProj, selCat], [projRows.length, 0], "projectOnly,catUntouched");
  });

  await t("G21: 103 batch ⤒ copies every selected item into My catalogue", async () => {
    window.__smokePrompts = ["P23 Alpha", "alpha text"];
    addLibraryEntryByType("Character");
    window.__smokePrompts = ["P23 Place", "place text"];
    addLibraryEntryByType("Location");
    await settle();
    const alpha = libObjs().find((o) => o.name === "P23 Alpha");
    const place = libObjs().find((o) => o.name === "P23 Place");
    if (!alpha || !place) return no("items not created: " + libObjs().map((o) => o.name).join("|").slice(0, 90));
    const pre = catLog().filter((o) => o.id === alpha.id || o.id === place.id).length;
    __dbg.clearLibSelection();
    tickLib(libRowOf("P23 Alpha", false));
    tickLib(libRowOf("P23 Place", false));
    const sel = libSelCount();
    libRowOf("P23 Alpha", false).querySelector(".btn-copy-up").click();
    await settle();
    const copied = catLog().filter((o) => o.id === alpha.id || o.id === place.id);
    const cleared = libSelCount();
    return eqArr([pre, sel, copied.length, copied.every((o) => o.type && o.name && "desc" in o), cleared, /catalogue/i.test($("statusEl").textContent)], [0, 2, 2, true, 0, true], "pre,sel,copied,shaped,cleared,status");
  });

  await t("G21: 104 batch ⤒ warns before overwriting a catalogue entry, and Cancel changes nothing", async () => {
    const alpha = libObjs().find((o) => o.name === "P23 Alpha");
    if (!alpha) return no("no P23 Alpha");
    const ta = libRowOf("P23 Alpha", false).querySelector("textarea.lib-desc");
    ta.value = "alpha text EDITED in the project";
    ta.dispatchEvent(new Event("input", { bubbles: true }));
    await settle();
    __dbg.clearLibSelection();
    const row = libRowOf("P23 Alpha", false);
    tickLib(row);
    row.querySelector(".btn-copy-up").click();
    await settle();
    const title = dialogTitle();
    const btns = dialogButtons();
    answer("cancel");
    await settle();
    const catDesc = (catLog().find((o) => o.id === alpha.id) || {}).desc;
    return eqArr([/Copy 1 selected item/i.test(title), btns.some((b) => /Copy and update/i.test(b)), catDesc, libSelCount()], [true, true, "alpha text", 1], "dialog,pick,catUnchanged,selectionKept");
  });

  await t("G21: 105 confirming that dialog updates the catalogue entry", async () => {
    const alpha = libObjs().find((o) => o.name === "P23 Alpha");
    if (!alpha) return no("no P23 Alpha");
    __dbg.clearLibSelection();
    const row = libRowOf("P23 Alpha", false);
    tickLib(row);
    row.querySelector(".btn-copy-up").click();
    await settle();
    answer("copy and update");
    await settle();
    const catDesc = (catLog().find((o) => o.id === alpha.id) || {}).desc;
    const catRow = libRowOf("P23 Alpha", true);
    return eqArr([catDesc, /updated/.test($("statusEl").textContent), libSelCount(), !!catRow], ["alpha text EDITED in the project", true, 0, true], "catDesc,status,cleared,catRow");
  });

  await t("G21: 106 batch 🗑 deletes every selected item and can keep the panel text", async () => {
    const alpha = libObjs().find((o) => o.name === "P23 Alpha");
    const place = libObjs().find((o) => o.name === "P23 Place");
    if (!alpha || !place) return no("items missing");
    setVal("panel-char-select-1-1", "lib:char:" + alpha.id);
    setVal("panel-loc-select-1", "lib:loc:" + place.id);
    await settle();
    const seeded = getVal("panel-char-base-1-1");
    const refs = __dbg.countLibReferences(alpha.id);
    __dbg.clearLibSelection();
    tickLib(libRowOf("P23 Alpha", false));
    tickLib(libRowOf("P23 Place", false));
    libRowOf("P23 Alpha", false).querySelector(".btn-del-lib").click();
    await settle();
    const title = dialogTitle();
    const btns = dialogButtons();
    answer("leave the text");
    await settle();
    const left = libObjs().filter((o) => o.name === "P23 Alpha" || o.name === "P23 Place").length;
    const status = $("statusEl").textContent;
    return eqArr([refs > 0, /Delete 2 selected items/i.test(title), btns.some((b) => /Leave the text/i.test(b)), left, getVal("panel-char-base-1-1") === seeded, getVal("panel-char-select-1-1"), /left as plain text/.test(status), libSelCount()], [true, true, true, 0, true, "none", true, 0], "refs,title,buttons,left,textKept,slotNone,status,sel");
  });

  await t("G21: 107 the batch delete can clear the panel text too", async () => {
    window.__smokePrompts = ["P23 Doomed", "doomed text"];
    addLibraryEntryByType("Character");
    await settle();
    const doomed = libObjs().find((o) => o.name === "P23 Doomed");
    if (!doomed) return no("not created");
    setVal("panel-char-select-1-2", "lib:char:" + doomed.id);
    await settle();
    const seeded = getVal("panel-char-base-1-2");
    const row = libRowOf("P23 Doomed", false);
    tickLib(row);
    row.querySelector(".btn-del-lib").click();
    await settle();
    const btns = dialogButtons();
    answer("clear the references");
    await settle();
    const gone = libObjs().filter((o) => o.name === "P23 Doomed").length;
    return eqArr([seeded, btns.some((b) => /Clear the references/i.test(b)), gone, getVal("panel-char-base-1-2"), getVal("panel-char-select-1-2")], ["doomed text", true, 0, "", "none"], "seeded,clearBtn,gone,textCleared,slotNone");
  });

  await t("G21: 108 batch ⤓ copies selected catalogue items back into this project", async () => {
    const alpha = catLog().find((o) => o.name === "P23 Alpha");
    const place = catLog().find((o) => o.name === "P23 Place");
    if (!alpha || !place) return no("catalogue entries missing");
    const rowA = libRowOf("P23 Alpha", true);
    const rowP = libRowOf("P23 Place", true);
    if (!rowA || !rowP) return no("no catalogue row");
    if (rowA.querySelector(".btn-copy-down").disabled || rowP.querySelector(".btn-copy-down").disabled) return no("catalogue row still in this project");
    __dbg.clearLibSelection();
    tickLib(rowA);
    tickLib(rowP);
    const sel = libSelCount();
    const label = rowA.querySelector(".btn-copy-down").textContent;
    rowA.querySelector(".btn-copy-down").click();
    await settle();
    const back = libObjs().filter((o) => o.id === alpha.id || o.id === place.id).length;
    return eqArr([sel, label, back, /Added 2 items/.test($("statusEl").textContent), libSelCount()], [2, "⤓ Copy 2", 2, true, 0], "sel,label,back,status,cleared");
  });

  await t("G21: 109 Esc clears the library selection while the Library panel is open", async () => {
    __dbg.clearLibSelection();
    switchMenu("library");
    await sleep(120);
    tickLib(libRows()[0]);
    const before = libSelCount();
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    await sleep(120);
    const after = libSelCount();
    return eqArr([before, after], [1, 0], "before,after");
  });

  await t("G22: 110 every panel card carries a revert chip that tracks its override", async () => {
    if (!window.__panelOverrideSet) return { skip: "no override seam" };
    const n = cardsShown();
    if (!n) return no("no panel cards");
    const bad = [];
    for (let i = 1; i <= n; i++) {
      const chip = $("prompt-revert-" + i);
      if (!chip) { bad.push(i); continue; }
      if (chip.hidden === window.__panelOverrideSet(i)) bad.push("state" + i);
    }
    return bad.length ? no("bad chips: " + bad.join(",").slice(0, 120)) : ok(n + " cards, chips track overrides");
  });

  await t("G22: 111 the structural undo button exists and labels the last op", async () => {
    const b = $("globalUndoBtn");
    if (!b) return no("no #globalUndoBtn");
    if (typeof __dbg.undoStructuralOp !== "function") return no("no undoStructuralOp");
    const labelOk = b.disabled ? b.textContent === "↩ Undo" : /^\u21A9 Undo .+/.test(b.textContent);
    return labelOk ? ok("label=" + b.textContent.slice(0, 40) + (b.disabled ? " (empty stack)" : " (stack non-empty)")) : no("bad label: " + b.textContent.slice(0, 60));
  });

  await t("G22: 112 a manual Prompt edit survives an action edit and the revert chip clears it", async () => {
    if (!window.__panelOverrideSet || typeof __dbg.revertPanelPrompt !== "function") return { skip: "no prompt seams" };
    const n = cardsShown();
    let i = 0;
    for (let p = 1; p <= n; p++) {
      if (!window.__panelOverrideSet(p) && $("prompt-pos-" + p) && $("panel-act-" + p) && $("prompt-revert-" + p)) { i = p; break; }
    }
    if (!i) return { skip: "every panel already has an override" };
    setVal("prompt-pos-" + i, "G22 FROZEN POS");
    setVal("prompt-neg-" + i, "G22 FROZEN NEG");
    await sleep(150);
    const chipShown = !$("prompt-revert-" + i).hidden;
    setVal("panel-act-" + i, "G22 action edit");
    await settle();
    const kept = (rawState().pages[1][i] || {}).promptOverride || {};
    const seamKept = window.__panelOverrideSet(i);
    $("prompt-revert-" + i).click();
    await sleep(250);
    const cleared = !((rawState().pages[1][i] || {}).promptOverride) && !window.__panelOverrideSet(i);
    const chipHidden = $("prompt-revert-" + i).hidden;
    return eqArr([chipShown, kept.pos, kept.neg, seamKept, cleared, chipHidden], [true, "G22 FROZEN POS", "G22 FROZEN NEG", true, true, true], "chip,kept,seam,reverted,chipOff");
  });

  await t("G23: 113 a Character with refs survives save and rides the export", async () => {
    const px = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
    __dbg.saveLibraryObjects((__dbg.loadLibraryObjects() || []).filter((o) => !o || !String(o.id || "").startsWith("tmp-g23-")));
    await settle();
    const base = __dbg.loadLibraryObjects() || [];
    __dbg.saveLibraryObjects([...base, { id: "tmp-g23-char", type: "Character", name: "Tmp G23 Char", desc: "g23 temp", refs: [{ src: px }, { src: px }] }]);
    await settle();
    const back = (__dbg.loadLibraryObjects() || []).find((o) => o && o.id === "tmp-g23-char");
    captureDownloads();
    exportSettings();
    await sleep(500);
    cap.restore();
    const text = cap.blobs.length ? await cap.blobs[cap.blobs.length - 1].text() : "";
    let doc = null;
    try { doc = JSON.parse(text); } catch (e) {}
    const exp = doc && doc.settings && Array.isArray(doc.settings.library) ? doc.settings.library.find((o) => o && o.id === "tmp-g23-char") : null;
    return eqArr([back && back.refs.length, !!exp, exp && exp.refs.length], [2, true, 2], "saved,exported");
  });

  await t("G23: 114 the row shows two thumbnails and the viewer opens with Remove/Close", async () => {
    __dbg.renderLibrary();
    await sleep(300);
    const row = libRowByName("Tmp G23 Char");
    if (!row) return no("tmp row not rendered");
    const thumbs = [...row.querySelectorAll('img[alt^="Reference"]')];
    if (thumbs.length !== 2) return no("thumbs=" + thumbs.length);
    thumbs[0].click();
    await sleep(400);
    const good = dialogOpen() && /Reference 1 of 2/.test(dialogTitle()) && dialogButtons().join("|").includes("Remove this image");
    const ans = answer("close");
    await sleep(300);
    return good && !dialogOpen() ? ok("viewer opened and closed: " + ans) : no("title=" + dialogTitle() + " btns=" + dialogButtons().join("|"));
  });

  await t("G23: 115 copying the item asks about the images and Cancel writes nothing", async () => {
    const row = libRowByName("Tmp G23 Char");
    if (!row) return no("tmp row not found");
    const box = row.querySelector("input.lib-select-cb");
    if (!box) return no("no select checkbox on tmp row");
    const catBefore = catLog().length;
    box.click();
    await sleep(300);
    const row2 = libRowByName("Tmp G23 Char") || row;
    const up = [...row2.querySelectorAll("button")].find((b) => (b.textContent || "").includes("⤒"));
    if (!up) return no("no offer chip on tmp row");
    const tmpRefs = ((__dbg.loadLibraryObjects() || []).find((o) => o && o.id === "tmp-g23-char") || {}).refs;
    up.click();
    await sleep(400);
    const asked = dialogOpen() && dialogTitle() === "Copy the reference images too?" && /2 reference images/.test(dialogText()) && /Tmp G23 Char/.test(dialogText());
    if (!asked) {
      const st = $("statusEl") ? $("statusEl").textContent.slice(0, 100) : "";
      return no("no ask: title=" + dialogTitle() + " tmpRefs=" + (Array.isArray(tmpRefs) ? tmpRefs.length : typeof tmpRefs) + " status=" + st);
    }
    answer("cancel");
    await sleep(300);
    const un = [...document.querySelectorAll("input.lib-select-cb")].filter((c) => c.checked);
    un.forEach((c) => c.click());
    await sleep(200);
    return eqArr([dialogOpen(), catLog().length], [false, catBefore], "closed,catalogue untouched");
  });

  await t("G23: 116 the JSON editor locks refs and Apply keeps them", async () => {
    openJsonEditor();
    await sleep(500);
    const txt = $("jsonArea").value;
    const locked = txt.includes("🔒 2 reference images") && txt.includes("never editable here");
    if (!locked) { closeJsonEditor(true); return no("no locked line"); }
    $("jsonArea").value = txt.replace("Tmp G23 Char", "Tmp G23 Char2");
    $("jsonArea").dispatchEvent(new Event("input", { bubbles: true }));
    await sleep(600);
    jsonEditorApply();
    await sleep(600);
    const t2 = (__dbg.loadLibraryObjects() || []).find((o) => o && o.id === "tmp-g23-char");
    const st = $("jsonProblemEl") ? $("jsonProblemEl").textContent : ($("jsonStatusEl") ? $("jsonStatusEl").textContent : "");
    closeJsonEditor(true);
    await sleep(200);
    return eqArr([t2 && t2.name, t2 && t2.refs.length, /no changes yet/i.test(st)], ["Tmp G23 Char2", 2, true], "renamed,refs kept,status=" + st.slice(0, 50));
  });

  await t("G23: 117 deleting the item names its images and Cancel keeps it, then cleanup", async () => {
    const row = libRowByName("Tmp G23 Char2");
    if (!row) return no("renamed row not found");
    [...row.querySelectorAll("button")].find((b) => (b.textContent || "").trim() === "🗑").click();
    await sleep(400);
    const noted = dialogOpen() && /Delete this saved character/.test(dialogTitle()) && /2 reference images/.test(dialogText());
    if (!noted) return no("no delete note: title=" + dialogTitle());
    answer("cancel");
    await sleep(300);
    const survived = (__dbg.loadLibraryObjects() || []).some((o) => o && o.id === "tmp-g23-char");
    __dbg.saveLibraryObjects((__dbg.loadLibraryObjects() || []).filter((o) => !o || !String(o.id || "").startsWith("tmp-g23-")));
    await settle();
    const gone = !(__dbg.loadLibraryObjects() || []).some((o) => o && o.id === "tmp-g23-char");
    __dbg.renderLibrary();
    return eqArr([!dialogOpen(), survived, gone], [true, true, true], "cancelled,survived,cleaned");
  });

  const pass = T.filter((x) => x.ok === true).length;
  const fail = T.filter((x) => x.ok === false).length;
  const manual = T.filter((x) => x.ok === null).length;
  try { sessionStorage.removeItem("__smoke_at"); } catch (e) {}
  const report = {
    stamp: ($("embeddedVersion").textContent || "").trim().split("\n")[0],
    pass, fail, manual,
    failures: T.filter((x) => x.ok === false),
    manualChecks: T.filter((x) => x.ok === null).map((x) => x.n),
    groups: GROUPS,
    checks: T,
  };
  window.__smokeLast = report;
  return report;
}

return await run();
