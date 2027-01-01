/* Keep these preferences in the current visit, separate from the study record. */
const readingFolds = new Set();
let deckQuery = '';
function ledgerScene(){
  const mast = document.querySelector('header.masthead');
  if(!mast || !mast.querySelector) return;
  const scene = ({brennans:'courtyard', casks:'casks', practise:'study', library:'library', more:'observatory'})[clusterOf(state.tab)] || '';
  if((mast.dataset.scene || '') === scene) return;
  const file = 'img/scene-'+scene+'-v1.webp';
  const img = mast.querySelector('img'), small = mast.querySelector('source');
  if(!img || !small) return;
  if(scene) mast.dataset.scene = scene;
  else delete mast.dataset.scene;
  small.srcset = scene ? file : 'img/explorers-library-768-v1.webp';
  img.src = scene ? file : 'img/explorers-library.webp';
}
function readingGroup(node, label, key){
  const fold = document.createElement('details'), title = document.createElement('summary');
  fold.className = 'reading-group';
  title.textContent = label;
  title.id = 'read-' + key;
  fold.open = readingFolds.has(key);
  fold.addEventListener('toggle', () => {
    if(fold.isConnected && !fold.dataset.filtered){
      if(fold.open) readingFolds.add(key);
      else readingFolds.delete(key);
    }
  });
  node.before(fold);
  fold.append(title,node);
  return fold;
}
function organiseReading(view){
  if(!view.querySelectorAll || !view.ownerDocument) return;
  if(state.tab === 'casks'){
    for(const node of view.querySelectorAll('.caskstyle-home,.caskhouse-home')){
      const id = node.id, h = node.querySelector('h3');
      readingGroup(node,h.textContent,id);
      h.classList.add('reading-label');
      for(const section of node.querySelectorAll('.caskstyle-family')){
        const family = section.querySelector('h4');
        readingGroup(section,family.textContent,family.id);
        family.classList.add('reading-label');
      }
    }
    return;
  }
  if(state.tab !== 'flashcards') return;
  const pick = view.querySelector('.fc-pick'), first = pick && pick.querySelector('[aria-labelledby="fc-house-h"]');
  if(!first) return;
  const find = document.createElement('div');
  find.className = 'deck-find';
  find.innerHTML = '<label for="deck-query">Find a deck or round</label><input id="deck-query" class="input" type="search" placeholder="Try Cognac, coffee or service"><span role="status"></span>';
  first.before(find);
  const input = find.querySelector('input'), status = find.querySelector('span');
  const groups = [];
  const keyOf = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  first.querySelector('h3').classList.add('reading-label');
  for(const [i,node] of Array.from(pick.querySelectorAll('nav.quiet.rows, .cask-door')).entries()){
    const parent = node.parentElement, h = parent.querySelector('h3');
    const label = node.getAttribute('aria-label') || node.querySelector('h3').textContent;
    const rows = node.matches('nav') ? Array.from(node.children) : [node];
    const key = parent.getAttribute('aria-labelledby')+'-'+i;
    const wrap = parent === first ? node : parent;
    const fold = readingGroup(wrap,label,key);
    if(wrap === parent && h) h.classList.add('reading-label');
    groups.push({fold,key,rows:rows.map(row => [row,keyOf(label+' '+row.textContent)])});
  }
  function filter(){
    deckQuery = input.value;
    const q = keyOf(deckQuery);
    let total = 0;
    for(const {fold,key,rows} of groups){
      let count = 0;
      for(const [row,text] of rows){
        row.hidden = !!q && !text.includes(q);
        if(!row.hidden) count++;
      }
      total += count;
      fold.hidden = !count;
      if(q) fold.dataset.filtered = 'true';
      else delete fold.dataset.filtered;
      fold.open = q ? !!count : readingFolds.has(key);
    }
    status.textContent = q ? (total ? total + (total === 1 ? ' match' : ' matches') : 'No matches. Try a shorter word or change the level.') : '';
  }
  input.value = deckQuery;
  input.addEventListener('input',filter);
  filter();
}

/* ---------------- RENDER & EVENTS ---------------- */
const prTicks = {};  /* one stopwatch interval per drill id */
const TABS = [['home','Home'],['level','Levels'],['mine','More'],['record','Record and progress'],['videos','Videos'],['menu','Menu'],['casks','Whisky & Brandy'],['families','Families'],['library','Library'],['shots','Shots'],['na','Zero Proof'],['service','Behind the Stick'],['ontap','On Tap'],['coffee','Coffee & Tea'],['prep','Prep'],['producers','Producers'],['notes','Notes'],['flashcards','Flashcards'],['quiz','Quiz'],['practice','Practice'],['riffs','Riffs'],['tools','Tools']];
/* Announce something to assistive tech. The region is outside #view so it
   survives the innerHTML swap below. */
function say(msg){
  const el = document.getElementById('live');
  if(!el || !msg) return;
  el.textContent = '';                 /* force a change even if the text repeats */
  setTimeout(() => { el.textContent = msg; }, 30);
}

/* Every control carries a unique data-act/data-i/data-tab signature, so we can
   find "the same button" again after the DOM is rebuilt. Without this, render()
   destroys the focused element and the next Tab restarts from the masthead —
   which on a 365-row library is hundreds of presses. */
