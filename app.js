{
'use strict';
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const VERSION = 9;
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const norm = s => String(s || '').trim().replace(/\s+/g, ' ').toLowerCase();

/* ---------- Textes ---------- */
const T = {
fr: {fiches:'Fiches', undo:'Annuler', redo:'Rétablir', vPatch:'Patch', vBoth:'Les deux', vPlan:'Plan', save:'Enregistrer',
 tInfos:'Infos', tPatch:'Patch', tCirc:'Circuits', group:'Groupe', year:'Année', helloFr:'Début en français', helloEn:'Début en anglais', thanksFr:'Fin en français', thanksEn:'Fin en anglais', infoFr:'Infos en français', infoEn:'Infos en anglais',
 phrT:'Phrases calculées depuis les circuits', addContact:'+ Contact', role:'Titre', cname:'Nom', roles:{son:'Contact son', regie:'Contact régie', lumiere:'Contact lumière', prod:'Contact production', autre:'Autre titre'}, mail:'E-mail', phone:'Téléphone', instru:'Instru', mic:'Mic', stand:'Pied', poste:'Poste', vox:'Chant',
 addRow:'+ Ligne', forget:'Oublier', hPatch:'Glisse ≡ pour déplacer une ligne. Poste et Chant (en rouge) ne sont pas dans le PDF. Un même poste sur plusieurs lignes fait une seule zone. Sous Mic et Pied, touche une proposition pour la prendre, × pour l’oublier.',
 addWedge:'+ Retour', addEar:'+ Ear', addSide:'+ Sides', hCirc:'Les numéros se suivent tout seuls. Tape dans la case pour en imposer un, vide-la pour revenir au numéro automatique.',
 wedge:'Retour', ear:'Ear', side:'Sides', mono:'Mono', stereo:'Stéréo', qty:'Nombre', addPow:'+ 220V', addZone:'+ Zone libre', magnet:'Aimant',
 show:n => `Remettre ${n} élément${n > 1 ? 's' : ''} retiré${n > 1 ? 's' : ''}`,
 hint:'Touche un élément pour le modifier. Avec deux doigts : agrandir et tourner.', del:'Retirer', name:'Nom', num:'Numéro', smaller:'Réduire', bigger:'Agrandir', left:'Tourner à gauche', right:'Tourner à droite', color:'Couleur', front:'PUBLIC',
 zone:'ZONE', untitled:'Sans nom', todo:'Pas encore enregistré dans un fichier', ok:'Enregistré dans un fichier', noStore:'Ce navigateur ne garde rien : enregistre dans un fichier',
 newF:'Nouvelle fiche', openF:'Ouvrir un fichier', dup:'Dupliquer', delF:'Supprimer', close:'Fermer', copy:'copie', cancel:'Annuler',
 delQ:n => `Supprimer « ${n} » de cet appareil ?`, delP:'Un fichier déjà enregistré n’est pas touché.',
 same:n => `« ${n} » est déjà sur cet appareil`, sameP:'Que faire de la fiche ouverte ?', repl:'Remplacer', both:'Garder les deux',
 bad:'Ce fichier n’est pas une fiche technique lisible.', fail:'L’enregistrement n’a pas abouti.', noEn:'Infos en anglais vides : le texte français est utilisé.', pdfKo:'Le PDF n’a pas pu être créé.', export:'Exporter', std:'Standard', one:'1 page', long:'Trop long pour tenir sur 1 page en restant lisible : affiché en Standard.', preview:'Aperçu', wait:'Préparation de l’aperçu…', noPv:'L’aperçu ne s’affiche pas, mais tu peux exporter le PDF.', page:'Page', opened:'Fiche ouverte',
 title:'FICHE TECHNIQUE SON', patchT:'PATCH LIST', planT:'PLAN DE SCÈNE', suite:'suite'},
en: {fiches:'Riders', undo:'Undo', redo:'Redo', vPatch:'Patch', vBoth:'Both', vPlan:'Plot', save:'Save',
 tInfos:'Info', tPatch:'Patch', tCirc:'Mixes', group:'Band', year:'Year', helloFr:'Opening in French', helloEn:'Opening in English', thanksFr:'Closing in French', thanksEn:'Closing in English', infoFr:'Notes in French', infoEn:'Notes in English',
 phrT:'Lines worked out from the mixes', addContact:'+ Contact', role:'Title', cname:'Name', roles:{son:'Sound contact', regie:'Stage management', lumiere:'Lighting contact', prod:'Production contact', autre:'Other title'}, mail:'Email', phone:'Phone', instru:'Instrument', mic:'Mic', stand:'Stand', poste:'Position', vox:'Vocal',
 addRow:'+ Row', forget:'Forget', hPatch:'Drag ≡ to move a row. Position and Vocal (in red) are not in the PDF. Rows with the same position share one zone. Under Mic and Stand, tap a suggestion to use it, × to forget it.',
 addWedge:'+ Wedge', addEar:'+ Ear', addSide:'+ Sidefills', hCirc:'Numbers follow on by themselves. Type one to force it, clear it to go back to automatic.',
 wedge:'Wedge', ear:'Ear', side:'Sidefills', mono:'Mono', stereo:'Stereo', qty:'Count', addPow:'+ 220V', addZone:'+ Free zone', magnet:'Snap',
 show:n => `Put back ${n} removed item${n > 1 ? 's' : ''}`,
 hint:'Tap an item to edit it. Use two fingers to resize and rotate.', del:'Remove', name:'Name', num:'Number', smaller:'Smaller', bigger:'Bigger', left:'Rotate left', right:'Rotate right', color:'Colour', front:'AUDIENCE',
 zone:'ZONE', untitled:'Untitled', todo:'Not saved to a file yet', ok:'Saved to a file', noStore:'This browser keeps nothing: save to a file',
 newF:'New rider', openF:'Open a file', dup:'Duplicate', delF:'Delete', close:'Close', copy:'copy', cancel:'Cancel',
 delQ:n => `Delete “${n}” from this device?`, delP:'A file you already saved is not affected.',
 same:n => `“${n}” is already on this device`, sameP:'What should happen to the opened rider?', repl:'Replace', both:'Keep both',
 bad:'This file is not a readable rider.', fail:'The file was not saved.', noEn:'English notes are empty: the French text is used.', pdfKo:'The PDF could not be made.', export:'Export', std:'Standard', one:'1 page', long:'Too long to stay readable on 1 page: shown as Standard.', preview:'Preview', wait:'Preparing the preview…', noPv:'The preview does not show, but you can export the PDF.', page:'Page', opened:'Rider opened',
 title:'SOUND TECHNICAL RIDER', patchT:'INPUT LIST', planT:'STAGE PLOT', suite:'continued'}
};

/* ---------- Données ---------- */
const W = 277, H = 165, KEY = 'fiche-son-v1';
const COLORS = ['#8fb3ea', '#f3c67a', '#a9d49a', '#e8a6b8', '#d9d9d5', '#ffffff'];
const DIM = {zone:[48,28], wedge:[24,14], side:[24,14], ear:[24,9], mic:[9,9], pow:[9,14]};
const row = () => ({id:uid(), instru:'', mic:'', pied:'', insert:'', poste:'', chant:false});
const POLI = {helloFr:'Bonjour,', helloEn:'Hello,', thanksFr:'Merci !!!', thanksEn:'Thank you!!!'};
const INFO = {fr:'Prévoir au minimum 1H30 pour la mise en place du backline et les balances.', en:'Please allow at least 1h30 for backline set-up and soundcheck.'};
const CF = ['name', 'mail', 'tel'], ROLES = ['son', 'regie', 'lumiere', 'prod', 'autre'];
const person = (role = 'son', o = {}) => ({id:uid(), role, title:'', name:'', mail:'', tel:'', ...o});
const PHR = ['retFr', 'retEn', 'sideFr', 'sideEn'];
const fresh = () => ({...blank(), year:String(new Date().getFullYear()), infoFr:INFO.fr, infoEn:INFO.en, contacts:[person('son', store.contact)]});
// phrases des retours et des sides ; null = calculée depuis les circuits
const blank = () => ({phr:{retFr:null, retEn:null, sideFr:null, sideEn:null}, app:'fiche-son', v:1, id:uid(), name:'', year:'', infoFr:'', infoEn:'', ...POLI, contacts:[person()], rows:[row()], circuits:[], items:{}, onePage:false, dirty:false});
const str = (v, n = 4000) => typeof v === 'string' ? v.slice(0, n) : typeof v === 'number' ? String(v) : '';
const lim = (v, a, b, d) => Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : d;
const okId = v => /^[a-z0-9]{1,40}$/i.test(v || '') ? v : uid();
function clean(o) { // relit une fiche venue d'un fichier ou du navigateur
  if (!o || o.app !== 'fiche-son' || !Array.isArray(o.rows)) return null;
  const f = blank();
  f.id = okId(o.id); f.dirty = !!o.dirty; f.onePage = !!o.onePage;
  for (const k of ['name','year','infoFr','infoEn']) f[k] = str(o[k]);
  for (const k in POLI) f[k] = typeof o[k] === 'string' ? str(o[k], 300) : /hello/.test(k) && /^\s*(bonjour|hello)/i.test(f['info' + k.slice(-2)]) || /thanks/.test(k) && /(merci|thank)/i.test(f['info' + k.slice(-2)]) ? '' : POLI[k];
  f.contacts = Array.isArray(o.contacts) ? o.contacts.slice(0, 8).map(c => person(ROLES.includes(c?.role) ? c.role : 'autre', {title:str(c?.title, 100), name:str(c?.name, 300), mail:str(c?.mail, 300), tel:str(c?.tel, 100)}))
    : [person('son', {name:str(o.cName, 300), mail:str(o.cMail, 300), tel:str(o.cTel, 100)})]; // avant la version 5
  if (o.phr) for (const k of PHR) f.phr[k] = typeof o.phr[k] === 'string' ? str(o.phr[k]) : null;
  else if (!f.infoFr.trim() && !f.infoEn.trim()) { f.infoFr = INFO.fr; f.infoEn = INFO.en; f.dirty = true; } // fiche d'avant la version 4
  else for (const l of ['Fr', 'En']) { const x = f['info' + l].trim() || f.infoFr; if (/retour|circuit|wedge|monitor/i.test(x)) f.phr['ret' + l] = ''; if (/side/i.test(x)) f.phr['side' + l] = ''; } // déjà écrit à la main : pas de doublon
  f.rows = o.rows.slice(0, 400).map(r => ({id:okId(r?.id), instru:str(r?.instru), mic:str(r?.mic), pied:str(r?.pied), insert:str(r?.insert), poste:str(r?.poste), chant:!!r?.chant}));
  if (!f.rows.length) f.rows = [row()];
  f.circuits = (Array.isArray(o.circuits) ? o.circuits : []).slice(0, 64).filter(c => ['wedge','ear','side'].includes(c?.type))
    .map(c => ({id:okId(c.id), type:c.type, stereo:!!c.stereo, n:str(c.n, 20), qty:Math.round(lim(c.qty, 1, 8, 1))}));
  for (const [k, i] of Object.entries(o.items || {}).slice(0, 600)) {
    const d = DIM[i?.k]; if (!d) continue;
    f.items[k] = {k:i.k, x:lim(i.x,0,W,W/2), y:lim(i.y,0,H,H/2), w:lim(i.w,4,W,d[0]), h:lim(i.h,4,H,d[1]), r:lim(i.r,-3600,3600,0)};
    if (COLORS.includes(i.c)) f.items[k].c = i.c;
    if (i.name != null) f.items[k].name = str(i.name, 200);
    if (i.hidden) f.items[k].hidden = true;
  }
  sync(f);
  return f;
}

/* ---------- Mémoire des micros et pieds : instrument, micro, pied, nombre de fois ---------- */
const mkey = s => String(s || '').toLowerCase().replace(/œ/g, 'oe').normalize('NFD').replace(/[\u0300-\u036f\s]/g, '');
const family = s => (mkey(String(s || '').trim().split(/\s+/)[0]).match(/^[a-z]+/) || [''])[0];
const SEED = 'KICK IN|BETA 91|;KICK OUT|BETA 52|PETIT;SNARE UP|SM57|PETIT;SNARE DOWN|AKG 535|PETIT;TOM1/2|SM57|GRAND;TOM3|MD421/M88|PETIT;OHL|C414|GRAND;OHR|C414|GRAND;SPD DRUM|DI AR133|;BASS DI|DI AR133|;BASS MIC|MD421/M88|GRAND;GTR|E 609|;GTR2|DI AR133|;SYNTH|DI AR133|;CHŒUR GTR|SM58|GRAND;CHŒUR BASS|SM58|GRAND;CHŒUR BATT|SM58|GRAND;LEAD|AUDIX OM7|GRAND'
  .split(';').map(l => { const [i, m, p] = l.split('|'); return {i, m, p, n:1}; });
const cleanMem = a => a.slice(0, 3000).map(e => ({i:str(e?.i, 200).trim(), m:str(e?.m, 200).trim(), p:str(e?.p, 200).trim(), n:Math.round(lim(e?.n, 1, 9999, 1))})).filter(e => mkey(e.i) && (e.m || e.p));
const mid3 = e => [e.i, e.m, e.p].map(mkey).join('|');
const learn = rows => rows.filter(r => mkey(r.instru) && (r.mic.trim() || r.pied.trim())).map(r => ({i:r.instru.trim(), m:r.mic.trim(), p:r.pied.trim(), n:1}));
function pool(list, how) { const o = new Map(); for (const e of list) { const k = mid3(e), q = o.get(k); q ? q.n = how(q.n, e.n) : o.set(k, {...e}); } return [...o.values()]; }
const banned = (e, what) => store.no.includes(`${mkey(e.i)}|${what}|${mkey(e[what])}`);
// tout ce qui est connu : la mémoire gardée + toutes les fiches de l'appareil (sauf la ligne en cours)
const known = skip => pool([...store.mem, ...learn(store.list.flatMap(f => f.rows).filter(r => r !== skip))], (a, b) => a + b);
const exportMem = () => known().map(e => ({...e, m:banned(e, 'm') ? '' : e.m, p:banned(e, 'p') ? '' : e.p})).filter(e => e.m || e.p);
function propose(r, what) { // what : 'm' micro, 'p' pied
  const all = known(r).filter(e => e[what] && !banned(e, what)), k = mkey(r.instru), fam = family(r.instru), typed = mkey(what === 'm' ? r.mic : r.pied);
  const tier = e => k && mkey(e.i) === k ? 0 : fam && family(e.i) === fam ? 1 : 2;
  let list = all.map(e => ({e, t:tier(e) + (what === 'p' && r.mic && mkey(e.m) !== mkey(r.mic) ? .5 : 0)}));
  const group = l => {
    const o = new Map();
    for (const {e, t} of l.sort((a, b) => a.t - b.t || b.e.n - a.e.n)) { const v = mkey(e[what]); let g = o.get(v); if (!g) o.set(v, g = {v:e[what], t, n:0, pieds:new Map(), ids:new Set()}); if (t === g.t) { g.n += e.n; if (e.p && !banned(e, 'p')) g.pieds.set(e.p, (g.pieds.get(e.p) || 0) + e.n); } g.ids.add(`${mkey(e.i)}|${what}|${v}`); }
    return [...o.values()].sort((a, b) => a.t - b.t || b.n - a.n).map(g => ({...g, p:[...g.pieds].sort((a, b) => b[1] - a[1])[0]?.[0] || ''}));
  };
  const exactMatch = list.some(x => mkey(x.e[what]) === typed);
  if (typed && !exactMatch) return group(list.filter(x => mkey(x.e[what]).includes(typed))).slice(0, 6);
  const best = list.some(x => x.t < 1) ? 1 : 2;
  return group(list.filter(x => x.t < best)).filter(g => mkey(g.v) !== typed).slice(0, 6);
}
let store = {contact:{name:'', mail:'', tel:''}, mag:true, mem:SEED, no:[], list:[], cur:null, lang:'fr', view:'both', tab:'patch'}, canStore = true;
let F, sel = null, undo = [], redo = [], lastTag = null;
const t = k => T[store.lang][k];

function persist() {
  const s = JSON.stringify(store);
  try { localStorage.setItem(KEY, s); canStore = true; } catch { canStore = false; }
}
let pTimer; const later = () => { clearTimeout(pTimer); pTimer = setTimeout(persist, 250); };
const flush = () => { clearTimeout(pTimer); if (F) persist(); };
addEventListener('pagehide', flush);
document.addEventListener('visibilitychange', () => document.hidden && flush());

const adopt = f => { const c = f.contacts.find(c => c.role === 'son'); if (c) for (const k of CF) if (!store.contact[k] && c[k].trim()) store.contact[k] = c[k]; };
function load(raw) {
  if (raw) {
    store.list = (raw.list || []).map(clean).filter(Boolean);
    if (Array.isArray(raw.mem)) store.mem = cleanMem(raw.mem);
    if (Array.isArray(raw.no)) store.no = raw.no.filter(x => typeof x === 'string').slice(0, 3000);
    if (raw.mag === false) store.mag = false;
    if (T[raw.lang]) store.lang = raw.lang;
    if (['patch','both','plan'].includes(raw.view)) store.view = raw.view;
    if (['infos','patch','circ'].includes(raw.tab)) store.tab = raw.tab;
  }
  if (raw?.contact) { const c = raw.contact; store.contact = {name:str(c.name ?? c.cName, 300), mail:str(c.mail ?? c.cMail, 300), tel:str(c.tel ?? c.cTel, 100)}; }
  else for (const f of store.list) adopt(f);
  if (!store.list.length) store.list = [fresh()];
  F = store.list.find(f => f.id === raw?.cur) || store.list[0];
  store.cur = F.id;
}
function setF(f) { F = f; store.cur = f.id; sel = null; undo = []; redo = []; lastTag = null; persist(); all(); }

// À appeler AVANT chaque modification. Un même tag regroupe la frappe dans une case.
function mark(tag) {
  if (!tag || tag !== lastTag) { undo.push(JSON.stringify(F)); if (undo.length > 150) undo.shift(); }
  lastTag = tag || null; redo = []; F.dirty = true;
}
function jump(from, to) {
  if (!from.length) return;
  to.push(JSON.stringify(F));
  const o = JSON.parse(from.pop()); o.dirty = true;
  store.list[store.list.indexOf(F)] = o; F = o; lastTag = null;
  if (sel && !F.items[sel]) sel = null;
  all(); later();
}

/* ---------- Correspondance patch / circuits / plan ---------- */
function circNums(f) {
  let n = 1; const out = {};
  for (const c of f.circuits) {
    const auto = c.stereo ? `${n}/${n + 1}` : `${n}`;
    const label = c.n.trim() || auto;
    out[c.id] = label;
    const d = (label.match(/\d+/g) || []).map(Number);
    n = d.length ? Math.max(...d) + 1 : n + (c.stereo ? 2 : 1);
  }
  return out;
}
const copies = c => c.type === 'side' ? 2 : c.type === 'ear' ? 1 : c.stereo ? c.qty * 2 : c.qty;
function phrase(f, k) { // k : retFr, retEn, sideFr, sideEn
  if (f.phr[k] != null) return f.phr[k];
  const en = k.endsWith('En'), n = circNums(f), of = ty => f.circuits.filter(c => c.type === ty), and = a => a.length > 1 ? a.slice(0, -1).join(', ') + (en ? ' and ' : ' et ') + a[a.length - 1] : a[0], s = (x, w) => `${x} ${w}${x > 1 ? 's' : ''}`;
  if (k.startsWith('side')) {
    const c = of('side'); if (!c.length) return '';
    const num = and(c.map(x => n[x.id])), st = c[0].stereo;
    return en ? `Please provide ${c.length * 2} sidefills on ${c.length > 1 ? c.length + ' mixes, ' : `a ${st ? 'stereo' : 'mono'} mix `}${num} for stages wider than 10 m`
      : `Prévoir ${c.length * 2} sides sur ${c.length > 1 ? c.length + ' mix, ' : `un mix ${st ? 'stéréo' : 'mono'} `}${num} pour les scènes de + de 10m d’ouverture`;
  }
  const w = of('wedge'), parts = [];
  if (w.length) { const q = w.reduce((a, c) => a + copies(c), 0), m = w.reduce((a, c) => a + (c.stereo ? 2 : 1), 0); parts.push(en ? `${s(q, 'wedge')} on ${m} ${m > 1 ? 'mixes' : 'mix'}` : `${s(q, 'retour')} sur ${s(m, 'circuit')}`); }
  const ears = [true, false].flatMap(st => { const c = of('ear').filter(x => x.stereo === st); return c.length ? [en ? `${c.length} ${st ? 'stereo' : 'mono'} ${c.length > 1 ? 'mixes' : 'mix'} ${and(c.map(x => n[x.id]))}` : `${c.length} mix ${st ? 'stéréo' : 'mono'} ${and(c.map(x => n[x.id]))}`] : []; });
  if (ears.length) parts.push(ears.join(' + ') + (en ? ' for in-ear monitors (we bring our own)' : ' pour ear monitor (fourni)'));
  return parts.length ? (en ? 'Please provide ' : 'Prévoir ') + parts.join(' + ') : '';
}
function ranges(a) {
  const out = [];
  for (let i = 0; i < a.length; i++) { let j = i; while (a[j + 1] === a[j] + 1) j++; out.push(i === j ? a[i] : `${a[i]}-${a[j]}`); i = j; }
  return out.join(', ');
}
const SLOT = {
  zone:[[.5,.2],[.2,.24],[.8,.24],[.18,.52],[.82,.52],[.5,.47],[.35,.38],[.65,.38]],
  wedge:[[.5,.92],[.27,.92],[.73,.92],[.38,.92],[.62,.92],[.3,.42],[.7,.42]],
  side:[[.06,.76],[.94,.76]], mic:[[.5,.77],[.27,.77],[.73,.77],[.38,.77],[.62,.77]],
  ear:[[.5,.66],[.27,.66],[.73,.66],[.38,.66],[.62,.66]], pow:[[.5,.36],[.33,.2],[.67,.2],[.32,.56],[.68,.56]]
};
function place(f, k, first = []) {
  const [w, h] = DIM[k], others = Object.values(f.items).filter(i => !i.hidden);
  const free = ([x, y]) => x > w / 2 && x < W - w / 2 && y > h / 2 && y < H - h / 2 && !others.some(o => {
    const a = o.r * Math.PI / 180, c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a));
    return Math.abs(o.x - x) < (o.w * c + o.h * s + w) / 2 + 1 && Math.abs(o.y - y) < (o.w * s + o.h * c + h) / 2 + 1;
  });
  const grid = []; for (let y = .1; y < .95; y += .08) for (let x = .07; x < .95; x += .06) grid.push([x * W, y * H]);
  const slots = SLOT[k].map(([x, y]) => [x * W, y * H]);
  const [x, y] = [...first, ...slots, ...grid].find(free) || slots[0];
  return {k, x, y, w, h, r:0};
}
function sync(f) { // crée ce qui manque sur le plan, enlève ce qui n'existe plus
  const want = new Set();
  for (const r of f.rows) if (norm(r.poste)) {
    const k = 'z:' + norm(r.poste); want.add(k);
    if (!f.items[k]) f.items[k] = {...place(f, 'zone'), c:COLORS[0]};
  }
  for (const c of f.circuits) for (let i = 0; i < copies(c); i++) {
    const k = `c:${c.id}:${i}`; want.add(k);
    if (!f.items[k]) {
      const b = c.type === 'wedge' && i ? f.items[`c:${c.id}:${i - 1}`] : null; // le deuxième d'une paire se pose à côté du premier
      const it = place(f, c.type, c.type === 'side' ? [[SLOT.side[i][0] * W, SLOT.side[i][1] * H]] : b ? [27, 32, 40].flatMap(d => [[b.x + d, b.y], [b.x - d, b.y]]) : []);
      if (c.type === 'side') it.r = i ? 90 : -90;
      f.items[k] = it;
    }
  }
  for (const r of f.rows) if (r.chant) {
    const k = 'm:' + r.id; want.add(k);
    if (!f.items[k]) {
      const z = norm(r.poste) && f.items['z:' + norm(r.poste)], near = [];
      if (z && !z.hidden) { const a = z.r * Math.PI / 180, half = (z.w * Math.abs(Math.sin(a)) + z.h * Math.abs(Math.cos(a))) / 2 + 7; near.push([z.x, z.y + half], [z.x - 12, z.y + half], [z.x + 12, z.y + half]); }
      f.items[k] = place(f, 'mic', near);
    }
  }
  for (const k of Object.keys(f.items)) if (/^[zcm]:/.test(k) && !want.has(k)) delete f.items[k];
}
function setPoste(r, v) {
  const a = norm(r.poste), b = norm(v);
  r.poste = v.trim();
  if (a && b && a !== b && !F.items['z:' + b] && !F.rows.some(q => norm(q.poste) === a)) { F.items['z:' + b] = F.items['z:' + a]; delete F.items['z:' + a]; if (sel === 'z:' + a) sel = 'z:' + b; }
  sync(F);
}
function labelOf(f, k) {
  const it = f.items[k], id = k.slice(2);
  if (k[0] === 'z') return {a:f.rows.find(r => norm(r.poste) === id)?.poste || '', b:ranges(f.rows.flatMap((r, i) => norm(r.poste) === id ? [i + 1] : []))};
  if (k[0] === 'm') return {a:String(f.rows.findIndex(r => r.id === id) + 1)};
  if (k[0] === 'c') {
    const [, cid, i] = k.split(':'), c = f.circuits.find(c => c.id === cid), n = circNums(f)[cid] || '';
    const lr = n.split('/');
    return {a:c && c.stereo && copies(c) > 1 && lr.length === 2 ? lr[i % 2].trim() : n};
  }
  return {a:it.name || ''};
}

