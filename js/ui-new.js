/* ---------------- NAVIGATION, ROUTER & SEARCH (Phase 2) ---------------- */
const NAV_CLUSTERS = [
  /* The one nav the World Table, the Codex and the Ledger share (the five
     words of 18 October 2026, after the Table's of 17 October and the
     Codex's): Home, the house, Practise and Library, in that order, then a
     quiet More. A cluster HOLDS every tab it owns, so the lit word is right
     wherever you stand (tools/check.mjs requires every tab in one), and a tap
     lands on the cluster's first tab, its root, never on a remembered
     sub-screen. Home is the four levels and a level's page; the house's word
     is the house's own drinks, every #/menu address; Practise is the one
     deck picker, every round, the drills and the level tests; Library is
     reading only; More is the record, the tools, the data and settings. The
     second word is drawn as the current house's name (houseTabWord); this
     literal, the shipped pack's own name, is what it reads before a house
     loads. */
  ['home', 'Home', ['home','level']],
  ['brennans', 'Brennan’s', ['menu']],
  ['casks', 'Whisky & Brandy', ['casks']],
  ['practise', 'Practise', ['flashcards','quiz','practice','riffs']],
  ['library', 'Library', ['library','families','shots','na','ontap','coffee','prep','producers','service','notes','videos']],
  ['more', 'More', ['mine','record','tools']],
];
const TAB_LABEL = {};
const TAB_CLUSTER = {};
NAV_CLUSTERS.forEach(([ck,,tabs]) => tabs.forEach(t => TAB_CLUSTER[t] = ck));

function clusterOf(tab){
  /* a level test is sat from Practise, and lights it */
  if(tab === 'level' && typeof state !== 'undefined' && state.lt) return 'practise';
  return TAB_CLUSTER[tab] || 'home';
}
/* The house's word: the current house's name, read at every draw, else the
   cluster's own literal (before a house loads, or with no engine at all). */
function houseTabWord(){
  const row = NAV_CLUSTERS.find(([ck]) => ck === 'brennans');
  let name = '';
  try {
    const h = typeof hsCurrent === 'function' ? hsCurrent() : null;
    name = h && typeof h.name === 'string' ? h.name.trim() : '';
  } catch(e){ name = ''; }
  return name || (row ? row[1] : '');
}

/* No pictograms in the navigation. The bottom bar used to draw a book, a
   glass and a magnifier over its words; that is the mainstream tab-bar
   idiom, not this wing’s, whose vocabulary is the ticket, the brass rule
   and small caps. The Ledger’s line art is content (the technique plates,
   the glass mark on a ticket), never chrome, and the sibling wings are
   word-only, so the word is the button. */

function renderNav(){
  if(!Object.keys(TAB_LABEL).length) TABS.forEach(([k,l]) => TAB_LABEL[k] = l);
  const activeCluster = clusterOf(state.tab);
  /* the due count on Practise: a figure for the eye and a word for a
     screen reader, absent at zero; one function gives it, the level page's
     row and the root's line (dueToday, js/ui-nav.js) */
  let due = 0;
  try { due = typeof dueToday === 'function' ? dueToday().deck.length : 0; } catch(e){ due = 0; }
  const pill = due ? ' <span class="font-tix nav-pill">'+due+'<span class="sr-only"> due</span></span>' : '';
  /* the house's word is its name, escaped, read again at every draw */
  const word = (ck, label) => (ck === 'brennans' ? esc(houseTabWord()) : label) + (ck === 'practise' ? pill : '');
  /* More is the quiet control after the four tabs: muted, set apart by a
     rule, lit only while a More screen shows (design 2.1) */
  const clusterRow = NAV_CLUSTERS.map(([ck,label]) =>
    '<button class="cl-btn'+(ck==='more'?' cl-more':'')+(activeCluster===ck?' active':'')+'"'+(activeCluster===ck?' aria-current="page"':'')+' data-cluster="'+ck+'">'+word(ck, label)+'</button>').join('');
  /* no sub-row: a cluster's own page carries its doors */
  document.getElementById('tabs').innerHTML = '<div class="clusters">'+clusterRow+'</div>';

  const b = document.getElementById('bnav');
  if(b) b.innerHTML = NAV_CLUSTERS.map(([ck,label]) =>
      '<button class="bnav-btn'+(ck==='more'?' bnav-more':'')+(activeCluster===ck?' active':'')+'"'+(activeCluster===ck?' aria-current="page"':'')+' data-cluster="'+ck+'"><span>'+word(ck, label)+'</span></button>'
    ).join('');

  const sh = document.getElementById('sheet');
  if(sh){ sh.innerHTML=''; sh.classList.remove('open'); }
}

/* ---- hash router ---- */
function slugify(s){ return String(s).toLowerCase().replace(/&/g,'and').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,''); }

const ROUTE_SOURCES = {
  menu:      { arr: () => progress.bar || [], name: x => x.name },
  level:     { arr: () => LEVELS,     name: x => x.name },
  library:   { arr: () => COCKTAILS,  name: x => x.name },
  shots:     { arr: () => SHOTS,      name: x => x.name },
  na:        { arr: () => NA_DRINKS,  name: x => x.name },
  prep:      { arr: () => PREPS,      name: x => x.name },
  producers: { arr: () => PRODUCERS,  name: x => x.name },
  notes:     { arr: () => STUDY,      name: x => x.title },
  service:   { arr: () => SERVICE_STUDY, name: x => x.key },
  ontap:     { arr: () => ONTAP_STUDY,   name: x => x.key },
  coffee:    { arr: () => COFFEE_STUDY,  name: x => x.key },
};

function findBySlug(tab, slug){
  const src = ROUTE_SOURCES[tab]; if(!src) return -1;
  return src.arr().findIndex(x => slugify(src.name(x)) === slug);
}

/* Tabs that have been renamed since a link was shared. A bookmarked
   #/mybar/<slug> must still open the drink and heal itself to the new form:
   without this it fails silently and syncRoute immediately rewrites the hash,
   erasing the evidence that the link ever pointed anywhere. Two lines, and it
   costs nothing to leave here forever. */
const TAB_WAS = { mybar: 'menu' };

/* A SECTION that changed tabs, not a tab that changed name, which is why
   TAB_WAS above cannot carry it: '#/service/beer' names a tab that still
   exists, so parts[0] resolves and only the slug moved. findBySlug would
   return -1 in silence, renderService would fall back to its first section,
   which is now Wine, and syncRoute would rewrite the hash on the first paint
   so the evidence is gone before the reader can report it. Keyed 'tab/slug',
   applied before the tab is validated, and it costs nothing to leave here
   forever. */
const ROUTE_WAS = { 'service/beer': ['ontap', 'pour'] };


function applyRoute(hashArg){
  const hash = typeof hashArg === 'string' ? hashArg : location.hash;
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  if(!parts.length) return false;
  /* the four tabs' own addresses (js/ui-nav.js): the deck picker, a deck and
     its run, the Quizzes root and a round, a practice or tools view, a level
     test, a section of the menu, the Library's scope */
  if(typeof applyNavRoute === 'function' && applyNavRoute([TAB_WAS[parts[0]] || parts[0]].concat(parts.slice(1)))) return true;
  let tab = TAB_WAS[parts[0]] || parts[0], slug = parts[1];
  const moved = ROUTE_WAS[tab + '/' + slug];
  if(moved){ tab = moved[0]; slug = moved[1]; }
  if(!TABS.some(([k]) => k===tab)) return false;
  state.tab = tab;
  const i = slug !== undefined ? findBySlug(tab, slug) : -1;
  if(i >= 0){
    if(tab==='level'){ state.level.n = LEVELS[i].n; state.lt = null; if(typeof setChosenLevel === 'function') setChosenLevel(LEVELS[i].n); }
    /* an item opened from the list keeps the list's filters, so Back finds
       the list as it was left; one the filters hide opens on every level */
    else if(tab==='library'){
      const lv = Number(state.lib.level) || 0;
      const shown = typeof libList === 'function' && libList().some(function(x){ return x.i === i; });
      if(shown) state.lib.open = i;
      else state.lib = { q:'', fam:'All', tier:'All', open:i, level: lv && levelOf(COCKTAILS[i].name) === lv ? lv : null };
    }
    else if(tab==='shots')   Object.assign(state.shots, { view:'board', cat:'All', open:i, drill:false });
    else if(tab==='na')      Object.assign(state.na, { view:'list', cat:'All', open:i, drill:false });
    else if(tab==='prep')    Object.assign(state.prep, { cat: PREPS[i].cat, open:i });
    else if(tab==='producers') Object.assign(state.prod, { cat:'All', open:i });
    else if(tab==='notes'){  state.noteOpen = STUDY[i].title; state.noteJump = true; }
    else if(tab==='service') Object.assign(state.svc, { dom: SERVICE_STUDY[i].key, rowOpen:null, refOpen:null });
    else if(tab==='ontap') Object.assign(state.ontap, { sec: ONTAP_STUDY[i].key, rowOpen:null, refOpen:null });
    else if(tab==='coffee') Object.assign(state.coffee, { sec: COFFEE_STUDY[i].key, rowOpen:null, refOpen:null });
    /* while the study view shows, a drink's address opens its study card,
       not the editor (js/house-study.js); else today's Build pane */
    else if(tab==='menu' && typeof houseStudyRoute === 'function' && houseStudyRoute((progress.bar||[])[i])){}
    else if(tab==='menu'){ state.menu.open = (progress.bar||[])[i] ? progress.bar[i].id : null;
                           state.menu.view = 'menu'; state.menu.pane = 'build'; }
  } else {
    /* slugless or unresolved slug: clear the tab’s open item so syncRoute
       doesn’t resurrect a previously-open drink into the shared URL */
    if(tab==='level' && slug === undefined){ state.lt = null; state.level.n = typeof chosenLevel === 'function' ? chosenLevel() : firstUnmetLevel(); }
    /* the Library's own address is the chosen level's shelf unless it says /all */
    if(tab==='library'){ state.lib.open = null; if(!state.lib.level && typeof chosenLevel === 'function') state.lib.level = chosenLevel(); }
    else if(tab==='shots')   Object.assign(state.shots, { open:null, drill:false });
    else if(tab==='na')      Object.assign(state.na, { open:null, drill:false });
    else if(tab==='prep')    state.prep.open = null;
    else if(tab==='producers') state.prod.open = null;
    /* the accordions that are not STUDY entries: a search hit for a
       glossary term used to open Notes with the target collapsed at the bottom */
    else if(tab==='notes' && (slug==='glossary' || slug==='plates' || slug==='garnish')){ state.noteOpen = '__'+slug; state.noteJump = true; }
    /* the menu's own address closes a study card (js/house-study.js) */
    else if(tab==='menu' && typeof houseStudyRoute === 'function') houseStudyRoute(null);
  }
  return true;
}

/* The address of the screen showing (js/ui-nav.js routeNow), and below it
   the reading tabs' own address, which routeNow asks for. */
function currentRoute(){
  return typeof routeNow === 'function' ? routeNow().hash : legacyRoute();
}
function legacyRoute(){
  const t = state.tab;
  let slug = null;
  if(t==='level' && state.level.n) slug = slugify(levelInfo(state.level.n).name);
  else if(t==='library' && state.lib.open!=null && COCKTAILS[state.lib.open]) slug = slugify(COCKTAILS[state.lib.open].name);
  else if(t==='shots' && state.shots.open!=null && SHOTS[state.shots.open]) slug = slugify(SHOTS[state.shots.open].name);
  else if(t==='na' && state.na.open!=null && NA_DRINKS[state.na.open]) slug = slugify(NA_DRINKS[state.na.open].name);
  else if(t==='prep' && state.prep.open!=null && PREPS[state.prep.open]) slug = slugify(PREPS[state.prep.open].name);
  else if(t==='producers' && state.prod.open!=null && PRODUCERS[state.prod.open]) slug = slugify(PRODUCERS[state.prod.open].name);
  else if(t==='notes' && state.noteOpen === '__garnish') slug = 'garnish';
  else if(t==='notes' && state.noteOpen && state.noteOpen !== '__glossary' && state.noteOpen !== '__plates') slug = slugify(state.noteOpen);
  else if(t==='service' && state.svc.dom) slug = slugify(state.svc.dom);
  else if(t==='ontap' && state.ontap.sec) slug = slugify(state.ontap.sec);
  else if(t==='coffee' && state.coffee.sec) slug = slugify(state.coffee.sec);
  else if(t==='menu' && typeof houseStudyRouteSlug === 'function' && houseStudyOn()) slug = houseStudyRouteSlug();
  else if(t==='menu' && state.menu.open && state.menu.view === 'menu'){
    const b = (progress.bar||[]).find(x => x.id === state.menu.open);
    if(b) slug = slugify(b.name);
  }
  return '#/' + t + (slug ? '/' + slug : '');
}

/* Every screen change pushes one entry and every change within a screen
   replaces it (js/ui-nav.js navSync); kind is 'push', 'replace' or 'none'
   (a pop: the address is already right), and undefined lets the screen's
   key decide. */
function syncRoute(kind){
  if(typeof navSync === 'function') return navSync(kind);
  const h = currentRoute();
  if(location.hash !== h) history.replaceState(history.state, '', h);
}

