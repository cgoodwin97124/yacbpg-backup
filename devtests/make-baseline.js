const parkBody = await fs.readTextFile("devtests/park.js");
const fixtureText = await fs.readTextFile("fixtures/full-page.json");
const noTok = (m) => { const c = {}; for (const k of Object.keys(m || {})) if (!/githubToken$/i.test(k)) c[k] = m[k]; return c; };
const fnvOf = (map) => {
  let h = 0x811c9dc5;
  const s = Object.keys(map).sort().map((k) => k + "=" + map[k]).join("\n");
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = (h * 0x01000193) >>> 0; }
  return h.toString(16).padStart(8, "0");
};
const CAPTURE = 'const m = await import("https://ai-agent.perchance.org/files/snapshot.js"); return await m.capture(document.body, { scale: 0.5 });';
const report = { written: [], failed: [], viewports: [] };

const ONLY = "";
const plans = [
  { name: "desktop-dark", size: [1440, 900], theme: "dark", subjects: ["grid", "json", "analysis", "dialog", "storyboard", "focus"] },
  { name: "desktop-light", size: [1440, 900], theme: "light", subjects: ["grid", "json", "analysis"] },
  { name: "phone-dark", size: [390, 844], theme: "dark", subjects: ["grid", "analysis", "focus"] },
  { name: "phone-light", size: [390, 844], theme: "light", subjects: ["grid", "dialog"] },
].filter((p) => !ONLY || p.name === ONLY);

const ANALYSIS_LIB = [
  { id: "fx-ch-1", type: "Character", name: "Fixture Hero", desc: "a sturdy hero in a red cape, weathered face" },
  { id: "fx-ch-2", type: "Character", name: "Fixture Sidekick", desc: "a small robot with one glowing eye" },
  { id: "fx-loc-1", type: "Location", name: "Fixture Rooftop", desc: "a rain-slicked city rooftop at night, neon reflections" },
  { id: "fx-act-1", type: "Action", name: "Fixture Action", desc: "leaping between rooftops" }
];

const subjects = {
  grid: "__dbg.closeSingleView(); __dbg.closeStoryboard(); __dbg.closeAnalysis(); __dbg.closeJsonEditor(); __dbg.ghClose(); const ab = document.querySelector('.menu-btn.active'); if (ab && ab.dataset.menu) __dbg.switchMenu(ab.dataset.menu); window.scrollTo(0,0);",
  json: "__dbg.closeSingleView(); __dbg.closeStoryboard(); __dbg.closeAnalysis(); __dbg.openJsonEditor();",
  analysis: "__dbg.closeSingleView(); __dbg.closeStoryboard(); __dbg.closeJsonEditor(); __dbg.saveLibraryObjects(" + JSON.stringify(ANALYSIS_LIB) + "); __dbg.openAnalysis();",
  dialog: "__dbg.closeSingleView(); __dbg.closeStoryboard(); __dbg.closeAnalysis(); __dbg.closeJsonEditor(); __dbg.ghClose(); __dbg.clearPanelSelection(); for (const i of [1,2,3]) { const cb = document.getElementById('panel-select-' + i); if (cb) { cb.checked = true; cb.dispatchEvent(new Event('click', { bubbles: true })); } } __dbg.batchDeletePanels();",
  storyboard: "__dbg.closeSingleView(); __dbg.closeAnalysis(); __dbg.closeJsonEditor(); __dbg.openStoryboard();",
  focus: "__dbg.closeStoryboard(); __dbg.closeAnalysis(); __dbg.closeJsonEditor(); __dbg.openSingleView(1);",
};

const dumpParked = "const m={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k!=='__test_backup_v10' && k!=='__test_backup_v10b')m[k]=localStorage.getItem(k);}return m;";
await tools.page_eval({ js: parkBody + "\nreturn window.__park.park();" });
const parkedMap = (await tools.page_eval({ js: parkBody + "\n" + dumpParked })).result || {};
await fs.writeTextFile("scratch/p0/parks/baseline.json", JSON.stringify(parkedMap, null, 1));
await fs.writeTextFile("scratch/p0/last-park.json", JSON.stringify(parkedMap, null, 1));
report.parkedHash = fnvOf(parkedMap);

const prelude = 'const sleep = (ms) => new Promise((r) => setTimeout(r, ms)); const $ = (id) => document.getElementById(id);\n' +
  'if ($("choiceOverlay") && !$("choiceOverlay").hidden) __dbg.choiceDialogPick(null);\n' +
  '__dbg.clearPanelSelection();\n' +
  'await sleep(150);\n';