/* ---------- Dessin : mêmes formes à l'écran et dans le PDF ---------- */
const mctx = document.createElement('canvas').getContext('2d');
const tw = (s, size) => { mctx.font = 'bold 100px Helvetica, Arial, sans-serif'; return mctx.measureText(s).width * size / 100; };
const fit = (s, max, w) => Math.min(max, max * w / Math.max(.01, tw(s, max)));
const Z = {zone:0, side:1, wedge:1, ear:2, pow:3, mic:4};
const order = f => Object.keys(f.items).filter(k => !f.items[k].hidden).sort((a, b) => Z[f.items[a].k] - Z[f.items[b].k]);
function shapes(f, k) {
  const it = f.items[k], {w, h} = it, a = it.r * Math.PI / 180, L = labelOf(f, k), out = [];
  const P = (x, y) => [it.x + x * Math.cos(a) - y * Math.sin(a), it.y + x * Math.sin(a) + y * Math.cos(a)];
  const poly = (pts, fill) => out.push({t:'poly', pts:pts.map(p => P(...p)), fill});
  let tr = ((it.r % 360) + 360) % 360; const flip = tr > 91 && tr < 269; if (flip) tr -= 180;
  const text = (s, x, y, size, fill = '#111111') => { if (!s) return; const [X, Y] = flip ? P(-x, -y) : P(x, y); out.push({t:'text', s, x:X, y:Y, r:tr, size, fill}); };
  if (it.k === 'zone') {
    poly([[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]], it.c || COLORS[0]);
    if (L.b) { const s = fit(L.a, Math.min(9, h * .38), w * .88), n = fit(L.b, Math.min(6, h * .26), w * .88); text(L.a, 0, -n * .6, s); text(L.b, 0, s * .58, n); }
    else text(L.a, 0, 0, fit(L.a, Math.min(9, h * .5), w * .88));
  } else if (it.k === 'wedge' || it.k === 'side') {
    poly([[-w/2,-h/2],[w/2,-h/2],[w*.37,h/2],[-w*.37,h/2]], '#d2d0d0');
    if (it.k === 'side') { text('SIDE', 0, -h * .2, fit('SIDE', h * .3, w * .66)); text(L.a, 0, h * .17, fit(L.a, h * .42, w * .66)); }
    else text(L.a, 0, 0, fit(L.a, h * .72, w * .68));
  } else if (it.k === 'ear') {
    const R = Math.min(w, h) / 2, p = [];
    for (const [cx, cy, s] of [[w/2-R,h/2-R,0],[-w/2+R,h/2-R,90],[-w/2+R,-h/2+R,180],[w/2-R,-h/2+R,270]]) for (let i = 0; i <= 90; i += 10) { const b = (s + i) * Math.PI / 180; p.push([cx + R * Math.cos(b), cy + R * Math.sin(b)]); }
    poly(p, '#ffffff'); const s = 'EAR ' + L.a; text(s, 0, 0, fit(s, h * .58, w * .8));
  } else if (it.k === 'mic') {
    out.push({t:'circ', x:it.x, y:it.y, r:w / 2, fill:'#d8121a'}); text(L.a, 0, 0, fit(L.a, w * .62, w * .72), '#ffffff');
  } else {
    const g = h * .66, top = -h / 2;
    poly([[.12,-.5],[-.34,.08],[-.06,.08],[-.2,.5],[.34,-.12],[.05,-.12],[.3,-.5]].map(([x, y]) => [x * w, top + g / 2 + y * g]), '#ffe100');
    text('220V', 0, h / 2 - h * .13, fit('220V', h * .27, w * 1.1));
  }
  return out;
}
const n2 = v => Math.round(v * 100) / 100;
function svgOf(list) {
  return list.map(s => s.t === 'poly' ? `<polygon points="${s.pts.map(p => p.map(n2).join()).join(' ')}" fill="${s.fill}" stroke="#111" stroke-width=".35" stroke-linejoin="round"/>`
    : s.t === 'circ' ? `<circle cx="${n2(s.x)}" cy="${n2(s.y)}" r="${n2(s.r)}" fill="${s.fill}" stroke="#111" stroke-width=".35"/>`
    : `<text transform="translate(${n2(s.x)} ${n2(s.y)}) rotate(${n2(s.r)})" dy="${n2(s.size * .36)}" text-anchor="middle" font-size="${n2(s.size)}" fill="${s.fill}">${esc(s.s)}</text>`).join('');
}
const mmpx = () => { const m = $('svg').getScreenCTM(); return m && m.a ? 1 / m.a : .5; }; // mm par pixel
function handles() {
  const it = F.items[sel], u = mmpx(), a = it.r * Math.PI / 180;
  const P = (x, y) => [it.x + x * Math.cos(a) - y * Math.sin(a), it.y + x * Math.sin(a) + y * Math.cos(a)];
  const off = 14 * u, inside = ([x, y]) => x > -8 && x < W + 8 && y > -8 && y < H + 8;
  let rs = -1, rot = P(0, -it.h / 2 - 30 * u); if (!inside(rot)) { rs = 1; rot = P(0, it.h / 2 + 30 * u); }
  let c = [[1,1],[-1,1],[1,-1],[-1,-1]].find(([sx, sy]) => inside(P(sx * (it.w / 2 + off), sy * (it.h / 2 + off)))) || [1, 1];
  return {P, u, rot, rs, c, off, size:P(c[0] * (it.w / 2 + off), c[1] * (it.h / 2 + off))};
}
function drawPlan() {
  $('draw').innerHTML = `<rect width="${W}" height="${H}" fill="#fff" stroke="#111" stroke-width=".6"/><text x="${W / 2}" y="${H + 7}" text-anchor="middle" font-size="5" style="fill:var(--soft)">${esc(t('front'))}</text>` + order(F).map(k => svgOf(shapes(F, k))).join('');
  let s = '';
  if (sel && F.items[sel] && !F.items[sel].hidden) {
    const it = F.items[sel], h = handles(), u = h.u, g = 3 * u, q = [[-1,-1],[1,-1],[1,1],[-1,1]].map(([x, y]) => h.P(x * (it.w / 2 + g), y * (it.h / 2 + g)).map(n2).join()).join(' ');
    const b = h.P(0, h.rs * it.h / 2), dot = ([x, y], ch) => `<circle cx="${n2(x)}" cy="${n2(y)}" r="${n2(12 * u)}" fill="#1f5fd0" stroke="#fff" stroke-width="${n2(2 * u)}"/><text x="${n2(x)}" y="${n2(y + 5.5 * u)}" text-anchor="middle" font-size="${n2(16 * u)}" fill="#fff">${ch}</text>`;
    s = `<polygon points="${q}" fill="none" stroke="#1f5fd0" stroke-width="${n2(2 * u)}"/>` + (it.k === 'mic' ? '' : `<line x1="${n2(b[0])}" y1="${n2(b[1])}" x2="${n2(h.rot[0])}" y2="${n2(h.rot[1])}" stroke="#1f5fd0" stroke-width="${n2(2 * u)}"/>` + dot(h.rot, '↻')) + dot(h.size, h.c[0] === h.c[1] ? '⤡' : '⤢');
  }
  if (guides.length) s += `<g stroke="#e0007a" stroke-width="${n2(1.5 * mmpx())}">${guides.map(g => `<line x1="${n2(g[0])}" y1="${n2(g[1])}" x2="${n2(g[2])}" y2="${n2(g[3])}"/>`).join('')}</g>`;
  $('sel').innerHTML = s;
}