/* ---- global search ---- */
let SEARCH_INDEX = null;
function buildSearchIndex(){
  const ix = [];
  if(typeof methodStudySearchEntries === 'function') ix.push(...methodStudySearchEntries());
  if(typeof fallSearchEntries === 'function') ix.push(...fallSearchEntries());
  if(typeof barCompassSearchEntries === 'function') ix.push(...barCompassSearchEntries());
  if(typeof brewSearchEntries === 'function') ix.push(...brewSearchEntries());
  if(typeof backbarSearchEntries === 'function') ix.push(...backbarSearchEntries());
  if(typeof caskSearchEntries === 'function') ix.push(...caskSearchEntries());
  if(typeof caskStyleSearchEntries === 'function') ix.push(...caskStyleSearchEntries());
  if(typeof caskHouseSearchEntries === 'function') ix.push(...caskHouseSearchEntries());
  /* the book by its name: a book is never numbered where a reader sees it */
  COCKTAILS.forEach(c => ix.push({ t:c.name, s:c.family+' · '+c.spirit+' · '+bookName(c.tier),
    body:(c.spec.join(' ')+' '+c.method+' '+c.garnish).toLowerCase(), h:'#/library/'+slugify(c.name) }));
  /* NOT the card key, though it is byte-identical to one: this is the
     subtitle under a search result. Grep for the string and you find both;
     changing this one is harmless and changing the other is not. */
  (progress.bar||[]).forEach(b => ix.push({ t:b.name, s:srcLabel('My Bar')+' · '+(b.family||''),
    body:((b.spec||[]).join(' ')+' '+(b.method||'')+' '+(b.note||'')).toLowerCase(), h:'#/menu/'+slugify(b.name) }));
  SHOTS.forEach(s => ix.push({ t:s.name, s:'Shot · '+s.cat,
    body:(s.spec||[]).join(' ').toLowerCase(), h:'#/shots/'+slugify(s.name) }));
  NA_DRINKS.forEach(d => ix.push({ t:d.name, s:'Zero proof · '+d.cat,
    body:(d.spec||[]).join(' ').toLowerCase(), h:'#/na/'+slugify(d.name) }));
  PREPS.forEach(p => ix.push({ t:p.name, s:'Prep · '+p.cat,
    body:(p.steps||[]).join(' ').toLowerCase(), h:'#/prep/'+slugify(p.name) }));
  PRODUCERS.forEach(p => ix.push({ t:p.name, s:'Producer · '+p.where,
    body:(p.cat+' '+(p.bar||'')).toLowerCase(), h:'#/producers/'+slugify(p.name) }));
  STUDY.forEach(n => ix.push({ t:n.title, s:'Study note', body:'', h:'#/notes/'+slugify(n.title) }));
  if(typeof GLOSSARY !== 'undefined') GLOSSARY.forEach(g =>
    ix.push({ t:g.term, s:'Glossary', body:g.def.toLowerCase(), h:'#/notes' }));
  PLATES.forEach(p => ix.push({ t:p.title.replace(/^Plate [IVX]+ · /,''), s:'Technique plate',
    body:p.caption.toLowerCase(), h:'#/notes' }));
  if(typeof SERVICE_REF !== 'undefined') SERVICE_REF.forEach(x =>
    ix.push({ t:x.name, s:x.cat, body:(x.note+' '+x.facts.map(f=>f.join(' ')).join(' ')).toLowerCase(),
      h:'#/service/'+slugify(x.dom) }));
  if(typeof SERVICE_STUDY !== 'undefined') SERVICE_STUDY.forEach(sec => sec.rows.forEach(r =>
    ix.push({ t:r[0], s:sec.title, body:r[1].toLowerCase(), h:'#/service/'+slugify(sec.key) })));
  if(typeof ONTAP_REF !== 'undefined') ONTAP_REF.forEach(x =>
    ix.push({ t:x.name, s:x.cat, body:(x.note+' '+x.facts.map(f=>f.join(' ')).join(' ')).toLowerCase(),
      h:'#/ontap/'+slugify(x.dom) }));
  if(typeof ONTAP_STUDY !== 'undefined') ONTAP_STUDY.forEach(sec => sec.rows.forEach(r =>
    ix.push({ t:r[0], s:sec.title, body:r[1].toLowerCase(), h:'#/ontap/'+slugify(sec.key) })));
  if(typeof COFFEE_REF !== 'undefined') COFFEE_REF.forEach(x =>
    ix.push({ t:x.name, s:x.cat, body:(x.note+' '+x.facts.map(f=>f.join(' ')).join(' ')).toLowerCase(),
      h:'#/coffee/'+slugify(x.dom) }));
  if(typeof COFFEE_STUDY !== 'undefined') COFFEE_STUDY.forEach(sec => sec.rows.forEach(r =>
    ix.push({ t:r[0], s:sec.title, body:r[1].toLowerCase(), h:'#/coffee/'+slugify(sec.key) })));
  return ix;
}

const search = { open:false, q:'', sel:0 };

/* The corpus spells its apostrophes typographically; a query typed on a
   phone keyboard does not. Fold both to the straight form before matching. */
function foldQuote(s){ return s.replace(/[\u2018\u2019]/g, "'"); }
function searchResults(q){
  q = foldQuote(q.trim().toLowerCase());
  if(!q) return [];
  if(!SEARCH_INDEX) SEARCH_INDEX = buildSearchIndex();
  return SEARCH_INDEX
    .map(e => {
      const tl = foldQuote(e.t.toLowerCase());
      let score = tl.startsWith(q) ? 0 : tl.includes(q) ? 1 : foldQuote(e.body).includes(q) ? 2 : -1;
      return { e, score };
    })
    .filter(r => r.score >= 0)
    .sort((a,b) => a.score-b.score || a.e.t.localeCompare(b.e.t))
    .slice(0, 24)
    .map(r => r.e);
}

function renderSearch(){
  const ol = document.getElementById('search-ol');
  if(!ol) return;
  if(!search.open){ ol.innerHTML=''; ol.classList.remove('open'); return; }
  if(!ol.classList.contains('open')){
    /* build the shell once per open — the input element must survive
       keystrokes or the caret snaps to the end while editing mid-string */
    ol.innerHTML = '<div class="search-back" data-search-close="1"></div>'
      + '<div class="search-panel" role="dialog" aria-modal="true" aria-label="Search the ledger">'
      + '<input id="search-in" class="input" type="text" aria-label="Search the ledger" placeholder="Search the ledger — drinks, preps, producers, notes…" autocomplete="off">'
      + '<div class="search-results" id="search-results"></div></div>';
    ol.classList.add('open');
    const inp = document.getElementById('search-in');
    inp.value = search.q;
    inp.addEventListener('input', e => { search.q = e.target.value; search.sel = 0; renderSearchResults(); });
    inp.focus();
  }
  renderSearchResults();
}

function renderSearchResults(){
  const box = document.getElementById('search-results');
  if(!box) return;
  const results = searchResults(search.q);
  if(search.sel >= results.length) search.sel = Math.max(0, results.length-1);
  const rows = results.map((e,i) =>
    '<button class="search-row'+(i===search.sel?' sel':'')+'" data-hash="'+e.h+'">'
    + '<span class="bold">'+esc(e.t)+'</span><span class="tiny dim push">'+esc(e.s)+'</span></button>').join('');
  box.innerHTML = search.q
    ? (rows || '<div class="p3 small dim tc">Nothing on the ledger matches.</div>')
    : '<div class="p3 small dim tc">Type to search all '+SEARCH_INDEX.length+' entries · ↑↓ to move · Enter to open</div>';
  const sel = box.querySelector('.search-row.sel');
  if(sel) sel.scrollIntoView({ block:'nearest' });
}

function openSearch(){
  /* remember where the keyboard was — Escape should land the reader back on
     the control that summoned the dialog, not at the top of the document */
  search.returnTo = document.activeElement;
  search.open = true; search.q = ''; search.sel = 0;
  if(!SEARCH_INDEX) SEARCH_INDEX = buildSearchIndex();
  renderSearch();
}
function closeSearch(){
  search.open = false; renderSearch();
  try{ if(search.returnTo && search.returnTo.focus) search.returnTo.focus(); }catch(e){}
  search.returnTo = null;
}
/* A link inside the app is a push through the router, never an assignment
   to location.hash, which would make an entry the history model did not
   write (design 2.3). */
function gotoHash(h){
  closeSearch();
  if(applyRoute(h)) render();
}

/* ---------------- BEHIND THE STICK: the rest of the job ---------------- */

function serviceTicketHTML(x){
  return '<div class="ticket"><div class="ticket-inner">'
    + '<div class="tc"><div class="tix-label">'+esc(x.cat)+'</div>'
    + '<div class="tix-name">'+esc(x.name.toUpperCase())+'</div></div>'
    + '<div class="tix-rule"></div>'
    + x.facts.map(f => '<div><span class="tix-label">'+esc(f[0])+' </span>'+esc(f[1])+'</div>').join('')
    + '<div class="tix-rule"></div><div class="tix-note">'+esc(x.note)+'</div></div></div>';
}

/* A blind fact ticket is the best beer drill this app can offer: read 4.5 to
   5.6 per cent, a weizen vase, 45 to 50F, banana and clove from the yeast,
   and call it a hefeweizen. serviceTicketHTML cannot do it because it always
   prints the name, so this is that function with a hideName arm. */
/* A blind card must not give its own name away in its facts ("Pilsner
   flute", "a 12 oz latte"): each word of the name four letters and longer
   is masked where a fact repeats it, whole words only, any case. */
function maskName(text, name){
  const L = 'A-Za-zÀ-ɏ';
  const words = String(name).split(new RegExp('[^'+L+']+')).filter(w => w.length >= 4);
  if(!words.length) return esc(text);
  const re = new RegExp('(^|[^'+L+'])('+words.join('|')+')(?=$|[^'+L+'])', 'gi');
  const MASK = '<span aria-hidden="true">…</span><span class="sr-only">the name</span>';
  let out = '', last = 0, m;
  while((m = re.exec(text))){
    const at = m.index + m[1].length;
    out += esc(text.slice(last, at)) + MASK;
    last = at + m[2].length;
    re.lastIndex = last;
  }
  return out + esc(text.slice(last));
}
function tapTicketHTML(x, hideName){
  return '<div class="ticket"><div class="ticket-inner">'
    + '<div class="tc"><div class="tix-label">'+esc(x.cat)+'</div>'
    + '<div class="tix-name">'+(hideName ? '?' : esc(x.name.toUpperCase()))+'</div></div>'
    + '<div class="tix-rule"></div>'
    + x.facts.map(f => '<div><span class="tix-label">'+esc(f[0])+' </span>'+(hideName ? maskName(f[1], x.name) : esc(f[1]))+'</div>').join('')
    + (hideName ? '' : '<div class="tix-rule"></div><div class="tix-note">'+esc(x.note)+'</div>')
    + '</div></div>';
}

/* ---------------- ON TAP: beer, cider, sake and the wall ---------------- */
/* renderService with two identifiers swapped, and deliberately so. The two
   arrays share a shape, so one renderer pattern, one search-index pattern and
   one check in tools/check.mjs cover both, and serviceTicketHTML is reused
   rather than forked, which is how the two tabs would otherwise drift apart.
   ONTAP_REF fills four of the chips and the other seven draw rows alone;
   the refs.length guard below already covers that. */
function renderOnTap(){
  const s = state.ontap;
  const sec = ONTAP_STUDY.find(x => x.key === s.sec) || ONTAP_STUDY[0];
  const chips = ONTAP_STUDY.map(x =>
    '<button class="tab-btn'+(s.sec===x.key?' active':'')+'"'+(s.sec===x.key?' aria-current="true"':'')+' data-act="ot-sec" data-d="'+x.key+'">'
    + esc(x.title)+'</button>').join('');
  const rows = sec.rows.map((r,i) => {
    const open = s.rowOpen === i;
    return '<div class="panel" style="padding:0 16px">'
      + '<button class="accordion-btn'+(open?' open':'')+'" aria-expanded="'+(open?'true':'false')+'" data-act="ot-row" data-i="'+i+'">'
      + '<span>'+esc(r[0])+'</span><span style="color:var(--brass)">'+(open?'−':'+')+'</span></button>'
      + (open ? '<div class="accordion-body"><div class="small dim lh">'+esc(r[1])+'</div></div>' : '')+'</div>';
  }).join('');
  const refs = ONTAP_REF.filter(x => x.dom === s.sec);
  const cats = [...new Set(refs.map(x => x.cat))];
  const refHTML = refs.length
    ? cats.map(cat => {
        const items = refs.filter(x => x.cat === cat).map(x => {
          const open = s.refOpen === x.name;
          return '<div class="panel"><button class="drink-head" aria-expanded="'+(open?'true':'false')+'" data-act="ot-ref" data-n="'+esc(x.name)+'">'
            + '<span class="bold">'+esc(x.name)+'</span>'
            + '<span class="plusminus">'+(open?'−':'+')+'</span></button>'
            + (open ? '<div class="drink-body">'+serviceTicketHTML(x)+'</div>' : '')+'</div>';
        }).join('');
        return '<div class="eyebrow" style="padding:0 4px;margin-top:8px">'+esc(cat)+'</div><div class="col-sm">'+items+'</div>';
      }).join('')
    : '';
  return '<div class="col">'
    + '<nav class="tabs" style="margin-bottom:4px">'+chips+'</nav>'
    + '<div class="panel p4"><div class="eyebrow mb1">'+esc(sec.title)+'</div>'
    + '<div class="small dim lh">Most bartenders pour more beer than they ever shake, and every fault on this tab is one a guest can taste before you can.</div></div>'
    + '<div class="col-sm">'+rows+'</div>'
    + refHTML
    + '</div>';
}