function focusSignature(el){
  if(!el || el === document.body) return null;
  const d = el.dataset || {};
  if(d.act && d.act.indexOf('scope-') === 0 && typeof scopeFocusSelector === 'function') return scopeFocusSelector(d);
  /* selects and inputs have no data-act but do have stable ids — without
     this, every filter change dropped focus to <body> and arrow-browsing a
     select was impossible */
  if(!d.act && !d.tab && !d.cluster) return el.id ? '#' + (window.CSS && CSS.escape ? CSS.escape(el.id) : el.id) : null;
  return ['act','tab','cluster','i','k','d','s','m','c','f','v','t','id','n','deck','mode']
    .filter(k => d[k] !== undefined)
    .map(k => '[data-' + k + '="' + String(d[k]).replace(/"/g, '\\"') + '"]')
    .join('');
}

function render(kind){
  let sig = focusSignature(document.activeElement);
  /* a screen's state settled before its address is written (js/ui-nav.js) */
  if(typeof navNormalise === 'function') navNormalise();
  syncRoute(kind);
  /* the history model keeps the control that opened each screen, so a pop
     puts focus back on it (design 2.3) */
  if(typeof navOpener === 'function') sig = navOpener(sig);
  renderNav();
  const view = document.getElementById('view');
  /* The fallback is not defensive padding: an unmapped tab was a hard
     TypeError that blanked the whole app, and a stale hash from an older
     build is enough to cause one. Landing on Home is a recoverable state; a
     white screen is not. */
  const views = {home:renderHome, menu:renderMenu, casks:renderCasks, families:renderFamilies, library:renderLibrary,
    shots:renderShots, na:renderNA, service:renderService, ontap:renderOnTap, coffee:renderCoffee, producers:renderProducers, prep:renderPrep,
    flashcards:renderFlashcards, quiz:renderQuiz, riffs:renderRiffs,
    practice:renderPractice, tools:renderTools, notes:renderNotes, level:renderLevel, mine:renderMine,
    record:renderRecord, videos:renderVideos};
  if(!views[state.tab]) state.tab = 'home';
  /* One visual vocabulary, with a compact masthead inside the library.
     Presentation only: routing and stored study records stay untouched. */
  document.body.dataset.ledgerPage = state.tab;
  view.dataset.tab = state.tab;
  if(document.querySelector) ledgerScene();
  /* the one Back on every screen but Home, then the Library's shelf on its
     tabs (js/ui-levels.js clusterChromeHTML) */
  view.innerHTML = clusterChromeHTML() + views[state.tab]();
  organiseReading(view);
  /* a new screen lands at its top; a pop's scroll is put back by the router */
  if(typeof NAV !== 'undefined' && NAV.kind === 'push'){ try{ window.scrollTo(0, 0); }catch(e){} }
  /* a new screen: focus its heading, or the view, without scrolling it
     (design 2.3); the control that opened it is not on this screen, and a
     same-named control further down must not drag the page to it */
  const pushed = typeof NAV !== 'undefined' && NAV.kind === 'push';
  if(pushed){
    const hd = view.querySelector('h2[tabindex="-1"]') || view;
    try{ hd.focus({ preventScroll:true }); }catch(e){ try{ view.focus(); }catch(e2){} }
  }
  else if(sig){
    let back = null;
    try{ back = document.querySelector(sig); }catch(e){}
    /* !back.disabled: focus() on a disabled control is a spec-defined no-op,
       so the designed fallback below was unreachable on the app's single most
       repeated act — answering a question disables the tapped option, the
       signature still matches it, and a Tab user restarted from the masthead
       after EVERY answer. A disabled match is a gone control. */
    if(back && back.focus && !back.disabled){
      for(let group=back.parentElement; group && group!==view; group=group.parentElement){
        if(group.matches && group.matches('details.reading-group')) group.open=true;
      }
      back.focus();
    }
    else { try{ view.focus({ preventScroll:true }); }catch(e){ view.focus(); } }   /* the control is gone: land in the view, not at the top */
  }
  /* bring whatever the user just opened into sight */
  const opened = document.querySelector('[data-open="1"]');
  if(opened && opened.scrollIntoView){
    /* a heading is a place to arrive (the Record door): its top, and focus,
       so a screen reader starts there; anything else is centred */
    if(/^H[1-6]$/.test(opened.tagName)){ opened.scrollIntoView({ block:'start' }); if(opened.focus) opened.focus(); }
    else opened.scrollIntoView({ block:'center' });
  }
  const tc = document.getElementById('tst-cat');
  if(tc) tc.addEventListener('change', e => {
    /* snapshot the typed fields BEFORE the render eats them — the click
       handler's capture never runs for a select's change event */
    const l = document.getElementById('tst-label'); if(l) state.tast.label = l.value;
    const n = document.getElementById('tst-notes'); if(n) state.tast.notes = n.value;
    state.tast.cat = e.target.value; state.tast.nose = []; render();
  });
  /* Targeted repaints, the batch-out pattern: a render() per keystroke
     replaced the focused input after ONE character and the next keystroke
     went to <body>. The output block repaints; the input the user is typing
     in survives untouched. */
  [['conv-val','convVal','conv-out'],['cost-price','bottlePrice','cost-out'],['cost-ml','bottleMl','cost-out'],['cost-target','targetPour','cost-out']].forEach(function(o){
    const el2 = document.getElementById(o[0]);
    if(el2) el2.addEventListener('input', function(e){
      state.tools[o[1]] = e.target.value;
      const out = document.getElementById(o[2]);
      if(out) out.innerHTML = (o[2]==='conv-out' ? convOutHTML() : costTicketHTML());
      else render();
    });
  });
  const sd = document.getElementById('shot-drink');
  if(sd) sd.addEventListener('change', e => { state.shots.rDrink = Number(e.target.value); render(); });
  const sc = document.getElementById('shot-count');
  if(sc) sc.addEventListener('input', e => {
    state.shots.rCount = Math.max(1, Math.min(30, Number(e.target.value)||1));
    const out = document.getElementById('shot-round-out');
    if(out) out.innerHTML = shotRoundHTML();
  });
  const td = document.getElementById('tool-drink');
  if(td) td.addEventListener('change', e => { state.tools.drink = Number(e.target.value); render(); });
  const bd = document.getElementById('bar-drink');
  if(bd) bd.addEventListener('change', e => { state.tools.barDrink = Number(e.target.value); render(); });
  const ts = document.getElementById('tool-serv');
  if(ts) ts.addEventListener('input', e => {
    state.tools.serv = Math.max(1, Math.min(200, Number(e.target.value)||1));
    const out = document.getElementById('batch-out');
    if(out) out.innerHTML = batchOutHTML();
  });
  /* a book's key is still `tier` in state; the render drops a book the
     chosen level does not hold (bookHeld) */
  [['fc-family','fc','family'],['fc-spirit','fc','spirit'],['fc-book','fc','tier'],['fc-section','fc','section'],['lib-book','lib','tier'],['lib-level','lib','level']].forEach(([id,obj,key]) => {
    const sel = document.getElementById(id);
    if(sel) sel.addEventListener('change', e => {
      state[obj][key] = e.target.value;
      if(obj==='lib') state.lib.open = null;
      render();
    });
  });
  const photo = document.getElementById('imp-photo');
  if(photo) photo.addEventListener('change', e => { if(e.target.files[0]) importPhoto(e.target.files[0]); });
  const impF = document.getElementById('data-import-file');
  if(impF){
    impF.addEventListener('change', e => { if(e.target.files[0]) dataImport(e.target.files[0]); });
    fillStorageLine();
  }
  /* the desk file another device downloaded: a picker, like the photo and
     the backup, because a file input holds nothing a render can lose */
  const deskF = document.getElementById('desk-file');
  if(deskF) deskF.addEventListener('change', e => { if(e.target.files[0]) importDeskFile(e.target.files[0]); });
  /* the House on Mine: the switch is a select, so its change is heard here
     rather than in the click handler, and the pack file is a picker like
     the desk file above (js/house-bar.js) */
  const hs = document.getElementById('house-switch');
  if(hs) hs.addEventListener('change', e => { houseSwitch(e.target.value); });
  const hf = document.getElementById('house-file');
  if(hf) hf.addEventListener('change', e => { if(e.target.files[0]) houseImportFile(e.target.files[0]); });
  /* Say it back's list of the house's drinks: a select, heard on change */
  const hsi = document.getElementById('hs-item');
  if(hsi) hsi.addEventListener('change', e => { houseSayPick(e.target.value); });
  /* the two house doors on Mine: the shared reader or reviewer drawn into
     its root under the line, from the house, after every paint */
  if(typeof houseAfterRender === 'function') houseAfterRender();
  /* the sticky Back's observer and the level page's search box (js/ui-nav.js) */
  if(typeof navAfterRender === 'function') navAfterRender();
  if(typeof fallAfterRender === 'function') fallAfterRender();
  if(typeof barCompassAfterRender === 'function') barCompassAfterRender();
  if(typeof houseFlowAfterRender === 'function') houseFlowAfterRender();
  if(typeof brewAfterRender === 'function') brewAfterRender();
  if(typeof backbarAfterRender === 'function') backbarAfterRender();
  if(typeof caskAfterRender === 'function') caskAfterRender();
  if(typeof caskHouseAfterRender === 'function') caskHouseAfterRender();
  /* Guarded on the element, not on state.tab, like every other post-paint
     hook in this function. It asks YouTube about the ONE film the reader
     opened, and nothing at all on any other tab. */
  if(typeof cofAfter === 'function') cofAfter();
  const search = document.getElementById('lib-search');
  if(search){
    search.addEventListener('input', e => {
      state.lib.q = e.target.value; state.lib.open = null;
      syncRoute();
      document.getElementById('lib-list').innerHTML = libListHTML();
      document.getElementById('lib-count').textContent = libList().length + ' drinks';
    });
  }
}

/* ---------------- NAV EVENTS (clusters, bottom nav, sheet, search) ---------------- */
function navClick(e){
  const sc = e.target.closest('[data-search]');
  if(sc){ openSearch(); return; }
  const cl = e.target.closest('[data-cluster]');
  if(cl){
    navTab(cl.dataset.cluster);
    return;
  }
  const b = e.target.closest('[data-tab]');
  if(b){
    state.tab = b.dataset.tab;
    state.sheet = null;
    render();
  }
}
/* A tab lands on its root, never on a remembered sub-screen, so the same tap
   always does the same thing; the lit tab on its root scrolls to the top and
   writes no history (design 2.1). The house's word lands on the house's list
   with nothing open on it: a card, a section, a search, the editor or a
   sub-view (The Bar Compass, Fall 2026, the stock, Add drinks) is closed, so
   a tap from any of them is the root, and a tap on the root only scrolls. */
function navTab(ck){
  const row = NAV_CLUSTERS.find(([k]) => k===ck);
  if(!row) return;
  const before = typeof screenKey === 'function' ? screenKey() : null;
  state.sheet = null; state.scopeOpen = '';
  state.tab = row[2][0];
  if(ck === 'practise'){ state.fc.stage = 'pick'; if(state.scopeAll) state.scopeAll.flashcards = false; }
  else if(ck === 'brennans'){
    state.menu.view = 'menu'; state.menu.open = null;
    if(typeof hsState === 'function'){ const st = hsState(); st.open = null; st.sec = ''; st.q = ''; st.editAll = false; st.deck = null; st.jump = null; }
    if(typeof NAV_WANT_SEC !== 'undefined') NAV_WANT_SEC = null;
  }
  else if(ck === 'library'){ state.lib = { q:'', fam:'All', tier:'All', open:null, level: typeof chosenLevel === 'function' ? chosenLevel() : null }; }
  else if(ck === 'casks' && typeof caskOpen === 'function') caskOpen('');
  if(before !== null && typeof screenKey === 'function' && screenKey() === before){ try{ window.scrollTo(0, 0); }catch(e2){} }
  render();
}
document.getElementById('tabs').addEventListener('click', navClick);
document.getElementById('bnav').addEventListener('click', navClick);
document.getElementById('sheet').addEventListener('click', e => {
  if(e.target.closest('[data-sheet-close]')){ state.sheet = null; render(); return; }
  navClick(e);
});
document.getElementById('search-ol').addEventListener('click', e => {
  const row = e.target.closest('[data-hash]');
  if(row){ gotoHash(row.dataset.hash); return; }
  if(e.target.closest('[data-search-close]')) closeSearch();
});

/* the history model (js/ui-nav.js): a pop renders its entry with its scroll;
   a typed or linked address is adopted as one entry and rendered once */
window.addEventListener('popstate', e => { navPop(e); });
window.addEventListener('hashchange', () => { navHashChange(); });
/* a hash link inside the view goes through the router's push, never the
   browser's own entry (design 2.3: one user action, one entry) */
document.getElementById('view').addEventListener('click', e => {
  const a = e.target.closest && e.target.closest('a[href^="#/"]');
  if(!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
  e.preventDefault();
  gotoHash(a.getAttribute('href'));
}, true);

/* ---------------- KEYBOARD SHORTCUTS ---------------- */
document.addEventListener('keydown', e => {
  if(typeof LedgerTeaching !== 'undefined' && LedgerTeaching.isViewerOpen && LedgerTeaching.isViewerOpen()) return;
  const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
  if(search.open){
    if(e.key === 'Escape'){ closeSearch(); e.preventDefault(); }
    else if(e.key === 'ArrowDown'){ search.sel++; renderSearch(); e.preventDefault(); }
    else if(e.key === 'ArrowUp'){ search.sel = Math.max(0, search.sel-1); renderSearch(); e.preventDefault(); }
    else if(e.key === 'Enter'){
      /* if the user tabbed to a row, honour THAT row — not the arrow highlight */
      const row = (e.target.closest && e.target.closest('.search-row')) || document.querySelector('.search-row.sel');
      if(row) gotoHash(row.dataset.hash);
      e.preventDefault();
    }
    return;
  }
  /* Escape closes the topmost layer and never navigates: the scope chip's
     level list (design 2.3) */
  if(e.key === 'Escape' && state.scopeOpen){
    const root = state.scopeOpen;
    state.scopeOpen = ''; render();
    const opener = document.querySelector(scopeFocusSelector({ for:root }));
    if(opener && opener.focus) opener.focus({ preventScroll:true });
    e.preventDefault(); return;
  }
  if(typing) return;
  if(typeof quizLearnOwnsKey === 'function' && quizLearnOwnsKey(e)) return;
  if(typeof houseFlowOwnsKey === 'function' && houseFlowOwnsKey(e)) return;
  if(typeof methodStudyOwnsKey === 'function' && methodStudyOwnsKey(e)) return;
  if(typeof fallOwnsKey === 'function' && fallOwnsKey(e)) return;
  if(typeof barCompassOwnsKey === 'function' && barCompassOwnsKey(e)) return;
  if(typeof brewOwnsKey === 'function' && brewOwnsKey(e)) return;
  if(typeof backbarOwnsKey === 'function' && backbarOwnsKey(e)) return;
  if(typeof caskOwnsKey === 'function' && caskOwnsKey(e)) return;
  if(typeof caskStyleOwnsKey === 'function' && caskStyleOwnsKey(e)) return;
  if(typeof caskHouseOwnsKey === 'function' && caskHouseOwnsKey(e)) return;
  if(e.key === '/'){ openSearch(); e.preventDefault(); return; }
  if(e.key === 'Escape' && state.sheet){ state.sheet = null; render(); return; }
  const click = sel => { const b = document.querySelector(sel); if(b){ b.click(); e.preventDefault(); return true; } return false; };
  if(state.tab==='flashcards' && state.fc.stage==='run'){
    if(e.key === ' ') {
      /* a focused button owns its own Space — the global flip was hijacking
         grade/pick/toggle activations and dead-ending cloze and service */
      const a = document.activeElement;
      if(a && a.closest && a.closest('button')) return;
      click('[data-act="fc-flip"]') || click('[data-act="fc-next"]');
      e.preventDefault(); return;
    }
    if(e.key === 'ArrowRight'){ if(click('[data-act="fc-grade"][data-ok="1"]')) return; }
    if(e.key === 'ArrowLeft'){ if(click('[data-act="fc-grade"][data-ok="0"]')) return; }
  }
  if(state.tab==='level' && state.lt && !state.lt.done && !state.lt.none){
    if(/^[1-4]$/.test(e.key)){
      const opts = document.querySelectorAll('[data-act="lt-pick"]');
      const b = opts[Number(e.key)-1]; if(b) b.click();
      e.preventDefault(); return;
    }
    if(e.key === 'Enter' || e.key === ' '){
      const a = document.activeElement;
      if(a && a.closest && a.closest('button')) return;
      click('[data-act="lt-next"]');
      e.preventDefault();
    }
    return;
  }
  if(state.tab==='quiz' && state.quiz.stage==='run'){
    if(/^[1-4]$/.test(e.key)){
      const opts = document.querySelectorAll('[data-act="quiz-pick"]');
      const b = opts[Number(e.key)-1]; if(b) b.click();
      e.preventDefault(); return;
    }
    if(e.key === 'Enter' || e.key === ' '){
      const a = document.activeElement;
      if(a && a.closest && a.closest('button')) return;   /* native activation wins */
      click('[data-act="quiz-next"]');
      e.preventDefault();
    }
    return;
  }
  /* one key per cluster, however many there are. A fixed [1-4] is one
     cluster-deletion away from destructuring undefined, and the throw would
     be on a keypress nobody would think to report. */
  if(/^[1-9]$/.test(e.key) && NAV_CLUSTERS[Number(e.key)-1]){
    navTab(NAV_CLUSTERS[Number(e.key)-1][0]);
  }
});

document.getElementById('view').addEventListener('click', e => {
  if(e.target.closest('[data-search]')){ openSearch(); return; }
  const el = e.target.closest('[data-act]'); if(!el) return;
  const act = el.dataset.act;
  const _tn = document.getElementById('tst-notes'); if(_tn) state.tast.notes = _tn.value;
  const _tl = document.getElementById('tst-label'); if(_tl) state.tast.label = _tl.value;
  /* same rule for the Menu tab form: render() destroys the inputs, so any act
     that repaints mid-edit must read them back into state first */
  if(state.menu && state.menu.form) captureBarForm();
  /* and the importer's two boxes, HERE as well as in captureLiveInputs: the
     Read button is an act, so it has to see what was just pasted, and
     captureLiveInputs runs after every act rather than before this one. */
  if(typeof captureImport === 'function') captureImport();
  const fc = state.fc, z = state.quiz;
  /* the four tabs' own acts: Back, a deck, a round, a door on a level page,
     the scope chip (js/ui-nav.js); each says whether it repaints */
  if(typeof navAct === 'function'){
    const r = navAct(act, el.dataset, el);
    if(r === 'done') return;
    if(r === 'render'){ captureLiveInputs(); render(); return; }
  }
  if(act==='go'){ state.tab = el.dataset.tab;
    /* optional deep links, so "Quiz your list" opens the quiz ON the list
       instead of leaving the promise at the tab door */
    if(el.dataset.view) state.practice.view = el.dataset.view;
    if(el.dataset.v && state.tab === 'tools') state.tools.view = el.dataset.v;
    /* a round's door deals the round; a source's door opens its deck */
    if(el.dataset.mode && typeof startRound === 'function'){ if(!startRound(el.dataset.mode)){ state.quiz.stage = 'setup'; } }
    else if(el.dataset.mode){ state.quiz.mode = el.dataset.mode; state.quiz.stage = 'setup'; }
    if(el.dataset.src && typeof openDeck === 'function' && el.dataset.src === 'My Bar') openDeck('menu');
    else if(el.dataset.src){ state.fc.src = el.dataset.src; state.fc.family='All'; state.fc.spirit='All'; state.fc.tier='All'; state.fc.stage = 'setup'; state.fc.level = null; state.fc.sub = null; }
    if(state.tab === 'flashcards' && !el.dataset.src) state.fc.stage = 'pick';
    /* the Library by a plain door is its root at the chosen level; a level's
       Read door comes through applyTarget and keeps its filter */
    if(state.tab === 'library'){ state.lib.open = null; state.lib.level = typeof chosenLevel === 'function' ? chosenLevel() : null; }
  }
  else if(act==='level-open'){ openLevel(Number(el.dataset.n)); }
  else if(act==='door'){ openDoor(el.dataset.d); }
  else if(act==='train'){
    const t = trainTarget(el.dataset.m, Number(el.dataset.n), el.dataset.s);
    if(!applyTarget(t)) return;
    state.level.n = Number(el.dataset.n);
  }
  /* a book on a level page: the Library at that level and that book */
  else if(act==='book'){
    if(!applyTarget(bookTarget(Number(el.dataset.n), Number(el.dataset.t)))) return;
    state.level.n = Number(el.dataset.n);
  }
  /* a test being sat goes on where it was; else a fresh sitting */
  else if(act==='lt-start'){
    if(el.dataset.resume && state.lt && !state.lt.done){ state.level.n = state.lt.n; state.tab = 'level'; }
    else { const t = ltStart(Number(el.dataset.n)); state.level.n = t.n; state.tab = 'level'; }
  }
  else if(act==='lt-pick'){
    const ok = ltPick(Number(el.dataset.i));
    const q = state.lt && state.lt.qs[state.lt.idx];
    if(q) say((ok ? 'Correct. ' : 'Not this time. The answer is ' + q.answer + '. ') + (q.explain || ''));
  }
  else if(act==='lt-next'){ ltNext(); if(state.lt && state.lt.done) say(state.lt.misses.length ? 'The test is done. What got away is below, with the right answers.' : 'The test is done. Nothing got away.'); }
  else if(act==='lt-close'){ const n = state.lt ? state.lt.n : state.level.n; openLevel(n); }
  else if(act==='fc-level-clear'){ state.fc.level = null; state.fc.sub = null; }
  else if(act==='fam-open'){ state.famOpen = state.famOpen===el.dataset.fam ? null : el.dataset.fam; }
  else if(act==='fam-goto'){ state.lib = { q:'', fam:el.dataset.fam, tier:'All', open:null }; state.tab='library'; }
  else if(act==='lib-fam'){ state.lib.fam = el.dataset.fam; state.lib.open=null; }
  else if(act==='lib-toggle'){ const i=Number(el.dataset.i); state.lib.open = state.lib.open===i ? null : i; }
  else if(act==='lib-print'){ state.lib.print = true; }
  else if(act==='lib-print-go'){ window.print(); return; }
  else if(act==='fc-drill-weak'){
    /* the record's weakest cards: a deck of those, on the one card screen */
    if(typeof startMisses === 'function'){ if(!startMisses([el.dataset.k])) return; }
    else {
      const card = allDrinks().filter(d => cardKey(d) === el.dataset.k);
      if(card.length){ state.tab = 'flashcards'; Object.assign(fc, { stage:'run', mode:'name2spec', deck:card, idx:0, right:0, wrong:0, missed:[] }); prepCard(); }
    } }
  else if(act==='fc-src'){
    fc.src = el.dataset.s; fc.family = 'All'; fc.spirit = 'All';
    /* choosing a source is choosing the deck: a level's filter ends here */
    fc.level = null; fc.sub = null; fc.section = 'All';
    if(fc.src!=='Cocktails' && fc.src!=='All') fc.tier = 'All'; }
  else if(act==='fc-board-src'){ fc.boardSrc = el.dataset.s; fc.boardOpen = null; }
  else if(act==='fc-special'){ fc.special = el.dataset.s; }
  else if(act==='fc-smart'){ fc.smart = !fc.smart; }
  else if(act==='fc-board'){ fc.stage='board'; fc.boardOpen=null; }
  else if(act==='fc-board-open'){ const i=Number(el.dataset.i); fc.boardOpen = fc.boardOpen===i ? null : i; }
  else if(act==='fc-reset'){
    if(confirm('Reset all flashcard records? Your quiz history will be kept.')){
      progress.cards = {}; saveProgress();
    } }
  else if(act==='fc-start'){
    /* only the cards the mode can ask: a beer card has no build to assemble */
    const row = FC_MODES.find(function(x){ return x[0] === el.dataset.mode; });
    const pool = fcPool().filter(row ? row[3] : function(){ return true; }); if(!pool.length) return;
    const deck = fc.smart ? pool.slice().sort(function(a,b){ return weakScore(cardKey(b))-weakScore(cardKey(a)); }) : shuffle(pool);
    Object.assign(fc, { stage:'run', mode:el.dataset.mode, deck:deck, idx:0, right:0, wrong:0, missed:[] });
    prepCard(); }
  else if(act==='fc-rerun-miss'){
    const all = allDrinks();
    const row = FC_MODES.find(function(x){ return x[0] === fc.mode; });
    const deck = shuffle(fc.missed.map(function(k){
      return typeof cardByKey === 'function' ? cardByKey(k) : all.filter(function(d){ return cardKey(d)===k; })[0];
    }).filter(Boolean).filter(row ? row[3] : function(){ return true; }));
    if(!deck.length) return;
    Object.assign(fc, { stage:'run', deck:deck, idx:0, right:0, wrong:0, missed:[] });
    prepCard(); }
  else if(act==='fc-flip'){ fc.flipped = true; }
  else if(act==='fc-grade'){
    if(fc.deck[fc.idx] && ['Fall 2026','Bar Compass','Brew Guide','Back Bar','Cask Styles'].indexOf(fc.deck[fc.idx].src) >= 0 && !fc.flipped) return;
    /* a Producers and flagships card (js/ui-caskhouses.js) is graded only after Flip */
    if(fc.deck[fc.idx] && fc.deck[fc.idx].src === 'Cask Houses' && !fc.flipped) return;
    say(el.dataset.ok==='1' ? 'Marked correct.' : 'Marked missed.');
    recordCard(el.dataset.ok==='1');
    fc.idx++; prepCard(); }
  else if(act==='fc-toggle-line'){
    if(!fc.checked){ const i=Number(el.dataset.i); const p=fc.sel.indexOf(i);
      if(p>=0) fc.sel.splice(p,1); else fc.sel.push(i); } }
  else if(act==='fc-check'){
    if(!fc.checked && fc.sel.length){
      const required = fc.pool.map((p,i)=>(p.ok && !p.opt)?i:-1).filter(i=>i>=0);
      const decoys   = fc.pool.map((p,i)=>p.ok?-1:i).filter(i=>i>=0);
      const ok = required.every(i=>fc.sel.includes(i)) && !decoys.some(i=>fc.sel.includes(i));
      recordCard(ok); fc.lastOk = ok; fc.checked = true; } }
  else if(act==='fc-cloze-pick'){
    if(fc.picked===null){
      fc.picked = Number(el.dataset.i);
      const ok = fc.opts[fc.picked] === fc.deck[fc.idx].spec[fc.clozeIdx];
      recordCard(ok); fc.lastOk = ok; } }
  else if(act==='fc-svc-pick'){
    const s = fc.svc;
    if(s && s.picked[el.dataset.f] === undefined){
      s.picked[el.dataset.f] = Number(el.dataset.i);
      if(s.fields.every(f => s.picked[f] !== undefined)){
        const c = fc.deck[fc.idx];
        const ok = s.fields.every(f => s.opts[f][s.picked[f]] === (s.keyed && s.keyed[f] ? s.keyed[f](c[f]) : c[f]));
        recordCard(ok); fc.lastOk = ok;
        say(ok ? 'Service details matched.' : 'Compare the recorded service details below.');
      }
    } }
  else if(act==='fc-next'){ fc.idx++; prepCard(); }
  else if(act==='fc-quit'){ fc.stage = fc.deckId && fc.deckId !== 'due' && fc.deckId !== 'session' ? 'setup' : 'pick'; if(state.sess) state.sess.active = false; }
  else if(act==='sess-start'){ startSession(); }
  else if(act==='sess-quiz'){
    state.sess.step = 'quiz';
    state.tab = 'quiz';
    /* quiz the deck you just drilled, not the whole 365-drink canon */
    Object.assign(state.quiz, { stage:'run', mode:'mixed', round:buildRound('mixed', state.fc.deck), idx:0, picked:null, score:0, missedQ:[], replay:false });
  }
  else if(act==='sess-resume'){
    const st = state.sess.step;
    state.tab = st==='cards' ? 'flashcards' : st==='quiz' ? 'quiz' : 'practice';
    if(st==='drill') state.practice.view = 'drills'; }
  else if(act==='sess-drill'){
    say('Quiz done. Last step: the drill.');
    state.sess.step = 'drill';
    state.quiz.stage = 'setup';
    state.tab = 'practice';
    state.practice.view = 'drills';
  }
  else if(act==='sess-nobar'){
    recordSessionComplete(false, state.sess && state.sess.night);
    state.sess.active = false;
    state.tab = 'home';
  }
  else if(act==='sess-hands'){
    state.sess = { active:true, step:'drill', night: dateKey(0) };
    state.tab = 'practice';
    state.practice.view = 'drills';
  }
  else if(act==='sess-end'){
    state.sess.active = false;
    state.fc.stage = 'setup';
    state.tab = 'home';
  }
  /* a section's round (js/house-study.js) ends when the setup is touched */
  else if(act==='quiz-mode'){ z.mode = el.dataset.m; z.section = null; }
  else if(act==='quiz-quit'){ z.stage='setup'; z.section = null; if(state.sess) state.sess.active=false; }
  else if(act==='quiz-start'){ Object.assign(z, { stage:'run', round:buildRound(z.mode), idx:0, picked:null, score:0, missedQ:[], replay:false }); }
  else if(act==='quiz-pick'){
    if(z.picked!==null) return;
    z.picked = Number(el.dataset.i);
    const q = z.round[z.idx];
    const right = q.options[z.picked]===q.answer;
    /* a bank question answered right is met at its level (js/levels.js) */
    if(q.qkey && typeof qaRecord === 'function') qaRecord(q.qkey, right);
    if(right) z.score++;
    else z.missedQ.push(q);
    say((right ? 'Correct. ' : 'Not quite. The answer is ' + q.answer + '. ') + (q.explain||'')); }
  else if(act==='quiz-next'){
    if(z.idx+1 >= z.round.length){
      /* replays re-ask only the questions you already missed, so logging them
         as ordinary rounds inflates the dashboard trend most for the learner
         who is struggling most */
      /* a Pair the menu round is a house drill: it rides no quiz history,
         no backup row and no dashboard trend (progress.house is its record,
         and only from piece 10) */
      /* a Coffee and tea round (mode brew, js/ui-brew.js), a liquor shelf
         round (mode backbar, js/ui-backbar.js) and a style round (mode
         caskstyles, js/ui-caskstyles.js) and a producers round (mode
         caskhouses, js/ui-caskhouses.js) are written here
         as one Recent rounds row and kept out of the dashboard's trend
         line beside the replays (js/ui-new.js), since it is no level's */
      if(z.mode !== 'housepair'){
        progress.quizzes = [...(progress.quizzes||[]), { date:new Date().toLocaleDateString(), ts:Date.now(),
          score:z.score, total:z.round.length, mode:z.mode||'mixed', replay: !!z.replay }].slice(-20);
        saveProgress();
      }
      /* cards + quiz banks the night even if the drill never happens — without
         this, closing the tab here loses the streak entirely */
      if(state.sess && state.sess.active && state.sess.step==='quiz') recordSessionComplete(false, state.sess.night);
      z.stage = 'done';
      /* the results read from their top (the round's own entry, replaced) */
      try{ window.scrollTo(0, 0); }catch(e){}
    } else { z.idx++; z.picked = null; } }
  else if(act==='quiz-replay'){
    if(z.missedQ.length){
      Object.assign(z, { stage:'run', round:shuffle(z.missedQ), idx:0, picked:null, score:0, missedQ:[], replay:true });
    } }
  else if(act==='riff-frame'){ state.riff.frame = RIFFS[Number(el.dataset.f)]; state.riff.critique = false; dealRiff(); }
  else if(act==='riff-deal'){ state.riff.critique = false; dealRiff(); }
  else if(act==='riff-reveal'){ state.riff.revealed = true; }
  else if(act==='riff-back'){ state.riff.frame = null; state.riff.deal = null; state.riff.critique = false; }
  else if(act==='riff-critique'){ state.riff.critique = true; }
  else if(act==='pr-view'){ state.practice.view = el.dataset.v; }
  else if(act==='pr-flight'){ const i=Number(el.dataset.i); state.practice.flightOpen = state.practice.flightOpen===i ? null : i; }
  else if(act==='pr-method'){ state.practice.methodOpen = state.practice.methodOpen===el.dataset.t ? null : el.dataset.t; }
  else if(act==='tst-app'){ state.tast.appearance = state.tast.appearance===el.dataset.v ? null : el.dataset.v; }
  else if(act==='tst-nose'){
    const v = el.dataset.v; const i = state.tast.nose.indexOf(v);
    if(i>=0) state.tast.nose.splice(i,1); else state.tast.nose.push(v); }
  else if(act==='tst-axis'){
    const k = el.dataset.k, v = Number(el.dataset.v);
    state.tast.palate[k] = state.tast.palate[k]===v ? null : v; }
  else if(act==='tst-finish'){ state.tast.finish = state.tast.finish===el.dataset.v ? null : el.dataset.v; }
  else if(act==='tst-clear'){
    state.tast = { cat:state.tast.cat, label:'', appearance:null, nose:[], palate:{}, finish:null, notes:'' }; }
  else if(act==='tst-save'){
    const t = state.tast;
    if(!t.nose.length && !t.notes && !t.appearance) return;
    if(!progress.tastings) progress.tastings = [];
    progress.tastings.push({ date:new Date().toLocaleDateString(), ts:Date.now(), cat:t.cat, label:t.label||'(unnamed)',
      appearance:t.appearance, nose:[...t.nose], palate:{...t.palate}, finish:t.finish, notes:t.notes });
    progress.tastings = progress.tastings.slice(-100);
    saveProgress();
    state.tast = { cat:t.cat, label:'', appearance:null, nose:[], palate:{}, finish:null, notes:'' }; }
  else if(act==='tst-open'){ const i=Number(el.dataset.i); state.practice.noteOpen = state.practice.noteOpen===i ? null : i; }
  else if(act==='tst-del'){
    const i=Number(el.dataset.i);
    if(progress.tastings && progress.tastings[i]){ progress.tastings.splice(i,1); saveProgress(); }
    state.practice.noteOpen = null; }
  else if(act==='rail-deal'){ state.practice.rail = { deck: railDeal(), revealed:false }; }
  else if(act==='hold-deal'){
    const band = state.practice.holdBand || 8;
    const h = holdDeal(band);
    state.practice.hold = h;
    setTimeout(() => holdFlip(h.nonce), band * 1000);
  }
  else if(act==='hold-band'){ state.practice.holdBand = Number(el.dataset.b) || 8;
    if(state.practice.hold && state.practice.hold.phase !== 'show'){ /* applies to the next deal */ } }
  else if(act==='hold-got'){ if(state.practice.hold){ state.practice.hold.phase = 'recall'; } }
  else if(act==='hold-pick'){
    const h = state.practice.hold;
    if(h && h.phase === 'recall'){
      const n = el.dataset.n; h.picks = h.picks || [];
      const i = h.picks.indexOf(n);
      if(i >= 0){ h.picks.splice(i, 1); if(h.modPick === n) h.modPick = null; }
      else if(h.picks.length < 4) h.picks.push(n);
    } }
  else if(act==='hold-mod'){ const h = state.practice.hold; if(h) h.modPick = el.dataset.n; }
  else if(act==='hold-check'){
    const h = state.practice.hold;
    if(h && h.phase === 'recall' && (h.picks||[]).length === 4 && (!h.mod || h.modPick)){
      const dealt = h.deck.map(e => e.name);
      let v = h.picks.filter(n => dealt.indexOf(n) >= 0).length;
      const of = h.mod ? 5 : 4;
      if(h.mod && h.modPick === h.mod.drink) v += 1;
      h.phase = 'done';
      h.scored = { v: v, of: of };
      if(!progress.practice) progress.practice = {};
      const arr = progress.practice.hold || [];
      arr.push({ d:new Date().toLocaleDateString(), ts:Date.now(), v:v, of:of });
      progress.practice.hold = arr.slice(-20);
      saveProgress();
      say(v + ' of ' + of + ' held.');
    } }
  else if(act==='pour-target'){ state.practice.pourTarget = Number(el.dataset.t) || 1.5; }
  else if(act==='cost-src'){ state.tools.costSrc = el.dataset.s; }
  else if(act==='spill-reason'){ state.tools.spillReason = el.dataset.r; }
  else if(act==='spill-log'){
    const what = (document.getElementById('spill-what')||{}).value || '';
    const costRaw = (document.getElementById('spill-cost')||{}).value;
    const cost = parseFloat(costRaw);
    if(what.trim()){
      if(!progress.spills) progress.spills = [];
      progress.spills.push({ ts:Date.now(), d:new Date().toLocaleDateString(),
        what:what.trim(), reason:state.tools.spillReason || 'remake',
        ...(isFinite(cost) && cost > 0 ? { cost:cost } : {}) });
      progress.spills = progress.spills.slice(-200);
      saveProgress();
      state.tools.spillWhat = ''; state.tools.spillCost = '';
      say('Logged \u2014 '+what.trim()+'.');
    } else {
      say('Nothing logged \u2014 say what went in the bin first.');
    }
  }
  else if(act==='spill-del'){
    progress.spills = (progress.spills||[]).filter(e => e.ts !== Number(el.dataset.ts));
    saveProgress();
  }
  else if(act==='ob-add'){
    const name = (document.getElementById('ob-name')||{}).value || '';
    const kind = (document.getElementById('ob-kind')||{}).value || 'vermouth';
    const daysAgo = Math.max(0, Math.min(365, Number((document.getElementById('ob-days')||{}).value) || 0));
    if(name.trim()){
      if(!progress.openBottles) progress.openBottles = [];
      let id = 'ob-'; while(id.length < 10) id += Math.floor(Math.random()*36).toString(36);
      progress.openBottles.push({ id:id, name:name.trim(), kind:kind, at:Date.now() - daysAgo*864e5 });
      progress.openBottles = progress.openBottles.slice(-60);
      saveProgress();
      state.tools.obName = ''; state.tools.obDays = '';
      say('Dated \u2014 '+name.trim()+'.');
    } else {
      say('Nothing dated \u2014 name the bottle first.');
    }
  }
  else if(act==='ob-del'){
    progress.openBottles = (progress.openBottles||[]).filter(b => b.id !== el.dataset.id);
    saveProgress();
  }
  else if(act==='cost-use-bottle'){
    const bk = (progress.bottles||[]).find(x => x.name === el.dataset.name);
    if(bk){ state.tools.bottlePrice = bk.price; state.tools.bottleMl = bk.sizeMl; }
  }
  else if(act==='cost-file-bottle'){
    const nameEl = document.getElementById('cost-bottle-name');
    /* read at file time, never on input — a re-render per keystroke would eat
       the field out from under the typist */
    if(recordBottle(nameEl && nameEl.value, state.tools.bottlePrice, state.tools.bottleMl)){
      saveProgress();
      state.tools.bottleName = '';
      say('Filed at $'+(Number(state.tools.bottlePrice)||0).toFixed(2)+'.');
    } else {
      say('Not filed \u2014 the book needs a name, a price, and a size.');
    }
  }
  else if(act==='pour-log'){
    const input = document.getElementById('pour-oz');
    const oz = parseFloat(input && input.value);
    const target = state.practice.pourTarget || 1.5;
    /* refuse what cannot be a pour: blank, zero, negative, or a glassful */
    if(!isNaN(oz) && oz > 0 && oz < 8){
      if(!progress.pours) progress.pours = [];
      progress.pours.push({ d:new Date().toLocaleDateString(), ts:Date.now(), target:target, oz:oz });
      progress.pours = progress.pours.slice(-100);
      saveProgress();
      state.practice.pourOz = '';
      say('Logged '+oz.toFixed(2)+' ounces against '+target+'.');
    } else {
      say('Not logged \u2014 measure the pour and enter the ounces.');
    }
  }
  else if(act==='rail-called'){ if(state.practice.rail) state.practice.rail.called = el.dataset.ok==='1'; }
  else if(act==='rail-tap'){
    const r = state.practice.rail;
    if(r && !r.revealed){
      const i = Number(el.dataset.i);
      r.taps = r.taps || [];
      const at = r.taps.indexOf(i);
      if(at >= 0) r.taps.splice(at, 1);   /* tap again to un-pick */
      else r.taps.push(i);
      if(r.taps.length === r.deck.length){
        /* grade: consecutive stage ranks may never DECREASE — equal ranks
           accept either order, because the rail does not care which of two
           sours you shake first */
        const ds = r.taps.map(ix => railResolve(r.deck[ix])).filter(Boolean);
        let ok = true, miss = '';
        for(let k = 1; k < ds.length; k++){
          if(railStage(ds[k]).rank < railStage(ds[k-1]).rank){
            ok = false;
            miss = ds[k].name + ' starts before ' + ds[k-1].name;
            break;
          }
        }
        r.autoCalled = ok; r.tapMiss = miss;
        r.called = ok;        /* feeds the same log the honesty buttons feed */
        r.revealed = true;
      }
    }
  }
  else if(act==='rail-reveal'){ if(state.practice.rail) state.practice.rail.revealed = true; }
  else if(act==='pr-deal'){
    const id = el.dataset.id;
    const d = DRILLS.find(x => x.id===id);
    if(d && d.pick){
      /* one per family first, so a Speed Round can't be four sours you like.
         The pool is the everyday drinks, placed at Barback or Bartender
         (everydayCocktails), where a book's key once stood in for them */
      const everyday = everydayCocktails();
      const byFam = {};
      shuffle(everyday).forEach(c => { if(!byFam[c.family]) byFam[c.family]=c; });
      const spread = shuffle(Object.values(byFam));
      const picks = spread.slice(0, d.pick);
      while(picks.length < d.pick){
        const extra = sample(everyday.filter(c => !picks.some(p=>p.name===c.name)),1)[0];
        if(!extra) break;
        picks.push(extra);
      }
      if(!state.practice.subjects) state.practice.subjects = {};
      state.practice.subjects[id] = picks.map(c => c.name);
    } }
  else if(act==='pr-timer'){
    const id = el.dataset.id;
    if(!state.practice.timers) state.practice.timers = {};
    const t = state.practice.timers;
    if(t[id]){
      const secs = Math.round((Date.now() - t[id]) / 100) / 10;
      delete t[id];
      const input = document.getElementById('pr-in-'+id);
      if(input) input.value = secs;
      (state.practice.drillIn = state.practice.drillIn || {})[id] = String(secs);
      if(prTicks[id]){ clearInterval(prTicks[id]); delete prTicks[id]; }
      el.textContent = 'Start';
      const disp = document.getElementById('pr-timer-'+id);
      if(disp) disp.classList.remove('running');
      return;
    }
    t[id] = Date.now();
    el.textContent = '0.0 — Stop';
    el.classList.add('running');
    if(prTicks[id]) clearInterval(prTicks[id]);
    prTicks[id] = setInterval(() => {
      const btn = document.getElementById('pr-timer-'+id);
      if(!btn || !state.practice.timers[id]){ clearInterval(prTicks[id]); delete prTicks[id]; return; }
      btn.textContent = ((Date.now()-state.practice.timers[id])/1000).toFixed(1) + ' — Stop';
    }, 100);
    return; }
  else if(act==='pr-log'){
    const id = el.dataset.id;
    const input = document.getElementById('pr-in-'+id);
    const v = parseFloat(input && input.value);
    /* Zero and negatives: a 0-second speed round or a -3 would become the
       permanent unbeatable best on every low-is-better drill. */
    const dd = DRILLS.find(x => x.id === id);
    if(isNaN(v) || v < 0 || (v === 0 && dd && dd.dir === 'low')) return;
    if(!progress.practice) progress.practice = {};
    const arr = progress.practice[id] || [];
    const entry = { d:new Date().toLocaleDateString(), ts:Date.now(), v:v };
    if(id === 'rail' && state.practice.rail && state.practice.rail.called !== undefined){
      entry.ok = state.practice.rail.called;
    }
    arr.push(entry);
    progress.practice[id] = arr.slice(-20);
    if(state.practice.drillIn) delete state.practice.drillIn[id];
    saveProgress();
    /* a logged drill is what upgrades tonight from recitation to hands —
       whether you took the session's own door or walked in through the nav */
    const sessDrillReady = state.sess && state.sess.active &&
      (state.sess.step==='drill' || (state.sess.step==='quiz' && state.quiz.stage==='done'));
    if(sessDrillReady){
      recordSessionComplete(true, state.sess.night);
      state.sess.active = false;
      state.tab = 'home';
    } else if(sessionDoneToday() && !handsDoneToday()){
      recordSessionComplete(true, (progress.streakData||{}).last);
    } }
  else if(act==='tool-view'){ state.tools.view = el.dataset.v;
    /* the Maître d' sub-tab IS her key screen when the client is here: the
       dialog opens from the tap, never from inside render(), which repaints
       on every act and would reopen it each time */
    if(el.dataset.v === 'maitre' && typeof maitreHere === 'function' && maitreHere()) maitreHere().openSettings(); }
  else if(act==='maitre-open'){
    if(!maitreOpenSettings()) say(MAITRE_NOT_IN_BUILD + ' ' + MAITRE_FAMILY_LINE);
    return; }
  /* ---- the Menu Desk's own acts ------------------------------------------
     desk-engine asks her to read the box (data-c="1" is the second tap her
     cost line asks for); desk-kind sends a row back to the desk as a dish or
     a wine; desk-open puts the desk's waiting share on the review list;
     desk-download hands the desk file over as a file; desk-import-file opens
     the picker. The three that end in `return` repaint nothing themselves:
     a network call repaints when it lands, and a picker or a download is not
     a change of state. */
  else if(act==='desk-engine'){ importAskMaitre(el.dataset.c === '1'); return; }
  else if(act==='desk-kind'){ importReKind(Number(el.dataset.k), el.dataset.d); }
  else if(act==='desk-open'){ importOpenInbox(); }
  else if(act==='desk-download'){
    if(state.menu.imp && state.menu.imp.file) downloadDesk(state.menu.imp.file);
    return; }
  else if(act==='desk-import-file'){
    const f = document.getElementById('desk-file'); if(f) f.click();
    return; }
  /* ---- her marks on a drink: Keep, Edit, Discard --------------------------
     data-f names the mark, and 'guest' when absent. The guest line has no
     plain field, so Keep and Edit make the MARK the person's (by:'person');
     her method, glass and garnish have one each, so Keep writes the value
     INTO the field through keepMaitreField and the mark goes. Until then a
     mark is hers and reaches no drill. The two edit boxes' ids (mb-guest,
     mb-hers) are in captureLiveInputs, so the render between typing and
     Keep cannot eat the edit. */
  else if(act==='lines-keep'){
    const b = (progress.bar||[]).find(x => x.id===el.dataset.id);
    const f = el.dataset.f || 'guest';
    if(b && b.maitre && b.maitre[f]){
      const ed = state.menu.lines && state.menu.lines.id === b.id && (state.menu.lines.f || 'guest') === f ? state.menu.lines : null;
      /* The edit box is read HERE, the way the importer's boxes are read at
         the head of this handler: captureLiveInputs runs AFTER the act, so
         state still holds the words Edit opened with, and Keep read from
         state alone filed her original line and threw the person's edit
         away. The grab in captureLiveInputs still matters for every other
         act, which is what keeps a half-typed edit alive across a repaint. */
      if(ed){ const box = document.getElementById(f === 'guest' ? 'mb-guest' : 'mb-hers'); if(box) ed.text = box.value; }
      const text = ed ? String(ed.text || '').trim() : String(b.maitre[f].value);
      if(f !== 'guest'){
        const out = keepMaitreField(b, f, text);
        if(typeof out === 'string') say(out);
        else { state.menu.lines = null; say('Kept. The ' + f + ' is the drink’s own now.'); }
      }
      else if(!text) say('Nothing to keep: the line is empty. Discard it instead.');
      else {
        b.maitre.guest = Object.assign({}, b.maitre.guest, { value: text, by: 'person', ts: Date.now() });
        state.menu.lines = null; saveProgress();
        say('Kept. The line is yours now and goes with the drink.');
      }
    } }
  else if(act==='lines-edit'){
    const b = (progress.bar||[]).find(x => x.id===el.dataset.id);
    const f = el.dataset.f || 'guest';
    if(b && b.maitre && b.maitre[f]) state.menu.lines = { id: b.id, f: f, text: String(b.maitre[f].value) }; }
  else if(act==='lines-cancel'){ state.menu.lines = null; }
  else if(act==='lines-discard'){
    const b = (progress.bar||[]).find(x => x.id===el.dataset.id);
    const f = el.dataset.f || 'guest';
    if(b && b.maitre && b.maitre[f]){
      delete b.maitre[f];
      if(!Object.keys(b.maitre).length) delete b.maitre;
      state.menu.lines = null; saveProgress();
      /* honest about what remains: the other marks and her kept notes are
         still on the record, so "nothing of hers" is true only when the
         block is gone */
      say('Discarded.' + (b.maitre ? ' What else she left is still here to look at.' : ' Nothing of hers stays on the drink.'));
    } }
  else if(act==='data-export'){ dataExport(); return; }
  else if(act==='data-persist'){ requestPersistence(); return; }
  /* stock-*, not shelf-*: the markup moved files, so every call site was
     touched anyway, and renaming was free at that instant and never free
     again. 'Shelf' was the home bartender's word. */
  else if(act==='stock-src'){ state.menu.src = el.dataset.s; }
  else if(act==='stock-drill'){ state.menu.drill = el.dataset.m==='on' ? '' : null; }
  else if(act==='stock-drill-pick'){ state.menu.drill = state.menu.drill===el.dataset.k ? '' : el.dataset.k; }
  else if(act==='stock-86'){
    const k = el.dataset.k, out = progress.eightySix || (progress.eightySix = []);
    const p = out.indexOf(k); if(p>=0) out.splice(p,1); else out.push(k);
    progress.eightySixAt = Date.now(); saveProgress(); }
  else if(act==='stock-86-add'){
    const k = el.dataset.k, out = progress.eightySix || (progress.eightySix = []);
    /* Only a bottle the bar actually stocks can be 86'd. This was the one
       path that added without going through dropDeadEightySix, so the drill's
       own button could push an id that is not on the stock list, which is
       exactly the disagreement dropDeadEightySix exists to prevent. */
    if(state.tools.shelf.indexOf(k) < 0){ say(shelfLabel(k) + ' is not on the stock list, so there is nothing to take off.'); }
    else {
    if(out.indexOf(k) < 0) out.push(k);
    progress.eightySixAt = Date.now(); state.menu.drill = null; saveProgress();
    say(shelfLabel(k)+" is off the board for tonight."); } }
  else if(act==='stock-86-clear'){
    progress.eightySix = []; progress.eightySixAt = Date.now(); saveProgress();
    say('Everything is back on.'); }
  else if(act==='conv-unit'){ state.tools.convFrom = el.dataset.u; }
  else if(act==='dil-pct'){ state.tools.dilPct = Number(el.dataset.v); }
  else if(act==='tool-dilute'){ state.tools.dilute = !state.tools.dilute; }
  else if(act==='stock-preset'){
    const p = SHELF_PRESETS[Number(el.dataset.i)] || SHELF_PRESETS[0];
    state.tools.shelf = p[1].slice();
    progress.shelf = state.tools.shelf.slice(); dropDeadEightySix(); saveProgress(); }
  else if(act==='stock-clear'){ state.tools.shelf = []; progress.shelf = []; dropDeadEightySix(); saveProgress(); }
  else if(act==='stock-toggle'){
    const k = el.dataset.k; const s = state.tools.shelf;
    const p = s.indexOf(k); if(p>=0) s.splice(p,1); else s.push(k);
    progress.shelf = s.slice(); dropDeadEightySix();
    /* the drill is pointed at a bottle; if that bottle just left the shelf
       the drill is answering a question about nothing */
    if(state.menu.drill && state.tools.shelf.indexOf(state.menu.drill) < 0) state.menu.drill = '';
    saveProgress(); }
  else if(act==='tool-open'){
    const i = Number(el.dataset.i);
    state.lib = { q:'', fam:'All', tier:'All', open:i };
    state.tab = 'library'; }
  else if(act==='prep-cat'){ state.prep.cat = el.dataset.c; state.prep.open = null; }
  else if(act==='prep-open'){ const i=Number(el.dataset.i); state.prep.open = state.prep.open===i ? null : i; }
  else if(act==='prep-list'){ state.prep.listOpen = state.prep.listOpen===el.dataset.t ? null : el.dataset.t; }
  else if(act==='prep-safe'){ state.prep.safeOpen = state.prep.safeOpen===el.dataset.t ? null : el.dataset.t; }
  else if(act==='prod-cat'){ state.prod.cat = el.dataset.c; state.prod.open = null; state.prod.primerOpen = null; }
  else if(act==='prod-open'){ const i=Number(el.dataset.i); state.prod.open = state.prod.open===i ? null : i; }
  else if(act==='prod-primer'){ state.prod.primerOpen = state.prod.primerOpen===el.dataset.t ? null : el.dataset.t; }
  else if(act==='na-view'){ state.na.view = el.dataset.v; state.na.open = null; }
  else if(act==='na-cat'){ state.na.cat = el.dataset.c; state.na.open = null; }
  else if(act==='na-toggle'){ const i=Number(el.dataset.i); state.na.open = state.na.open===i ? null : i; }
  else if(act==='na-pantry'){ state.na.pOpen = state.na.pOpen===el.dataset.t ? null : el.dataset.t; }
  else if(act==='na-theory'){ state.na.tOpen = state.na.tOpen===el.dataset.t ? null : el.dataset.t; }
  else if(act==='na-service'){ state.na.sOpen = state.na.sOpen===el.dataset.t ? null : el.dataset.t; }
  else if(act==='na-drill'){
    const pool = NA_DRINKS.map((d,i)=>({d,i})).filter(({d}) => state.na.cat==='All' || d.cat===state.na.cat).map(o=>o.i);
    Object.assign(state.na, { drill:true, order:shuffle(pool), idx:0, revealed:false }); }
  else if(act==='na-flip'){ state.na.revealed = true; }
  else if(act==='na-next'){
    const nn = state.na;
    if(nn.idx+1 >= nn.order.length){ nn.drill=false; } else { nn.idx++; nn.revealed=false; } }
  else if(act==='na-exit'){ state.na.drill = false; }
  else if(act==='shots-view'){ state.shots.view = el.dataset.v; state.shots.open = null; }
  else if(act==='lay-start'){
    const i = Math.floor(Math.random()*LAYERED_BUILDS.length);
    state.shots.lay = { i:i, pool:shuffle(LAYERED_BUILDS[i].layers.map((_,n)=>n)), picks:[] }; }
  else if(act==='lay-pick'){
    const l = state.shots.lay; const i = Number(el.dataset.i);
    if(l && !l.picks.includes(i)) l.picks.push(i); }
  else if(act==='lay-reset'){ if(state.shots.lay) state.shots.lay.picks = []; }
  else if(act==='lay-quit'){ state.shots.lay = null; }
  else if(act==='shots-cat'){ state.shots.cat = el.dataset.c; state.shots.open = null; }
  else if(act==='shots-toggle'){ const i=Number(el.dataset.i); state.shots.open = state.shots.open===i ? null : i; }
  else if(act==='shots-svc'){ state.shots.svc = state.shots.svc===el.dataset.t ? null : el.dataset.t; }
  else if(act==='shots-drill'){
    const pool = SHOTS.map((s,i)=>({s,i})).filter(({s}) => state.shots.cat==='All' || s.cat===state.shots.cat).map(o=>o.i);
    Object.assign(state.shots, { drill:true, order:shuffle(pool), idx:0, revealed:false }); }
  else if(act==='shots-flip'){ state.shots.revealed = true; }
  else if(act==='shots-next'){
    const sh = state.shots;
    if(sh.idx+1 >= sh.order.length){ sh.drill=false; }
    else { sh.idx++; sh.revealed=false; } }
  else if(act==='shots-exit'){ state.shots.drill = false; }
  else if(act==='vid-chan'){
    if(!progress.vidPrefs) progress.vidPrefs = {};
    progress.vidPrefs.channel = el.dataset.c; saveProgress(); }
  else if(act==='vid-len'){
    if(!progress.vidPrefs) progress.vidPrefs = {};
    progress.vidPrefs.longform = el.dataset.v==='long'; saveProgress(); }
  else if(act==='imp-door'){ state.menu.imp.door = el.dataset.d; state.menu.imp.err = ''; state.menu.imp.openUrl = null;
    if(el.dataset.d === 'hand'){ state.menu.form = blankBarForm(); state.menu.editing = null; state.menu.imp.open = null; } }
  else if(act==='imp-read'){ importFromText(state.menu.imp.text, 'paste'); }
  else if(act==='imp-again'){ importFromText(state.menu.imp.text, 'paste', { again:true }); }
  else if(act==='imp-link'){ importLink(state.menu.imp.url); return; }
  else if(act==='imp-clear'){ state.menu.imp = blankImport(); state.menu.form = null; }
  else if(act==='imp-open'){
    const k = Number(el.dataset.k), d = state.menu.imp.drafts[k];
    if(d){ state.menu.imp.open = k; state.menu.editing = null; state.menu.err = null;
      /* a COPY, so abandoning the row leaves the draft as it was read; her
         marks ride on the copy so saveBarRecord carries them */
      state.menu.form = { name:d.rec.name, spec:d.rec.spec.length ? d.rec.spec.slice() : ['',''],
        method:d.rec.method, glass:d.rec.glass, garnish:d.rec.garnish, note:d.rec.note,
        family:d.rec.family, spirit:d.rec.spirit, price:d.rec.price, maitre:d.rec.maitre }; } }
  else if(act==='imp-canon'){
    const offer = menuCanonMeasures(state.menu.form);
    /* the book's lines replace the menu's, because the book's carry measures
       and the menu's do not; the name, price and note stay the bar's own */
    if(offer){ state.menu.form.spec = offer.spec.slice(); say('The book\u2019s measures are in. Change what your bar actually pours.'); } }
  else if(act==='imp-file'){ importFileRow(Number(el.dataset.k)); }
  else if(act==='imp-drop'){
    state.menu.imp.drafts.splice(Number(el.dataset.k), 1);
    state.menu.imp.dropped++; state.menu.imp.open = null; state.menu.form = null;
    importMaybeTaken(false); }
  else if(act==='imp-file-sure'){
    /* only the rows that read cleanly: high confidence, a spec of two or
       more parts, not already on the list, and a kind the desk was sure of
       (importReadCleanly is the one rule). Every other row still has to be
       looked at, which is the point of the screen. The names are confirmed
       first, because a bulk add is the one tap on this screen that files
       more than a person has read. */
    /* If a row is OPEN, the form holds the user's edits and the draft does
       not. Fold them back before filing, or 'Add the N that read cleanly'
       silently throws away what they just typed and leaves the form behind
       pointing at a row that no longer exists. */
    if(state.menu.imp.open !== null && state.menu.form){
      const open = state.menu.imp.drafts[state.menu.imp.open];
      if(open) open.rec = Object.assign({}, open.rec, state.menu.form);
      state.menu.form = null; state.menu.editing = null; state.menu.imp.open = null;
    }
    const sure = state.menu.imp.drafts.filter(importReadCleanly);
    if(sure.length && confirm('Add these ' + sure.length + ' to your menu, as they were read?\n\n' + sure.map(d => d.rec.name).join('\n'))){
      const before = state.menu.imp.filed;
      for(let k = state.menu.imp.drafts.length - 1; k >= 0; k--){
        if(importReadCleanly(state.menu.imp.drafts[k])) importFileRow(k, true);
      }
      say((state.menu.imp.filed - before) + ' added to your menu.');
      importMaybeTaken(true);
    } }
  else if(act==='menu-view'){ state.menu.view = el.dataset.v; state.menu.err = null;
    if(el.dataset.v === 'menu' && state.menu.study){
      state.menu.study.open = null; state.menu.study.editAll = false;
      state.menu.study.jump = null; state.menu.open = null;
    }
    if(el.dataset.v === 'fall' && typeof fallOpen === 'function') fallOpen('');
    if(el.dataset.v === 'compass' && typeof barCompassOpen === 'function') barCompassOpen('');
    if(el.dataset.v === 'brew' && typeof brewOpen === 'function') brewOpen('');
    if(el.dataset.v === 'backbar' && typeof backbarOpen === 'function') backbarOpen('');
    /* leaving the review list by any route closes whichever row was open, or
       menu-save keeps taking the importer branch for an ordinary edit and
       splices a row out of a list the user is no longer looking at */
    if(state.menu.imp) state.menu.imp.open = null;
    if(el.dataset.v==='add' && !state.menu.form) state.menu.form = blankBarForm(); }
  else if(act==='menu-pane'){ state.menu.pane = el.dataset.p; }
  else if(act==='menu-new'){ state.menu.form = blankBarForm(); state.menu.editing = null; state.menu.err = null; }
  else if(act==='menu-cancel'){ state.menu.form = null; state.menu.editing = null; state.menu.err = null;
    if(state.menu.view==='add') state.menu.view = 'menu'; }
  else if(act==='menu-edit'){
    const b = (progress.bar||[]).find(x => x.id===el.dataset.id);
    if(b){ state.menu.form = { name:b.name, spec:b.spec.slice(), method:b.method||'', glass:b.glass==='—'?'':b.glass, garnish:b.garnish==='—'?'':b.garnish, note:b.note||'', family:b.family||'Other', spirit:b.spirit||'Other', price:b.price||'' };
      state.menu.editing = b.id; state.menu.err = null; state.menu.view = 'add';
      if(state.menu.imp) state.menu.imp.open = null; } }
  else if(act==='menu-del'){
    const b = (progress.bar||[]).find(x => x.id===el.dataset.id);
    if(b && confirm('Remove "'+b.name+'" from your menu? Its practice record goes with it.')){
      /* the confirm promises the record goes too: removeBarRecord keeps the
         promise, or the orphaned key haunts the weakest list, the due counter
         and every backup as a phantom that can never be reviewed. Projection
         first, House second: the tombstone is written after the list. */
      removeBarRecord(b.id);
      if(typeof houseRemove === 'function') houseRemove(b.id);
      say('Taken off the menu.');
    } }
  /* ---- the House on Mine (js/house-bar.js): every act here is a call into
     that file, which repaints itself when its work is asynchronous, so the
     branches that return skip the render at the foot of this handler ---- */
  else if(act==='house-panel'){ houseOpenPanel(el.dataset.p); }
  else if(act==='house-mint'){ houseMint(); return; }
  else if(act==='house-rename-go'){ houseRenameGo(); return; }
  else if(act==='house-export'){ houseExport(); return; }
  else if(act==='house-import-file'){ const f = document.getElementById('house-file'); if(f) f.click(); return; }
  else if(act==='house-fetch'){ houseFetch(); return; }
  else if(act==='house-import-new'){ houseImportChoice('new'); return; }
  else if(act==='house-import-merge'){ houseImportChoice('merge'); return; }
  else if(act==='house-open-added'){ houseOpenAdded(); return; }
  else if(act==='house-not-now'){ houseNotNow(); }
  else if(act==='house-step'){ houseStep(el.dataset.s); }
  /* the Menu tab's drill panel: a house card mode over the menu, or the
     pair round (js/house-bar.js); free, and counted toward no level */
  else if(act==='house-fc'){ houseStartCards(el.dataset.mode); }
  else if(act==='house-pair'){ houseStartPair(); }
  /* the formula pane's acts (js/house-bar.js): each reads its boxes itself,
     writes to the house and repaints when the house answers */
  else if(act.indexOf('hf-')===0){ houseFormulaAct(act, el.dataset); return; }
  /* Say it back and Guest at the table (js/house-bar.js): graded offline by
     the engine, recorded only on Record it, counted toward no level */
  else if(act.indexOf('hd-')===0){ houseDrillAct(act, el.dataset); return; }
  /* the study view of the house's drinks (js/house-study.js): every act
     there repaints itself, or hands the back gesture to the browser */
  else if(act.indexOf('hs-')===0){ houseStudyAct(act, el.dataset); return; }
  else if(act==='menu-add-line'){ state.menu.form.spec.push(''); }
  else if(act==='menu-del-line'){
    state.menu.form.spec.splice(Number(el.dataset.i), 1);
    if(!state.menu.form.spec.length) state.menu.form.spec.push(''); }
  else if(act==='menu-open'){
    const same = state.menu.open===el.dataset.id;
    state.menu.open = same ? null : el.dataset.id;
    /* a fresh drink opens on its build, not on whichever pane the last one
       was left showing: the pane is a place inside ONE drink */
    if(!same) state.menu.pane = 'build'; }
  else if(act==='menu-save'){
    const out = saveBarRecord(state.menu.form, state.menu.editing);
    if(typeof out === 'string'){ state.menu.err = out; say(out); }
    else if(state.menu.imp && state.menu.imp.open !== null){
      /* filed from the review list: drop the row and stay where the rest of
         the list is, rather than throwing the person out to the menu with
         twenty rows still unread */
      state.menu.imp.drafts.splice(state.menu.imp.open, 1);
      state.menu.imp.filed++; state.menu.imp.open = null;
      state.menu.form = null; state.menu.editing = null; state.menu.err = null;
      say('Added to the menu.');
      importMaybeTaken(false);
    }
    else {
      state.menu.form = null; state.menu.editing = null; state.menu.err = null;
      state.menu.open = out.id; state.menu.pane = 'build'; state.menu.view = 'menu';
      say('Saved to the menu.');
    } }

  else if(act==='note-open'){ state.noteOpen = state.noteOpen===el.dataset.t ? null : el.dataset.t; state.noteJump = true; }
  else if(act==='svc-dom'){ state.svc.dom = el.dataset.d; state.svc.rowOpen = null; state.svc.refOpen = null; }
  else if(act==='svc-row'){ const i=Number(el.dataset.i); state.svc.rowOpen = state.svc.rowOpen===i ? null : i; }
  else if(act==='svc-ref'){ const n=el.dataset.n; state.svc.refOpen = state.svc.refOpen===n ? null : n; }
  /* Distinct act names rather than a shared svc-* with a tab discriminator:
     this chain is a flat if/else on el.dataset.act and has never once read
     state.tab to decide what an action meant. */
  else if(act==='ot-sec'){ state.ontap.sec = el.dataset.d; state.ontap.rowOpen = null; state.ontap.refOpen = null; }
  else if(act==='ot-row'){ const i=Number(el.dataset.i); state.ontap.rowOpen = state.ontap.rowOpen===i ? null : i; }
  else if(act==='ot-ref'){ const n=el.dataset.n; state.ontap.refOpen = state.ontap.refOpen===n ? null : n; }
  else if(act==='cof-sec'){ state.coffee.sec = el.dataset.d; state.coffee.rowOpen = null; state.coffee.refOpen = null; }
  else if(act==='cof-row'){ const i=Number(el.dataset.i); state.coffee.rowOpen = state.coffee.rowOpen===i ? null : i; }
  else if(act==='cof-play'){ cofPlay(el); return; }
  else if(act==='cof-ref'){
    const n=el.dataset.n; state.coffee.refOpen = state.coffee.refOpen===n ? null : n;
    /* A targeted repaint, because a full render would tear out a playing
       iframe and re-parenting one reloads it in every browser. It also
       skips render()'s focus restoration and has just replaced the button
       that was clicked, so put focus back by hand or a keyboard reader
       restarts from the masthead on every card. */
    const out = document.getElementById('cof-refs');
    if(out){
      out.innerHTML = cofRefsHTML(state.coffee);
      const back = out.querySelector('[data-act="cof-ref"][data-n="'+n.replace(/"/g,'\\"')+'"]');
      if(back && back.focus) back.focus();
      return;
    }
    /* no container on the page: fall through to the ordinary render
       rather than dead-ending the click. */
  }
  captureLiveInputs();
  render();
});

/* THE CAPTURE RULE, systematised. render() rebuilds the whole view, so any
   text sitting in a live input dies with the DOM unless it is read back into
   state first — captureBarForm learned this for the menu form, and then four new
   forms shipped without it: tapping a reason chip wiped the spill you had
   just described, and picking a pour target ate the ounces you had measured.
   Called before EVERY render from the click handler; the views render these
   fields back out of state, and the log acts clear them on success. */
function captureLiveInputs(){
  const grab = (id, obj, key) => {
    const el2 = document.getElementById(id);
    if(el2 && el2.value !== undefined) obj[key] = el2.value;
  };
  if(state.fallMenu) grab('fall-menu-q', state.fallMenu, 'q');
  if(state.barCompass) grab('bar-compass-q', state.barCompass, 'q');
  if(state.brew) grab('brew-q', state.brew, 'q');
  if(state.backbar) grab('backbar-q', state.backbar, 'q');
  if(state.casks) grab('cask-q', state.casks, 'q');
  if(state.casks) grab('caskhouse-q', state.casks, 'houseQ');
  grab('spill-what', state.tools, 'spillWhat');
  grab('spill-cost', state.tools, 'spillCost');
  grab('ob-name',    state.tools, 'obName');
  grab('ob-kind',    state.tools, 'obKind');
  grab('ob-days',    state.tools, 'obDays');
  grab('pour-oz',    state.practice, 'pourOz');
  grab('cost-bottle-name', state.tools, 'bottleName');
  /* her marks under Edit on the Build pane: one box at a time, the guest
     line's textarea or a field mark's input, both into the same slot */
  if(state.menu && state.menu.lines){ grab('mb-guest', state.menu.lines, 'text'); grab('mb-hers', state.menu.lines, 'text'); }
  /* the House's three boxes on Mine: a new house's name, the address a pack
     is fetched from, and the name a house is renamed to (js/house-bar.js) */
  if(state.house){ grab('house-name', state.house, 'name'); grab('house-url', state.house, 'address'); grab('house-rename', state.house, 'renameTo'); }
  /* the formula pane on an open drink (js/house-bar.js): the five parts or
     the three timed lines under Edit, the upsell picker's choice, and the
     service note being typed; each into its own slot */
  if(state.house && state.house.edit){
    const ed = state.house.edit;
    if(ed.parts){ grab('hf-part-main', ed.parts, 'main'); grab('hf-part-technique', ed.parts, 'technique'); grab('hf-part-sauce', ed.parts, 'sauce'); grab('hf-part-sides', ed.parts, 'sides'); grab('hf-part-taste', ed.parts, 'taste'); }
    if(ed.lines){ grab('hf-line-s10', ed.lines, 's10'); grab('hf-line-s20', ed.lines, 's20'); grab('hf-line-s45', ed.lines, 's45'); }
  }
  if(state.house){
    grab('hf-upsell', state.house, 'pick');
    const note = document.getElementById('hf-note');
    /* keyed on the box's own drink, not on the open one, which an act may
       already have moved */
    if(note && note.value !== undefined) state.house.note = { id: note.dataset ? note.dataset.id : null, text: note.value };
  }
  /* Say it back's box and Guest at the table's box (js/house-bar.js) */
  if(state.house && state.house.say){
    /* the list is heard on change (houseSayPick), so its value already is
       the drink being said; grabbed here so no repaint can lose it */
    const pick = document.getElementById('hs-item');
    if(pick && pick.value && pick.value !== state.house.say.id && typeof houseSayChoose === 'function') houseSayChoose(pick.value);
    grab('hs-said', state.house.say, 'text');
  }
  /* the study view's search box and the Flashcards tab's section select
     (js/house-study.js, js/ui-study.js); the box repaints its rows alone on
     input, and is grabbed here so no act's render can lose a word of it */
  if(state.menu && state.menu.study){
    grab('hs-q', state.menu.study, 'q');
    grab('hs-section', state.menu.study, 'sec');
  }
  grab('fc-section', state.fc, 'section');
  /* the level page's search box (js/ui-nav.js), repainted alone on input */
  if(state.level) grab('lv-q', state.level, 'q');
  if(state.house && state.house.role) grab('hr-said', state.house.role, 'text');
  /* every drill result field, by prefix — on the Ticket Rail an intervening
     act (revealing the order) is REQUIRED between typing and logging, so the
     render in between ate the seconds every single time */
  /* the paste box and the address box: two ids, and the only two this whole
     feature adds, because the review list holds no inputs at all */
  if(typeof captureImport === 'function') captureImport();
  document.querySelectorAll('input[id^="pr-in-"]').forEach(el2 => {
    (state.practice.drillIn = state.practice.drillIn || {})[el2.id.slice(6)] = el2.value;
  });
}

(async () => {
  try{ const raw = await store.get(KEY); if(raw) progress = JSON.parse(raw); }
  catch(e){
    /* The blob exists and does not parse. The old path discarded it silently
       and the first save overwrote it — the only copy of a year of records,
       gone because one write got truncated. Park it under a sibling key
       BEFORE anything can save, so a hand or a future build can recover it. */
    try{ const raw2 = localStorage.getItem(KEY); if(raw2) localStorage.setItem(KEY + '-corrupt-' + Date.now(), raw2); }catch(e2){}
  }
  if(!progress.cards) progress.cards = {};
  if(!progress.quizzes) progress.quizzes = [];
  if(!progress.practice) progress.practice = {};
  if(!progress.qa) progress.qa = {};
  if(!progress.levels) progress.levels = {};
  if(!progress.tastings) progress.tastings = [];
  if(!progress.vidPrefs) progress.vidPrefs = { channel:'auto', longform:false };
  if(!progress.bar) progress.bar = [];
  /* the House drills' records, Say it back and Guest at the table, each a
     list capped at a thousand (js/house-bar.js); named in both branches of
     dataImport as every stored field is */
  if(!progress.house) progress.house = { say: [], role: [] };
  /* the same shape pass the save runs: a record saved with the older dash
     placeholder, a store edited by hand, or a draft filed with no spec is
     read here before anything deals it. A record with no name is dropped;
     one with no spec is a draft, marked so. */
  progress.bar = normalizeBarRecords(progress.bar).bar;
  /* the House, where its engine is loaded (the suite's wing shell loads it;
     the standalone has no shared folder and this does nothing): the list
     and the current house brought into step before anything is dealt, each
     row written back through saveBarRecord and removeBarRecord, never
     directly. A refusal is a sentence on Mine, never a thrown boot. */
  if(typeof houseSyncIn === 'function'){ try{ await houseSyncIn(); }catch(e){} }
  /* then the pack this site ships (DEFAULT_PACK in js/house-bar.js), never
     awaited: fetched when online, added or refreshed by the engine, the list
     brought into step through the same doors, and one quiet line on Mine.
     Offline or refused, nothing at all, and the boot has already drawn. */
  if(typeof houseAutoLoad === 'function'){ houseAutoLoad().then(function(r){ if(r && r.action !== 'current') houseRepaint(); }, function(){}); }
  /* A shelf stored before the vocabulary may hold ids that have since split,
     and twelve of them did. migrateShelf is idempotent and never subtractive:
     an id it does not know is kept, because an unknown id satisfies nothing
     and costs nothing, whereas dropping it destroys a list somebody built by
     hand. */
  if(Array.isArray(progress.shelf)){
    const migrated = migrateShelf(progress.shelf);
    if(migrated.join('|') !== progress.shelf.join('|')){ progress.shelf = migrated; saveProgress(); }
    state.tools.shelf = progress.shelf.slice();
  }
  /* 86 is a claim about tonight, and a claim about tonight goes stale. A list
     stamped more than eighteen hours ago belongs to a shift that has ended,
     and carrying it forward would take drinks off the board for a bartender
     who never 86'd anything. Eighteen rather than twenty-four because a bar
     that closes at three and opens at eleven is the ordinary case. */
  if(expireStaleEightySix()) saveProgress();
  dropDeadEightySix();
  srsMigrate(progress.cards);
  /* #drink=<id>, the address another room links a drink by (js/house-study.js):
     read once, before the router, and replaced by the drink's own address */
  if(typeof houseStudyDeepLink === 'function'){ try{ houseStudyDeepLink(); }catch(e){} }
  /* the history model's first entry: its depth, or the reload's, or none */
  if(typeof navBoot === 'function') navBoot();
  try { applyRoute(); } catch (e) { state.tab = 'home'; }
  render();
})();

/* ---------------- SERVICE WORKER & UPDATE TOAST ---------------- */
/* ?nosw = dev escape hatch: skips registration AND unregisters any active SW
   (takes effect on the next reload) so stale caches can't mask edits. */
let swWantReload = false;
if('serviceWorker' in navigator){
  if(location.search.includes('nosw')){
    /* getRegistration() (singular) returns only the registration whose scope covers
       this page. getRegistrations() returns EVERY registration on the origin, and on
       zpullen98-gif.github.io that is every other app of ours — one ?nosw visit here
       would have unregistered the Codex, First Light and Calendar For Life too. */
    navigator.serviceWorker.getRegistration().then(r => { if(r) r.unregister(); });
  } else {
    window.addEventListener('load', async () => {
      try{
        // The worker imports the reviewed art registry. Always revalidate its
        // imports with the new edition, instead of retaining an older HTTP copy.
        const reg = await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' });
        /* an update that reached "waiting" on a previous visit */
        if(reg.waiting && navigator.serviceWorker.controller) showUpdateToast(reg.waiting, reg);
        /* A hash-routed SPA performs no navigations, so the browser never
           re-fetches sw.js on its own — a bar tablet that stays open all week
           would never see another update. Every return to the app checks, and
           an hourly tick covers the always-visible kiosk. Both stay silent
           offline. */
        document.addEventListener('visibilitychange', () => {
          if(document.visibilityState === 'visible') reg.update().catch(() => {});
        });
        setInterval(() => reg.update().catch(() => {}), 60 * 60 * 1000);
        reg.addEventListener('updatefound', () => {
          const nw = reg.installing;
          if(!nw) return;
          nw.addEventListener('statechange', () => {
            if(nw.state === 'installed' && navigator.serviceWorker.controller){
              showUpdateToast(nw, reg);
            }
          });
        });
        let reloading = false;
        navigator.serviceWorker.addEventListener('controllerchange', () => {
          /* only reload when the user tapped the toast — first-install claim()
             also fires controllerchange and must NOT reload mid-session */
          if(!swWantReload || reloading) return;
          reloading = true; location.reload();
        });
      }catch(e){ /* offline first load or unsupported — fine */ }
    });
  }
}

function showUpdateToast(worker, reg){
  if(document.getElementById('sw-toast')) return;
  const t = document.createElement('div');
  t.id = 'sw-toast';
  t.className = 'sw-toast';
  t.setAttribute('role', 'status');
  /* Two controls, each a full 44px target: take the new edition now, or put
     the notice away. With no way to dismiss it, the toast sat across the
     bottom sheet's rows and the cluster bar until the reader gave in and
     refreshed. Dismissed, it stays away for this visit; the next load offers
     the edition again. */
  t.innerHTML =
    '<button type="button" class="sw-toast-go"><span class="font-display">A new edition is pressed</span>' +
    '<span class="tiny dim"> · tap to refresh</span></button>' +
    '<button type="button" class="sw-toast-no">Not now</button>';
  /* resolve the target at CLICK time: if a second deploy landed while the
     toast sat there, the captured worker is already redundant and a message
     to it does nothing: reg.waiting is always the live one */
  t.querySelector('.sw-toast-go').addEventListener('click', () => {
    swWantReload = true;
    const w = (reg && reg.waiting) || worker;
    try{ w.postMessage('SKIP_WAITING'); }catch(e){}
  });
  t.querySelector('.sw-toast-no').addEventListener('click', () => { t.remove(); });
  document.body.appendChild(t);
}