/* ---------- Aimant : alignements pendant un déplacement ---------- */
let guides = [];
function extent(k) { // points extrêmes, rotation comprise : [gauche, droite, haut, bas]
  const it = F.items[k];
  if (it.k === 'mic') return [it.x - it.w / 2, it.x + it.w / 2, it.y - it.w / 2, it.y + it.w / 2];
  let P;
  if (it.k === 'pow') { const a = it.r * Math.PI / 180, c = Math.abs(Math.cos(a)), n = Math.abs(Math.sin(a)), w = (it.w * c + it.h * n) / 2, h = (it.w * n + it.h * c) / 2; return [it.x - w, it.x + w, it.y - h, it.y + h]; }
  P = shapes(F, k)[0].pts; const X = P.map(p => p[0]), Y = P.map(p => p[1]);
  return [Math.min(...X), Math.max(...X), Math.min(...Y), Math.max(...Y)];
}
function magnet(k) {
  const it = F.items[k], me = extent(k), u = mmpx(), reach = 6 * u, kin = x => x === 'side' ? 'wedge' : x;
  const others = order(F).filter(o => o !== k).map(o => ({it:F.items[o], e:extent(o)}));
  const pos = [it.x, it.y], size = [W, H], shift = [0, 0], hits = [[], []];
  for (const ax of [0, 1]) {
    const lo = me[ax * 2], hi = me[ax * 2 + 1], c = pos[ax], ot = 1 - ax, cand = [{d:size[ax] / 2 - c, at:size[ax] / 2, stage:true, w:0}];
    for (const {it:o, e} of others) {
      const oc = ax ? o.y : o.x, a = e[ax * 2], b = e[ax * 2 + 1];
      cand.push({d:oc - c, at:oc, e, w:0});
      if (kin(o.k) === kin(it.k)) for (const [from, to] of [[lo, a], [hi, b], [lo, b], [hi, a]]) cand.push({d:to - from, at:to, e, w:1.5 * u});
    }
    // même écart entre deux voisins posés sur la même rangée
    const row = others.filter(({e}) => e[ot * 2] < me[ot * 2 + 1] && e[ot * 2 + 1] > me[ot * 2]);
    const A = row.filter(o => (ax ? o.it.y : o.it.x) < c).sort((p, q) => q.e[ax * 2 + 1] - p.e[ax * 2 + 1])[0], B = row.filter(o => (ax ? o.it.y : o.it.x) > c).sort((p, q) => p.e[ax * 2] - q.e[ax * 2])[0];
    if (A && B && B.e[ax * 2] - A.e[ax * 2 + 1] > hi - lo) cand.push({d:(A.e[ax * 2 + 1] + B.e[ax * 2] - lo - hi) / 2, gap:[A.e[ax * 2 + 1], B.e[ax * 2]], w:.5 * u});
    const best = cand.filter(q => Math.abs(q.d) < reach).sort((p, q) => Math.abs(p.d) + p.w - Math.abs(q.d) - q.w)[0];
    if (best) { shift[ax] = best.d; hits[ax] = cand.filter(q => Math.abs(q.d - best.d) < .05); }
  }
  it.x += shift[0]; it.y += shift[1];
  const m = me.map((v, i) => v + shift[i >> 1]);
  guides = [];
  for (const ax of [0, 1]) {
    const ot = 1 - ax, line = (at, a, b) => guides.push(ax ? [a, at, b, at] : [at, a, at, b]), bar = (a, b, at) => guides.push(ax ? [at, a, at, b] : [a, at, b, at]);
    const byAt = new Map();
    const mids = hits[ax].some(q => !q.w); // centres alignés : inutile d'ajouter les bords
    for (const q of hits[ax]) {
      if (mids && q.w && !q.gap) continue;
      if (q.gap) { const mid = ot ? it.y : it.x, z = 2.5; bar(q.gap[0], m[ax * 2], mid); bar(m[ax * 2 + 1], q.gap[1], mid); for (const v of [q.gap[0], m[ax * 2], m[ax * 2 + 1], q.gap[1]]) line(v, mid - z, mid + z); continue; }
      const key = q.at.toFixed(1), g = byAt.get(key) || [q.at, m[ot * 2], m[ot * 2 + 1]];
      g[1] = Math.min(g[1], q.stage ? 0 : q.e[ot * 2]); g[2] = Math.max(g[2], q.stage ? size[ot] : q.e[ot * 2 + 1]); byAt.set(key, g);
    }
    for (const [at, a, b] of byAt.values()) line(at, Math.max(0, a - 4), Math.min(size[ot], b + 4));
  }
}