function glassShapesHTML(){
  return typeof LedgerTeaching !== 'undefined'
    ? LedgerTeaching.disclosure('brennans-glassware', 'Glass shapes: a service reference') : '';
}
function craftPictureHTML(id, title){
  return typeof LedgerTeaching !== 'undefined' ? LedgerTeaching.disclosure(id, title) : '';
}
/* Only a printed citrus cut earns this door. It cannot supply a missing
   house garnish, guess a cut from an ingredient, or appear on a blind ticket. */
function citrusGarnishLink(garnish){
  if(typeof garnish !== 'string' || !/\b(?:(?:lemon|orange)\s+twist|orange\s+peel|(?:lime|lemon)\s+(?:wheel|wedge)|orange\s+(?:slice|half[ -]wheel))s?\b/i.test(garnish)) return '';
  return '<a class="teaching-reference-link" href="#/notes/garnish">Citrus cuts: illustrated reference</a>';
}
function renderService(){
  const s = state.svc;
  const sec = SERVICE_STUDY.find(x => x.key === s.dom) || SERVICE_STUDY[0];
  const DOM_LABEL = { wine:'Wine', law:'Law & Refusal',
    register:'The Register', conflict:'Conflict & Safety', glassware:'Glassware' };
  const chips = SERVICE_STUDY.map(x =>
    '<button class="tab-btn'+(s.dom===x.key?' active':'')+'"'+(s.dom===x.key?' aria-current="true"':'')+' data-act="svc-dom" data-d="'+x.key+'">'
    + esc(DOM_LABEL[x.key] || x.title)+'</button>').join('');
  const rows = sec.rows.map((r,i) => {
    const open = s.rowOpen === i;
    return '<div class="panel" style="padding:0 16px">'
      + '<button class="accordion-btn'+(open?' open':'')+'" aria-expanded="'+(open?'true':'false')+'" data-act="svc-row" data-i="'+i+'">'
      + '<span>'+esc(r[0])+'</span><span style="color:var(--brass)">'+(open?'−':'+')+'</span></button>'
      + (open ? '<div class="accordion-body"><div class="small dim lh">'+esc(r[1])+'</div></div>' : '')+'</div>';
  }).join('');
  const refs = SERVICE_REF.filter(x => x.dom === s.dom);
  const cats = [...new Set(refs.map(x => x.cat))];
  const refHTML = refs.length
    ? cats.map(cat => {
        const items = refs.filter(x => x.cat === cat).map(x => {
          const open = s.refOpen === x.name;
          return '<div class="panel"><button class="drink-head" aria-expanded="'+(open?'true':'false')+'" data-act="svc-ref" data-n="'+esc(x.name)+'">'
            + '<span class="bold">'+esc(x.name)+'</span>'
            + '<span class="plusminus">'+(open?'−':'+')+'</span></button>'
            + (open ? '<div class="drink-body">'+serviceTicketHTML(x)+'</div>' : '')+'</div>';
        }).join('');
        return '<div class="eyebrow" style="padding:0 4px;margin-top:8px">'+esc(cat)+'</div><div class="col-sm">'+items+'</div>';
      }).join('')
    : '';
  return '<div class="col">'
    + '<nav class="tabs" style="margin-bottom:4px">'+chips+'</nav>'
    + '<div class="panel p4"><div class="eyebrow mb1">'+esc(sec.title)+'</div>'
    + '<div class="small dim lh">The half of the job that isn’t a cocktail. Most bartenders pour more of this than they ever shake, and it is where a trail shift is actually won or lost.</div></div>'
    + '<div class="col-sm">'+rows+'</div>'
    + (s.dom === 'glassware' ? glassShapesHTML() : '')
    + refHTML
    + '<div class="row wrap"><a class="teaching-reference-link" href="#/notes/technique-the-mechanics">Bar tools and ice</a><a class="teaching-reference-link" href="#/notes/garnish">Citrus garnish cuts</a></div>'
    + '</div>';
}

/* ---------------- TECHNIQUE PLATES: engraved instructional figures ---------------- */
/* Line-art SVGs in the ledger’s engraving style — currentColor so they take
   brass on felt. Rendered as an accordion in Notes; searchable. */

const PLATES = [
  { id:'seal', title:'Plate I · The Two-Tin Seal',
    caption:'Fit the two tins securely and tap to seal. Hold both pieces while shaking. Use the release point appropriate to your shaker; practise the seal and opening with water and ice before working a guest order.',
    svg:'<path d="M62 138 L74 64 L130 64 L142 138 Z"/><path d="M78 66 L94 14 L146 26 L118 70" transform="rotate(-4 100 40)"/><path d="M70 96 L134 96" stroke-dasharray="3 4" opacity="0.5"/><path d="M155 40 C165 46 168 56 164 66" fill="none" marker-end="none"/><path d="M160 68 L164 66 L166 60" fill="none"/>' },
  { id:'gate', title:'Plate II · The Hawthorne Gate',
    caption:'Hold the Hawthorne securely at the vessel opening to retain ice and control the pour. Closing the gate reduces coarse particles; add a fine strainer when the recipe calls for finer filtration.',
    svg:'<circle cx="88" cy="78" r="46"/><circle cx="88" cy="78" r="36" stroke-dasharray="5 4" opacity="0.7"/><circle cx="88" cy="78" r="26" stroke-dasharray="5 4" opacity="0.45"/><rect x="132" y="72" width="52" height="12" rx="4"/><path d="M60 42 L54 30 M116 42 L122 30"/><circle cx="88" cy="78" r="3" fill="currentColor"/>' },
  { id:'dstrain', title:'Plate III · The Double Strain',
    caption:'Pour through the main strainer and then fine mesh when the recipe calls for a smooth drink without fine ice, pulp or herb fragments. Choose the straining method for the intended texture; double straining is not required for every drink served up.',
    svg:'<g transform="rotate(32 60 40)"><path d="M38 20 L46 72 L88 72 L96 20"/><path d="M30 20 L104 20"/></g><path d="M96 62 C100 72 104 82 106 92" stroke-dasharray="2 4"/><path d="M84 96 L128 96 L106 122 Z"/><path d="M90 102 L122 102 M96 109 L116 109" opacity="0.55"/><path d="M76 128 C82 140 96 146 106 146 C116 146 130 140 136 128 Z"/><path d="M106 146 L106 150" ' + '/>' },
  { id:'express', title:'Plate IV · Expressing the Peel',
    caption:'Aim the coloured outer surface of the peel towards the drink and pinch to release its aromatic oils over the surface. Rub the rim, add the peel or discard it only as the recipe directs. Keep handling away from the drinking edge.',
    svg:'<path d="M34 36 C48 26 66 26 80 36" stroke-width="7" stroke-linecap="round"/><path d="M88 44 L102 56 M92 34 L110 44 M96 24 L114 30" stroke-dasharray="1 5" stroke-linecap="round"/><path d="M96 78 C102 90 116 96 128 96 C140 96 154 90 160 78 Z"/><path d="M128 96 L128 122 M112 128 C112 124 120 122 128 122 C136 122 144 124 144 128 Z"/>' },
  { id:'dome', title:'Plate V · The Julep Dome',
    caption:'Use the ice and finish specified for the julep. Stir or swizzle to chill and dilute; cup frost is a traditional visual cue, not a measurement of balance. Check the drink as well as the cup before finishing the ice dome.',
    svg:'<path d="M64 78 L72 140 L128 140 L136 78"/><path d="M60 78 L140 78"/><path d="M66 78 C66 52 84 40 100 40 C116 40 134 52 134 78" stroke-dasharray="3 3"/><circle cx="86" cy="64" r="4"/><circle cx="102" cy="54" r="4"/><circle cx="116" cy="66" r="4"/><circle cx="98" cy="70" r="4"/><path d="M112 44 L134 12 M120 20 C126 14 132 12 138 14" opacity="0.8"/>' },
  { id:'dryshake', title:'Plate VI · The Dry Shake',
    caption:'A dry shake aerates without ice; a wet shake chills and dilutes. This diagram shows dry then wet, while other recipes reverse that order. Follow the tested method and judge texture, temperature and balance rather than a universal count or whether foam supports a straw.',
    svg:'<path d="M30 40 L38 108 L74 108 L82 40 Z"/><ellipse cx="56" cy="80" rx="13" ry="16" opacity="0.8"/><path d="M44 30 L68 54 M68 30 L44 54" stroke-width="2.2"/><rect x="42" y="28" width="28" height="28" rx="3" opacity="0.55"/><path d="M96 74 L118 74 M118 74 L112 68 M118 74 L112 80"/><path d="M132 40 L140 108 L176 108 L184 40 Z"/><rect x="144" y="58" width="14" height="14" rx="2"/><rect x="156" y="76" width="14" height="14" rx="2"/><rect x="142" y="84" width="12" height="12" rx="2"/>' },
  { id:'muddle', title:'Plate VII · The Muddle Press',
    caption:'Press herbs gently to release aroma without shredding. Firmer fruit can need more pressure. Work to the recipe and ingredient texture, not a fixed number of presses; stop before delicate leaves become a paste.',
    svg:'<path d="M132 10 L106 92" stroke-width="7" stroke-linecap="round"/><path d="M97 92 L112 92 L115 116 L94 116 Z" transform="rotate(18 104 104)"/><path d="M60 66 L66 140 L134 140 L140 66"/><path d="M74 130 C80 122 88 126 90 132 M110 134 C108 124 118 120 124 128" stroke-linecap="round"/><path d="M80 92 L80 108 M80 108 L75 102 M80 108 L85 102" opacity="0.8"/>' },
  { id:'float', title:'Plate VIII · The Float',
    caption:'Pour gently over the back of a spoon near the surface to limit mixing when a recipe calls for a float. Whether the layer holds depends on the liquids and their texture; follow the specified amount and finish instead of assuming every liquid will stay separate.',
    svg:'<path d="M124 8 L86 68" stroke-width="2"/><ellipse cx="82" cy="74" rx="10" ry="6" transform="rotate(-28 82 74)"/><path d="M60 60 L66 140 L134 140 L140 60"/><path d="M67 92 L133 92" stroke-width="2.4"/><path d="M68 104 L132 104 M69 116 L131 116" stroke-dasharray="4 4" opacity="0.5"/><path d="M76 76 C86 80 96 82 108 80" stroke-dasharray="2 3" opacity="0.8"/>' },
];

function plateFigure(p){
  return '<figure class="plate"><svg viewBox="0 0 200 156" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round" aria-label="'+esc(p.title)+'">'
    + p.svg + '</svg>'
    + '<figcaption><div class="tiny bold brass2" style="letter-spacing:0.08em">'+esc(p.title)+'</div>'
    + '<div class="tiny dim lh mt1">'+esc(p.caption)+'</div></figcaption></figure>';
}

function platesHTML(){
  const isOpen = state.noteOpen === '__plates';
  const body = isOpen
    ? '<div class="accordion-body"><div class="plate-grid">'+PLATES.map(plateFigure).join('')+'</div></div>' : '';
  return '<div class="panel" style="padding:0 16px">'
    + '<button class="accordion-btn'+(isOpen?' open':'')+'" aria-expanded="'+(isOpen?'true':'false')+'" data-act="note-open" data-t="__plates" data-open="'+noteOpenMark(isOpen)+'">'
    + '<span>Technique Plates <span class="tiny dim">· '+PLATES.length+' figures</span></span>'
    + '<span style="color:var(--brass)">'+(isOpen?'−':'+')+'</span></button>'+body+'</div>';
}

/* ---------------- TONIGHT’S SESSION: one-button guided study ---------------- */
/* Deals due reviews + a few new cards, then a quiz round, then prescribes a
   drill. Completing cards + quiz stamps the night and feeds the streak. */

/* setDate walks the local calendar, which is DST-aware. Subtracting a fixed
   86,400,000 ms is not: on the two transition days a year it lands on the
   wrong date and silently resets the streak. */
function dateKey(offsetDays){
  const d = new Date();
  if(offsetDays) d.setDate(d.getDate() - offsetDays);
  return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0');
}
function sessionDoneToday(){ return (progress.streakData || {}).last === dateKey(0); }
function currentStreak(){
  const s = progress.streakData;
  if(!s || !s.last) return 0;
  /* a streak is alive if the last stamped night was today or yesterday */
  return (s.last === dateKey(0) || s.last === dateKey(1)) ? s.n : 0;
}
function handsStreak(){
  const s = progress.streakData;
  if(!s || !s.last) return 0;
  return (s.last === dateKey(0) || s.last === dateKey(1)) ? (s.hands || 0) : 0;
}
function handsDoneToday(){ return (progress.streakData || {}).lastHands === dateKey(0); }
/* withHands = the night included a logged physical drill. Recitation alone still
   counts as a night, but only the hands number predicts a trail shift. */