const setupJs = prelude +
  'const fx = ' + JSON.stringify(fixtureText) + ';\n' +
  'const input = $("importSettingsInput");\n' +
  'const dt = new DataTransfer(); dt.items.add(new File([fx], "baseline.json", { type: "application/json" })); input.files = dt.files;\n' +
  'input.dispatchEvent(new Event("change", { bubbles: true }));\n' +
  'await sleep(900);\n' +
  'const ov = $("importConfirmOverlay"); if (ov && !ov.hidden) { const b = [...ov.querySelectorAll("button")].find((x) => /continue/i.test(x.textContent)); if (b) b.click(); }\n' +
  'await sleep(1600);\n' +
  '__dbg.switchPage(1); await sleep(400);\n' +
  'const sel = $("panelCount"); sel.value = "6"; sel.dispatchEvent(new Event("change")); __dbg.updatePanelVisibility();\n' +
  'const gs = $("imageSizeSel"); gs.value = "768x768"; gs.dispatchEvent(new Event("change"));\n' +
  'await sleep(500);\n' +
  '__dbg.closeSingleView(); __dbg.closeStoryboard(); __dbg.closeAnalysis(); __dbg.closeJsonEditor(); __dbg.ghClose();\n' +
  'return { name: $("projectNameInput").value, shown: [...document.querySelectorAll(\'[id^="panel-card-"]\')].filter((el) => el.style.display !== "none").length };';
report.setup = (await tools.page_eval({ js: setupJs })).result;

try {
  for (const plan of plans) {
    const [w, h] = plan.size;
    await tools.set_viewport_size({ width: w, height: h });
    let applied = false;
    let seen = null;
    for (let attempt = 0; attempt < 25; attempt++) {
      const v = await tools.page_eval({ js: "return { iw: innerWidth, ih: innerHeight };" });
      seen = v.result || null;
      if (seen && seen.iw === w && seen.ih === h) { applied = true; break; }
      await new Promise((r) => setTimeout(r, 400));
    }
    report.viewports.push({ size: w + "x" + h, applied, seen });
    if (!applied) { report.failed.push("viewport " + w + "x" + h + " never applied"); continue; }
    for (const subject of plan.subjects) {
      const name = (w === 390 ? "phone" : "desktop") + "-" + plan.theme + "-" + subject;
      try {
        const js = prelude +
          'const s = $("themeModeSel"); s.value = "' + plan.theme + '"; s.dispatchEvent(new Event("change")); await sleep(320); window.scrollTo(0, 0); await sleep(220);\n' +
          subjects[subject] + "\nawait sleep(700);\n" +
          'const b = document.body.getBoundingClientRect();\n' +
          'return { ov: [...document.querySelectorAll(\'[id$=Overlay]\')].filter((o) => !o.hidden).map((o) => o.id), iw: innerWidth, ih: innerHeight, bw: Math.round(b.width), bh: Math.round(b.height) };';
        const s = await tools.page_eval({ js });
        const r = await tools.page_eval({ js: CAPTURE, resultPath: "devtests/shots/" + name + ".png" });
        if (r.ok) report.written.push(name + " " + JSON.stringify(s.result));
        else report.failed.push(name + " capture: " + String(r.error).slice(0, 100));
      } catch (e) {
        report.failed.push(name + " setup: " + String(e && e.message || e).slice(0, 100));
      }
    }
  }
} catch (e) {
  report.loopError = String(e && e.message || e).slice(0, 160);
}

try {
  await tools.page_eval({ js: 'window.confirm = () => true; if (document.getElementById("choiceOverlay") && !document.getElementById("choiceOverlay").hidden) __dbg.choiceDialogPick(null); __dbg.clearPanelSelection(); __dbg.closeSingleView(); __dbg.closeStoryboard(); __dbg.closeAnalysis(); __dbg.closeJsonEditor(); __dbg.ghClose(); return "closed";' });
} catch (e) { report.closeError = String(e && e.message || e).slice(0, 80); }
await tools.set_viewport_size({ reset: true }).catch(() => {});

let restored = false;
try {
  const res = await tools.page_eval({ js: "return window.__park.restore();" });
  restored = !!(res.result && res.result.byteIdentical);
  report.restore = res.result && res.result.byteIdentical;
} catch (e) { report.restoreError = String(e && e.message || e).slice(0, 120); }
if (!restored) {
  try { await tools.page_refresh({}); } catch (e) {}
  try {
    const wb = await tools.page_eval({ js: "const B = " + JSON.stringify(parkedMap) + ";\nconst live=[];for(let i=0;i<localStorage.length;i++)live.push(localStorage.key(i));\nfor(const k of live)localStorage.removeItem(k);\nfor(const k of Object.keys(B))localStorage.setItem(k,B[k]);\nreturn {written:Object.keys(B).length};" });
    report.writeBack = wb.result;
  } catch (e) { report.writeBackError = String(e && e.message || e).slice(0, 120); }
}
try { await tools.page_refresh({}); } catch (e) {}
const ver = await tools.page_eval({ js: "const m={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k!=='__test_backup_v10' && k!=='__test_backup_v10b')m[k]=localStorage.getItem(k);}return {project:(JSON.parse(m['comicGen.panelState']||'{}').projectName||null), keys:Object.keys(m).length, strays:Object.keys(m).filter(k=>k.startsWith('__')), iw:innerWidth, map:m};" });
report.afterReload = { project: ver.result && ver.result.project, keys: ver.result && ver.result.keys, strays: ver.result && ver.result.strays, iw: ver.result && ver.result.iw };
report.byteIdentical = !!(ver.result && fnvOf(noTok(ver.result.map)) === fnvOf(noTok(parkedMap)));
return report;