/* ---------- Gestes sur le plan ---------- */
const svg = $('svg'), ptr = new Map(); let G = null;
const pt = e => { const m = svg.getScreenCTM().inverse(); return [e.clientX * m.a + m.e, e.clientY * m.d + m.f]; };
function pick([x, y]) {
  const u = mmpx(); let best = null, bd = 12 * u;
  for (const k of order(F).reverse()) {
    const it = F.items[k], a = -it.r * Math.PI / 180, dx = x - it.x, dy = y - it.y;
    const lx = Math.abs(dx * Math.cos(a) - dy * Math.sin(a)) - it.w / 2, ly = Math.abs(dx * Math.sin(a) + dy * Math.cos(a)) - it.h / 2;
    const d = Math.max(lx, ly);
    if (d <= 0 && it.k !== 'zone') return k;
    const dd = d <= 0 ? 6 * u : d; if (dd < bd) { bd = dd; best = k; }
  }
  return best;
}
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const ang = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
const snap = r => { r = ((r % 360) + 360) % 360; const s = Math.round(r / 15) * 15; return Math.abs(r - s) < 3 ? s % 360 : r; };
const fix = it => {
  if (it.k === 'mic') it.h = it.w;
  it.w = lim(it.w, 5, W, 10); it.h = lim(it.h, 5, H, 10); it.x = lim(it.x, 0, W, W / 2); it.y = lim(it.y, 0, H, H / 2);
};
svg.addEventListener('pointerdown', e => {
  if (e.button) return;
  e.preventDefault();
  if (document.activeElement && document.activeElement !== svg) document.activeElement.blur();
  svg.focus({preventScroll:true});
  if (e.isPrimary) { ptr.clear(); G = null; guides = []; } // premier doigt posé : on oublie ceux dont l'iPad n'a pas signalé la fin
  try { svg.setPointerCapture(e.pointerId); } catch {}
  const p = pt(e); ptr.set(e.pointerId, p);
  if (ptr.size === 2 && sel && F.items[sel]) {
    const [a, b] = [...ptr.values()]; if (!G?.moved) mark();
    G = {m:'two', d:Math.max(1, dist(a, b)), a:ang(a, b), c:[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], s:{...F.items[sel]}, moved:true}; return;
  }
  if (ptr.size > 1) return;
  let m = 'move';
  if (sel && F.items[sel]) {
    const h = handles(), r = 22 * h.u, dr = F.items[sel].k === 'mic' ? 1e9 : dist(p, h.rot), ds = dist(p, h.size);
    if (Math.min(dr, ds) < r) m = dr < ds ? 'rot' : 'size';
  }
  if (m === 'move') { const k = pick(p); if (k !== sel) { sel = k; inspect(); drawPlan(); } if (!k) { G = null; return; } }
  const it = F.items[sel], h = handles();
  G = {m, p, s:{...it}, off:h.off, c:h.c, rs:h.rs, anchor:h.P(-h.c[0] * it.w / 2, -h.c[1] * it.h / 2), moved:false};
});
svg.addEventListener('pointermove', e => {
  if (!ptr.has(e.pointerId)) return;
  const p = pt(e); ptr.set(e.pointerId, p);
  if (!G || !sel) return;
  const it = F.items[sel], s = G.s; if (!it) return;
  if (G.m === 'two') {
    if (ptr.size < 2) return;
    const [a, b] = [...ptr.values()], z = dist(a, b) / G.d;
    it.w = s.w * z; it.h = s.h * z; it.r = snap(s.r + ang(a, b) - G.a);
    it.x = s.x + (a[0] + b[0]) / 2 - G.c[0]; it.y = s.y + (a[1] + b[1]) / 2 - G.c[1];
    guides = [];
  } else {
    if (!G.moved) { if (dist(p, G.p) < 4 * mmpx()) return; mark(); G.moved = true; }
    if (G.m === 'move') { it.x = s.x + p[0] - G.p[0]; it.y = s.y + p[1] - G.p[1]; fix(it); if (store.mag) magnet(sel); }
    else if (G.m === 'rot') it.r = snap(ang([s.x, s.y], p) + (G.rs < 0 ? 90 : -90));
    else {
      const a = s.r * Math.PI / 180, dx = p[0] - G.anchor[0], dy = p[1] - G.anchor[1];
      let w = (dx * Math.cos(a) + dy * Math.sin(a)) * G.c[0] - G.off, h = (-dx * Math.sin(a) + dy * Math.cos(a)) * G.c[1] - G.off;
      w = lim(w, 5, W, 5); h = lim(h, 5, H, 5);
      if (it.k === 'mic' || it.k === 'pow') { const z = Math.max(w / s.w, h / s.h, 5 / Math.min(s.w, s.h)); w = s.w * z; h = s.h * z; }
      it.w = w; it.h = h; const lx = G.c[0] * w / 2, ly = G.c[1] * h / 2;
      it.x = G.anchor[0] + lx * Math.cos(a) - ly * Math.sin(a); it.y = G.anchor[1] + lx * Math.sin(a) + ly * Math.cos(a);
    }
  }
  fix(it); drawPlan();
});
const end = e => { if (!ptr.delete(e.pointerId)) return; if (guides.length) { guides = []; drawPlan(); } if (G?.moved) { later(); head(); } if (ptr.size) { if (G?.m === 'two') G = null; } else G = null; };
for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) svg.addEventListener(n, end);
const letGo = () => { if (G?.moved) later(); ptr.clear(); G = null; if (guides.length) { guides = []; drawPlan(); } };
addEventListener('blur', letGo); document.addEventListener('visibilitychange', () => document.hidden && letGo());
svg.addEventListener('keydown', e => {
  if (!sel) return;
  const d = {ArrowLeft:[-1,0], ArrowRight:[1,0], ArrowUp:[0,-1], ArrowDown:[0,1]}[e.key];
  if (d) { e.preventDefault(); mark('kb' + sel); const it = F.items[sel], q = e.shiftKey ? 5 : 1; it.x += d[0] * q; it.y += d[1] * q; fix(it); done(); }
  if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); remove(); }
  if (e.key === 'Escape') { sel = null; inspect(); drawPlan(); }
});
function remove() {
  if (!sel) return; mark(); const k = sel; sel = null;
  if (k[0] === 'm') { F.rows.find(r => r.id === k.slice(2)).chant = false; sync(F); drawRows(); }
  else if (/^[zc]/.test(k)) F.items[k].hidden = true;
  else delete F.items[k];
  done();
}
const done = () => { drawPlan(); inspect(); head(); later(); };