function recordSessionComplete(withHands, night){
  const s = progress.streakData || { last: null, n: 0, hands: 0, lastHands: null };
  if(s.hands === undefined){ s.hands = 0; s.lastHands = null; }
  /* `night` is the day the SESSION STARTED. A session straddling midnight
     used to stamp both calendar days — cards before twelve, the drill after —
     crediting two nights of streak for one sitting and pre-banking tomorrow.
     One sitting is one night, dated by when it began. */
  const today = night || dateKey(0);
  if(s.last !== today){
    /* "the night before" is computed from the STAMPED night, not the clock —
       a session straddling midnight stamps yesterday, and dateKey(1) would be
       the day before that, breaking a live streak at the moment it was kept */
    const parts = today.split('-').map(Number);
    const prev = new Date(parts[0], parts[1] - 1, parts[2]);
    prev.setDate(prev.getDate() - 1);
    const prevKey = prev.getFullYear() + '-' + String(prev.getMonth() + 1).padStart(2, '0') + '-' + String(prev.getDate()).padStart(2, '0');
    if(s.last === prevKey) s.n = s.n + 1;
    else { s.n = 1; s.hands = 0; }   /* streak broken — the hands count restarts with it */
    s.last = today;
  }
  if(withHands && s.lastHands !== today){ s.hands = (s.hands || 0) + 1; s.lastHands = today; }
  progress.streakData = s;
  saveProgress();
  return s;
}
function tonightDrill(){
  /* skip hidden entries (the Ticket Rail lives in its own view, so naming it
     here sent you to a drills list that didn’t contain it), and rotate on the
     LOCAL calendar day so the prescribed drill doesn’t change mid-evening */
  const pool = DRILLS.filter(d => !d.hidden);
  const n = new Date();
  const day = Math.floor(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) / 86400000);
  return pool[day % pool.length];
}

/* The cards a session can deal: every drink but a draft. A draft (a menu
   record with no spec yet) is a ticket with zero lines to grade against,
   and the venue's list deals FIRST in the ladder below, so an unfiltered
   pool made a spec-less draft the first new card every single night. One
   seam for the deck, the empty-deck fallback and the dashboard's count, so
   the number promised and the card dealt cannot disagree. */
function sessionCardPool(){
  return allDrinks().filter(d => !d.draft && (d.src !== 'My Bar' || onBarMenu(d)));
}

function sessionDeckParts(){
  const all = sessionCardPool();
  const due = [], fresh = [];
  all.forEach(d => {
    const s = progress.cards[cardKey(d)];
    if(s && s.due !== undefined && s.due <= Date.now()) due.push(d);
    else if(!s) fresh.push(d);
  });
  /* oldest debt first, weakness only as a tiebreak — sorting by weakness alone
     let a healthy-but-overdue card sit behind the same hard cards every night */
  const dueAll = due.length;
  const dueDeck = due.sort((a,b) => {
    const sa = progress.cards[cardKey(a)], sb = progress.cards[cardKey(b)];
    return (sa.due - sb.due) || (weakScore(cardKey(b)) - weakScore(cardKey(a)));
  }).slice(0, 20);
  /* the venue’s own list outranks the canon: a fresh menu card is the drink
     someone will actually order tonight, so it deals first. After that, new
     cards come from the first book, in book order (BOOK_ORDER), that still
     has unseen cocktails, so the canon is learned in order; shots/NA join
     once cocktails run dry */
  let pool = fresh.filter(d => d.src === 'My Bar');
  /* then the level: the lowest unmet level that still holds a card never
     seen (todayLevel), its cocktails book by book in book order, then its
     shots, zero proof and coffee. The Today door says which level this is. */
  const lv = (typeof dealLevel === 'function') ? dealLevel() : (typeof todayLevel === 'function') ? todayLevel() : null;
  const atLevel = lv ? fresh.filter(d => levelOf(cardKey(d)) === lv) : [];
  for(let i = 0; i < BOOK_ORDER.length && !pool.length; i++) pool = atLevel.filter(d => d.src === 'Cocktails' && d.tier === BOOK_ORDER[i]);
  if(!pool.length) pool = atLevel.filter(d => d.src === 'Shots' || d.src === 'Zero Proof' || d.src === 'Coffee');
  /* the wall's cards at the level, and whether they are all it has left:
     then every seat is the wall's, so the level the door names stays true */
  const tapAll = fresh.filter(d => d.src === 'On Tap');
  const tapLevel = lv ? tapAll.filter(d => levelOf(cardKey(d)) === lv) : [];
  const tapOnly = !pool.length && tapLevel.length > 0;
  if(!tapOnly){
    for(let i = 0; i < BOOK_ORDER.length && !pool.length; i++) pool = fresh.filter(d => d.src === 'Cocktails' && d.tier === BOOK_ORDER[i]);
    if(!pool.length) pool = fresh;
  }
  /* stop pouring new cards into a deep hole — dig out first */
  const newCount = dueAll > 50 ? 0 : (dueDeck.length ? 5 : 8);
  /* One seat in every hand of new cards belongs to the wall. The ladder
     above is a STRICT ordering, so anything below the last book of cocktails
     is unreachable until all 365 have been seen: at five to eight new cards a
     night that is two months away, which is why shots and zero-proof have
     never been dealt as new cards either. A fixed minority seat deals the
     styles out over a month without ever letting them crowd the canon, and
     it closes itself as soon as they have all been seen. */
  /* the wall's seat stays inside the level: a level with no beer left to
     meet deals none rather than a style from another level */
  const tapFresh = lv ? tapLevel : tapAll;
  const tapSeats = tapOnly ? newCount : tapFresh.length ? Math.min(Math.max(1, Math.round(newCount * 0.2)), newCount) : 0;
  const newDeck = shuffle(shuffle(pool).filter(d => d.src !== 'On Tap').slice(0, newCount - tapSeats)
    .concat(sample(tapFresh, tapSeats)));
  return { dueDeck, newDeck, dueAll };
}

function startSession(){
  /* the same hand Due today deals and counts (js/ui-nav.js dueToday), so
     the session's door and the level page's row never say two numbers */
  const parts = typeof dueToday === 'function' ? dueToday() : null;
  const { dueDeck, newDeck } = parts ? { dueDeck: parts.deck.slice(0, parts.nDue), newDeck: parts.deck.slice(parts.nDue) } : sessionDeckParts();
  let deck = [...dueDeck, ...newDeck];
  /* the same pool as the parts above: a night with nothing due and nothing
     fresh still deals no draft */
  if(!deck.length) deck = shuffle(sessionCardPool()).slice(0, 10);
  state.sess = { active: true, step: 'cards', night: dateKey(0), dueN: dueDeck.length, newN: newDeck.length };
  state.tab = 'flashcards';
  Object.assign(state.fc, { stage:'run', deckId:'session', only:null, deckModes:null, mode:'name2spec', deck:deck, idx:0, right:0, wrong:0, missed:[] });
  prepCard();
}

function streakChipsHTML(){
  const n = currentStreak(), h = handsStreak();
  if(!n) return '';
  return '<span class="row" style="gap:6px">'
    + '<span class="chip brass" title="Consecutive nights with a completed session">'+n+' night'+(n===1?'':'s')+'</span>'
    + '<span class="chip'+(h?' brass':'')+'" title="Nights in this streak where you actually made drinks. This is the number that predicts a trail shift.">'
    + h+' with hands</span></span>';
}

function sessionPanelHTML(){
  const drill = tonightDrill();
  /* a session is running — offer to resume it. The old panel showed the same
     brass "Pour tonight’s session" button, which silently threw away the run. */
  if(state.sess && state.sess.active && !sessionDoneToday()){
    const where = state.sess.step==='cards' ? 'the cards' : state.sess.step==='quiz' ? 'the quiz round' : esc(drill.name);
    return '<div class="panel p5 col" style="gap:10px;border-color:var(--brass)">'
      + '<div class="row between"><div class="eyebrow">Tonight’s session · in progress</div>'+streakChipsHTML()+'</div>'
      + '<div class="small dim lh">You are partway through — currently on '+where+'.</div>'
      + '<div class="row"><button class="btn btn-brass" data-act="sess-resume">Back to '+where+'</button>'
      + '<button class="btn btn-ghost" data-act="sess-end">Abandon tonight</button></div></div>';
  }
  if(sessionDoneToday()){
    const handsTonight = handsDoneToday();
    return '<div class="panel p5 col" style="gap:10px">'
      + '<div class="row between"><div class="eyebrow">Tonight’s session</div>'+streakChipsHTML()+'</div>'
      + (handsTonight
        ? '<div class="small dim lh">The ledger is closed for tonight — cards, quiz, and <span class="brass2">'+esc(drill.name)+'</span> logged. That is a complete night.</div>'
        : '<div class="small dim lh">Cards and quiz are done, but tonight went in the book without hands. '
          + 'If a bottle and a tin are within reach, <span class="brass2">'+esc(drill.name)+'</span> still counts — log it and tonight upgrades.</div>'
          + '<div class="row"><button class="btn btn-ghost tiny" data-act="sess-hands">Take it to the practice room →</button></div>')
      + '</div>';
  }
  const { dueDeck, newDeck, dueAll } = sessionDeckParts();
  const parts = [];
  /* say the true size of the backlog, not just tonight’s slice of it */
  if(dueDeck.length) parts.push(dueAll > dueDeck.length
    ? dueDeck.length + ' of ' + dueAll + ' reviews due'
    : dueDeck.length + ' review' + (dueDeck.length===1?'':'s') + ' due');
  if(newDeck.length) parts.push(newDeck.length + ' new card' + (newDeck.length===1?'':'s'));
  else if(dueAll > 50) parts.push('no new cards until the backlog clears');
  parts.push('a 10-question quiz round');
  parts.push('then <span class="brass2">'+esc(drill.name)+'</span> with your hands');
  return '<div class="panel p5 col" style="gap:10px">'
    + '<div class="row between"><div class="eyebrow">Tonight’s session</div>'+streakChipsHTML()+'</div>'
    + '<div class="small dim lh">One pour, everything in order: ' + parts.join(' · ') + '.</div>'
    + '<div class="row"><button class="btn btn-brass" data-act="sess-start">Pour tonight’s session</button></div></div>';
}

function sessionQuizDoneHTML(){
  /* extra block on the quiz-done screen when a session is running */
  if(!(state.sess && state.sess.active && state.sess.step === 'quiz')) return '';
  return '<button class="btn btn-brass" data-act="sess-drill">Last: '+esc(tonightDrill().name)+' →</button>';
}

/* the banner that sits above the drill panel during the session’s third step */
function sessionDrillHTML(){
  if(!(state.sess && state.sess.active && state.sess.step === 'drill')) return '';
  const d = tonightDrill();
  return '<div class="panel p4 col" style="gap:8px;border-color:var(--brass)">'
    + '<div class="eyebrow">Tonight’s session · the last step</div>'
    + '<div class="small lh">Cards and quiz are behind you. Make the drinks: <span class="brass2">'+esc(d.name)+'</span>, '
    + 'logged below. That is what turns a streak into a skill.</div>'
    + '<div class="row"><button class="btn btn-ghost tiny" data-act="sess-nobar">No bar tonight — close without it</button></div></div>';
}

/* ---------------- ORNAMENTS & GLASSWARE (Phase 5) ---------------- */

const ORNAMENTS = {
  fan: '<svg viewBox="0 0 80 22" width="80" height="22" fill="none" stroke="currentColor" stroke-width="1.2"><path d="M40 20 L40 4 M40 20 L28 6 M40 20 L52 6 M40 20 L18 10 M40 20 L62 10 M40 20 L10 16 M40 20 L70 16"/><circle cx="40" cy="20" r="1.8" fill="currentColor" stroke="none"/></svg>',
  rule: '<svg viewBox="0 0 120 12" width="120" height="12" fill="currentColor" stroke="currentColor"><line x1="0" y1="6" x2="48" y2="6" stroke-width="1"/><path d="M60 1 L65 6 L60 11 L55 6 Z" fill="currentColor" stroke="none"/><line x1="72" y1="6" x2="120" y2="6" stroke-width="1"/></svg>',
  pip: '<svg viewBox="0 0 12 12" width="10" height="10" fill="currentColor"><path d="M6 0 L8 6 L6 12 L4 6 Z"/></svg>',
};
function orn(name, cls){ return '<span class="orn '+(cls||'')+'" aria-hidden="true">'+(ORNAMENTS[name]||'')+'</span>'; }

