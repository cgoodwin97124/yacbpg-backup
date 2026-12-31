// REPO-VERIFY (page_eval script): byte-check pushed repo copies of shipped
// files against the workspace. Uses the Contents API JSON envelope + base64
// because raw media type intermittently 415s. Compare FNV-of-text and len
// with the workspace side (execute_js fnv over the same paths); never compare
// byte sizes when unicode multibyte characters are present.
// Stale-scrape watch: run with resultPath "scratch/repo-verify.json" right
// after Save-then-push; if index.html's fnv differs from the workspace's
// index.html, the served page was stale — re-push before reporting done.
// To check all 18 files, set window.__verifyFiles in a prior page_eval to
// ['index.html','main.pjs', ...GH_SRC_FILES]. Never print the token.
const FILES = window.__verifyFiles || ['index.html', 'main.pjs'];
const owner = localStorage.getItem('comicGen.githubOwner') || '';
const repo = localStorage.getItem('comicGen.githubRepo') || '';
const token = localStorage.getItem('comicGen.githubToken') || '';
function b64ToText(b64) {
  const bin = atob(b64.replace(/\n/g, ''));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}
function fnv(s) { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); }
async function getFile(path) {
  const r = await fetch('https://api.github.com/repos/' + encodeURIComponent(owner) + '/' + encodeURIComponent(repo) + '/contents/' + path + '?ref=main&_=' + Date.now(), {
    headers: { Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + token }, cache: 'no-store'
  });
  if (!r.ok) return { err: 'HTTP ' + r.status };
  const j = await r.json();
  if (!j.content) return { err: 'no-content-field' + (j.message ? ': ' + j.message : '') };
  return { text: b64ToText(j.content), sha: (j.sha || '').slice(0, 7) };
}
const out = {};
for (const p of FILES) {
  const r = await getFile(p);
  if (r.err) { out[p] = { err: r.err }; continue; }
  out[p] = { len: r.text.length, fnv: fnv(r.text), sha: r.sha };
}
return out;