function inspect() {
  const box = $('insp'), it = sel && F.items[sel];
  if (!it) { box.innerHTML = `<p>${esc(t('hint'))}</p>`; return; }
  const L = labelOf(F, sel), cir = sel[0] === 'c' && F.circuits.find(c => c.id === sel.split(':')[1]);
  const named = it.k === 'zone' || cir, val = cir ? circNums(F)[cir.id] : L.a;
  box.innerHTML = (named ? `<input id="nm" autocomplete="off" aria-label="${esc(t(cir ? 'num' : 'name'))}" value="${esc(val)}">` : it.k === 'mic' ? `<p>${esc(L.a + '  ' + (F.rows[L.a - 1]?.instru || ''))}</p>` : '<p>220V</p>')
    + (it.k === 'mic' ? '' : `<button class="sq" data-a="l" aria-label="${esc(t('left'))}">↺</button><button class="sq" data-a="r" aria-label="${esc(t('right'))}">↻</button>`)
    + `<button class="sq" data-a="-" aria-label="${esc(t('smaller'))}">−</button><button class="sq" data-a="+" aria-label="${esc(t('bigger'))}">+</button>`
    + (it.k === 'zone' ? COLORS.map((c, i) => `<button class="sw" data-c="${c}" style="background:${c}" aria-label="${esc(t('color'))} ${i + 1}" aria-pressed="${(it.c || COLORS[0]) === c}"></button>`).join('') : '')
    + `<button data-a="x">${esc(t('del'))}</button>`;
}
$('insp').addEventListener('click', e => {
  const b = e.target.closest('button'), it = sel && F.items[sel]; if (!b || !it) return;
  if (b.dataset.a === 'x') return remove();
  mark();
  if (b.dataset.c) it.c = b.dataset.c;
  const a = b.dataset.a;
  if (a === 'l' || a === 'r') it.r = ((Math.round(it.r / 15) * 15 + (a === 'l' ? -15 : 15)) % 360 + 360) % 360;
  if (a === '-' || a === '+') { const z = a === '+' ? 1.12 : 1 / 1.12; if (Math.min(it.w, it.h) * z >= 5) { it.w *= z; it.h *= z; } }
  fix(it); done();
});
$('insp').addEventListener('change', e => {
  if (e.target.id !== 'nm' || !sel) return;
  const v = e.target.value.trim(); mark();
  if (sel[0] === 'c') { F.circuits.find(c => c.id === sel.split(':')[1]).n = v; drawCircs(); drawPhr(); }
  else if (sel[0] === 'z') { if (v) { const old = sel.slice(2), rs = F.rows.filter(r => norm(r.poste) === old); const to = 'z:' + norm(v); if (to !== sel) { if (!F.items[to]) F.items[to] = F.items[sel]; delete F.items[sel]; sel = to; } rs.forEach(r => r.poste = v); sync(F); drawRows(); } }
  else F.items[sel].name = v;
  done();
});
$('insp').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'nm') e.target.blur(); });
$('bPow').onclick = () => { mark(); sel = 'p:' + uid(); F.items[sel] = place(F, 'pow'); done(); };
$('bZone').onclick = () => { mark(); const it = {...place(F, 'zone'), c:COLORS[4], name:t('zone')}; sel = 'f:' + uid(); F.items[sel] = it; done(); };
$('bMag').onclick = () => { store.mag = !store.mag; $('bMag').setAttribute('aria-pressed', store.mag); later(); };
$('bShow').onclick = () => { mark(); for (const i of Object.values(F.items)) delete i.hidden; done(); };

/* ---------- Patch ---------- */
const COLS = ['instru', 'mic', 'pied', 'poste'], LAB = {instru:'instru', mic:'mic', pied:'stand', poste:'poste'};
function drawRows() {
  $('rows').innerHTML = F.rows.map((r, i) => `<div class="r" data-id="${r.id}"><div class="n"><i>≡</i>${i + 1}</div>${COLS.map(c => `<input data-c="${c}" autocomplete="off" autocorrect="off" spellcheck="false" autocapitalize="characters" enterkeyhint="next" aria-label="${esc((LAB[c] ? t(LAB[c]) : 'Insert') + ' ' + (i + 1))}" value="${esc(r[c])}">`).join('')}<label><input type="checkbox" aria-label="${esc(t('vox') + ' ' + (i + 1))}"${r.chant ? ' checked' : ''}></label><button class="x" aria-label="${esc(t('delF') + ' ' + (i + 1))}">×</button></div>`).join('');
}
const rowOf = el => F.rows.find(r => r.id === el.closest('.r')?.dataset.id);
const R = $('rows');
R.addEventListener('input', e => {
  const r = rowOf(e.target), c = e.target.dataset.c; if (!r || !c) return;
  if (c === 'poste') { chips(e.target); return; }
  mark(r.id + c); r[c] = e.target.value; head(); later(); if (c === 'mic' || c === 'pied') chips(e.target);
  if (sel?.[0] === 'm') inspect();
});
R.addEventListener('change', e => {
  const r = rowOf(e.target); if (!r) return;
  const what = {mic:'m', pied:'p'}[e.target.dataset.c];
  if (what && store.no.length) { const id = `${mkey(r.instru)}|${what}|${mkey(e.target.value)}`; store.no = store.no.filter(x => x !== id); later(); } // retapé à la main : réappris
  if (e.target.type === 'checkbox') { mark(); r.chant = e.target.checked; sync(F); if (sel && !F.items[sel]) sel = null; done(); }
  else if (e.target.dataset.c === 'poste' && e.target.value.trim() !== r.poste) { mark(); setPoste(r, e.target.value); if (sel && !F.items[sel]) sel = null; done(); }
});
function addRow(after) { mark(); const r = row(); F.rows.splice(after == null ? F.rows.length : after + 1, 0, r); drawRows(); done(); const el = R.querySelector(`[data-id="${r.id}"]`); el.querySelector('input').focus(); el.scrollIntoView({block:'nearest'}); }
R.addEventListener('keydown', e => {
  if (e.key !== 'Enter' || !e.target.dataset.c) return;
  e.preventDefault();
  const el = e.target, i = COLS.indexOf(el.dataset.c);
  if (i < COLS.length - 1) return el.closest('.r').querySelector(`[data-c="${COLS[i + 1]}"]`).focus();
  const nx = el.closest('.r').nextElementSibling;
  if (nx) nx.querySelector('input').focus(); else { el.blur(); addRow(); }
});
R.addEventListener('click', e => {
  if (!e.target.closest('.x')) return;
  const r = rowOf(e.target); mark(); F.rows.splice(F.rows.indexOf(r), 1); if (!F.rows.length) F.rows.push(row());
  sync(F); if (sel && !F.items[sel]) sel = null; drawRows(); done();
});
$('bRow').onclick = () => addRow();
// déplacer une ligne en glissant son numéro
let D = null;
R.addEventListener('pointerdown', e => { const n = e.target.closest('.n'); if (!n || e.button) return; e.preventDefault(); document.activeElement?.blur?.(); D = {el:n.closest('.r'), moved:false}; D.el.classList.add('drag'); n.setPointerCapture(e.pointerId); });
R.addEventListener('pointermove', e => {
  if (!D) return;
  const b = $('pPatch'), q = b.getBoundingClientRect(); if (e.clientY > q.bottom - 40) b.scrollTop += 8; else if (e.clientY < q.top + 60) b.scrollTop -= 8;
  const prev = D.el.previousElementSibling, next = D.el.nextElementSibling, mid = el => { const r = el.getBoundingClientRect(); return r.top + r.height / 2; };
  // on déplace la voisine, jamais la ligne tenue : le geste tactile reste accroché
  if (prev && e.clientY < mid(prev)) { D.el.after(prev); D.moved = true; } else if (next && e.clientY > mid(next)) { D.el.before(next); D.moved = true; }
});
const drop = () => { if (!D) return; const d = D; D = null; d.el.classList.remove('drag'); if (d.moved) { const ids = [...R.children].map(x => x.dataset.id); mark(); F.rows.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id)); drawRows(); done(); } };
for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) R.addEventListener(n, drop);
// propositions sous la case : postes de cette fiche, micros et pieds de la mémoire
let chipFor = null, chipDo = [];
const hideChips = () => { $('chips').hidden = true; chipFor = null; };
function chips(el) {
  const c = el.dataset.c, r = rowOf(el), box = $('chips'); let list;
  if (c === 'poste') {
    const q = norm(el.value), seen = new Map(); F.rows.forEach(x => norm(x.poste) && seen.set(norm(x.poste), x.poste));
    list = [...seen].filter(([k]) => k !== q && (!q || k.startsWith(q) || q === norm(r.poste))).slice(0, 12).map(x => ({v:x[1]}));
  } else list = propose(r, c === 'mic' ? 'm' : 'p');
  chipFor = el; chipDo = list; box.hidden = !list.length; if (!list.length) return;
  box.innerHTML = list.map((g, i) => `<span><button data-i="${i}">${esc(g.v)}${c === 'mic' && g.p ? `<small>${esc(g.p)}</small>` : ''}</button>${g.ids ? `<button class="no" data-no="${i}" aria-label="${esc(t('forget') + ' ' + g.v)}">×</button>` : ''}</span>`).join('');
  putChips();
}
function putChips() {
  const box = $('chips'); if (box.hidden || !chipFor?.isConnected) return;
  const r = chipFor.getBoundingClientRect(), v = window.visualViewport, bottom = v ? v.offsetTop + v.height : innerHeight, h = box.offsetHeight;
  box.style.top = (r.bottom + 4 + h > bottom ? r.top - h - 4 : r.bottom + 4) + 'px';
  box.style.left = Math.max(8, Math.min(r.left, innerWidth - box.offsetWidth - 8)) + 'px';
}
R.addEventListener('focusin', e => { if (['poste', 'mic', 'pied'].includes(e.target.dataset.c)) chips(e.target); else hideChips(); });
R.addEventListener('focusout', () => setTimeout(() => { if (document.activeElement !== chipFor) hideChips(); }, 60));
$('pPatch').addEventListener('scroll', putChips); window.visualViewport?.addEventListener('resize', putChips);
$('chips').addEventListener('pointerdown', e => e.preventDefault());
$('chips').addEventListener('click', e => {
  const b = e.target.closest('button'), el = chipFor; if (!b || !el?.isConnected) return;
  if (b.dataset.no) { store.no.push(...chipDo[b.dataset.no].ids); later(); return chips(el); }
  const g = chipDo[b.dataset.i], r = rowOf(el), c = el.dataset.c, line = el.closest('.r'), cell = k => line.querySelector(`[data-c="${k}"]`);
  if (c === 'poste') { el.value = g.v; el.dispatchEvent(new Event('change', {bubbles:true})); return hideChips(); }
  mark(); r[c] = el.value = g.v; if (c === 'mic' && g.p) r.pied = cell('pied').value = g.p;
  hideChips(); head(); later(); cell(r.pied ? 'poste' : 'pied').focus();
});