const GLASS_ICONS = {
  coupe: '<path d="M4 4 C4.5 9.5 8 12 12 12 C16 12 19.5 9.5 20 4 Z M12 12 L12 18 M8 20 C8 19 10 18.5 12 18.5 C14 18.5 16 19 16 20 Z"/>',
  martini: '<path d="M4 4 L12 13 L20 4 Z M12 13 L12 18 M8 20 C8 19 10 18.5 12 18.5 C14 18.5 16 19 16 20 Z"/>',
  rocks: '<path d="M6 5 L6.6 19 L17.4 19 L18 5 Z M6.3 11 L17.7 11"/>',
  collins: '<path d="M8 3 L8.4 20 L15.6 20 L16 3 Z M8.2 8 L15.8 8"/>',
  flute: '<path d="M9.5 3 C9.5 9 10.5 11.5 12 12.5 C13.5 11.5 14.5 9 14.5 3 Z M12 12.5 L12 18.5 M9 20.5 C9 19.6 10.5 19.2 12 19.2 C13.5 19.2 15 19.6 15 20.5 Z"/>',
  mug: '<path d="M6 5 L6.5 19 L15.5 19 L16 5 Z M16 8 C19 8 19 15 16 15 M6.4 9 L15.7 9"/>',
  hurricane: '<path d="M9 3 C9 7 8 8.5 8 11 C8 14 10 15.5 12 15.5 C14 15.5 16 14 16 11 C16 8.5 15 7 15 3 Z M12 15.5 L12 19 M9 21 C9 20.2 10.5 19.8 12 19.8 C13.5 19.8 15 20.2 15 21 Z"/>',
  shot: '<path d="M8.5 8 L9.5 19 L14.5 19 L15.5 8 Z"/>',
  wine: '<path d="M7.5 3 C7.5 8.5 9 11 12 11 C15 11 16.5 8.5 16.5 3 Z M12 11 L12 18 M8.5 20 C8.5 19.1 10 18.7 12 18.7 C14 18.7 15.5 19.1 15.5 20 Z"/>',
  julep: '<path d="M6 5 L18 5 L15.5 20 L8.5 20 Z M5.5 3 L18.5 3 M6 6 L18 6 M8.5 18 L15.5 18"/><path d="M7 4 L17 4" stroke-dasharray="1 1"/>',
  tumbler: '<path d="M7 5 L7.8 19 L16.2 19 L17 5 Z"/>',
  nicknora: '<path d="M7 4 L17 4 C17 8 15.5 11.5 12 12 C8.5 11.5 7 8 7 4 Z M12 12 L12 19 M8 20 L16 20"/>',
  irish: '<path d="M7 3 L7.5 14 Q12 17 16.5 14 L17 3 Z M17 5 C22 5 22 12 16.7 12 M12 15.5 L12 19 M8 21 L16 21"/>',
  tiki: '<path d="M7 3 L17 3 L18 20 L6 20 Z M7 8 L10 7 L10 10 M17 8 L14 7 L14 10 M10 14 L14 14 L15 17 L9 17 Z"/>',
  copper: '<path d="M5 5 L15 5 Q18 13 15 19 L5 19 Q3 13 5 5 Z M16 7 C22 6 22 17 16 17 M5 4 L15 4"/>',
  punch: '<path d="M4 7 L16 7 L15 14 Q10 17 5 14 Z M16 8 C22 7 22 14 15 13 M10 16 L10 19 M6 20 L14 20"/>',
  demitasse: '<path d="M5 8 L15 8 L14 16 L6 16 Z M15 9 C21 8 21 14 14.5 14 M3 19 Q10 22 18 19"/>',
  pint: '<path d="M5 3 L19 3 L16 21 L8 21 Z M6 7 L18 7"/>',
  pilsner: '<path d="M6 3 L18 3 L14 18 L10 18 Z M10 18 L9 21 L15 21 L14 18"/>',
  clay: '<path d="M8 3 L16 3 L16 6 C21 12 19 20 15 21 L9 21 C5 20 3 12 8 6 Z M8 5 L16 5"/>',
  metal: '<path d="M6 4 L18 4 L16 20 L8 20 Z M6 6 L18 6 M8 18 L16 18"/>',
  bowl: '<path d="M3 9 L21 9 Q20 18 12 18 Q4 18 3 9 Z M9 18 L8 21 L16 21 L15 18"/>',
};
/* The icon illustrates the first vessel actually named, not a house guess.
   An alternative later in the field must not outrank its first choice. Blank
   fields and garnish-only text stay blank; the written specification remains
   beside this decorative symbol and is never replaced by it. */
function glassIconKey(glassText){
  const g = String(glassText || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
    .split(/\s+or\s+|\s*\+\s*/)[0];
  if(/nick\s*(?:&|and)\s*nora/.test(g)) return 'nicknora';
  if(/irish coffee|footed mug/.test(g)) return 'irish';
  if(/pilsner/.test(g)) return 'pilsner';
  if(/tiki|skull mug|fog cutter mug/.test(g)) return 'tiki';
  if(/copper/.test(g)) return 'copper';
  if(/punch cup/.test(g)) return 'punch';
  if(/demitasse|brulot/.test(g)) return 'demitasse';
  if(/cantarito|clay cup/.test(g)) return 'clay';
  if(/metal swizzle cup/.test(g)) return 'metal';
  if(/scorpion bowl/.test(g)) return 'bowl';
  if(/coupe/.test(g)) return 'coupe';
  if(/martini|cocktail glass/.test(g)) return 'martini';
  if(/flute/.test(g)) return 'flute';
  if(/wine|goblet|balloon|copa/.test(g)) return 'wine';
  if(/hurricane|pearl diver/.test(g)) return 'hurricane';
  if(/mug|toddy/.test(g)) return 'mug';
  if(/julep|tin cup/.test(g)) return 'julep';
  if(/shot|shooter|cordial/.test(g)) return 'shot';
  if(/pint|beer glass/.test(g)) return 'pint';
  if(/collins|highball|tall|zombie/.test(g)) return 'collins';
  if(/rocks|old.fashioned|lowball/.test(g)) return 'rocks';
  if(/tumbler/.test(g)) return 'tumbler';
  return null;
}
function glassIcon(glassText){
  const key = glassIconKey(glassText);
  if(!key) return '';
  return '<svg class="glass-ic" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round" aria-hidden="true">'+GLASS_ICONS[key]+'</svg>';
}

/* ---------------- MY DATA: EXPORT / IMPORT (Phase 4) ---------------- */

function progressSummaryHTML(){
  const cards = Object.keys(progress.cards || {}).length;
  const q = (progress.quizzes || []).length;
  const t = (progress.tastings || []).length;
  const p = Object.values(progress.practice || {}).reduce((n,a) => n + (a ? a.length : 0), 0);
  return cards+' card records · '+q+' quiz rounds · '+t+' tasting notes · '+p+' practice logs';
}

function dataToolHTML(){
  return '<div class="col">'
    + '<div class="panel p5 col" style="gap:12px">'
    + '<div class="eyebrow">Back up the ledger</div>'
    + '<div class="small dim lh">Everything you’ve earned (mastery records, quiz history, tasting notes, practice logs, your menu and what the bar stocks) lives only in this browser and goes nowhere else, unless you bring in the Maître d’ with a key of your own, and then only the menu you hand her goes to Anthropic. The key itself never rides in this export. Export a copy now and then; paper burns and browsers forget.</div>'
    + '<div class="tiny font-tix dim">'+progressSummaryHTML()+'</div>'
    + '<div class="row"><button class="btn btn-brass" data-act="data-export">Export my records</button></div>'
    + '</div>'
    /* the house as a pack (js/house-bar.js): the same file the Mine chip
       makes; nothing where the engine is not loaded or no house is open */
    + (typeof housePackPanelHTML === 'function' ? housePackPanelHTML() : '')
    + '<div class="panel p5 col" style="gap:12px">'
    + '<div class="eyebrow">Restore from a backup</div>'
    + '<div class="small dim lh"><span class="brass2">Merge</span> keeps the better record wherever both files know a card. <span class="brass2">Replace</span> throws out everything here first.</div>'
    + '<div class="row" style="gap:10px">'
    + '<label class="btn btn-ghost" for="data-import-file" style="cursor:pointer">Choose backup file…</label>'
    + '<input type="file" id="data-import-file" accept=".json,application/json" style="display:none">'
    + '<span class="tiny dim" id="data-import-status"></span></div>'
    + '</div>'
    + storageWarningHTML()
    + '<div class="panel p4 col" style="gap:8px"><div class="eyebrow">Storage</div>'
    + '<div class="tiny dim" id="data-storage-line">Checking what the browser will promise…</div>'
    + '<div class="row"><button class="chip" id="data-persist-btn" data-act="data-persist">Ask the browser to keep it</button></div></div>'
    + '</div>';
}

/* Shown wherever records are discussed, the moment a save has fallen through
   to memory: the truth is "this session’s records die with this tab". */
function storageWarningHTML(){
  if(!store.degraded) return '';
  return '<div class="panel p4" style="border-color:var(--oxblood)">'
    + '<div class="small bold" style="color:var(--oxblood-text)">The browser is refusing to save.</div>'
    + '<div class="tiny dim lh">Everything from this session lives only until this tab closes. '
    + 'Export a backup NOW (Tools \u2192 My Data), then check free space and site permissions.</div></div>';
}

function dataExport(){
  const payload = {
    app: 'bartenders-ledger', version: 1,
    exported: new Date().toISOString(),
    progress: progress,
  };
  const blob = new Blob([JSON.stringify(payload, null, 1)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  const d = new Date();
  a.download = 'bartenders-ledger-backup-' + d.getFullYear() + '-'
    + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0') + '.json';
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}

/* Which of two records of the same card survives, and what it keeps.

   Net record (right minus wrong) decides the winner, and the loser’s SRS
   schedule is grafted on when the winner never earned one, so a mastered
   card cannot be demoted and an earned interval is not reset. `lapses` rides
   with the graft: the counter that says HOW a card has been hard was being
   dropped, which quietly reset every card’s difficulty history while keeping
   its schedule.

   EXTRACTED because the rename path needs the same rule. It had its own,
   weaker one (`take the old card only if the new key is empty`), and the
   card loop above runs FIRST and fills that key, so on a cross-device rename
   the graft never fired, the record was renamed, and the orphan sweep then
   deleted the local card as unreachable. Two rules for one question is how
   that happened; there is one now. */
function bestCard(mine, theirs){
  if(!mine) return theirs;
  if(!theirs) return mine;
  const theirsWins = ((theirs.r||0) - (theirs.w||0)) > ((mine.r||0) - (mine.w||0));
  const winner = { ...(theirsWins ? theirs : mine) };
  const loser = theirsWins ? mine : theirs;
  if(winner.due === undefined && loser.due !== undefined){
    ['ef','ivl','reps','due','last','lapses'].forEach(f => { winner[f] = loser[f]; });
  }
  return winner;
}

/* Two records' Maître d' blocks as one: the winner's marks, and the kept
   chat notes of both, unioned on ts|q, oldest first. Pure, so the gate can
   pin it; null when neither side has anything, so a record without marks has
   no `maitre` key. Through normalizeMaitre on the way out, because a backup
   is a file somebody may have edited by hand. */
function mergeMaitre(winner, loser){
  const w = (typeof normalizeMaitre === 'function') ? normalizeMaitre(winner) : winner;
  const l = (typeof normalizeMaitre === 'function') ? normalizeMaitre(loser) : loser;
  if(!w && !l) return null;
  const out = Object.assign({}, w || {});
  const kept = [];
  const seen = new Set();
  [].concat((w && w.kept) || [], (l && l.kept) || []).forEach(k => {
    const key = (k.ts || 0) + '|' + (k.q || '');
    if(seen.has(key)) return;
    seen.add(key); kept.push(k);
  });
  kept.sort((a, b) => (a.ts || 0) - (b.ts || 0));
  if(kept.length) out.kept = kept; else delete out.kept;
  return Object.keys(out).length ? out : null;
}

/* progress.house: the House drills' records, Say it back and Guest at the
   table (js/house-bar.js), each a list of { ts, id, ... } entries. The shape
   as every engine expects it: the two lists, each entry an object with a
   stamp, and at most a thousand, the newest kept. Pure, so the gate can
   call it; a union is a merge on ts|id, the way the level tests union. */
var HOUSE_RECORD_CAP = 1000;
var HOUSE_RECORD_KEYS = ['say', 'role'];
function normalizeHouseRecords(h){
  const src = h && typeof h === 'object' && !Array.isArray(h) ? h : {};
  const out = {};
  HOUSE_RECORD_KEYS.forEach(function(k){
    const list = Array.isArray(src[k]) ? src[k].filter(function(x){ return x && typeof x === 'object' && !Array.isArray(x) && Number(x.ts); }) : [];
    out[k] = list.length > HOUSE_RECORD_CAP ? list.slice(list.length - HOUSE_RECORD_CAP) : list;
  });
  return out;
}
function mergeHouseRecords(mine, theirs){
  const a = normalizeHouseRecords(mine), b = normalizeHouseRecords(theirs);
  const out = {};
  HOUSE_RECORD_KEYS.forEach(function(k){
    const seen = new Set();
    const list = [];
    a[k].concat(b[k]).forEach(function(x){
      const key = Number(x.ts) + '|' + (x.id === undefined ? '' : String(x.id));
      if(seen.has(key)) return;
      seen.add(key); list.push(x);
    });
    list.sort(function(x, y){ return Number(x.ts) - Number(y.ts); });
    out[k] = list.length > HOUSE_RECORD_CAP ? list.slice(list.length - HOUSE_RECORD_CAP) : list;
  });
  return out;
}

function dataImport(file){
  const status = msg => { const el = document.getElementById('data-import-status'); if(el) el.textContent = msg; };
  const reader = new FileReader();
  reader.onload = () => {
    let p;
    try{
      const parsed = JSON.parse(reader.result);
      p = parsed && parsed.app === 'bartenders-ledger' ? parsed.progress : parsed;
      if(!p || typeof p !== 'object' || typeof p.cards !== 'object') throw new Error('bad shape');
      /* sanitize EVERY store before either path touches it — the oldest merge
         clauses call .forEach on these, and a hand-edited or truncated backup
         with a string where an array belongs crashed mid-merge, leaving a
         half-merged progress in memory */
      ['quizzes','tastings','shelf','pours','spills','openBottles','bottles','bar'].forEach(k => {
        if(p[k] !== undefined && !Array.isArray(p[k])) p[k] = [];
      });
      ['cards','practice','vidPrefs','qa','levels'].forEach(k => {
        if(p[k] !== undefined && (!p[k] || typeof p[k] !== 'object' || Array.isArray(p[k]))) p[k] = {};
      });
      /* the four levels' two records: an answer is three counts, a level's
         sittings an array of stamped rows, and anything else is dropped */
      if(p.qa) Object.keys(p.qa).forEach(k => {
        const v = p.qa[k];
        if(!v || typeof v !== 'object' || Array.isArray(v)) { delete p.qa[k]; return; }
        p.qa[k] = { r: Math.max(0, Number(v.r) || 0), w: Math.max(0, Number(v.w) || 0), last: Number(v.last) || 0 };
      });
      if(p.levels) Object.keys(p.levels).forEach(n => {
        if(['1','2','3','4'].indexOf(n) < 0 || !Array.isArray(p.levels[n])) { delete p.levels[n]; return; }
        p.levels[n] = p.levels[n].filter(x => x && typeof x === 'object' && x.ts);
      });
      if(p.cards) Object.keys(p.cards).forEach(k => {
        const v = p.cards[k];
        if(!v || typeof v !== 'object' || Array.isArray(v)) delete p.cards[k];
      });
      if(p.practice) Object.keys(p.practice).forEach(k => {
        if(!Array.isArray(p.practice[k])) delete p.practice[k];
      });
    }catch(e){ status('That file isn’t a ledger backup.'); return; }
    const theirs = Object.keys(p.cards || {}).length;
    const merge = confirm('Backup found: ' + theirs + ' card records.\n\nOK = MERGE into your current records (keeps the better of each).\nCancel = choose Replace instead.');
    const byTs = (a,b) => (a.ts || 0) - (b.ts || 0);
    if(merge){
      Object.entries(p.cards || {}).forEach(([k, s]) => {
        progress.cards[k] = bestCard(progress.cards[k], s);
      });
      ['quizzes','tastings'].forEach(key => {
        const seen = new Set((progress[key] || []).map(x => JSON.stringify(x)));
        (p[key] || []).forEach(x => { if(!seen.has(JSON.stringify(x))) (progress[key] = progress[key] || []).push(x); });
      });
      progress.quizzes = (progress.quizzes || []).sort(byTs).slice(-20);
      progress.tastings = (progress.tastings || []).sort(byTs).slice(-100);
      Object.entries(p.practice || {}).forEach(([id, arr]) => {
        const mine = progress.practice[id] || [];
        const seen = new Set(mine.map(x => JSON.stringify(x)));
        (arr || []).forEach(x => { if(!seen.has(JSON.stringify(x))) mine.push(x); });
        progress.practice[id] = mine.sort(byTs).slice(-20);
      });
      /* UNION, not adopt-if-empty: the old clause kept any non-empty local
         shelf and dropped the backup’s entirely — merging two devices' owned
         bottles should own both sets. Ids, so the union is exact. */
      if(Array.isArray(p.shelf)){
        /* The backup may predate the vocabulary, so its ids are migrated on
           the way in. Forgetting this is the same bug as forgetting the boot
           call, only harder to notice: it only shows on a restore. */
        progress.shelf = [...new Set([...(progress.shelf || []), ...migrateShelf(p.shelf)])];
      }
      /* the additive-only rule in person: every store the merge does not name
         is silently dropped, so the venue’s own list gets an explicit clause — union by id
         (name as the fallback for hand-edited files), newer edit wins */
      /* pours: union by timestamp — two devices' pours are disjoint
         observations, and the additive-only rule says every new store gets a
         named clause HERE or the next import silently drops it. */
      if(Array.isArray(p.pours)){
        progress.pours = progress.pours || [];
        const seen = new Set(progress.pours.map(x => x.ts));
        p.pours.forEach(x => { if(x && x.ts && !seen.has(x.ts)) progress.pours.push(x); });
        progress.pours = progress.pours.sort((a,b) => (a.ts||0)-(b.ts||0)).slice(-100);
      }
      /* bottles: union by name, HISTORY unioned inside each — newer-wins-whole
         would discard every price change the losing device recorded, which is
         the one thing the book exists to keep. Same conclusion the World
         Table’s item book reached, ported with its reasoning. */
      /* spills and open bottles: union by ts/id — the additive-only rule,
         paid in the same commit that minted the fields. */
      if(Array.isArray(p.spills)){
        progress.spills = progress.spills || [];
        const seen = new Set(progress.spills.map(x => x.ts));
        p.spills.forEach(x => { if(x && x.ts && !seen.has(x.ts)) progress.spills.push(x); });
        progress.spills = progress.spills.sort((a,b) => (a.ts||0)-(b.ts||0)).slice(-200);
      }
      if(Array.isArray(p.openBottles)){
        progress.openBottles = progress.openBottles || [];
        const seen = new Set(progress.openBottles.map(x => x.id));
        p.openBottles.forEach(x => { if(x && x.id && !seen.has(x.id)) progress.openBottles.push(x); });
        progress.openBottles = progress.openBottles.slice(-60);
      }
      if(Array.isArray(p.bottles)){
        progress.bottles = progress.bottles || [];
        p.bottles.forEach(tb => {
          if(!tb || !tb.name) return;
          const i = progress.bottles.findIndex(x => x.name.toLowerCase() === tb.name.toLowerCase());
          if(i < 0){ progress.bottles.push(tb); return; }
          const mine = progress.bottles[i];
          /* normalised FIRST: a hand-edited or older-build record without a
             history array crashed the sort below, mid-merge, leaving progress
             half-merged in memory. A guard beats a wreck. */
          mine.history = Array.isArray(mine.history) ? mine.history : [];
          const seen = new Set(mine.history.map(h => h.at + '|' + h.price + '|' + h.sizeMl));
          (Array.isArray(tb.history) ? tb.history : []).forEach(h => {
            if(h && !seen.has(h.at + '|' + h.price + '|' + h.sizeMl)) mine.history.push(h);
          });
          mine.history.sort((a,b) => (b.at||0) - (a.at||0));
          mine.history = mine.history.slice(0, 12);
          const head = mine.history[0];
          if(head){ mine.price = head.price; mine.sizeMl = head.sizeMl; mine.ts = Math.max(mine.ts||0, tb.ts||0); }
        });
      }
      /* The four levels' two records. qa: every bank question answered,
         right and wrong counts per key, merged by the larger count so a
         repeat import changes nothing and two devices' answers both count
         toward "met". levels: each level test sat, {ts,total,miss}, a union
         by ts, the last twelve per level. */
      if(p.qa && typeof p.qa === 'object' && !Array.isArray(p.qa)){
        progress.qa = progress.qa || {};
        Object.keys(p.qa).forEach(k => {
          const t = p.qa[k], m = progress.qa[k];
          if(!t || typeof t !== 'object') return;
          progress.qa[k] = m ? { r: Math.max(m.r||0, t.r||0), w: Math.max(m.w||0, t.w||0), last: Math.max(m.last||0, t.last||0) }
                             : { r: t.r||0, w: t.w||0, last: t.last||0 };
        });
      }
      if(p.levels && typeof p.levels === 'object' && !Array.isArray(p.levels)){
        progress.levels = progress.levels || {};
        Object.keys(p.levels).forEach(n => {
          if(!Array.isArray(p.levels[n])) return;
          const mine = progress.levels[n] || [];
          const seen = new Set(mine.map(x => x.ts));
          p.levels[n].forEach(x => { if(x && x.ts && !seen.has(x.ts)) mine.push(x); });
          progress.levels[n] = mine.sort((a,b) => (a.ts||0) - (b.ts||0)).slice(-12);
        });
      }
      /* streak: a RECORD, not a pref — the additive-only rule’s reach. A
         merge-restore onto a new phone zeroed a 200-night streak because
         nothing named it. More recent night wins (last is YYYY-MM-DD, so
         string compare IS date compare); ties keep the longer run. vidPrefs
         stays unnamed on purpose — a preference is device-local. */
      if(p.streakData && p.streakData.last){
        const mineS = progress.streakData;
        if(!mineS || !mineS.last){ progress.streakData = p.streakData; }
        else {
          /* {n, last} guarantees contiguity, so two records are date SPANS.
             When the spans touch or overlap they are one unbroken streak —
             winner-take-all was zeroing the old device’s 200 nights the
             moment the new device stamped one newer night. */
          const T = p.streakData, M = mineS;
          const parseK = (k) => { const q = k.split('-').map(Number); return new Date(q[0], q[1] - 1, q[2]); };
          const keyOf = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
          const addDays = (k, n) => { const d = parseK(k); d.setDate(d.getDate() + n); return keyOf(d); };
          const nT = Math.max(1, +T.n || 1), nM = Math.max(1, +M.n || 1);
          const startT = addDays(T.last, -(nT - 1)), startM = addDays(M.last, -(nM - 1));
          if(startT <= addDays(M.last, 1) && startM <= addDays(T.last, 1)){
            const last = T.last > M.last ? T.last : M.last;
            const start = startT < startM ? startT : startM;
            const nights = Math.round((parseK(last) - parseK(start)) / 86400000) + 1;
            const lastHands = ((T.lastHands || '') > (M.lastHands || '')) ? T.lastHands : M.lastHands;
            progress.streakData = { last: last, n: nights, hands: Math.max(T.hands || 0, M.hands || 0), lastHands: lastHands || null };
          } else if(T.last > M.last || (T.last === M.last && nT > nM)){
            progress.streakData = T;
          }
        }
      }
      /* A UNION, and this reverses the rule that shipped first.

         Newest-wins-whole was chosen to avoid taking a bottle off the board
         that the other device had already restocked. That reasoning was only
         half the picture: whole replacement produces the OPPOSITE error, and
         it is the worse one. Two tablets behind the same bar, A 86s the rye at
         eight and B 86s the gin at nine; merge A into B and the rye is back on
         the board, so the ledger tells a bartender the Sazerac is pourable out
         of an empty bottle. That is a false YES, which reqsOf’s own sentinel
         comment refuses in as many words: the ledger would rather say it does
         not know than say yes.

         The union’s error is the cheap one. A bottle that has been restocked
         shows as off the board, the bartender taps it back on, and it is
         right. The false yes is invisible until somebody reaches for the
         bottle in front of a guest.

         The stamp goes to the NEWER of the two, so the eighteen hour expiry
         still measures from the most recent shift either device worked.

         Which sub-view of the Menu tab you were last looking at is NOT stored
         at all, so it has nothing to merge: it lives in state, and a fresh
         open should land on the menu rather than wherever last night ended. */
      if(Array.isArray(p.eightySix)){
        progress.eightySix = [...new Set([...(progress.eightySix || []), ...p.eightySix.filter(k => typeof k === 'string')])];
        progress.eightySixAt = Math.max(progress.eightySixAt || 0, p.eightySixAt || 0) || Date.now();
      }
      if(Array.isArray(p.bar)){
        progress.bar = progress.bar || [];
        /* Through the shape pass FIRST, the one boot runs: a backup is a file
           somebody may have edited by hand, or an older build's export, and a
           record with a name and no spec pushed as it stands carried no
           `draft` flag. missingFor's floor reads that flag; with none, an
           empty spec requires nothing and the Stock view filed the record as
           ready to pour off an empty shelf from "Merged." until the next
           reload. The pass drops a nameless row, stamps `draft` and cleans
           `maitre`, so every clause below merges a record in the shape
           every engine expects. */
        normalizeBarRecords(p.bar).bar.forEach(b => {
          /* case-insensitive, matching saveBarRecord’s own uniqueness rule — and
             when the kept record’s name differs in case, its card record rides
             along to the new key instead of stranding */
          const i = progress.bar.findIndex(x => (b.id && x.id === b.id) || x.name.toLowerCase() === b.name.toLowerCase());
          if(i < 0){ progress.bar.push(b); return; }
          /* Her marks: the newer record's block wins whole (a line kept on
             one device and discarded on the other is the newer decision),
             and the kept chat notes are UNIONED on ts|q, because two devices'
             kept answers are disjoint observations like two devices' pours.
             Named here because every stored field needs its own clause: the
             record loop below replaces whole, and an unnamed field on the
             loser is gone. */
          const mine = progress.bar[i];
          const theirsNewer = (b.ts || 0) > (mine.ts || 0);
          const merged = mergeMaitre(theirsNewer ? b.maitre : mine.maitre, theirsNewer ? mine.maitre : b.maitre);
          if(theirsNewer){
            const oldKey = 'My Bar · ' + progress.bar[i].name, newKey = 'My Bar · ' + b.name;
            /* The record is being renamed, so its history has to move with it,
               and BOTH keys may already hold a card: the card loop above ran
               first and may have written newKey from the other device. Merge
               them by the same rule every other card in this import uses, then
               drop the old key, rather than letting the orphan sweep delete a
               forty-review card because its name changed on another machine. */
            if(oldKey !== newKey && progress.cards && progress.cards[oldKey]){
              progress.cards[newKey] = bestCard(progress.cards[newKey], progress.cards[oldKey]);
              delete progress.cards[oldKey];
            }
            progress.bar[i] = b;
          }
          if(merged) progress.bar[i].maitre = merged; else delete progress.bar[i].maitre;
        });
      }
      /* the House drills' records: a union on ts|id per list, capped, named
         here because an unnamed incoming store is silently ignored */
      if(p.house && typeof p.house === 'object' && !Array.isArray(p.house)){
        progress.house = mergeHouseRecords(progress.house, p.house);
      }
    } else {
      if(!confirm('REPLACE everything in this browser with the backup?\nYour current records here will be gone for good.')){ status('Left everything as it was.'); return; }
      progress = p;
      /* the backup's list as it stands, so the same shape pass as the merge
         branch, for the same reason: a spec-less record with no flag is a
         false "ready to pour" until the next boot runs it */
      progress.bar = normalizeBarRecords(progress.bar).bar;
      /* and the House drills' records in the shape every engine expects */
      progress.house = normalizeHouseRecords(progress.house);
    }
    if(!progress.house) progress.house = { say: [], role: [] };
    if(!progress.cards) progress.cards = {};
    if(!progress.quizzes) progress.quizzes = [];
    if(!progress.practice) progress.practice = {};
    if(!progress.qa) progress.qa = {};
    if(!progress.levels) progress.levels = {};
    if(!progress.tastings) progress.tastings = [];
    if(!progress.vidPrefs) progress.vidPrefs = { channel:'auto', longform:false };
    if(!progress.bar) progress.bar = [];
    if(!progress.pours) progress.pours = [];
    if(!progress.bottles) progress.bottles = [];
    if(!progress.spills) progress.spills = [];
    if(!progress.openBottles) progress.openBottles = [];
    srsMigrate(progress.cards);
    /* a backup can carry card records for My Bar drinks renamed or deleted
       since — unreviewable by construction, but they inflate the overdue
       count forever. The rename/delete paths already keep cards consistent;
       imports now do too. */
    const barNames = new Set((progress.bar || []).map(b => 'My Bar · ' + b.name));
    /* and a drink on ANY house on the device (js/house-bar.js): a switch of
       house takes its rows off the list and leaves their cards for the day
       the house comes back, so a backup read in between must not sweep them */
    if(typeof houseNames === 'function') houseNames().forEach(n => barNames.add('My Bar · ' + n));
    Object.keys(progress.cards || {}).forEach(k => {
      if(k.indexOf('My Bar · ') === 0 && !barNames.has(k)) delete progress.cards[k];
    });
    /* migrateShelf here as well as in the merge branch above, because a whole
       REPLACE assigns the backup’s raw shelf straight onto progress and would
       otherwise land pre-vocabulary ids that satisfy nothing. Idempotent, so
       running it on an already-migrated list costs a comparison. */
    progress.shelf = Array.isArray(progress.shelf) ? migrateShelf(progress.shelf) : [];
    state.tools.shelf = progress.shelf.slice();
    /* The same eighteen hour rule the boot applies. It lived ONLY in the boot
       sequence, so a restore brought a dead shift’s 86 list back to life and
       kept it there until the next reload: drinks off the board for a
       bartender who never 86’d anything. One function, both call sites. */
    expireStaleEightySix();
    dropDeadEightySix();
    barChanged();
    saveProgress();
    render();
    const el = document.getElementById('data-import-status');
    if(el) el.textContent = merge ? 'Merged. The ledger remembers.' : 'Restored from backup.';
    /* projection first, House second: the list is saved and on screen, and
       now the House hears of every row the backup brought (js/house-bar.js).
       The wake adopts a row with no house into the current one, and a row
       the House already holds is settled by the newer stamp, so a backup
       read twice costs nothing the second time. */
    if(typeof houseSyncIn === 'function') houseSyncIn().then(function(){ if(typeof houseRepaint === 'function') houseRepaint(); }).catch(function(){});
  };
  reader.onerror = () => status('Could not read that file.');
  reader.readAsText(file);
}

function fillStorageLine(){
  const el = document.getElementById('data-storage-line');
  if(!el || !navigator.storage || !navigator.storage.estimate){ if(el) el.textContent = 'This browser keeps its storage promises to itself.'; return; }
  /* read-only status check — persist() is only requested from the explicit
     button, because some browsers surface it as a permission prompt */
  Promise.all([
    navigator.storage.estimate(),
    navigator.storage.persisted ? navigator.storage.persisted() : Promise.resolve(false),
  ]).then(([est, persisted]) => {
    const used = est.usage ? (est.usage/1024/1024).toFixed(1) + ' MB used' : '';
    el.textContent = (persisted
      ? 'Storage is persistent — the browser has promised not to evict the ledger. '
      : 'Storage is best-effort — a storage-pressed browser could evict it, so export now and then. ') + used;
    const btn = document.getElementById('data-persist-btn');
    if(btn && persisted) btn.remove();
  }).catch(() => { el.textContent = ''; });
}

function requestPersistence(){
  if(!(navigator.storage && navigator.storage.persist)) return;
  navigator.storage.persist().then(() => fillStorageLine());
}

/* ---------------- DASHBOARD: INLINE SVG CHARTS (Phase 4) ---------------- */

function svgDonut(segments, size, label, sub){
  size = size || 92;
  const total = segments.reduce((n,s) => n + s.v, 0) || 1;
  const r = 38, cx = 50, cy = 50, circ = 2 * Math.PI * r;
  let off = -circ / 4;
  const arcs = segments.map(s => {
    const len = s.v / total * circ;
    const a = '<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="none" stroke="'+s.c+'" stroke-width="12" '
      + 'stroke-dasharray="'+len+' '+(circ-len)+'" stroke-dashoffset="'+(-off)+'"><title>'+esc(s.t+': '+s.v)+'</title></circle>';
    off += len;
    return a;
  }).join('');
  return '<svg viewBox="0 0 100 100" width="'+size+'" height="'+size+'" role="img" aria-label="'+esc(label)+'">'
    + arcs
    + '<text x="50" y="47" text-anchor="middle" font-size="20" font-family="Courier Prime, monospace" font-weight="700" fill="var(--brass-2)">'+esc(label)+'</text>'
    + '<text x="50" y="62" text-anchor="middle" font-size="9" fill="var(--cream-dim)">'+esc(sub)+'</text></svg>';
}

function svgSpark(values, w, h, max){
  w = w || 220; h = h || 44;
  if(!values.length) return '';
  max = max || Math.max(...values, 1);
  const pts = values.map((v,i) => {
    const x = values.length === 1 ? w/2 : i / (values.length-1) * (w-8) + 4;
    const y = h - 5 - (v / max) * (h - 12);
    return [x, y];
  });
  const path = pts.map((p,i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
  const dots = pts.map((p,i) => '<circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="2.4" fill="var(--brass-2)"><title>'+values[i]+'</title></circle>').join('');
  return '<svg viewBox="0 0 '+w+' '+h+'" width="'+w+'" height="'+h+'" style="max-width:100%">'
    + '<path d="'+path+'" fill="none" stroke="var(--brass)" stroke-width="1.6"/>' + dots + '</svg>';
}

function svgBars(values, labels, w, h){
  w = w || 220; h = h || 56;
  const max = Math.max(...values, 1);
  const bw = w / values.length;
  const bars = values.map((v,i) => {
    const bh = Math.max(v ? 3 : 1, (v / max) * (h - 18));
    const col = v ? 'var(--brass)' : 'var(--felt-3)';
    return '<rect x="'+(i*bw+3)+'" y="'+(h-14-bh)+'" width="'+(bw-6)+'" height="'+bh+'" rx="1.5" fill="'+col+'"><title>'+esc(labels[i]+': '+v)+'</title></rect>'
      + '<text x="'+(i*bw+bw/2)+'" y="'+(h-3)+'" text-anchor="middle" font-size="8.5" fill="var(--cream-dim)">'+esc(labels[i])+'</text>'
      + (v ? '<text x="'+(i*bw+bw/2)+'" y="'+(h-17-bh)+'" text-anchor="middle" font-size="8.5" font-family="Courier Prime, monospace" fill="var(--brass-2)">'+v+'</text>' : '');
  }).join('');
  return '<svg viewBox="0 0 '+w+' '+h+'" width="'+w+'" height="'+h+'" style="max-width:100%">'+bars+'</svg>';
}

function dashboardHTML(){
  /* cards only, through the session's own seam: a draft is dealt by no
     deck, so counting it here would promise a card the deck cannot deal */
  const all = sessionCardPool();
  const donuts = deckSources().map(src => {
    const pool = all.filter(d => d.src === src);
    const m = pool.filter(d => isMastered(cardKey(d))).length;
    const seen = pool.filter(d => !isMastered(cardKey(d)) && progress.cards[cardKey(d)]).length;
    const unseen = pool.length - m - seen;
    return '<div class="tc">'+svgDonut([
      { v:m, c:'var(--brass)', t:'Mastered' },
      { v:seen, c:'var(--oxblood)', t:'In progress' },
      { v:unseen, c:'#274f43', t:'Unseen' },
    ], 92, String(m), 'of '+pool.length)
    + '<div class="tiny dim mt1">'+esc(srcLabel(src))+'</div></div>';
  }).join('');

  /* replays only re-ask what you already missed, so they would read as a
     spike exactly when you were struggling: keep them out of the trend */
  /* a Coffee and tea round (mode brew, js/ui-brew.js) and a liquor shelf round
     (mode backbar, js/ui-backbar.js) show under Recent rounds and are no
     level's, so they stay out of the trend as a replay does */
  const quizzes = (progress.quizzes || []).filter(q => !q.replay && q.mode !== 'brew' && q.mode !== 'backbar' && q.mode !== 'casks' && q.mode !== 'caskstyles' && q.mode !== 'caskhouses');
  const qVals = quizzes.slice(-20).map(q => Math.round(q.score / (q.total || 10) * 100));
  const quizBlock = qVals.length >= 2
    ? svgSpark(qVals, 220, 44, 100) + '<div class="tiny dim">last '+qVals.length+' rounds · best '+Math.max(...qVals)+'%</div>'
    : '<div class="tiny dim lh">Two quiz rounds unlock the trend line.</div>';

  const fc = srsForecast(7);
  const dayNames = ['Now','+1','+2','+3','+4','+5','+6'];
  const dueTotal = fc.reduce((a,b) => a+b, 0);
  const forecastBlock = dueTotal
    ? svgBars(fc, dayNames, 230, 58)
    : '<div class="tiny dim lh">Drill some flashcards and the review schedule builds itself.</div>';

  const drills = Object.entries(progress.practice || {}).filter(([,a]) => a && a.length >= 2);
  const drillBlock = drills.length
    ? drills.map(([id, arr]) => {
        const d = DRILLS.find(x => x.id === id);
        const vals = arr.slice(-12).map(e => e.v);
        const latest = vals[vals.length-1];
        return '<div class="row" style="gap:10px"><span class="tiny dim" style="width:120px;flex-shrink:0">'+esc(d ? d.name : id)+'</span>'
          + svgSpark(vals, 130, 30)
          + '<span class="tiny font-tix brass2">'+latest+(d ? ' '+esc(d.unit) : '')+'</span></div>';
      }).join('')
    : '';

  return '<div class="panel p5"><div class="eyebrow mb2">The night’s numbers</div>'
    + '<div class="row" style="gap:18px;justify-content:space-around;flex-wrap:wrap">'+donuts+'</div>'
    + '<div class="row mt3" style="gap:24px;align-items:flex-start;flex-wrap:wrap">'
    + '<div style="flex:1;min-width:230px"><div class="eyebrow mb1">Quiz trend</div>'+quizBlock+'</div>'
    + '<div style="flex:1;min-width:230px"><div class="eyebrow mb1">Reviews coming due</div>'+forecastBlock+'</div>'
    + '</div>'
    + (drillBlock ? '<div class="eyebrow mt3 mb1">Drill progress</div><div class="col-sm" style="gap:6px">'+drillBlock+'</div>' : '')
    + '</div>';
}

/* ---------------- THE BAR MANAGER’S NOTE: rules-based riff critique ---------------- */
/* Replaces the old Ask-Claude button. Deterministic per deal (seeded from the spec). */

function riffSeed(str){
  let h = 2166136261;
  for(let i=0;i<str.length;i++){ h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return () => { h = Math.imul(h ^ (h>>>15), 2246822507); h = Math.imul(h ^ (h>>>13), 3266489909); return ((h ^= h>>>16) >>> 0) / 4294967296; };
}
const pickSeeded = (rnd, arr) => arr[Math.floor(rnd()*arr.length)];

const RIFF_INGREDIENT_NOTES = [
  [/mezcal/i, "Mezcal will dominate the room — its smoke reads at half an ounce. If you want the template to still show through, split the base: one ounce mezcal, one ounce blanco."],
  [/blended scotch/i, "Blended scotch is gentler than its reputation — this will drink soft and malty. A bar spoon of Islay over the top would give it weather without taking over."],
  [/honey/i, "Honey syrup is richer and rounder than simple — most palates read it a shade sweeter at the same measure. Consider pulling it back an eighth, or lean in and call it deliberate."],
  [/maple/i, "Maple brings autumn and a faint bitterness at the finish. It loves aged spirits and quarrels politely with unaged ones."],
  [/orgeat/i, "Orgeat is doing two jobs — sweetness and almond body. Your drink now has one foot in tiki; a lime component and it’s fully across the border."],
  [/ginger syrup/i, "Ginger syrup bites back. It pairs beautifully with whiskey and rum, and it will happily bully a delicate gin."],
  [/demerara/i, "Demerara deepens without complicating — the safest upgrade in the well. Good call."],
  [/fino sherry/i, "Fino instead of vermouth is a dry, saline, nutty read — the drink gets quieter and more adult. Serve it colder than usual; sherry blooms with the chill."],
  [/blanc vermouth/i, "Blanc vermouth is sweeter than dry but brighter than rosso — it flatters citrus-forward gins and makes tequila taste expensive."],
  [/dry vermouth/i, "With dry vermouth this leans Continental — crisp, pale, before-dinner. Watch that your bitters don’t outweigh the wine."],
  [/^campari/i, "Campari as the base makes this an aperitivo drink, full stop — low-slung, bitter, sessionable. Own it: serve it before dinner and garnish with something orange."],
  [/pisco/i, "Pisco brings grape and altitude — floral, unoaked, a little wild. It rewards fresh citrus and resents heavy syrup."],
  [/cachaça|cacha/i, "Cachaça’s green funk is the point — don’t sand it down. Lime is its oldest friend."],
  [/mole bitters/i, "Mole bitters bring chocolate and chile warmth — made for agave and aged rum, surprisingly good over cognac."],
  [/peychaud/i, "Peychaud’s is lighter and more anise-forward than Angostura — it perfumes rather than anchors. Two dashes is a whisper, not a wall."],
  [/apple brandy/i, "Apple brandy is orchard-in-a-glass — it makes old templates taste like October. Bonded if you can get it; the 80-proof stuff disappears under sugar."],
  [/aged rum/i, "Aged rum slots into whiskey templates almost one-for-one — expect it rounder and a touch sweeter than the rye version of the same math."],
  [/tonic/i, "Tonic’s quinine is a flavor, not just fizz — it argues with heavily sweet drinks and loves botanical and bitter ones."],
  [/grapefruit soda/i, "Grapefruit soda self-balances — sweet, sour and bitter in one pour. Keep any added syrup out or it turns to candy."],
  [/cola/i, "Cola is already a finished cocktail’s worth of spice and sugar — the spirit is seasoning. A squeeze of lime keeps it honest."],
  [/dry sparkling wine/i, "Sparkling wine as mixer turns any build into an occasion — pour it last, over the back of a spoon, and don’t stir the wedding away."],
];

const RIFF_TWIST_NOTES = [
  [/egg white/i, "The egg white wants a dry shake first — hard, no ice — then the cold shake. It’ll mute the sharp edges and add three minutes of theater. Worth it."],
  [/soda/i, "Topping with soda makes it a long drink — rebalance in your head: the dilution is built in now, so keep the shake short and the ice fresh."],
  [/maraschino/i, "That quarter ounce of maraschino is the Martinez move — funky cherry-almond that reads as 'old money.' It counts toward your sweet total; adjust accordingly."],
  [/red wine/i, "The wine float is pure New York Sour lineage — pour it over the back of a spoon and let it sit like a sunset. Tell the guest to drink through it, not stir."],
  [/absinthe/i, "Absinthe is a seasoning here — rinse and dump, or one dash. At two dashes the anise annexes the drink."],
  [/half lemon, half lime/i, "Splitting the citrus is a bartender’s hedge that usually wins — lemon for lift, lime for bite. No spec change needed."],
  [/amaro/i, "Swapping toward amaro deepens and darkens — you’re trading wine’s freshness for root-and-herb weight. Start 1:1 with the original modifier before going all in."],
  [/split the base/i, "A split base is how half the modern classics were born — keep the two spirits in the same weight class or one will disappear."],
  [/campari/i, "Equal parts with Campari is Negroni logic — it will work, it always works, but it stops being your riff and starts being their family."],
  [/citrus peels/i, "Two expressed peels layer the aromatics — orange for warmth, lemon for lift. Express high and let the oils rain."],
  [/salt/i, "The pinch of salt isn’t for salinity — it suppresses bitterness and rounds sweetness. The cheapest upgrade in bartending."],
  [/bitters over the top|dash of bitters/i, "Bitters over the top aromatize every sip without recoloring the drink beneath — drag a straw through for marbling."],
  [/rich liqueur/i, "A bar-spoon of rich liqueur as the sweetener is the Sazerac school — flavor and sugar in one move. Choose one that agrees with your base’s barrel time."],
];

const RIFF_GLASS = {
  'Sour': ["Coupe, up, no ice", "A fat lemon twist, expressed and perched"],
  'Spirit & Vermouth': ["Nick & Nora, stirred silk-cold", "Brandied cherry, or a twist if it leans dry"],
  'Old Fashioned': ["Rocks glass over one large cube", "Expressed orange peel, skin-side down first"],
  'Highball': ["Collins over spear ice, built cold", "Match the garnish to the mixer — citrus for soda, botanical for tonic"],
};

const RIFF_NAME_BANKS = {
  lead: {
    'Whiskey': ['Rail Yard','Copper','Kentucky','Porter’s','Night Shift','Foundry','Ember'],
    'Rum': ['Harbor','Trade Wind','Cane','Lighthouse','Corsair','Galley'],
    'Gin': ['Botanist’s','Juniper','Greenhouse','Parlor','Marlow’s','Vesper Street'],
    'Vodka': ['Silver','Northern','Midnight','Icehouse','Loyal'],
    'Tequila': ['Agave','Sonoran','Vaquero’s','Blue Hour','Cantina'],
    'Brandy': ['Orchard','Vineyard','Coach House','Armistice','October'],
    'Aperitivo': ['Piazza','Vermilion','Sundown','Milanese','Aperitivo Hour'],
    'default': ['House','Ledger’s','Corner Booth','Last Call','Well’s End'],
  },
  tail: {
    smoke: ['Smoke Signal','Bonfire','Signal Fire','Ash & Oak'],
    honey: ['Beeline','Apiary','Gold Rush Redux','Honey Trap'],
    maple: ['Cabin Fever','Sugarhouse','Late Harvest'],
    ginger: ['Sting','Rickshaw','Sharp Word'],
    sherry: ['Fino Point','Solera','Andalusia'],
    wine: ['Sunset District','Claret Cloud','Vin Rouge'],
    egg: ['Silk Road','Cloud Cover','Feather Bed'],
    absinthe: ['Green Hour','Wormwood','Old Ghost'],
    default: ['Accord','Correction','Detour','Alibi','Overture','Postscript','Handshake','Sidebar'],
  },
};

function critiqueRiff(frame, deal){
  const pseudo = { spec: deal.resolved };
  const b = balanceOf(pseudo);
  const notes = [];

  /* 1 — the math, checked against the family’s target */
  if(frame.fam === 'Sour'){
    const gap = b.sweet - b.sour;
    if(Math.abs(gap) <= 0.25) notes.push("The math checks out: "+ozNice(b.strong)+" strong against "+ozNice(b.sour)+" sour and "+ozNice(b.sweet)+" sweet — textbook sour architecture.");
    else if(gap > 0.25) notes.push("You’re running "+ozNice(gap)+" oz sweet-heavy. With a rich syrup in play that will read as dessert — pull the sweet back or brighten the citrus.");
    else notes.push("You’re running "+ozNice(-gap)+" oz tart-heavy — bracing on the first sip, hollow by the third. Nudge the sweet up an eighth.");
  } else if(frame.fam === 'Spirit & Vermouth'){
    const ratio = b.modifier ? (b.strong / b.modifier) : 99;
    if(ratio >= 1.8 && ratio <= 2.4) notes.push("Two-to-one spirit to wine — the modern standard, and the right place to start any new marriage of the two.");
    else if(ratio < 1.8) notes.push("You’re wine-forward of the modern 2:1 — that’s the 1880s ratio, silkier and lower octane. Legitimate, just know you chose it.");
    else notes.push("Spirit-heavy of 2:1 — it will drink hot unless your stir is patient. Count thirty revolutions minimum.");
  } else if(frame.fam === 'Old Fashioned'){
    if(b.sweet <= 0.375) notes.push("Sweetness at "+ozNice(b.sweet)+" oz — a whisper, which is exactly what this family wants. The water from the stir is your real second ingredient.");
    else notes.push("At "+ozNice(b.sweet)+" oz of sweet this is drifting toward a slow-motion sour. The old-fashioned way is stingier — a quarter ounce, then let dilution finish the argument.");
  } else if(frame.fam === 'Highball'){
    const ratio = b.strong ? (b.long / b.strong) : 0;
    if(ratio >= 1.5) notes.push("Mixer at "+ozNice(b.long)+" oz over "+ozNice(b.strong)+" of spirit — proper highball proportions. The drink is temperature and bubbles now; build it ice-cold and barely stir.");
    else notes.push("Your mixer’s running short at "+ozNice(b.long)+" oz — under 1.5× the spirit, it’s a strong drink with fizz, not a highball. Either commit taller or serve it over one big rock and call it something else.");
  }

  /* 2 — ingredient-aware observations */
  const allPicks = Object.values(deal.picks).join(' ');
  RIFF_INGREDIENT_NOTES.forEach(([re, note]) => { if(re.test(allPicks)) notes.push(note); });

  /* 3 — the twist */
  const twistNote = RIFF_TWIST_NOTES.find(([re]) => re.test(deal.twist));
  if(twistNote) notes.push(twistNote[1]);

  /* 4 — glass & garnish */
  const gg = RIFF_GLASS[frame.fam] || RIFF_GLASS['Sour'];

  /* 5 — three names, seeded so the note doesn’t reshuffle on re-render */
  const rnd = riffSeed(deal.resolved.join('|') + deal.twist);
  const sp = baseSpirit(deal.picks.base || '') || 'default';
  const leads = RIFF_NAME_BANKS.lead[sp] || RIFF_NAME_BANKS.lead.default;
  let tailKey = 'default';
  if(/mezcal|scotch/i.test(allPicks)) tailKey = 'smoke';
  else if(/honey/i.test(allPicks)) tailKey = 'honey';
  else if(/maple/i.test(allPicks)) tailKey = 'maple';
  else if(/ginger/i.test(allPicks)) tailKey = 'ginger';
  else if(/sherry/i.test(allPicks)) tailKey = 'sherry';
  else if(/red wine/i.test(deal.twist)) tailKey = 'wine';
  else if(/egg white/i.test(deal.twist)) tailKey = 'egg';
  else if(/absinthe/i.test(deal.twist)) tailKey = 'absinthe';
  const tails = RIFF_NAME_BANKS.tail[tailKey];
  const names = new Set();
  let guard = 0;
  while(names.size < 3 && guard++ < 24){
    names.add(rnd() < 0.5 ? 'The ' + pickSeeded(rnd, leads) + ' ' + pickSeeded(rnd, RIFF_NAME_BANKS.tail.default)
                          : 'The ' + pickSeeded(rnd, tails));
  }

  return { notes, glass: gg[0], garnish: gg[1], names: [...names] };
}

/* The skip link points at #view, but this app routes on location.hash:
   letting the browser follow it leaves "#view" in the URL, applyRoute
   returns false for it, and a reload then lands on Home instead of the
   tab that was open. So the link moves focus itself and the hash stays. */
(function(){
  const skip = document.querySelector('a.skip');
  if(!skip) return;
  skip.addEventListener('click', function(e){
    const v = document.getElementById('view');
    if(!v) return;
    e.preventDefault();
    v.focus();
    v.scrollIntoView();
  });
})();

function critiqueHTML(frame, deal){
  const c = critiqueRiff(frame, deal);
  return '<div class="mgr-note">'
    + '<div class="mgr-seal">✿</div>'
    + '<div class="eyebrow" style="color:var(--oxblood)">Bar manager’s note</div>'
    + c.notes.map(n => '<div class="small lh">'+esc(n)+'</div>').join('')
    + '<div class="tix-rule"></div>'
    + '<div class="small"><span class="tix-label">Serve it </span>'+esc(c.glass)+'</div>'
    + '<div class="small"><span class="tix-label">Garnish </span>'+esc(c.garnish)+'</div>'
    + '<div class="small"><span class="tix-label">Call it </span>'+c.names.map(esc).join(' · ')+'</div>'
    + '</div>';
}