/* ---------- Circuits ---------- */
function drawCircs() {
  const n = circNums(F);
  $('circs').innerHTML = F.circuits.map(c => `<div class="c" data-id="${c.id}"><b>${esc(t(c.type))}</b><input class="num" autocomplete="off" aria-label="${esc(t('num'))}" value="${esc(n[c.id])}"><button data-a="st" aria-pressed="${c.stereo}">${esc(t('stereo'))}</button>${c.type === 'wedge' ? `<span class="step"><button class="sq" data-a="-" aria-label="${esc(t('qty'))} −">−</button><output>${copies(c)}</output><button class="sq" data-a="+" aria-label="${esc(t('qty'))} +">+</button></span>` : ''}<button class="x sq" data-a="x" aria-label="${esc(t('delF'))}" style="margin-left:auto">×</button></div>`).join('');
}
const redoC = () => { sync(F); if (sel && !F.items[sel]) sel = null; drawCircs(); drawPhr(); done(); };
$('pCirc').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.add) { mark(); F.circuits.push({id:uid(), type:b.dataset.add, stereo:b.dataset.add !== 'wedge', n:'', qty:1}); return redoC(); }
  const c = F.circuits.find(c => c.id === b.closest('.c')?.dataset.id); if (!c) return;
  mark(); const a = b.dataset.a;
  if (a === 'st') { c.stereo = !c.stereo; c.n = ''; }
  if (a === '+') c.qty = Math.min(8, c.qty + 1);
  if (a === '-') c.qty = Math.max(1, c.qty - 1);
  if (a === 'x') F.circuits.splice(F.circuits.indexOf(c), 1);
  redoC();
});
$('circs').addEventListener('change', e => { const c = F.circuits.find(c => c.id === e.target.closest('.c')?.dataset.id); if (!c) return; mark(); c.n = e.target.value.trim(); redoC(); });
$('circs').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('input')) e.target.blur(); });

/* ---------- Infos ---------- */
const INF = {iName:'name', iYear:'year', iInfoFr:'infoFr', iInfoEn:'infoEn', iHelloFr:'helloFr', iHelloEn:'helloEn', iThanksFr:'thanksFr', iThanksEn:'thanksEn'};
for (const [id, k] of Object.entries(INF)) $(id).addEventListener('input', e => { mark(k); F[k] = e.target.value; head(); later(); });
// contacts : le premier « son » est retenu pour les fiches suivantes
function drawContacts() {
  $('contacts').innerHTML = F.contacts.map((c, i) => `<div class="ct" data-i="${i}"><div class="who"><select id="ct${i}_role" aria-label="${esc(t('role'))}">${ROLES.map(r => `<option value="${r}"${r === c.role ? ' selected' : ''}>${esc(t('roles')[r])}</option>`).join('')}</select>${c.role === 'autre' ? `<input id="ct${i}_title" autocomplete="off" placeholder="${esc(t('role'))}" aria-label="${esc(t('role'))}" value="${esc(c.title)}">` : ''}<button class="sq" data-a="x" aria-label="${esc(t('delF'))}">×</button></div>${[['name', 'cname', ''], ['mail', 'mail', 'inputmode="email" autocapitalize="off" spellcheck="false"'], ['tel', 'phone', 'inputmode="tel"']].map(([k, l, a]) => `<label>${esc(t(l))}<input id="ct${i}_${k}" autocomplete="off" ${a} value="${esc(c[k])}"></label>`).join('')}</div>`).join('');
  $('bContact').disabled = F.contacts.length >= 8;
}
const remember = c => { if (c === F.contacts.find(x => x.role === 'son')) for (const k of CF) if (c[k].trim()) store.contact[k] = c[k]; };
$('contacts').addEventListener('input', e => { const m = e.target.id.match(/^ct(\d)_(name|mail|tel|title)$/); if (!m) return; const c = F.contacts[m[1]]; mark(e.target.id); c[m[2]] = e.target.value; remember(c); head(); later(); });
$('contacts').addEventListener('change', e => { const m = e.target.id.match(/^ct(\d)_role$/); if (!m) return; const c = F.contacts[m[1]]; mark(); c.role = e.target.value; drawContacts(); head(); later(); });
$('contacts').addEventListener('click', e => { if (!e.target.closest('[data-a=x]')) return; mark(); F.contacts.splice(e.target.closest('.ct').dataset.i, 1); drawContacts(); head(); later(); });
$('bContact').onclick = () => { mark(); const free = ROLES.find(r => !F.contacts.some(c => c.role === r)) || 'autre'; F.contacts.push(person(free, free === 'son' ? store.contact : {})); drawContacts(); head(); later(); $(`ct${F.contacts.length - 1}_name`).focus(); };
function drawPhr() {
  for (const k of PHR) { const v = phrase(F, k), el = $('p_' + k); if (document.activeElement !== el) el.value = v; el.closest('label').hidden = !v && F.phr[k] == null; el.nextElementSibling.hidden = F.phr[k] == null; }
  $('phrT').hidden = PHR.every(k => $('p_' + k).closest('label').hidden);
}
for (const k of PHR) {
  $('p_' + k).addEventListener('input', e => { mark('phr' + k); F.phr[k] = e.target.value; $('p_' + k).nextElementSibling.hidden = false; head(); later(); });
  $('p_' + k).nextElementSibling.onclick = e => { e.preventDefault(); mark(); F.phr[k] = null; drawPhr(); head(); later(); };
}

/* ---------- Affichage général ---------- */
const nameOf = f => [f.name, f.year].map(s => s.trim()).filter(Boolean).join(' ') || t('untitled');
function head() {
  $('hName').textContent = nameOf(F);
  const s = $('state'), empty = !F.dirty && !undo.length && !F.name && F.rows.every(r => !r.instru);
  s.textContent = !canStore ? t('noStore') : F.dirty ? t('todo') : empty ? '' : t('ok'); s.className = F.dirty || !canStore ? 'todo' : '';
  $('bUndo').disabled = !undo.length; $('bRedo').disabled = !redo.length;
  const n = Object.values(F.items).filter(i => i.hidden).length; $('bShow').hidden = !n; $('bShow').textContent = t('show')(n);
}
function all() {
  document.documentElement.lang = store.lang;
  document.querySelectorAll('[data-t]').forEach(e => e.textContent = t(e.dataset.t));
  document.querySelectorAll('[data-l]').forEach(e => { e.title = t(e.dataset.l); e.setAttribute('aria-label', t(e.dataset.l)); });
  document.querySelectorAll('#langs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === store.lang));
  document.querySelectorAll('#views button').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === store.view));
  document.querySelectorAll('[role=tab]').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === store.tab));
  $('bMag').setAttribute('aria-pressed', store.mag); $('main').dataset.view = store.view; svg.setAttribute('aria-label', t('planT'));
  $('pInfos').hidden = store.tab !== 'infos'; $('pPatch').hidden = store.tab !== 'patch'; $('pCirc').hidden = store.tab !== 'circ';
  for (const [id, k] of Object.entries(INF)) $(id).value = F[k];
  drawContacts(); drawPhr(); drawRows(); drawCircs(); drawPlan(); inspect(); head();
}
$('views').onclick = e => { if (e.target.dataset.view) { store.view = e.target.dataset.view; all(); later(); } };
$('langs').onclick = e => { if (e.target.dataset.lang) { store.lang = e.target.dataset.lang; all(); later(); } };
document.querySelector('[role=tablist]').onclick = e => { if (e.target.dataset.tab) { store.tab = e.target.dataset.tab; all(); later(); } };
$('hName').onclick = () => { store.tab = 'infos'; if (store.view === 'plan') store.view = 'both'; all(); };
$('bUndo').onclick = () => jump(undo, redo); $('bRedo').onclick = () => jump(redo, undo);
addEventListener('keydown', e => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName)) { e.preventDefault(); e.shiftKey ? jump(redo, undo) : jump(undo, redo); } });
const planSize = new ResizeObserver(() => F && drawPlan()); planSize.observe($('stage'));
let tt; function toast(s) { const b = $('toast'); b.textContent = s; b.hidden = false; clearTimeout(tt); tt = setTimeout(() => b.hidden = true, 4000); }

/* ---------- Liste des fiches ---------- */
const dlg = $('dlg'); let dlgDo = {};
function ask(title, text, btns) {
  dlgDo = Object.fromEntries(btns.map((b, i) => ['b' + i, b[1]]));
  dlg.innerHTML = `<h2>${esc(title)}</h2><p>${esc(text)}</p><div class="acts">${btns.map((b, i) => `<button data-do="b${i}">${esc(b[0])}</button>`).join('')}</div>`;
  if (!dlg.open) dlg.showModal();
}
function listing() {
  dlgDo = {
    new:() => { dlg.close(); store.tab = 'infos'; const f = fresh(); store.list.unshift(f); setF(f); },
    open:() => { dlg.close(); $('file').click(); }, close:() => dlg.close(),
    go:f => { dlg.close(); setF(f); },
    dup:f => { const c = JSON.parse(JSON.stringify(f)); c.id = uid(); c.name = (f.name + ' ' + t('copy')).trim(); c.dirty = true; store.list.unshift(c); persist(); listing(); },
    del:f => ask(t('delQ')(nameOf(f)), t('delP'), [[t('delF'), () => { store.mem = pool([...store.mem, ...learn(f.rows)], (a, b) => a + b); store.list.splice(store.list.indexOf(f), 1); if (!store.list.length) store.list.push(fresh()); if (F === f) setF(store.list[0]); persist(); listing(); }], [t('cancel'), listing]])
  };
  dlg.innerHTML = `<h2>${esc(t('fiches'))}</h2>${store.list.map((f, i) => `<div class="li"><button data-do="go" data-i="${i}">${esc(nameOf(f))}<small>${f === F ? '●' : ''}</small></button><button data-do="dup" data-i="${i}">${esc(t('dup'))}</button><button data-do="del" data-i="${i}">${esc(t('delF'))}</button></div>`).join('')}<div class="acts"><button class="main" data-do="new">${esc(t('newF'))}</button><button data-do="open">${esc(t('openF'))}</button><button data-do="close" style="margin-left:auto">${esc(t('close'))}</button></div><p class="hint">Version ${VERSION}</p>`;
  if (!dlg.open) dlg.showModal();
}
dlg.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (b) dlgDo[b.dataset.do]?.(store.list[b.dataset.i]); });
$('bList').onclick = listing;
$('file').onchange = async e => {
  const file = e.target.files[0]; e.target.value = ''; if (!file) return;
  let f = null, mem = []; try { if (file.size < 5e6) { const o = JSON.parse(await file.text()); f = clean(o); if (Array.isArray(o.mem)) mem = cleanMem(o.mem); } } catch {}
  if (!f) return toast(t('bad'));
  f.dirty = false; store.mem = pool([...store.mem, ...mem], Math.max); adopt(f); later();
  const add = () => { store.list.unshift(f); setF(f); toast(t('opened')); }, old = store.list.find(x => x.id === f.id);
  if (!old) return add();
  ask(t('same')(nameOf(old)), t('sameP'), [[t('repl'), () => { dlg.close(); store.list[store.list.indexOf(old)] = f; setF(f); }], [t('both'), () => { dlg.close(); f.id = uid(); f.name = (f.name + ' ' + t('copy')).trim(); f.dirty = true; add(); }], [t('cancel'), () => dlg.close()]]);
};

/* ---------- Enregistrer et PDF ---------- */
let dl = null; const inClaude = !!window.claude?.use, dlReady = inClaude ? window.claude.use('downloads').then(d => dl = d, () => null) : null;
const fname = s => s.normalize('NFC').replace(/[^\p{L}\p{N} ._-]+/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 80) || 'Fiche';
const stamp = () => { const d = new Date(), p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}h${p(d.getMinutes())}`; };
const touch = matchMedia('(pointer:coarse)').matches;
async function give(filename, blob) { // vrai si le fichier est parti
  if (inClaude) { if (!dl) await dlReady; if (!dl) throw new Error('downloads'); await dl.save({filename, data:blob}); return true; }
  const file = new File([blob], filename, {type:blob.type});
  if (touch && navigator.canShare?.({files:[file]})) { await navigator.share({files:[file]}); return true; }
  const a = document.createElement('a'), u = URL.createObjectURL(blob); a.href = u; a.download = filename; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); return true;
}
const fileOf = {}; // fichier choisi pour chaque fiche, tant que la page est ouverte
$('bSave').onclick = async () => {
  document.activeElement?.blur?.(); const f = F, snap = JSON.stringify({...f, dirty:false}), body = JSON.stringify({...f, dirty:false, mem:exportMem()}, null, 1), base = fname(nameOf(f)), blob = new Blob([body], {type:'application/json'});
  try {
    if (!inClaude && window.showSaveFilePicker && !touch && self === top) {
      const h = fileOf[f.id] ||= await showSaveFilePicker({suggestedName:base + '.json', types:[{accept:{'application/json':['.json']}}]});
      const w = await h.createWritable(); await w.write(blob); await w.close();
    } else await give(`${base} ${stamp()}.json`, blob);
    if (JSON.stringify({...F, dirty:false}) === snap) F.dirty = false;
    persist(); head();
  } catch (err) { if (err?.name !== 'AbortError' && err?.code !== 'declined') { delete fileOf[f.id]; toast(t('fail')); } }
};
const CP = '€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ';
const pdfText = s => [...String(s).normalize('NFC').replace(/[\u202f\u2009]/g, ' ').replace(/−/g, '-')].map(c => c.charCodeAt(0) < 256 && c.length === 1 || CP.includes(c) ? c : (c.normalize('NFD')[0].charCodeAt(0) < 256 ? c.normalize('NFD')[0] : '?')).join('');
function makePdf() {
  const doc = new jspdf.jsPDF({unit:'mm', format:'a4', compress:true}), title = nameOf(F).toUpperCase(), PT = 72 / 25.4;
  doc.setProperties({title:`${t('title')} ${nameOf(F)}`});
  const put = (s, x, y, mm, style = 'normal', align = 'center', max) => { s = pdfText(s); doc.setFont('helvetica', style); doc.setFontSize(mm * PT); if (max) { const w = doc.getTextWidth(s); if (w > max) doc.setFontSize(mm * PT * max / w); } doc.text(s, x, y, {align}); };
  // une ligne par contact, mail et téléphone en liens
  const CT = F.contacts.filter(c => CF.some(k => c[k].trim())).map(c => {
    const role = c.role === 'autre' ? c.title.trim() : t('roles')[c.role], mail = c.mail.trim(), tel = c.tel.trim(), out = [];
    let d = tel.replace(/\(0\)/, '').replace(/[^\d+]/g, ''); if (/^0[1-9]\d{8}$/.test(d)) d = '+33' + d.slice(1); else if (d.startsWith('00')) d = '+' + d.slice(2);
    const lead = [role, c.name.trim()].filter(Boolean).join(store.lang === 'en' ? ': ' : ' : '); if (lead) out.push({s:lead});
    if (mail) out.push({s:mail, url:/^[^\s@]+@[^\s@]+$/.test(mail) ? 'mailto:' + mail : ''});
    if (tel) out.push({s:tel, url:d.length > 5 ? 'tel:' + d : ''});
    return out;
  });
  const contacts = (x, w, y0, step, mm) => CT.forEach((parts, i) => {
    const y = y0 + i * step, gap = 4; doc.setFont('helvetica', 'normal'); doc.setFontSize(mm * PT);
    const wide = () => parts.reduce((a, p) => a + doc.getTextWidth(pdfText(p.s)), gap * (parts.length - 1)); let z = mm; const full = wide(); if (full > w) { z = mm * w / full; doc.setFontSize(z * PT); }
    let X = x - wide() / 2;
    for (const p of parts) {
      const q = pdfText(p.s), l = doc.getTextWidth(q); doc.setTextColor(p.url ? '#0b57d0' : '#111111'); doc.text(q, X, y);
      if (p.url) { doc.setDrawColor('#0b57d0'); doc.setLineWidth(.2); doc.line(X, y + .7, X + l, y + .7); doc.link(X, y - z, l, z * 1.4, {url:p.url}); }
      X += l + gap;
    }
    doc.setTextColor('#111111'); doc.setDrawColor('#111111');
  });
  const foot = Math.max(0, CT.length - 1) * 5.8, contact = () => contacts(105, 184, 287 - foot, 5.8, 4);
  put(t('title'), 105, 22, 7, 'bold'); put(title, 105, 32, 7, 'bolditalic', 'center', 180);
  let y = 45; const L = store.lang === 'en' ? 'En' : 'Fr', thanks = F['thanks' + L].trim(), keep = thanks ? 9 : 0, info = [F['hello' + L], (L === 'En' && F.infoEn.trim() ? F.infoEn : F.infoFr.trim() ? F.infoFr : F.infoEn).trimEnd(), phrase(F, 'ret' + L), phrase(F, 'side' + L)].filter(x => x.trim()).join('\n');
  if (info.trim()) { doc.setFont('helvetica', 'normal'); doc.setFontSize(4.1 * PT); for (const l of doc.splitTextToSize(pdfText(info), 180)) { if (y > 276 - foot) { doc.addPage('a4', 'portrait'); y = 20; } put(l, 15, y, 4.1, 'normal', 'left'); y += 6; } y += 5; }
  // patch
  const rows = F.rows.slice(); const vide = r => !['instru','mic','pied'].some(k => r[k].trim());
  while (rows.length && vide(rows[rows.length - 1])) rows.pop();
  const cw = [13, 67, 60, 40], cx = cw.map((_, i) => 15 + cw.slice(0, i).reduce((a, b) => a + b, 0)), hd = ['', t('instru'), t('mic'), t('stand')].map(s => s.toUpperCase());
  let i = 0, first = true;
  const line = (cells, head, h, mm = 3.8) => { doc.setDrawColor('#111111'); doc.setLineWidth(.2); cells.forEach((s, j) => { if (head && j) doc.setFillColor('#d0d0d0'); doc.rect(cx[j], y, cw[j], h, head && j ? 'FD' : 'S'); if (s) put(s, cx[j] + cw[j] / 2, y + h / 2 + mm * .355, mm, head ? 'bold' : 'normal', 'center', cw[j] - 2); }); y += h; };
  const cells = i => [String(i + 1), ...['instru','mic','pied'].map(k => rows[i][k].trim())];
  const stage = (X, Y, S) => {
    doc.setLineJoin('round'); doc.setDrawColor('#111111'); doc.setLineWidth(.5 * Math.sqrt(S)); doc.rect(X, Y, W * S, H * S, 'S');
    for (const k of order(F)) for (const s of shapes(F, k)) {
      doc.setLineWidth(.35 * S);
      if (s.t === 'poly') { doc.setFillColor(s.fill); doc.lines(s.pts.slice(1).map((p, j) => [(p[0] - s.pts[j][0]) * S, (p[1] - s.pts[j][1]) * S]), X + s.pts[0][0] * S, Y + s.pts[0][1] * S, [1, 1], 'FD', true); }
      else if (s.t === 'circ') { doc.setFillColor(s.fill); doc.circle(X + s.x * S, Y + s.y * S, s.r * S, 'FD'); }
      else { doc.setFont('helvetica', 'bold'); doc.setFontSize(s.size * S * PT); doc.setTextColor(s.fill); const q = pdfText(s.s), a = s.r * Math.PI / 180, hw = doc.getTextWidth(q) / 2, b = s.size * S * .36; doc.text(q, X + s.x * S - hw * Math.cos(a) - b * Math.sin(a), Y + s.y * S - hw * Math.sin(a) + b * Math.cos(a), {angle:-s.r}); }
    }
    doc.setTextColor('#111111');
  };
  if (F.onePage) { // tout sur une page : patch, plan, merci, contacts
    const n = rows.length ? rows.length + 1 : 0, head = n ? 9 : 0, room = 287 - foot - (thanks ? 16 : 8) - 5 - y - head - 10; // place pour le tableau et le plan
    let S = 180 / W, h = 0; const ok = doc.getNumberOfPages() === 1;
    if (n) { h = Math.min(7.4, (room - H * S) / n); if (h < 4.8) { h = 4.5; S = Math.min(S, (room - n * h) / H); } } else S = Math.min(S, room / H);
    if (ok && S >= .5) {
      if (n) { put(`${t('patchT')} ${title}`, 105, y + 3, 5, 'bold', 'center', 180); y += 9; const mm = 3.8 * Math.min(1, h / 5.4); line(hd, true, h, mm); for (let j = 0; j < rows.length; j++) line(cells(j), false, h, mm); }
      put(`${t('planT')} ${title}`, 105, y + 7.5, 5, 'bold', 'center', 180); y += 10;
      stage(105 - W * S / 2, y, S); y += H * S + 5; put(t('front'), 105, y, 3.8, 'bold');
      if (thanks) put(thanks, 105, y + 8, 5, 'bold', 'center', 180);
      contact(); return doc;
    }
    doc.tooLong = true;
  }
  while (i < rows.length) {
    if (!first || y > 240 - foot - keep) { contact(); doc.addPage('a4', 'portrait'); y = 20; }
    put(`${t('patchT')} ${title}` + (first ? '' : ` (${t('suite')})`), 105, y + 3, 5, 'bold', 'center', 180); y += 9;
    const room = 279 - foot - keep - y, left = rows.length - i, h = Math.max(5.4, Math.min(7.4, room / (left + 1))), n = Math.min(left, Math.floor(room / h + .001) - 1);
    line(hd, true, h); for (let j = 0; j < n; j++, i++) line(cells(i), false, h);
    first = false;
  }
  if (thanks) { if (y > 276 - foot) { contact(); doc.addPage('a4', 'portrait'); y = 20; } put(thanks, 105, y + 9, 5, 'bold', 'center', 180); }
  contact();
  // plan
  doc.addPage('a4', 'landscape'); put(`${t('planT')} ${title}`, 148.5, 13, 5.6, 'bold', 'center', 270);
  stage(10, 19, 1); put(t('front'), 148.5, 190, 4.6, 'bold');
  { const n = CT.length, st = n > 1 ? Math.min(5, 9.5 / (n - 1)) : 0; contacts(148.5, 270, n > 1 ? 196.5 : 200, st, n > 1 ? Math.min(3.8, st * .8) : 4); }
  return doc;
}
/* ---------- Aperçu : le vrai PDF, dessiné par pdf.js ---------- */
const pv = $('pv'), pages = $('pvPages'); let pvRun = 0, pvBlob = null, zoom = 1, libP = null;
const pdfLib = () => libP ||= new Promise((ok, ko) => {
  const s = document.createElement('script'); s.src = 'pdf.min.js';
  s.onload = () => { pdfjsLib.GlobalWorkerOptions.workerSrc = 'pdf.worker.min.js'; ok(pdfjsLib); };
  s.onerror = () => { libP = null; s.remove(); ko(new Error('pdf.js')); };
  document.head.append(s);
});
const pvNote = s => { $('pvNote').textContent = s; $('pvNote').hidden = !s; };
async function preview() {
  const run = ++pvRun; pvBlob = null; $('pvGo').disabled = true; pvNote(t('wait'));
  document.querySelectorAll('#pvLangs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === store.lang));
  document.querySelectorAll('#pvMode button').forEach(b => b.setAttribute('aria-pressed', (b.dataset.one === '1') === F.onePage));
  let blob, long; try { const d = makePdf(); long = d.tooLong; blob = d.output('blob'); } catch (e) { console.error(e); pages.replaceChildren(); return pvNote(t('pdfKo')); }
  pvBlob = blob; $('pvGo').disabled = false;
  const note = [long && t('long'), store.lang === 'en' && !F.infoEn.trim() && F.infoFr.trim() && t('noEn')].filter(Boolean).join(' ');
  let doc; try {
    const lib = await pdfLib(); doc = await lib.getDocument({data:new Uint8Array(await blob.arrayBuffer()), isEvalSupported:false}).promise;
    const out = [];
    for (let i = 1; i <= doc.numPages; i++) {
      const p = await doc.getPage(i), v1 = p.getViewport({scale:1}), px = Math.min(2400, Math.max(1600, pages.clientWidth * (devicePixelRatio || 1) * 1.5)), v = p.getViewport({scale:px / Math.max(v1.width, v1.height * .75)});
      const c = document.createElement('canvas'); c.width = Math.round(v.width); c.height = Math.round(v.height); c.setAttribute('role', 'img'); c.setAttribute('aria-label', `${t('page')} ${i}`);
      await p.render({canvasContext:c.getContext('2d'), viewport:v}).promise;
      if (run !== pvRun) return;
      out.push(c);
    }
    pages.replaceChildren(...out); pvNote(note);
  } catch (e) { console.error(e); if (run === pvRun) { pages.replaceChildren(); pvNote(t('noPv')); } }
  finally { doc?.destroy(); }
}
const box = $('pvBox');
function setZoom(z, cx = box.clientWidth / 2, cy = box.clientHeight / 2) { // garde sous les doigts le même point de la page
  z = Math.min(5, Math.max(1, z)); const k = z / zoom, x = (box.scrollLeft + cx) * k - cx, y = (box.scrollTop + cy) * k - cy;
  zoom = z; pages.style.width = z * 100 + '%'; box.scrollLeft = x; box.scrollTop = y;
}
let pinch = null; const two = e => { const [a, b] = e.touches, r = box.getBoundingClientRect(); return {d:Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), x:(a.clientX + b.clientX) / 2 - r.left, y:(a.clientY + b.clientY) / 2 - r.top}; };
box.addEventListener('touchstart', e => { if (e.touches.length === 2) { e.preventDefault(); pinch = {...two(e), z:zoom}; } else pinch = null; }, {passive:false});
box.addEventListener('touchmove', e => { if (!pinch || e.touches.length !== 2) return; e.preventDefault(); const n = two(e); box.scrollLeft += pinch.x - n.x; box.scrollTop += pinch.y - n.y; pinch.x = n.x; pinch.y = n.y; setZoom(pinch.z * n.d / Math.max(1, pinch.d), n.x, n.y); }, {passive:false});
for (const n of ['touchend', 'touchcancel']) box.addEventListener(n, e => { if (e.touches.length < 2) pinch = null; });
$('pvIn').onclick = () => setZoom(zoom * 1.4); $('pvOut').onclick = () => setZoom(zoom / 1.4);
$('bPdf').onclick = () => { document.activeElement?.blur?.(); pages.replaceChildren(); pv.showModal(); zoom = 1; pages.style.width = '100%'; box.scrollTop = 0; preview(); };
$('pvLangs').onclick = e => { const l = e.target.dataset.lang; if (!l || l === store.lang) return; store.lang = l; all(); later(); preview(); };
$('pvMode').onclick = e => { const o = e.target.dataset.one; if (!o || (o === '1') === F.onePage) return; mark(); F.onePage = o === '1'; head(); later(); preview(); };
$('pvClose').onclick = () => pv.close();
pv.addEventListener('close', () => { pvRun++; pvBlob = null; pages.replaceChildren(); });
$('pvGo').onclick = async () => {
  if (!pvBlob) return;
  try { await give(`${fname(`${store.lang === 'en' ? 'Tech rider' : 'FT SON'} ${nameOf(F)}`)}.pdf`, pvBlob); } catch (e) { if (e?.name !== 'AbortError' && e?.code !== 'declined') pvNote(t('fail')); }
};

/* ---------- Départ ---------- */
let raw = null; try { raw = JSON.parse(localStorage.getItem(KEY)); } catch {}
load(raw); persist(); all();
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({store}));
hot?.ready?.(d => { if (d?.store && !canStore) { load(d.store); all(); } });
navigator.storage?.persist?.().catch(() => {});
if (self === top && !window.claude && location.protocol === 'https:' && 'serviceWorker' in navigator && document.querySelector('link[rel=manifest]')) navigator.serviceWorker.register('sw.js').catch(() => {});
}
