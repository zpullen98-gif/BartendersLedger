/* ---------------- HOME ---------------- */
function renderHome(){
  /* The four levels and four doors, and nothing else (the owner's decision,
     26 September 2026): the three apps share this contract. What used to
     stand here, the session panel, the tiles, the standing, the dashboard
     and the pillars, lives behind the Today door and in Mine's record
     (js/ui-levels.js). A function declaration still, because the suite's
     wing wraps renderHome by name. */
  return homeHTML();
}


/* ---------------- FAMILIES ---------------- */
function renderFamilies(){
  const intro = '<div class="small dim lh" style="padding:0 4px">Gaz Regan’s great insight: nearly every cocktail is a variation on a handful of templates. Learn the skeleton and you can reconstruct any drink from memory.</div>';
  const rows = Object.entries(FAMILIES).map(([name,f]) => {
    const isOpen = state.famOpen === name;
    const members = COCKTAILS.filter(c => c.family === name);
    const chips = members.map(m => '<button class="chip" data-act="fam-goto" data-fam="'+esc(name)+'">'+esc(m.name)+'</button>').join(' ');
    const body = isOpen ? '<div class="accordion-body">'
      + '<div class="small dim lh">'+esc(f.lesson)+'</div>'
      + familyMarksHTML(name, 'How to tell it went right')
      + (typeof methodFamilyStudyHTML === 'function' ? methodFamilyStudyHTML(name) : '')
      + '<div class="eyebrow">Parent drink: '+esc(f.parent)+' · '+members.length+' in the ledger</div>'
      + '<div class="row">'+chips+'</div>'
      + '<div class="row">'+categoryVideoHTML(name,'family')+'</div></div>' : '';
    return '<div class="panel" style="padding:0 16px">'
      + '<button class="accordion-btn'+(isOpen?' open':'')+'" aria-expanded="'+(isOpen?'true':'false')+'" data-act="fam-open" data-fam="'+esc(name)+'">'
      + '<span>'+esc(name)+' <span class="font-tix tiny" style="color:var(--brass); margin-left:6px">'+esc(f.formula)+'</span></span>'
      + '<span style="color:var(--brass)">'+(isOpen?'−':'+')+'</span></button>' + body + '</div>';
  }).join('');
  return '<div class="col-sm">'+intro+rows+'</div>';
}

/* ---------------- LIBRARY ---------------- */
/* The Library reads as the levels climb: by level, then by book in book
   order (BOOK_ORDER), then by name. A book is a shelf inside a level, never
   a ladder of its own. */
function libList(){
  const {q,fam,tier} = state.lib;
  const lv = Number(state.lib.level) || 0;
  const sorted = COCKTAILS.map((c,i)=>({c,i,l:levelOf(c.name)||5,b:bookRank(c.tier)})).sort((a,b) =>
    (a.l - b.l) || (a.b - b.b) || a.c.name.localeCompare(b.c.name));
  return sorted.filter(({c}) => {
    if(fam!=='All' && c.family!==fam) return false;
    if(tier!=='All' && c.tier!==Number(tier)) return false;
    if(lv && levelOf(c.name) !== lv) return false;
    if(q && !(c.name+' '+c.spirit+' '+c.family+' '+c.spec.join(' ')+' '+c.method+' '+c.glass+' '+c.garnish+' '+(c.note||'')).toLowerCase().includes(q.toLowerCase())) return false;
    return true;
  });
}
function libListHTML(){
  const list = libList();
  /* a filter never hides what was searched for (design 2.4): nothing at the
     chosen level, and the matches at the other levels under their own
     heading, each naming its level on its chip */
  const lv = Number(state.lib.level) || 0;
  if(!list.length && lv && String(state.lib.q || '').trim()){
    const was = state.lib.level;
    state.lib.level = null;
    let away;
    try { away = libList(); } finally { state.lib.level = was; }
    if(away.length) return '<p class="door-line">Nothing at '+esc(levelInfo(lv).name)+' for "'+esc(state.lib.q)+'".</p>'
      + '<h3 class="sub-head">At other levels</h3>' + libRowsHTML(away);
  }
  if(!list.length) return '<div class="panel p5 tc small dim">Nothing on the ledger matches. Clear a filter or try another ingredient.</div>';
  return libRowsHTML(list);
}
function libRowsHTML(list){
  return list.map(({c,i}) => {
    const isOpen = state.lib.open === i;
    const story = LORE[c.name]
      ? '<details class="story"><summary><span class="story-orn">❦</span> The Story</summary><div class="story-body">'+esc(LORE[c.name])+'</div></details>' : '';
    const tip = BALANCE_TIPS[c.family] ? '<div class="tiny dim lh" style="max-width:400px"><span class="brass2 bold">Balance notes · </span>'+esc(BALANCE_TIPS[c.family])+'</div>' : '';
    const vd = { src:'Cocktails', name:c.name, group:c.family, tier:c.tier };
    /* The standard sits between the ticket and the lore: first what to make,
       then how to tell you made it, then why it matters. */
    const body = isOpen ? '<div class="drink-body">'+ticketHTML(c)
      + familyMarksHTML(c.family, 'Judged as a '+c.family+' — how to tell it went right')
      + story+tip+videoRowHTML(vd)
      + (typeof methodInlineHTML === 'function' ? methodInlineHTML(methodIdsForRecord('Cocktails','',c.name)) : '')+'</div>' : '';
    return '<div class="panel"><button class="drink-head" aria-expanded="'+(isOpen?'true':'false')+'" data-act="lib-toggle" data-i="'+i+'"'+(isOpen?' data-open="1"':'')+'>'
      + glassIcon(c.glass)
      + '<span class="bold">'+esc(c.name)+'</span>'
      + '<span class="chip">'+esc(c.spirit)+'</span>'
      + '<span class="chip brass">'+esc(c.family)+'</span>'
      + '<span class="chip">'+esc(drinkPlace(c))+'</span>'
      + '<span class="plusminus">'+(isOpen?'−':'+')+'</span></button>'+body+'</div>';
  }).join('');
}
/* The book filter, the Library's and the flashcards': with a level (n), the
   books that level holds, in book order, each with its count there; with
   none, all twelve with their totals. The figure in brackets counts drinks;
   a book is never numbered. */
function bookOptions(cur, n){
  return '<option value="All"'+(String(cur)==='All'?' selected':'')+'>Every book</option>'
    + levelBooks(Number(n) || 0).map(function(b){
      return '<option value="'+b.t+'"'+(String(cur)===String(b.t)?' selected':'')+'>'+esc(b.name)+' ('+b.n+')</option>';
    }).join('');
}
function renderLibrary(){
  /* a level chosen that does not hold the book chosen: Every book */
  state.lib.tier = bookHeld(state.lib.level, state.lib.tier);
  if(state.lib.print){
    const list = libList();
    return '<div id="print-sheet">'
      + '<div class="print-bar panel p4 row between" style="grid-column:1/-1">'
      + '<span class="small dim">'+list.length+' spec card'+(list.length===1?'':'s')+': ready for paper. Landscape fits more; portrait reads bigger.</span>'
      + '<span class="row"><button class="btn btn-brass" data-act="lib-print-go">Print</button></span></div>'
      + list.map(({c}) => ticketHTML(c)).join('')
      + '</div>';
  }
  const fams = ['All', ...Object.keys(FAMILIES)];
  const famChips = fams.map(f => '<button class="chip'+(state.lib.fam===f?' on':'')+'" aria-pressed="'+(state.lib.fam===f?'true':'false')+'" data-act="lib-fam" data-fam="'+esc(f)+'">'+esc(f)+'</button>').join(' ');
  /* the two filters on a row of their own, each keeping a width its words
     fit in, so on a phone they stack rather than squeeze to a clipped word */
  const bookSel = '<select class="input" id="lib-book" aria-label="Filter by book" style="max-width:340px;min-width:210px;flex:1">'+bookOptions(state.lib.tier, state.lib.level)+'</select>';
  const lvCur = String(state.lib.level || 'All');
  const levelSel = '<select class="input" id="lib-level" aria-label="Filter by level" style="max-width:240px;min-width:140px;flex:1">'
    + ['All'].concat(LEVELS.map(function(l){ return String(l.n); })).map(function(v){
      const l = v === 'All' ? null : levelInfo(Number(v));
      return '<option value="'+v+'"'+(lvCur===v?' selected':'')+'>'+(l ? esc(l.name) : 'Every level')+'</option>';
    }).join('') + '</select>';
  /* the search over everything heads the Library root (design 4.2); its
     heading and scope chip stand above the shelf (clusterChromeHTML) */
  const head = typeof scopeChipHTML === 'function'
    ? '<nav class="quiet rows" aria-label="Search"><button class="door" data-act="search-all"><span class="door-name">Search everything</span><span class="door-line">Every drink, sheet and lesson in the ledger.</span></button></nav>'
    : '';
  return '<div class="col">'
    + head
    + (typeof methodStudyDoorHTML === 'function' ? methodStudyDoorHTML(false) : '')
    + (typeof barCompassDoorHTML === 'function' ? barCompassDoorHTML() : '')
    + '<input class="input" id="lib-search" aria-label="Search the library" placeholder="Search by name, spirit, or ingredient…" value="'+esc(state.lib.q)+'">'
    + '<div class="row">'+famChips+'</div>'
    + '<div class="row">'+levelSel+bookSel+'</div><div class="row">'
    + '<button class="chip" data-act="lib-print" title="Print the currently filtered specs as ticket cards">Print cards</button>'
    + '<span class="tiny dim push" id="lib-count">'+libList().length+' drinks</span></div>'
    + '<div class="col-sm" id="lib-list">'+libListHTML()+'</div></div>';
}

/* ---------------- FLASHCARDS ---------------- */
/* ---- unified deck: cocktails + shots + zero-proof all drillable ---- */
/* THIS ARRAY IS A SET OF PRIMARY KEYS, not a set of labels.

   cardKey() returns src + ' · ' + name, so the string 'My Bar' is baked
   into every SRS record, every rail entry and every mastery row a bartender
   has ever earned, and into every backup file ever exported. It is also a
   filter value in six engines. Renaming it would either strand every existing
   record or make the orphan sweep in dataImport blind to keys arriving from an
   older backup, and both failures are silent.

   So the tab is called Menu and the key is still 'My Bar'. srcLabel() is the
   join between them: route it through every site that PRINTS a source, and
   leave the literal at every site that COMPARES one. If you are about to grep
   for 'My Bar' and change what you find, that is the distinction to make on
   each hit.

   The label lives here rather than in the view because five files print it. */
const DECK_SOURCES = ['Cocktails','My Bar','Shots','Zero Proof','On Tap','Coffee'];
/* 'On Tap' maps to itself, which is a no-op at run time and the point at
   edit time: the tab will be renamed one day, exactly as My Bar became
   Menu, and cardKey bakes this literal into every SRS record and every
   backup ever exported. The rename is then a one-line change at a site
   that already exists, and grep lands here. */
const SRC_LABEL = { 'My Bar': 'Menu', 'On Tap': 'On Tap', 'Coffee': 'Coffee & Tea' };
function srcLabel(s){ return SRC_LABEL[s] || s; }
/* the venue’s own list earns its chips only once something is on it: an empty
   source is zero noise everywhere it would appear */
function deckSources(){ return DECK_SOURCES.filter(s => s !== 'My Bar' || (progress.bar||[]).length); }
/* A beer style is DRILLABLE and is not POURABLE. It carries facts, not a
   spec, so reqsOf finds nothing to require and missingFor reports it ready
   off an empty shelf: every style on the wall would read as makeable with
   no bottles at all. That is the same false YES the ingredient vocabulary
   was built to kill, arriving through a different door. The Stock view asks
   what you can POUR, so it asks this list instead. */
/* Coffee & Tea joined with the four levels: a coffee card is a fact card
   like a beer style, drillable and never poured. */
const FACT_SOURCES = ['On Tap','Coffee'];
/* and a menu of nothing but DRAFTS is not pourable either: a draft has no
   spec, and missingFor fails closed on it, so a list of drafts would report
   nothing ready and nothing close, which is true and useless. The source
   earns its chip once one drink on it has a line. */
function pourSources(){
  return deckSources().filter(s => FACT_SOURCES.indexOf(s) < 0
    && (s !== 'My Bar' || (progress.bar||[]).some(b => !b.draft)));
}
/* counted rather than typed, because the enumeration in the mastery blurb
   went stale the moment this source existed and the total beside it did not. */
function tapCount(){ return allDrinks().filter(d => d.src === 'On Tap').length; }
/* The menu drinks that are CARDS. A draft (a name the menu printed with no
   spec yet) is on the list to remember and is dealt by no deck, no round and
   no rail, because a ticket with no lines is not a question anybody can get
   right; so every count that promises a card, and the four-drink floor on
   the Menu quiz round, counts through here rather than progress.bar.length. */
/* isHouseCard (js/house-bar.js): a spec, or a line, the parts or the offers
   a person kept on the House for the drink, which the modes that fit what
   was kept deal and nothing else does. */
function menuCardCount(){ return (progress.bar||[]).filter(isHouseCard).length; }
function allDrinks(){
  if(allDrinks._c) return allDrinks._c;
  const out = [];
  COCKTAILS.forEach(function(c){
    out.push({ src:'Cocktails', name:c.name, spec:c.spec, method:c.method, glass:c.glass,
      garnish:c.garnish, note:c.note, group:c.family, spirit:c.spirit, tier:c.tier, ref:c });
  });
  (progress.bar||[]).forEach(function(b){
    /* draft rides along so the stock report can leave a spec-less record
       out; spec is [] on one, which already fails closed in fcPool and
       decoyLines the way an On Tap card does */
    out.push({ src:'My Bar', name:b.name, spec:b.spec, method:b.method, glass:b.glass,
      garnish:b.garnish, note:b.note, group:b.family, spirit:b.spirit, tier:null, ref:b, draft:!!b.draft });
  });
  SHOTS.forEach(function(s){
    out.push({ src:'Shots', name:s.name, spec:s.spec, method:s.method, glass:'Shot glass',
      garnish:'—', note:s.note, group:s.cat, spirit:'—', tier:null, ref:s });
  });
  NA_DRINKS.forEach(function(d){
    out.push({ src:'Zero Proof', name:d.name, spec:d.spec, method:d.method, glass:d.glass,
      garnish:d.garnish, note:d.why, group:d.cat, spirit:'Spirit-free', tier:null, ref:d });
  });
  /* spec is [] and not undefined on purpose: fcPool, decoyLines and the
     stock report all reach for it, and an empty array fails closed in each
     of them while undefined throws. Nothing here can be built, so nothing
     here should look buildable. */
  if(typeof ONTAP_REF !== 'undefined') ONTAP_REF.forEach(function(x){
    out.push({ src:'On Tap', name:x.name, spec:[], method:null, glass:null,
      garnish:null, note:x.note, group:x.cat, spirit:'—', tier:null, ref:x });
  });
  /* Coffee and tea, the same shape as a beer card: facts, no spec. A deck
     source since the four levels, so the Coffee and Tea subsection has
     something to meet. */
  if(typeof COFFEE_REF !== 'undefined') COFFEE_REF.forEach(function(x){
    out.push({ src:'Coffee', name:x.name, spec:[], method:null, glass:null,
      garnish:null, note:x.note, group:x.cat, spirit:'—', tier:null, ref:x });
  });
  allDrinks._c = out;
  return out;
}
function cardKey(d){ return d.src === 'Bar Compass' && d.bcKey ? 'Bar Compass · ' + d.bcKey : d.src === 'Fall 2026' && d.fallKey ? 'Fall 2026 · ' + d.fallKey : d.src === 'Brew Guide' && d.brewKey ? 'Brew Guide · ' + d.brewKey : d.src === 'Back Bar' && d.backbarKey ? 'Back Bar · ' + d.backbarKey : d.src === 'Cask Styles' && d.caskStyleKey ? 'Cask Styles · ' + d.caskStyleKey : d.src === 'Cask Houses' && d.caskHouseKey ? 'Cask Houses · ' + d.caskHouseKey : d.src==='Cocktails' ? d.name : d.src+' · '+d.name; }
function cardTicket(d, hideName){
  if(d.src==='Cocktails' || d.src==='My Bar') return ticketHTML(d.ref, hideName);
  if(d.src==='Shots') return shotTicketHTML(d.ref, hideName);
  /* before the fallthrough, which reads d.ref.spec and would throw. The
     mastery board, the weakest-area drill and the empty-session fallback
     all arrive here. */
  if(d.src==='On Tap' || d.src==='Coffee') return tapTicketHTML(d.ref, hideName);
  return naTicketHTML(d.ref, hideName);
}
function groupsFor(src){
  if(src==='Cocktails') return Object.keys(FAMILIES);
  if(src==='My Bar') return [...new Set((progress.bar||[]).filter(onBarMenu).map(b => b.family).filter(Boolean))];
  if(src==='Shots') return SHOT_CATS;
  if(src==='Zero Proof') return NA_CATS;
  if(src==='On Tap') return typeof ONTAP_REF === 'undefined' ? [] : [...new Set(ONTAP_REF.map(x => x.cat))];
  if(src==='Coffee') return typeof COFFEE_REF === 'undefined' ? [] : [...new Set(COFFEE_REF.map(x => x.cat))];
  return [];
}

/* Mastery has to be able to lapse. Without the recency term a card answered
   three times in week one reads "mastered" forever, and the home screen ends
   up reporting 100% while hundreds of cards sit silently overdue. */
/* Collapse the free-text glass and method prose into the handful of categories
   the question actually asks about, so grading matches the prompt. */
function svcGlassKey(g){
  const s = String(g || '').toLowerCase();
  if(/coupe|nick/.test(s)) return 'Coupe or Nick & Nora';
  if(/martini|cocktail glass/.test(s)) return 'Martini glass';
  if(/flute/.test(s)) return 'Flute';
  if(/wine|goblet|balloon|copa/.test(s)) return 'Wine glass';
  if(/hurricane|tiki|pearl diver|footed/.test(s)) return 'Tiki or hurricane';
  if(/mug|copper|toddy|irish coffee/.test(s)) return 'Mug';
  if(/julep|tin cup/.test(s)) return 'Julep tin';
  if(/shot|shooter|cordial/.test(s)) return 'Shot glass';
  if(/collins|highball|tall|pint|pilsner|zombie/.test(s)) return 'Collins or highball';
  if(/rocks|old.fashioned|double|lowball/.test(s)) return 'Rocks glass';
  return 'Other';
}
function svcMethodKey(m){
  const s = String(m || '').toLowerCase();
  if(/dry shake/.test(s)) return 'Dry shake, then shake';
  /* "Stir the marmalade loose FIRST, then shake" is a shaken drink. The
     anchored stir only wins when no sequential shake follows it. */
  if(/^\s*stir\b/.test(s) && !/then shake|and shake/.test(s)) return 'Stirred';
  if(/blend/.test(s)) return 'Blended';
  if(/swizzle/.test(s)) return 'Swizzled';
  if(/roll/.test(s)) return 'Rolled';
  if(/muddle/.test(s)) return 'Muddled, then built';
  if(/shake/.test(s)) return 'Shaken';
  if(/build|layer|float/.test(s)) return 'Built in the glass';
  return 'Other';
}

function isMastered(name){
  const s = progress.cards[name];
  if(!(s && s.r>=3 && s.r>s.w)) return false;
  return s.due === undefined || s.due > Date.now();
}
/* lapses weigh in, mirroring the home screen’s weakness list — a card that
   keeps collapsing accumulates r on every relearn cycle and w*2-r alone
   buries exactly the cards this ordering exists to surface */
function weakScore(name){ const s=progress.cards[name]; return s ? (s.w*2 + (s.lapses||0)*1.5 - s.r + Math.random()*0.5) : (1 + Math.random()*0.5); }
function fcPool(){
  const f = state.fc;
  /* a deck that names its own cards (one drink, the misses, the menu's
     words: js/ui-nav.js) deals exactly those */
  if(Array.isArray(f.only)) return f.only.filter(function(d){ return d && !d.draft; });
  return allDrinks().filter(function(d){
    /* a draft has no spec, and Name to Spec would deal an empty ticket and
       ask the learner to grade themselves against nothing; a draft with a
       kept line on the House is a card for the line modes alone, and every
       mode that needs a ticket says so in its fourth element */
    if(d.src === 'My Bar' ? !isHouseCard(d) : d.draft) return false;
    /* a level page's Flashcards door: the cards of one level, one subsection */
    if(f.level){
      if(levelOf(cardKey(d)) !== f.level) return false;
      if(f.sub && subOf(cardKey(d)) !== f.sub) return false;
    }
    if(f.src!=='All' && d.src!==f.src) return false;
    /* a section of the house's menu (js/house-study.js), for a menu card only */
    if(f.section && f.section!=='All' && d.src==='My Bar'){
      if(typeof houseStudySectionOf !== 'function' || houseStudySectionOf(d.ref && d.ref.id) !== f.section) return false;
    }
    if(f.tier!=='All'){ if(d.src!=='Cocktails' || d.tier!==Number(f.tier)) return false; }
    if(f.family!=='All' && d.group!==f.family) return false;
    if(f.spirit!=='All'){ if(d.src!=='Cocktails' || d.spirit!==f.spirit) return false; }
    const key = cardKey(d);
    if(f.special==='unmastered' && isMastered(key)) return false;
    if(f.special==='trouble'){ const s=progress.cards[key]; if(!(s && s.w>0 && (s.w >= s.r*0.5 || (s.lapses||0) >= 2))) return false; }
    if(f.special==='due'){ const s=progress.cards[key]; if(!(s && s.due !== undefined && s.due <= Date.now())) return false; }
    return true;
  });
}
/* Take AT MOST ONE line per donor, and try the drink’s own family first.
   Pushing every line of one donor meant five decoys came from ~1.8 drinks, so
   the task became "spot the foreign spec" instead of discriminating between the
   neighbours a learner actually confuses (Manhattan / Rob Roy / Boulevardier). */
function decoyLines(c, n){
  const out = [];
  const all = allDrinks().filter(x => x.src !== 'My Bar' || onBarMenu(x));
  const same = all.filter(x => x.src === c.src);
  /* donors must HAVE a spec: a fact-only source contributes nothing and an
     empty donor silently shrinks the decoy count. */
  const base = (same.length > 6 ? same : all).filter(x => x.name !== c.name && (x.spec||[]).length);
  const kin = base.filter(x => x.group && c.group && x.group === c.group);
  const donors = shuffle(kin).concat(shuffle(base.filter(x => kin.indexOf(x) < 0)));
  donors.forEach(function(x){
    if(out.length >= n) return;
    /* No optional-tagged donors: Assemble-the-Ticket’s own copy says
       "optional lines are up to you", and a foreign "(optional)" decoy
       failed the build for including something it had just called free. */
    const usable = x.spec.filter(l => !/optional/i.test(l) && !c.spec.includes(l) && out.indexOf(l) < 0);
    if(usable.length) out.push(usable[Math.floor(Math.random()*usable.length)]);
  });
  return out.slice(0, n);
}
function prepCard(){
  const fc=state.fc;
  if(fc.idx >= fc.deck.length) return;
  const c=fc.deck[fc.idx];
  fc.flipped=false; fc.checked=false; fc.picked=null; fc.lastOk=null;
  if(fc.mode==='build'){
    const decoys = decoyLines(c, Math.min(5, 3 + Math.floor(Math.random()*3)));
    /* a line marked optional is defensible either way — building a Martini
       without the orange bitters is not a miss */
    fc.pool = shuffle([...c.spec.map(l=>({l,ok:true,opt:/optional/i.test(l)})), ...decoys.map(l=>({l,ok:false}))]);
    fc.sel = [];
  }
  if(fc.mode==='cloze'){
    fc.clozeIdx = Math.floor(Math.random()*c.spec.length);
    const ans = c.spec[fc.clozeIdx];
    /* the blanked line’s own role and unit shouldn’t give it away — a decoy in
       ounces against a "2 dashes" answer is answerable without knowing the drink */
    const role = classifyLine(ans);
    const unit = (ans.match(/\b(oz|dash|dashes|drops?|barspoon|part|leaves|sprig|cube|splash|top)\b/i)||[''])[0].toLowerCase();
    const wide = decoyLines(c, 40).filter(l => l !== ans);
    let picked = wide.filter(l => classifyLine(l) === role
      && (!unit || new RegExp('\\b'+unit.replace(/es$/,'(es)?')+'\\b','i').test(l)));
    if(picked.length < 3) picked = wide.filter(l => classifyLine(l) === role);
    if(picked.length < 3) picked = wide;
    fc.opts = shuffle([ans, ...sample(picked, 3)]);
  }
  if(fc.mode==='service'){
    /* a draft has no glass, garnish or method to offer as an option */
    const pool = allDrinks().filter(function(d){ return !d.draft && (d.src !== 'My Bar' || onBarMenu(d)); });
    /* Grade the CATEGORY, not the prose. There are ~100 distinct glass strings
       and ~260 method strings across the deck, so sampling raw text offered
       "Coupe" against a correct answer of "Coupe or Nick & Nora" and scored it
       a miss — which then went into the scheduler as a lapse. */
    const fields = ['glass','garnish','method']
      .filter(f => c[f] && c[f] !== '—' && !(f==='glass' && c.src==='Shots'));
    /* A menu drink saved as name+spec only has nothing to ask here; a
       zero-question card would render an instant 'Not clean.' and record
       nothing. Skip it — the deck end check above is the recursion floor. */
    if(!fields.length){ fc.idx++; return prepCard(); }
    const opts = {}, keyed = {};
    fields.forEach(f => {
      if(f === 'garnish'){                       /* free text — no clean categories */
        const others = [...new Set(pool.map(x => x[f]).filter(v => v && v !== '—' && v !== c[f]))];
        opts[f] = shuffle([c[f], ...sample(others, 3)]);
        keyed[f] = null;
        return;
      }
      const keyOf = f === 'glass' ? svcGlassKey : svcMethodKey;
      const mine = keyOf(c[f]);
      const others = [...new Set(pool.map(x => x[f]).filter(Boolean).map(keyOf))].filter(k => k !== mine);
      opts[f] = shuffle([mine, ...sample(others, 3)]);
      keyed[f] = keyOf;
    });
    fc.svc = { fields, opts, keyed, picked:{} };
  }
}
/* One card's evidence, by key: the deck, the level test and anything else
   that grades a card go through here, so the scheduler sees one kind of
   answer. The suite's wing wraps it by name to mark the day studied. */
function gradeCardKey(name, ok){
  const s=progress.cards[name]||{r:0,w:0};
  const rec={ ...s, r:s.r+(ok?1:0), w:s.w+(ok?0:1) };
  scheduleCard(rec, ok);
  progress.cards[name]=rec;
  saveProgress();
}
function recordCard(ok){
  const fc=state.fc; const name=cardKey(fc.deck[fc.idx]);
  gradeCardKey(name, ok);
  if(ok) fc.right++; else { fc.wrong++; if(fc.missed.indexOf(name)<0) fc.missed.push(name); }
}
function clozeTicketHTML(c, hideIdx){
  const specLines = c.spec.map((l,i) => '<div class="spec-line"><span>·</span><span>'
    + (i===hideIdx ? '<span class="bold" style="letter-spacing:0.15em">— ? ? ? —</span>' : esc(l)) + '</span></div>').join('');
  const label = c.src==='Cocktails' ? "The Bartender’s Ledger · Drink Ticket"
    : c.src==='Shots' ? esc(c.group)+' · Shot Call' : esc(c.group)+' · Zero Proof';
  return '<div class="ticket"><div class="ticket-inner">'
    + '<div class="tc"><div class="tix-label">'+label+'</div>'
    + '<div class="tix-name">'+esc(c.name.toUpperCase())+'</div></div>'
    + '<div class="tix-rule"></div>' + specLines + '<div class="tix-rule"></div>'
    + '<div><span class="tix-label">Method </span>'+esc(c.method)+'</div>'
    + (c.src!=='Shots' ? '<div><span class="tix-label">Glass </span>'+esc(c.glass)+'</div>'
       + '<div><span class="tix-label">Garnish </span>'+esc(c.garnish)+'</div>' : '')
    + '</div></div>';
}
/* The fourth element answers "does this mode make sense for this card?".
   Without it, Assemble the Ticket deals a beer style whose spec is empty, so
   every option in the pool is correct, the reader wins by clicking all of
   them, and scheduleCard advances an interval on a question that could not
   be failed. Service Details is worse: svcGlassKey buckets a pilsner flute
   and a shaker pint into the same answer and grades one as the other, which
   lands in the scheduler as a lapse. */
const hasSpec = d => Array.isArray(d.spec) && d.spec.length;
/* A fact card (On Tap, Coffee) has no spec and is still a name to call, so
   the two name modes fit it; a house drink with no spec is not, so the two
   fit a menu drink only on a spec. The three line modes fit on a line a
   person kept on the House for the drink (js/house-bar.js), and nothing
   else, so a kept line is a card and an unkept one is not. */
const fitsName = d => FACT_SOURCES.indexOf(d.src) >= 0 || !!hasSpec(d);
const fitsLine = key => d => typeof keptLineOf === 'function' && !!keptLineOf(d, key);
/* the parts and the upsell modes fit on a kept parts mark and a kept upsells
   mark the same way (js/house-bar.js), and on nothing hers */
const fitsHouse = mode => d => typeof houseCardFits === 'function' && !!houseCardFits(mode, d);
const FC_MODES = [
  ['compass','Bar Compass recall','Explain the structure, the comparison or the guest recommendation, then flip and assess your recall.', d => d.src === 'Bar Compass'],
  ['fall','Fall menu recall','Recall ingredients, origins and tableside language from the uploaded menu sheets, then flip.', d => d.src === 'Fall 2026'],
  ['brew','Coffee and tea recall','Say how a coffee or a tea is made and served, then flip and grade yourself.', d => d.src === 'Brew Guide'],
  ['backbar','Liquor shelf recall','Say what the bottle is, how it is made and how we pour it, then flip and grade yourself.', d => d.src === 'Back Bar'],
  ['caskstyles','Style recall','Present the whisky style as you would at the table, then flip and grade yourself.', d => d.src === 'Cask Styles'],
  ['caskhouses','Flagship recall','Name the producer, its flagship and its story as you would at the table, then flip and grade yourself.', d => d.src === 'Cask Houses'],
  ['name2spec','Name to Spec','The order comes in. Recite the whole build out loud, then flip and grade yourself.', fitsName],
  ['spec2name','Spec to Name','Read a blind ticket and call the drink, the service-printer skill.', fitsName],
  ['build','Assemble the Ticket','An ingredient bank with decoys mixed in. Select every line that belongs in the spec.', hasSpec],
  ['cloze','Fill the Missing Line','One line of the ticket is blanked. Pick the exact line that completes it.', hasSpec],
  ['service','Service Details','Glass, garnish and method with no spec to lean on, the part the guest actually sees.', d => FACT_SOURCES.indexOf(d.src) < 0 && hasSpec(d)],
  ['line10','The ten second line','A guest asks what it is. Say the line you kept for it in ten seconds, then flip.', fitsLine('s10')],
  ['line20','The twenty second line','A guest wants to know more. Say the twenty second line you kept, then flip.', fitsLine('s20')],
  ['line45','The forty five second line','A table has time. Say the whole line you kept, then flip and grade yourself.', fitsLine('s45')],
  ['parts','The five parts','A new starter asks what is in it. Say the five parts you kept for it, then flip.', fitsHouse('parts')],
  ['upsell','What to offer next','The glass is empty. Say what you kept to offer after it, then flip.', fitsHouse('upsell')],
  ['study','The house card','Name and section on the front. The line, the five parts and what to offer next on the back.', fitsHouse('study')],
  /* the house's words, from the shared engine (js/ui-nav.js menuWordCards) */
  ['word','Word cards','The word and the question on the front, what you kept on the back.', d => d.src === 'Words'],
  /* the house's components, one card each (js/ui-nav.js componentCards) */
  ['component','Component cards','The question on the front, the answer you kept on the back.', d => d.src === 'Components'],
  /* the producers behind the house's drinks, up to three cards each (js/ui-nav.js producerCards) */
  ['producer','Producer cards','A producer on the front: say where it is from, one thing to know, or which drinks use it, then flip.', d => d.src === 'Producers'],
];

function renderFlashcards(){
  const fc = state.fc;

  /* -------- the deck picker, the Flashcards root (js/ui-nav.js) -------- */
  if(fc.stage==='pick' && typeof fcPickHTML === 'function') return fcPickHTML();

  /* -------- the deck screen: the deck chose the source -------- */
  if(fc.stage==='setup' || fc.stage==='pick'){
    const isCocktail = fc.src==='Cocktails' || fc.src==='All';
    /* the books inside the level the deck deals from, as in the Library; a
       level's other subsections hold no cocktail, so they draw no book */
    const books = isCocktail && !fc.only && (!fc.sub || fc.sub === 'cocktails');
    fc.tier = books ? bookHeld(fc.level, fc.tier) : 'All';
    const bookSel = books ? '<select class="input" id="fc-book" aria-label="Filter by book" style="max-width:380px">'+bookOptions(fc.tier, fc.level)+'</select>' : '';
    /* the menu's sections, when the deck is the menu and a house names them */
    const menuSecs = fc.src==='My Bar' && !fc.only && typeof houseStudySectionOf === 'function'
      ? [...new Set((progress.bar||[]).filter(onBarMenu).map(function(b){ return houseStudySectionOf(b.id); }).filter(Boolean))] : [];
    if(menuSecs.indexOf(fc.section) < 0) fc.section = 'All';
    const secSel = menuSecs.length > 1 ? '<select class="input" id="fc-section" aria-label="Filter by section of the menu" style="max-width:380px">'
      + ['All'].concat(menuSecs).map(function(sec){ return '<option value="'+esc(sec)+'"'+(fc.section===sec?' selected':'')+'>'+(sec==='All'?'Every section':esc(sec))+'</option>'; }).join('')
      + '</select>' : '';
    const groupList = fc.src==='All' ? [].concat(Object.keys(FAMILIES), SHOT_CATS, NA_CATS) : groupsFor(fc.src);
    const groupLabel = fc.src==='Shots' ? 'All shot categories' : fc.src==='Zero Proof' ? 'All zero-proof families' : 'All families';
    const fams = ['All'].concat(groupList);
    const famOpts = fams.map(f => '<option value="'+esc(f)+'"'+(fc.family===f?' selected':'')+'>'+(f==='All'?groupLabel:esc(f))+'</option>').join('');
    const spirits = ['All'].concat([...new Set(COCKTAILS.map(c=>c.spirit))].sort());
    const spOpts = spirits.map(s => '<option value="'+esc(s)+'"'+(fc.spirit===s?' selected':'')+'>'+(s==='All'?'All spirits':esc(s))+'</option>').join('');
    /* due count respects the current src/book/family/spirit filters,
       so the chip promises exactly what the deck will deal */
    const dueN = (function(){ const s = fc.special; fc.special = 'due'; const n = fcPool().length; fc.special = s; return n; })();
    const specials = [['All','Full deck'],['unmastered','Unmastered only'],['trouble','Trouble cards'],['due','Due for review'+(dueN?' · '+dueN:'')]]
      .map(([k,l]) => '<button class="chip'+(fc.special===k?' on':'')+'" aria-pressed="'+(fc.special===k?'true':'false')+'" data-act="fc-special" data-s="'+k+'">'+l+'</button>').join(' ');
    /* the ways this deck may be studied, filtered by what its cards can ask;
       the house card leads on a deck of the menu */
    const allowed = FC_MODES.filter(function(row){ return !fc.deckModes || fc.deckModes.indexOf(row[0]) >= 0; });
    const pool0 = fcPool();
    let fitting = allowed.filter(([,,,fits]) => !fits || pool0.some(fits));
    if(fc.src==='My Bar'){ const st = fitting.find(function(r){ return r[0]==='study'; }); if(st) fitting = [st].concat(fitting.filter(function(r){ return r !== st; })); }
    const pool = pool0.filter(function(d){ return fitting.some(function(r){ return !r[3] || r[3](d); }); });
    const masteredIn = pool.filter(function(d){ return isMastered(cardKey(d)); }).length;
    const modeBtns = fitting.map(([m,t,d],i) =>
      '<button class="btn '+(i===0?'btn-brass':'btn-ghost')+'" data-act="fc-start" data-mode="'+m+'" style="text-align:left"'+(pool.length?'':' disabled')+'>'
      + '<span class="bold">'+t+'</span><br><span class="tiny'+(i===0?'':' dim')+'" style="font-weight:400">'+d+'</span></button>').join('');
    const name = typeof deckNameNow === 'function' ? deckNameNow() : 'Your deck';
    const narrow = fc.only ? '' : '<details class="lv-holds fc-narrow"><summary><span class="when-closed">Narrow this deck</span><span class="when-open">Hide the filters</span></summary><div class="col-sm" style="gap:12px;padding-top:12px">'
      + (bookSel ? '<div class="row">'+bookSel+'</div>' : '')
      + (secSel ? '<div class="row">'+secSel+'</div>' : '')
      + '<div class="row" style="gap:10px"><select class="input" id="fc-family" aria-label="Filter by '+(fc.src==='Shots'?'shot category':fc.src==='Zero Proof'?'zero-proof family':'family')+'" style="flex:1;min-width:150px">'+famOpts+'</select>'
      + (fc.src==='Cocktails' || fc.src==='All' ? '<select class="input" id="fc-spirit" aria-label="Filter by base spirit" style="flex:1;min-width:150px">'+spOpts+'</select>' : '')+'</div>'
      + '<div class="row">'+specials
      + '<button class="chip'+(fc.smart?' on':'')+'" aria-pressed="'+(fc.smart?'true':'false')+'" data-act="fc-smart" title="Orders the deck so your weakest and unseen cards come first">Weakest first'+(fc.smart?', on':', off')+'</button></div>'
      + '</div></details>';
    return '<div class="col">'
      + '<div class="panel p5 col" style="gap:14px">'
      + '<h2 class="lv-title" tabindex="-1">'+esc(name)+'</h2>'
      + '<div class="small deck-count">'+pool.length+' card'+(pool.length===1?'':'s')+' · '+masteredIn+' learnt'+(pool.length ? '' : '. No cards in this deck yet.')+'</div>'
      + (fc.level ? '<div class="small dim deck-count">Dealing from '+esc(levelInfo(fc.level).name)+(fc.sub ? ', '+esc(levelSubTitle(fc.sub)) : '')+'.</div>' : '')
      + narrow
      + '<div class="eyebrow" style="margin-top:4px">Choose how to study</div>'
      + '<div class="col-sm study-modes">'+modeBtns+'</div>'
      + '</div>'
      + '</div>';
  }

  /* -------- mastery board -------- */
  if(fc.stage==='board'){
    /* the board is cards and their standing; a draft is neither yet */
    const all = allDrinks().filter(function(d){ return !d.draft; });
    const shown = all.map(function(d,i){ return {d:d,i:i}; })
      .filter(function(o){ return fc.boardSrc==='All' || o.d.src===fc.boardSrc; })
      .sort(function(a,b){ return a.d.name.localeCompare(b.d.name); });
    const srcChips = ['All'].concat(deckSources()).map(function(s){
      return '<button class="chip'+(fc.boardSrc===s?' on':'')+'" aria-pressed="'+(fc.boardSrc===s?'true':'false')+'" data-act="fc-board-src" data-s="'+esc(s)+'">'+(s==='All'?'All':esc(srcLabel(s)))+'</button>';
    }).join(' ');
    const rows = shown.map(function(o){
      const key = cardKey(o.d);
      const s = progress.cards[key];
      const open = fc.boardOpen===o.i;
      const rec = s ? '<span class="font-tix tiny" style="color:var(--positive-text,#7fbf95)">✓'+s.r+'</span> <span class="font-tix tiny" style="color:var(--oxblood-text)">✗'+s.w+'</span>' : '<span class="tiny dim">unseen</span>';
      const badge = isMastered(key) ? '<span class="chip brass">Mastered</span>' : '';
      /* srcLabel, not the raw literal: this is a site that PRINTS a source, and
       it has been showing 'My Bar' since the tab was renamed to Menu. */
    const srcChip = o.d.src==='Cocktails' ? '' : '<span class="chip">'+esc(srcLabel(o.d.src))+'</span>';
      return '<div class="panel"><button class="drink-head" aria-expanded="'+(open?'true':'false')+'" data-act="fc-board-open" data-i="'+o.i+'">'
        + '<span class="bold">'+esc(o.d.name)+'</span>'+srcChip+badge+'<span class="push">'+rec+'</span>'
        + '<span class="plusminus">'+(open?'−':'+')+'</span></button>'
        + (open ? '<div class="drink-body">'+cardTicket(o.d)+videoRowHTML(o.d)+'</div>' : '') + '</div>';
    }).join('');
    const mastered = shown.filter(function(o){ return isMastered(cardKey(o.d)); }).length;
    return '<div class="col-sm">'
      + '<h2 class="lv-title" tabindex="-1">The mastery board</h2>'
      + '<div class="row between"><span class="tiny dim">'+mastered+' of '+shown.length+' mastered</span>'
      + '<button class="chip" data-act="fc-reset">Reset records</button></div>'
      + '<div class="row">'+srcChips+'</div>'
      + rows + '</div>';
  }

  /* -------- end of deck: the deck summary -------- */
  if(fc.idx >= fc.deck.length){
    const misses = fc.missed.length;
    const missList = misses
      ? '<div class="tix-rule"></div><div class="tix-label">To see again</div>' + fc.missed.map(function(n){ const c=(String(n).indexOf('Bar Compass · ') === 0 || String(n).indexOf('Brew Guide · ') === 0 || String(n).indexOf('Back Bar · ') === 0 || String(n).indexOf('Cask Styles · ') === 0 || String(n).indexOf('Cask Houses · ') === 0) && typeof cardByKey === 'function' ? cardByKey(n) : null; return '<div>'+esc(c ? c.group+': '+c.name : n)+'</div>'; }).join('')
      : '';
    return '<div class="col" style="align-items:center">'
      + '<div class="ticket"><div class="ticket-inner tc">'
      + '<div class="tix-label">'+esc(typeof deckNameNow === 'function' ? deckNameNow() : 'End of round')+'</div><h2 class="tix-name" tabindex="-1">Deck done</h2>'
      + '<div class="tix-rule"></div><div>'+fc.right+' got it'+(misses ? ', '+fc.wrong+' to see again.' : '.')+'</div>'
      + missList
      + '</div></div>'
      + '<div class="row center">'
      + (state.sess && state.sess.active && state.sess.step==='cards'
        ? (misses ? '<button class="btn btn-ox" data-act="fc-rerun-miss">Study the misses</button>' : '')
          + '<button class="btn btn-brass" data-act="sess-quiz">Next: the quiz round</button>'
          + '<button class="btn btn-ghost" data-act="sess-end">End the session</button>'
        : (misses ? '<button class="btn btn-ox" data-act="fc-rerun-miss">Study the misses</button>' : '')
          + '<button class="btn btn-brass" data-act="fc-another">Another deck</button>')
      + '</div>'
      + (fc.deckId && fc.deckId.indexOf('compass') === 0 && typeof barCompassHref === 'function' ? '<nav class="bc-links" aria-label="Continue Bar Compass study"><button class="btn btn-ghost" data-act="bc-practise" data-deck="compass:today">Continue with ten prompts</button><a class="btn btn-ghost" href="'+barCompassHref()+'">Explore The Bar Compass</a></nav>' : '')
      + '</div>';
  }

  /* -------- running -------- */
  const c = fc.deck[fc.idx];
  /* the position and the deck's name, and the tally in words; the way out is
     the one Back above (design 2.6) */
  const head = '<div class="row between tiny dim study-toolbar"><span>Card '+(fc.idx+1)+' of '+fc.deck.length+' · '+esc(typeof deckNameNow === 'function' ? deckNameNow() : 'Your deck')+'</span>'
    + '<span>'+fc.right+' got it · '+fc.wrong+' again</span></div>';
  /* the face says Front before Flip and Answer after, in words */
  const FRONT = '<div class="eyebrow fc-side">Front</div>', ANSWER = '<div class="eyebrow fc-side">Answer</div>';
  const grade = '<div class="row center"><button class="btn btn-brass" data-act="fc-grade" data-ok="1">Got it</button>'
    + '<button class="btn btn-ox" data-act="fc-grade" data-ok="0">Again</button></div>';

  /* the house's words: the word and its question on the front, what was kept on the back;
     a component's card the same, with its kind (Ingredients, Techniques, Stories) above,
     and a producer's with its kind (Maker, Origin and the rest) */
  if(c.src === 'Fall 2026' && typeof fallRecallHTML === 'function') return fallRecallHTML(c, fc.flipped, head, FRONT, ANSWER, grade);
  if(c.src === 'Bar Compass' && typeof barCompassRecallHTML === 'function') return barCompassRecallHTML(c, fc.flipped, head, FRONT, ANSWER, grade);
  if(c.src === 'Brew Guide' && typeof brewRecallHTML === 'function') return brewRecallHTML(c, fc.flipped, head, FRONT, ANSWER, grade);
  if(c.src === 'Back Bar' && typeof backbarRecallHTML === 'function') return backbarRecallHTML(c, fc.flipped, head, FRONT, ANSWER, grade);
  if(c.src === 'Cask Styles' && typeof caskStyleRecallHTML === 'function') return caskStyleRecallHTML(c, fc.flipped, head, FRONT, ANSWER, grade);
  if(c.src === 'Cask Houses' && typeof caskHouseRecallHTML === 'function') return caskHouseRecallHTML(c, fc.flipped, head, FRONT, ANSWER, grade);
  if(fc.mode==='word' || fc.mode==='component' || fc.mode==='producer'){
    const kindLine = (fc.mode==='component' || fc.mode==='producer') && c.group ? '<div class="eyebrow fc-kind">'+esc(c.group)+'</div>' : '';
    if(!fc.flipped){
      return '<div class="col">'+head+'<div class="panel p5 col tc study-face" style="align-items:center">'+FRONT+kindLine
        + '<div class="font-display" style="font-size:1.5rem;color:var(--brass-2)">'+esc(c.name)+'</div>'
        + '<button class="btn btn-brass" data-act="fc-flip">Flip</button></div></div>';
    }
    return '<div class="col">'+head+'<div class="panel p5 col study-face" style="align-items:center">'+ANSWER
      + '<div class="font-display tc" style="font-size:1.2rem;color:var(--brass-2)">'+esc(c.name)+'</div>'
      + '<div class="small lh tc" style="max-width:520px">'+esc(c.back || '')+'</div>'
      + (typeof methodFeedbackHTML === 'function' ? methodFeedbackHTML(c,fc.mode) : '') + (typeof quizLearnCardHTML === 'function' ? quizLearnCardHTML(c) : '')+grade+'</div></div>';
  }

  /* the three line modes: the drink's name on the face, the line a person
     kept on the House on the back, graded the way a name card is */
  if(typeof HOUSE_LINE_MODES !== 'undefined' && HOUSE_LINE_MODES[fc.mode]){
    const key = HOUSE_LINE_MODES[fc.mode][0], secs = HOUSE_LINE_MODES[fc.mode][1];
    const line = typeof keptLineOf === 'function' ? keptLineOf(c, key) : '';
    if(!fc.flipped){
      return '<div class="col">'+head+'<div class="panel p5 col tc study-face" style="align-items:center">'+FRONT
        + '<div class="eyebrow">The guest asks about:</div><div class="font-display" style="font-size:1.5rem;color:var(--brass-2)">'+esc(c.name)+'</div>'
        + '<div class="small dim">Say it in '+secs+', out loud, then flip.</div>'
        + '<button class="btn btn-brass" data-act="fc-flip">Flip</button></div></div>';
    }
    return '<div class="col">'+head+'<div class="panel p5 col study-face" style="align-items:center">'+ANSWER
      + '<div class="font-display tc" style="font-size:1.2rem;color:var(--brass-2)">'+esc(c.name)+'</div>'
      + '<div class="small lh tc" style="max-width:520px">'+esc(line)+'</div>'
      + (typeof methodFeedbackHTML === 'function' ? methodFeedbackHTML(c,fc.mode) : '') + (typeof quizLearnCardHTML === 'function' ? quizLearnCardHTML(c) : '')
      + grade+'</div></div>';
  }

  /* the parts and the upsell modes: the drink's name on the face, the kept
     parts or the kept upsells on the back, graded the way a name card is */
  if(typeof HOUSE_CARD_MODES !== 'undefined' && HOUSE_CARD_MODES[fc.mode]){
    if(!fc.flipped){
      return '<div class="col">'+head+'<div class="panel p5 col tc study-face" style="align-items:center">'+FRONT
        + '<div class="eyebrow">'+(fc.mode==='parts' ? 'What is in it?' : fc.mode==='study' ? esc((typeof houseStudySectionOf === 'function' && c.ref ? houseStudySectionOf(c.ref.id) : '') || 'The house card') : 'The glass is empty:')+'</div><div class="font-display" style="font-size:1.5rem;color:var(--brass-2)">'+esc(c.name)+'</div>'
        + '<div class="small dim">'+esc(HOUSE_CARD_MODES[fc.mode])+'</div>'
        + '<button class="btn btn-brass" data-act="fc-flip">Flip</button></div></div>';
    }
    return '<div class="col">'+head+'<div class="panel p5 col study-face" style="align-items:center">'+ANSWER
      + '<div class="font-display tc" style="font-size:1.2rem;color:var(--brass-2)">'+esc(c.name)+'</div>'
      + houseCardBackHTML(fc.mode, c)
      + (typeof methodFeedbackHTML === 'function' ? methodFeedbackHTML(c,fc.mode) : '') + (typeof quizLearnCardHTML === 'function' ? quizLearnCardHTML(c) : '')
      + grade+'</div></div>';
  }

  if(fc.mode==='name2spec' || fc.mode==='spec2name'){
    if(!fc.flipped){
      /* a beer style or a coffee is asked for, and a fault is found in the
         glass or the cup: neither is an order with a build to recite */
      const isFact = FACT_SOURCES.indexOf(c.src)>=0;
      const isFault = isFact && c.ref && c.ref.dom==='faults';
      const ask = isFault ? (c.src==='Coffee' ? 'The fault in the cup:' : 'The fault in the glass:')
        : isFact ? 'The guest asks for:' : 'The order comes in:';
      const cue = isFault ? 'Say the cause, the tell and the fix.'
        : c.src==='On Tap' ? 'Say the strength, the glass, the serving temperature and what it tastes like.'
        : c.src==='Coffee' ? 'Say how it is made, the cup, and what it tastes like.'
        : 'Say the spec, method, glass, and garnish out loud.';
      const face = fc.mode==='name2spec'
        ? '<div class="eyebrow">'+ask+'</div><div class="font-display" style="font-size:1.5rem;color:var(--brass-2)">'+esc(c.name)+'</div><div class="small dim">'
          + cue+'</div>'
        : '<div class="eyebrow">'+(isFact ? 'Read the card. Name it.' : 'Read the ticket. Call the drink.')+'</div>'+cardTicket(c,true);
      return '<div class="col">'+head+'<div class="panel p5 col tc study-face" style="align-items:center">'+FRONT+face
        + '<button class="btn btn-brass" data-act="fc-flip">Flip</button></div></div>';
    }
    const back = fc.mode==='name2spec'
      ? cardTicket(c)
      : '<div class="font-display tc" style="font-size:1.5rem;color:var(--brass-2)">'+esc(c.name)+'</div>';
    const foot = (c.src==='Cocktails' && typeof loreFootnote==='function' && loreFootnote(c))
      ? '<div class="tiny dim italic tc lh" style="max-width:400px">❦ '+esc(loreFootnote(c))+'</div>' : '';
    return '<div class="col">'+head+'<div class="panel p5 col study-face" style="align-items:center">'+ANSWER+back+foot+videoRowHTML(c)
      + (typeof methodFeedbackHTML === 'function' ? methodFeedbackHTML(c,fc.mode) : '') + (typeof quizLearnCardHTML === 'function' ? quizLearnCardHTML(c) : '')
      + grade+'</div></div>';
  }

  if(fc.mode==='build'){
    const lines = fc.pool.map((p,i) => {
      let cls='opt-btn'; const selected=fc.sel.includes(i);
      if(!fc.checked){ if(selected) cls+=' picked'; }
      else {
        if(p.ok && selected) cls+=' correct';
        else if(!p.ok && selected) cls+=' wrong';
        else if(p.ok && !selected) cls+=' missedline';
      }
      const tag = fc.checked && p.ok && !selected ? ' <span class="tiny">(belongs in the spec)</span>' : '';
      /* the quiz’s own ✓/✗-plus-sr pattern: the verdict was border colour
         alone here, invisible to assistive tech and to anyone colour-blind */
      let mark = '', sr = '';
      if(fc.checked && selected && p.ok){ mark='<span aria-hidden="true" class="opt-mark">✓</span> '; sr='<span class="sr-only">Correct, kept: </span>'; }
      else if(fc.checked && selected && !p.ok){ mark='<span aria-hidden="true" class="opt-mark">✗</span> '; sr='<span class="sr-only">Decoy you picked: </span>'; }
      return '<button class="'+cls+' font-tix" data-act="fc-toggle-line" data-i="'+i+'" aria-pressed="'+(selected?'true':'false')+'"'+(fc.checked?' disabled':'')+'>'+mark+sr+esc(p.l)+tag+'</button>';
    }).join('');
    const after = fc.checked
      ? '<div class="explain"><span class="brass2 bold">'+(fc.lastOk?'Clean build. ':'Not quite. ')+'</span>'
        + esc(c.method)+' · '+esc(c.glass)+' · '+esc(c.garnish)+'.'+(c.note?' '+esc(c.note):'')+'</div>'
        + videoRowHTML(c)
        + (typeof methodFeedbackHTML === 'function' ? methodFeedbackHTML(c,fc.mode) : '') + (typeof quizLearnCardHTML === 'function' ? quizLearnCardHTML(c) : '')
        + '<button class="btn btn-brass self-end" data-act="fc-next">Next card</button>'
      : '<button class="btn btn-brass self-end" data-act="fc-check"'+(fc.sel.length?'':' disabled')+'>Check the build</button>';
    return '<div class="col">'+head+'<div class="panel p5 col">'
      + '<div><div class="eyebrow mb1">Assemble the ticket</div>'
      + '<div class="bold">Select every line that belongs in a <span class="brass2">'+esc(c.name)+'</span>.</div>'
      + '<div class="tiny dim mt1">Select every line that belongs — the count is part of the question. Optional lines are up to you.</div></div>'
      + '<div class="col-sm">'+lines+'</div>'+after+'</div></div>';
  }

  if(fc.mode==='cloze'){
    const answered = fc.picked !== null;
    const opts = fc.opts.map((o,i) => {
      let cls='opt-btn font-tix';
      let mark='', sr='';
      if(answered && o===c.spec[fc.clozeIdx]){ cls+=' correct'; mark='<span aria-hidden="true" class="opt-mark">✓</span> '; sr='<span class="sr-only">Correct answer: </span>'; }
      else if(answered && i===fc.picked){ cls+=' wrong'; mark='<span aria-hidden="true" class="opt-mark">✗</span> '; sr='<span class="sr-only">Your answer, incorrect: </span>'; }
      return '<button class="'+cls+'" data-act="fc-cloze-pick" data-i="'+i+'"'+(answered?' disabled':'')+'>'+mark+sr+esc(o)+'</button>';
    }).join('');
    const after = answered
      ? '<div class="explain"><span class="brass2 bold">'+(fc.lastOk?'Correct. ':'Not quite. ')+'</span>The missing line is "'+esc(c.spec[fc.clozeIdx])+'".'+(c.note?' '+esc(c.note):'')+'</div>'
        + videoRowHTML(c)
        + (typeof methodFeedbackHTML === 'function' ? methodFeedbackHTML(c,fc.mode) : '') + (typeof quizLearnCardHTML === 'function' ? quizLearnCardHTML(c) : '')
        + '<button class="btn btn-brass self-end" data-act="fc-next">Next card</button>'
      : '';
    return '<div class="col">'+head+'<div class="panel p5 col" style="align-items:stretch">'
      + '<div class="eyebrow">Fill the missing line</div>'
      + '<div style="align-self:center">'+clozeTicketHTML(c, fc.clozeIdx)+'</div>'
      + '<div class="col-sm">'+opts+'</div>'+after+'</div></div>';
  }

  if(fc.mode==='service'){
    const s = fc.svc || { fields:[], opts:{}, picked:{} };
    const allPicked = s.fields.every(f => s.picked[f] !== undefined);
    const blocks = s.fields.map(f => {
      const label = f==='glass' ? 'Which glass?' : f==='garnish' ? 'What garnish?' : 'Shaken, stirred, or built?';
      const right = s.keyed && s.keyed[f] ? s.keyed[f](c[f]) : c[f];
      const rows = s.opts[f].map((o,i) => {
        let cls = 'opt-btn';
        let mark = '', sr = '';
        if(allPicked){
          if(o === right){ cls += ' correct'; mark='<span aria-hidden="true" class="opt-mark">✓</span> '; sr='<span class="sr-only">Correct answer: </span>'; }
          else if(s.picked[f] === i){ cls += ' wrong'; mark='<span aria-hidden="true" class="opt-mark">✗</span> '; sr='<span class="sr-only">Your answer, incorrect: </span>'; }
        } else if(s.picked[f] === i) cls += ' picked';
        return '<button class="'+cls+'" data-act="fc-svc-pick" data-f="'+f+'" data-i="'+i+'" aria-pressed="'+(s.picked[f]===i?'true':'false')+'"'
          + (allPicked?' disabled':'')+'>'+mark+sr+esc(o)+'</button>';
      }).join('');
      return '<div><div class="eyebrow mb1">'+label+'</div><div class="col-sm">'+rows+'</div></div>';
    }).join('');
    const after = allPicked
      ? '<div class="explain"><span class="brass2 bold">'+(fc.lastOk?'Service details matched. ':'Compare the recorded service details. ')+'</span>'
        + s.fields.map(f => '<span class="brass2">'+f+':</span> '+esc(c[f])).join(' · ')+'</div>'
        + videoRowHTML(c)
        + (typeof methodFeedbackHTML === 'function' ? methodFeedbackHTML(c,fc.mode) : '') + (typeof quizLearnCardHTML === 'function' ? quizLearnCardHTML(c) : '')
        + '<button class="btn btn-brass self-end" data-act="fc-next">Next card</button>'
      : '';
    return '<div class="col">'+head+'<div class="panel p5 col" style="align-items:stretch">'
      + '<div class="eyebrow">Service details</div>'
      + '<div class="font-display tc" style="font-size:1.4rem;color:var(--brass-2)">'+esc(c.name)+'</div>'
      + '<div class="tiny dim tc">Nobody on a trail shift asks what is in it. They watch which glass you reach for.</div>'
      + blocks + after + '</div></div>';
  }
  return '';
}

/* ---------------- QUIZ ---------------- */
/* ---- quiz rounds: mixed, or a single domain drilled deliberately ---- */
const QUIZ_MODES = [
  ['mixed','Mixed round','Families, blind tickets and bar knowledge: the shape of a shift.'],
  ['mybar','Menu','Your own list: name, glass and spec, straight off the menu.'],
  /* the house's own pairings, dealt by the shared engine (js/house-bar.js);
     the chip is drawn only where the house is ready for it */
  ['housepair','Pair the menu','Which wine is the first pick with a dish, and which drink without alcohol, from the pairings kept on the house.'],
  ['service','Service & law','Guests, pacing, refusal, the register and the legal floor.'],
  ['ontap','On tap','The draught system, the fault trees, the styles, and cider, perry, sake and mead.'],
  ['wine','Wine','Varietal, fault, preservation, pour cost and the service sequence.'],
  ['craft','Spirits & craft','Technique, production, ingredients and the balance behind the specs.'],
  ['tickets','Blind tickets','Ten blind tickets. Read the spec, call the drink.'],
  ['dealer','Dealer’s choice','A guest who knows what they like but not what it’s called. Read the ask, make the call.'],
];

/* The mode string is PERSISTED in progress.quizzes[].mode, and nothing
   migrates it, because nothing has to: it LABELS a history row and is never
   read back to build a round. buildRound takes state.quiz.mode, which is
   ephemeral, boots at 'mixed', and is only ever set from a chip or a deep
   link. So the whole cost of retiring a mode is a history row printing a key
   the app no longer uses, and the whole heal is a rename map at the one read.
   'beerwine' mixed beer and wine until beer left for On Tap; mapping it to
   'wine' is approximate by construction and is the honest approximation,
   because the wine pool is where the surviving mode lives. */
var MODE_WAS = { beerwine: 'wine' };
/* the rounds that are rows and never chips: the quick quiz (js/ui-nav.js) */
var QUIZ_LABELS = { quick: 'Quick quiz', brew: 'Coffee and tea', backbar: 'The liquor shelf', casks: 'The Cask Atlas', caskstyles: 'Every style at the table', caskhouses: 'Producers and flagships' };
function modeLabel(m){
  if(QUIZ_LABELS[m]) return QUIZ_LABELS[m];
  var lv = (typeof levelModeLabel === 'function') ? levelModeLabel(m) : null;
  if(lv) return lv;
  var k = MODE_WAS[m] || m;
  var row = QUIZ_MODES.find(function(x){ return x[0] === k; });
  return row ? row[1] : k;
}


/* ---- DEALER’S CHOICE: constraints-to-drink, computed from the live data ----
   The most common real interaction is not "make a Boulevardier", it is
   "something with mezcal, not too sweet." Every axis here is derived from the
   spec by the same engines the Tools tab uses (estimateABV, balanceOf,
   strengthBand), so the answer key can never drift from the book — the same
   emitted-and-gated discipline the copy counts follow. */
function dealerAxes(c){
  const e = estimateABV(c, 25);
  if(!e) return null;   /* parts/counts specs have no computable strength */
  const bal = balanceOf(c);
  /* liqueur/aperitivo bases: balanceOf promotes the sweet base into strong,
     so the remaining sweet column understates the drink — a Midori Sour is
     not 'on the dry side'. No lean claim where the base carries the sugar. */
  const lean = /liqueur|aperitivo|amaro|sparkling/i.test(c.spirit || '') ? null
    : Math.abs(bal.sweet - bal.sour) >= 0.25
    ? (bal.sweet > bal.sour ? 'sweet' : 'dry') : null;
  return { spirit: c.spirit, band: strengthBand(e.abvServed).key, lean: lean, fam: c.family, abv: e.abvServed };
}
let DEALER_POOL = null;
function dealerPool(){
  if(!DEALER_POOL) DEALER_POOL = COCKTAILS.map(c => ({ c: c, ax: dealerAxes(c) })).filter(x => x.ax);
  return DEALER_POOL;
}
const DEALER_BAND_PHRASE = {
  'very strong':'strong enough to sip slow', 'spirit-forward':'spirit-forward',
  'moderate':'middling strength', 'sessionable':'easy-drinking', 'light':'light on the alcohol',
};
function qDealer(cands, used){
  const fresh = cands.filter(x => !used.has(x.c.name));
  const pick = sample(fresh.length ? fresh : cands, 1)[0];
  used.add(pick.c.name);
  const A = pick.ax;
  const axes = { spirit: A.spirit, band: A.band };
  if(A.lean) axes.lean = A.lean; else axes.fam = A.fam;
  const satisfies = ax => ax.spirit === axes.spirit && ax.band === axes.band
    && (axes.lean === undefined || ax.lean === axes.lean)
    && (axes.fam === undefined || ax.fam === axes.fam);
  const missCount = ax => (ax.spirit !== axes.spirit ? 1 : 0) + (ax.band !== axes.band ? 1 : 0)
    + (axes.lean !== undefined && ax.lean !== axes.lean ? 1 : 0)
    + (axes.fam !== undefined && ax.fam !== axes.fam ? 1 : 0);
  /* the hard invariant: no distractor may satisfy EVERY axis — a second
     valid answer is the failure mode, an imperfect near-miss is not */
  const others = cands.filter(x => x.c.name !== pick.c.name && !satisfies(x.ax));
  const oneOff = shuffle(others.filter(x => missCount(x.ax) === 1));
  const rest = shuffle(others.filter(x => missCount(x.ax) > 1));
  const distractors = oneOff.concat(rest).slice(0, 3);
  const bandPhrase = DEALER_BAND_PHRASE[axes.band] || axes.band;
  const leanPhrase = axes.lean === 'sweet' ? 'a touch sweet' : axes.lean === 'dry' ? 'on the dry side, not sweet' : null;
  const famPhrase = axes.fam ? 'built like ' + (/^[AEIOU]/.test(axes.fam) ? 'an ' : 'a ') + axes.fam : null;
  const prompt = 'Guest: “Something with ' + axes.spirit.toLowerCase() + ', ' + bandPhrase
    + (leanPhrase ? ', ' + leanPhrase : '') + (famPhrase ? ' — ' + famPhrase.toLowerCase() : '') + '.” Your call?';
  const missWhy = x => x.ax.spirit !== axes.spirit ? 'wrong spirit (' + x.ax.spirit.toLowerCase() + ')'
    : x.ax.band !== axes.band ? (DEALER_BAND_PHRASE[x.ax.band] || x.ax.band) + ' where the guest asked ' + bandPhrase
    : (axes.lean !== undefined && x.ax.lean !== axes.lean) ? (x.ax.lean ? 'leans ' + x.ax.lean : 'leans neither way')
    : 'a different build (' + x.ax.fam + ')';
  const explain = pick.c.name + ' fits every ask — ' + axes.spirit.toLowerCase() + ', ' + bandPhrase
    + (leanPhrase ? ', ' + leanPhrase : '') + '. '
    + distractors.map(x => x.c.name + ': ' + missWhy(x) + '.').join(' ')
    + ' All computed from the specs — the sheet cannot drift from the book.';
  return { prompt: prompt, options: shuffle([pick.c.name].concat(distractors.map(x => x.c.name))), answer: pick.c.name, explain: explain };
}
/* legacy entries carry no topic — the authored SCENARIO ones are service
   questions and must land in the service pool, not default to craft */
const topicOf = (k) => k.topic || (/^\s*SCENARIO/i.test(k.q || '') ? 'service' : 'craft');
function knowledgeByTopic(t){
  const pool = KNOWLEDGE.filter(k => topicOf(k) === t);
  return pool.length ? pool : KNOWLEDGE;
}
/* A bank question's identity: the bank has no ids, and its stems are unique
   to sixty-four slug characters (tools/check-levels.mjs holds it). What
   progress.qa is keyed on, and what the level placement names. */
function qKey(k){
  /* the wing renamed five questions (it names nobody): one key for both, so
     an answer counts the same in either and a backup carries between them */
  const key = 'q:' + slugify(k.q).slice(0, 64);
  return (typeof LEVEL_KEY_ALIAS !== 'undefined' && LEVEL_KEY_ALIAS[key]) || key;
}
/* options MUST be shuffled — 68 of the authored entries put the answer second */
function qKnowledge(k){
  /* qkey: an answer in any round is evidence toward the question's level */
  return { prompt:k.q, options:shuffle(k.options), answer:k.options[k.a], explain:k.explain, topic:topicOf(k), qkey:qKey(k) };
}
function qFamily(c){
  const wrong = sample(Object.keys(FAMILIES).filter(f=>f!==c.family),3);
  return { prompt:'Which family does the '+c.name+' belong to?',
    options: shuffle([c.family,...wrong]), answer:c.family,
    explain: FAMILIES[c.family].formula+': '+FAMILIES[c.family].lesson.split('.')[0]+'.' };
}
function qCocktailTicket(c){
  const sameFam = COCKTAILS.filter(x=>x.name!==c.name && x.family===c.family).map(x=>x.name);
  const others = COCKTAILS.filter(x=>x.name!==c.name && x.family!==c.family).map(x=>x.name);
  const wrong = sample(sameFam, Math.min(2,sameFam.length)).concat(sample(others,3)).slice(0,3);
  return { prompt:'Name this drink from the ticket:', ticket:c,
    options: shuffle([c.name,...wrong]), answer:c.name,
    explain: c.name+': '+c.method.toLowerCase()+', '+c.glass.toLowerCase()+'. '+(c.note||'') };
}
function qBlindOther(){
  if(Math.random() < 0.5){
    const s = sample(SHOTS,1)[0];
    const wrong = sample(SHOTS.filter(x=>x.name!==s.name).map(x=>x.name),3);
    return { prompt:'Name this shot from the ticket:', ticket:s, ticketType:'shot',
      options: shuffle([s.name,...wrong]), answer:s.name,
      explain: s.name+' — '+s.cat.toLowerCase()+'. '+(s.note||'') };
  }
  const d = sample(NA_DRINKS,1)[0];
  const wrong = sample(NA_DRINKS.filter(x=>x.name!==d.name).map(x=>x.name),3);
  return { prompt:'Name this zero-proof drink from the ticket:', ticket:d, ticketType:'na',
    options: shuffle([d.name,...wrong]), answer:d.name,
    explain: d.name+' — '+d.method.toLowerCase()+'. '+(d.why||'') };
}
/* Graded through the CATEGORY keys, the way service mode already does. Raw
   prose graded raw prose, so "Coupe" and "Coupe or Nick & Nora" could stand
   as separate options with one marked wrong — a distinction no bar makes —
   and two methods differing only in phrasing collided the same way. The raw
   spec text stays in the explain line, where prose belongs. */
function qGlass(c){
  const mine = svcGlassKey(c.glass);
  const wrong = sample([...new Set(COCKTAILS.map(x=>svcGlassKey(x.glass)))].filter(g=>g!==mine),3);
  return { prompt:'Which glass does the '+c.name+' go in?',
    options: shuffle([mine,...wrong]), answer:mine,
    explain: c.name+': '+c.glass+'. '+(c.garnish?'Garnish: '+c.garnish+'.':'') };
}
function qMethod(c){
  const mine = svcMethodKey(c.method);
  const wrong = sample([...new Set(COCKTAILS.map(x=>svcMethodKey(x.method)))].filter(m=>m!==mine),3);
  return { prompt:'How is the '+c.name+' built?',
    options: shuffle([mine,...wrong]), answer:mine,
    explain: c.name+': '+c.method+'. Shake anything cloudy; stir anything all-spirit.' };
}

/* Draw n authored questions spread across the topics, so a mixed round
   actually visits the bank instead of the same corner of it. */
function spreadKnowledge(n){
  const picked = [], used = new Set();
  const take = (pool) => {
    const fresh = pool.filter(k => !used.has(k));
    if(!fresh.length) return;
    const k = sample(fresh, 1)[0];
    used.add(k); picked.push(qKnowledge(k));
  };
  ['service','ontap','wine','craft'].forEach(t => { if(picked.length < n) take(knowledgeByTopic(t)); });
  while(picked.length < n) {
    const before = picked.length;
    take(KNOWLEDGE);
    if(picked.length === before) break;      /* bank exhausted */
  }
  return picked;
}

function buildRound(mode, pool){
  mode = mode || 'mixed';
  /* a level page's Quiz door: Deal another round comes back through here */
  if(/^level-/.test(mode) && typeof levelRoundFromMode === 'function') return levelRoundFromMode(mode);
  /* the quick quiz: five from the menu and five from the chosen level (js/ui-nav.js) */
  if(mode === 'quick' && typeof buildQuickRound === 'function') return buildQuickRound();
  /* Coffee and tea (js/ui-brew.js): ten entries across the groups, carded and never banked */
  if(mode === 'brew') return typeof brewQuizRound === 'function' ? brewQuizRound() : [];
  /* the liquor shelf (js/ui-backbar.js): ten bottles across the shelves, carded and never banked */
  if(mode === 'backbar') return typeof backbarQuizRound === 'function' ? backbarQuizRound() : [];
  /* At the table: every style (js/ui-caskstyles.js): ten styles across the families, carded and never banked */
  if(mode === 'caskstyles') return typeof caskStyleQuizRound === 'function' ? caskStyleQuizRound() : [];
  /* Producers and flagships (js/ui-caskhouses.js): ten questions across the groups, or the one group asked for, carded and never banked */
  if(mode === 'caskhouses') return typeof caskHouseQuizRound === 'function' ? caskHouseQuizRound() : [];
  /* the session passes the deck it just drilled, so the quiz reinforces
     tonight’s drinks rather than quizzing the Obscura at a Barback */
  const drinkPool = (pool && pool.length >= 8)
    ? COCKTAILS.filter(c => pool.some(d => d.src === 'Cocktails' && d.name === c.name))
    : COCKTAILS;
  const cocktails = drinkPool.length >= 8 ? drinkPool : COCKTAILS;
  const qs = [];
  if(mode === 'mybar'){
    /* the whole round off the venue’s own list: up to three question shapes
       per drink, sliced to ten. The setup chip guards the <4-drink case, and
       counts the way this deals: a DRAFT (a name with no spec yet) is left
       out, because "name this drink" over a ticket with no lines is not a
       question anybody can get right. */
    /* a section's round from the study view (js/house-study.js): the
       questions about that section's drinks, the wrong answers still drawn
       from the whole list */
    const sec = state.quiz && state.quiz.section;
    shuffle((progress.bar||[]).filter(isHouseCard)
      .filter(b => !sec || (typeof houseStudySectionOf === 'function' && houseStudySectionOf(b.id) === sec))).forEach(b => {
      /* a drink with a kept line and no spec is a card for its line alone */
      if(hasSpec(b)){
        qs.push(qMyBarTicket(b));
        if(barText(b.glass)) qs.push(qMyBarGlass(b));
        qs.push(qMyBarSpecLine(b));
      }
      const ql = typeof qMyBarLine === 'function' ? qMyBarLine(b) : null;
      if(ql) qs.push(ql);
      /* the kept upsells and the kept parts, each a question only when the
         house can supply four options (js/house-bar.js) */
      const qu = typeof qMyBarUpsell === 'function' ? qMyBarUpsell(b) : null;
      if(qu) qs.push(qu);
      const qp = typeof qMyBarParts === 'function' ? qMyBarParts(b) : null;
      if(qp) qs.push(qp);
    });
    /* the producers behind the drinks (js/house-study.js): up to three of
       the ten when the house has them, more only to fill a short round */
    const prod = typeof houseProducerQuestions === 'function' ? houseProducerQuestions(6) : [];
    const base = shuffle(qs).slice(0, 10 - Math.min(3, prod.length));
    return shuffle(base.concat(prod.slice(0, 10 - base.length)));
  }
  /* Pair the menu: the engine's questions over the current house */
  if(mode === 'housepair') return typeof houseQuizRound === 'function' ? houseQuizRound() : [];
  if(mode === 'tickets'){
    sample(cocktails,7).forEach(c => qs.push(qCocktailTicket(c)));
    for(let i=0;i<3;i++) qs.push(qBlindOther());
    return shuffle(qs);
  }
  if(mode === 'dealer'){
    const cands = dealerPool();
    const used = new Set();
    for(let i = 0; i < 10; i++) qs.push(qDealer(cands, used));
    return qs;
  }
  if(mode !== 'mixed'){
    sample(knowledgeByTopic(mode),10).forEach(k => qs.push(qKnowledge(k)));
    return shuffle(qs);
  }
  /* mixed: six generated items, four drawn from the authored bank with a
     deliberate topic spread. Previously only two were authored, so weeks of
     study could pass without meeting most of the 196 questions. */
  /* ONE sample partitioned across every drink question, so the same cocktail
     can’t turn up as a blind ticket and a glass question in the same round */
  const picks = sample(cocktails, 5);
  const fam = picks.find(c => FAMILIES[c.family]);
  if(fam) qs.push(qFamily(fam));
  picks.filter(c => c !== fam).slice(0,2).forEach(c => qs.push(qCocktailTicket(c)));
  const rest2 = picks.filter(c => c !== fam).slice(2);
  if(rest2[0]) qs.push(qGlass(rest2[0]));
  if(rest2[1]) qs.push(qMethod(rest2[1]));
  qs.push(qBlindOther());
  /* one question from the venue’s own list rides every mixed round — and so
     rides Tonight’s Session, whose quiz step deals a mixed round over the
     deck it just drilled */
  const bar = (pool || allDrinks()).filter(d => d.src === 'My Bar' && !d.draft && onBarMenu(d));
  if(bar.length) qs.push(qMyBarTicket(sample(bar,1)[0].ref));
  spreadKnowledge(10 - qs.length).forEach(q => qs.push(q));
  return shuffle(qs).slice(0,10);
}
function renderQuiz(){
  const z = state.quiz;
  /* Say it back and Guest at the table, under Quizzes (js/house-bar.js) */
  if(z.stage==='house' && typeof houseDrillHTML === 'function'){
    const d = houseDrillHTML();
    if(d) return '<div class="col">'+d+'</div>';
    z.stage = 'setup';
  }
  /* the Quizzes root: every round as a row (js/ui-nav.js). A mode the list
     no longer justifies falls back to mixed first, so Deal another round
     never deals a thin or empty round. */
  if(z.stage==='setup' && typeof quizRootHTML === 'function'){
    if(z.mode==='mybar' && menuCardCount() < 4) z.mode = 'mixed';
    if(z.mode==='housepair' && !(typeof housePairReady === 'function' && housePairReady().length > 0)) z.mode = 'mixed';
    return quizRootHTML();
  }
  if(z.stage==='setup'){
    /* drinks WITH a spec: a draft deals no question, so it cannot open the
       round either, or four names would open a round of nothing */
    const barN = menuCardCount();
    /* the mode can outlive the list that justified it — drinks deleted below
       the floor drop the round back to mixed rather than dealing a thin one */
    if(z.mode==='mybar' && barN < 4) z.mode = 'mixed';
    /* the pair round the same way: a house that lost its pairings, or no
       house here at all, drops it back to mixed */
    const pairOn = typeof housePairReady === 'function' && housePairReady().length > 0;
    if(z.mode==='housepair' && !pairOn) z.mode = 'mixed';
    /* An unknown mode dealt a FULL-BANK round under a chip claiming a domain,
       because knowledgeByTopic falls back to the whole of KNOWLEDGE when a
       pool comes back empty. Nothing on screen said so. */
    if(!QUIZ_MODES.some(function(x){ return x[0]===z.mode; })) z.mode = MODE_WAS[z.mode] || 'mixed';
    const mode = z.mode || 'mixed';
    const hist = (progress.quizzes||[]).slice(-5).reverse()
      .map(h => '<div class="hist-row"><span>'+esc(h.date)+(h.mode&&h.mode!=='mixed'?' · '+esc(modeLabel(h.mode)):'')+'</span><span class="font-tix brass2">'+h.score+'/'+(h.total||10)+'</span></div>').join('');
    const chips = QUIZ_MODES.map(([k,l]) => {
      if(k==='mybar' && barN < 4) return '<button class="chip" disabled title="Add four drinks with a spec to your menu and this round opens">'+esc(l)+' <span class="font-tix">'+barN+'/4</span></button>';
      if(k==='housepair' && !pairOn) return '';
      return '<button class="chip'+(mode===k?' on':'')+'" aria-pressed="'+(mode===k?'true':'false')+'" data-act="quiz-mode" data-m="'+k+'">'+esc(l)+'</button>';
    }).join(' ');
    const blurb = (QUIZ_MODES.find(([k]) => k===mode) || QUIZ_MODES[0])[2];
    const pool = mode==='mixed' || mode==='tickets' || mode==='mybar' || mode==='housepair' ? null : knowledgeByTopic(mode);
    const thin = pool && pool === KNOWLEDGE
      ? '<div class="tiny dim">Nothing written for this domain yet — you’ll get a mixed pool until there is.</div>' : '';
    return '<div class="col">'
      + '<div class="panel p5 tc col" style="align-items:center">'
      + '<div class="eyebrow">Quiz rounds</div>'
      + '<div class="row center">'+chips+'</div>'
      + '<div class="small dim lh" style="max-width:460px">'+esc(blurb)+'</div>'
      + thin
      + '<button class="btn btn-brass" data-act="quiz-start">Deal a round</button></div>'
      + (hist ? '<div class="panel p4"><div class="eyebrow mb2">Recent rounds</div>'+hist+'</div>' : '')
      + '</div>';
  }
  if(z.stage==='done'){
    const total = z.round.length;
    const pct = z.score/total;
    /* Clean round only with nothing missed: a round of nine in ten is close, and says so */
    const verdict = z.score===total ? 'Clean round. Recognition is not the same as doing it: take it to the drills.'
      : pct>=0.9 ? 'Nearly clean. Read what you missed below, then take it to the drills.'
      : pct>=0.7 ? 'Solid. Read the misses below before you deal another.'
      : pct>=0.5 ? 'Half is a start. The explanations are where the round pays you back.'
      : 'Take one explanation at a time, then replay the questions you missed.';
    /* what you missed, each with its card or its reading (js/ui-nav.js) */
    const missPanel = typeof missesPanelHTML === 'function' ? missesPanelHTML(z.missedQ) : '';
    const missCards = typeof missKeysOf === 'function' ? missKeysOf(z.missedQ).length : 0;
    return '<div class="col" style="align-items:center">'
      + '<div class="ticket"><div class="ticket-inner tc">'
      + '<div class="tix-label">'+esc(modeLabel(z.mode||'mixed'))+'</div><div class="tix-name" style="font-size:1.5rem">'+z.score+' / '+total+'</div>'
      + '<div class="tix-rule"></div><div class="tix-note tiny">'+verdict+'</div></div></div>'
      + missPanel
      + '<div class="row center">'
      + sessionQuizDoneHTML()
      + (z.missedQ.length ? '<button class="btn btn-ox" data-act="quiz-replay">Replay the misses ('+z.missedQ.length+')</button>' : '')
      + (missCards ? '<button class="btn btn-ghost" data-act="fc-misses" data-from="quiz">Study the misses</button>' : '')
      /* only suppress Deal another while the SESSION is actually on its quiz step —
         suppressing on `active` alone left this screen with zero buttons */
      + (state.sess && state.sess.active && state.sess.step==='quiz' ? '' : '<button class="btn btn-brass" data-act="quiz-start">Deal another round</button>')
      + '</div></div>';
  }
  const q = z.round[z.idx];
  const answered = z.picked !== null;
  const opts = q.options.map((opt,i) => {
    let cls = 'opt-btn', mark = '', sr = '';
    /* dark green vs dark red is the ONLY signal for a deuteranopic user, and no
       signal at all in forced-colors mode — carry it in text and a glyph too */
    if(answered && opt===q.answer){ cls += ' correct'; mark = '<span aria-hidden="true" class="opt-mark">✓</span> '; sr = '<span class="sr-only">Correct answer: </span>'; }
    else if(answered && i===z.picked){ cls += ' wrong'; mark = '<span aria-hidden="true" class="opt-mark">✗</span> '; sr = '<span class="sr-only">Your answer, incorrect: </span>'; }
    return '<button class="'+cls+'" data-act="quiz-pick" data-i="'+i+'"'+(answered?' disabled':'')+'>'+mark+sr+esc(opt)+'</button>';
  }).join('');
  const after = answered
    ? '<div class="explain"><span class="brass2 bold">'+(q.options[z.picked]===q.answer?'Correct. ':'Not quite. ')+'</span>'+esc(q.explain)+'</div>'
      + (typeof quizLearnQuestionHTML === 'function' ? quizLearnQuestionHTML(q) : '')
      + '<button class="btn btn-brass self-end" data-act="quiz-next">'+(z.idx+1>=z.round.length?'Close out the round':'Next question')+'</button>'
    : '';
  return '<div class="col">'
    + '<div class="row between tiny dim"><span>Question '+(z.idx+1)+' of '+z.round.length+' · '+esc(modeLabel(z.mode||'mixed'))+'</span>'
    + '<span>Score: '+z.score+'</span></div>'
    + '<div class="panel p5 col"><div class="bold lh">'+esc(q.prompt)+'</div>'
    + (q.ticket ? (q.ticketType==='shot' ? shotTicketHTML(q.ticket,true) : q.ticketType==='na' ? naTicketHTML(q.ticket,true) : q.ticketType==='mybar' ? ticketHTML(q.ticket,true) : ticketHTML(q.ticket,true)) : '')
    /* a level's Quiz door deals beer and coffee cards blind: the question
       is the card, so without it the reader is guessing */
    + (q.factCard ? tapTicketHTML(q.factCard, true) : '')
    + '<div class="col-sm">'+opts+'</div>'+after+'</div></div>';
}


/* ---------------- NOTES ---------------- */
function videoSettingsHTML(){
  const p = progress.vidPrefs || {};
  const chips = [['auto','Auto (best per drink)']].concat(CHANNELS.map(function(c){ return [c.id, c.name]; }))
    .map(function(o){
      const on = (p.channel||'auto')===o[0];
      return '<button class="chip'+(on?' on':'')+'" aria-pressed="'+(on?'true':'false')+'" data-act="vid-chan" data-c="'+esc(o[0])+'">'+esc(o[1])+'</button>';
    }).join(' ');
  return '<div class="panel p5 col" style="gap:12px">'
    + '<div class="eyebrow">Video settings</div>'
    + '<div class="small dim lh">Every drink, prep, and technique in this guide links out to a live YouTube search. These two settings shape every one of those links.</div>'
    + '<div><div class="tiny eyebrow mb1">Preferred channel</div><div class="row" style="gap:6px">'+chips+'</div>'
    + '<div class="tiny dim mt1">Auto routes each drink to the channel that covers it best. Pin one if you like a particular bartender’s style — it becomes the first button everywhere.</div></div>'
    + '<div><div class="tiny eyebrow mb1">Result length</div><div class="row" style="gap:6px">'
    + '<button class="chip'+(!p.longform?' on':'')+'" aria-pressed="'+(!p.longform?'true':'false')+'" data-act="vid-len" data-v="any">Any length</button>'
    + '<button class="chip'+(p.longform?' on':'')+'" aria-pressed="'+(p.longform?'true':'false')+'" data-act="vid-len" data-v="long">Full tutorials only</button></div>'
    + '<div class="tiny dim mt1">Full tutorials adds a filter that pushes past 30-second Shorts toward videos that actually explain the technique.</div></div>'
    + '</div>';
}

function glossaryHTML(){
  const isOpen = state.noteOpen === '__glossary';
  const body = isOpen ? '<div class="accordion-body"><div class="gloss-grid">' + GLOSSARY.map(g =>
    '<div><div class="small bold brass2">'+esc(g.term)+'</div><div class="small dim lh">'+esc(g.def)+'</div></div>').join('') + '</div></div>' : '';
  return '<div class="panel" style="padding:0 16px">'
    + '<button class="accordion-btn'+(isOpen?' open':'')+'" aria-expanded="'+(isOpen?'true':'false')+'" data-act="note-open" data-t="__glossary" data-open="'+noteOpenMark(isOpen)+'">'
    + '<span>Glossary of the Craft <span class="tiny dim">· '+GLOSSARY.length+' terms</span></span><span style="color:var(--brass)">'+(isOpen?'−':'+')+'</span></button>'+body+'</div>';
}
/* data-open="1" is what render() scrolls into sight. Only the accordion the
   reader JUST opened (a search hit, a deep link, a tap) earns it: the
   default-open first note must not drag every plain visit down the page. */
function noteOpenMark(isOpen){ return (isOpen && state.noteJump) ? '1' : '0'; }
function garnishNoteHTML(){
  const open = state.noteOpen === '__garnish';
  const body = open && typeof LedgerTeaching !== 'undefined'
    ? '<div class="accordion-body">'+LedgerTeaching.lesson('garnish-citrus')+'</div>' : '';
  return '<div class="panel" style="padding:0 16px"><button class="accordion-btn'+(open?' open':'')+'" aria-expanded="'+(open?'true':'false')+'" data-act="note-open" data-t="__garnish" data-open="'+noteOpenMark(open)+'">'
    + '<span>Garnish <span class="tiny dim">· Citrus cuts</span></span><span style="color:var(--brass)">'+(open?'−':'+')+'</span></button>'+body+'</div>';
}
function renderNotes(){
  if(typeof methodStudyActive === 'function' && methodStudyActive()) return renderMethodStudies();
  /* the notes first and the video settings last: a reader arriving from the
     induction or a search hit should meet the note, not a settings panel */
  const html = '<div class="col-sm">' + STUDY.map(sec => {
    const isOpen = state.noteOpen === sec.title;
    const mechanics = sec.title === 'Technique: The Mechanics';
    const body = isOpen ? '<div class="accordion-body">' + (mechanics ? craftPictureHTML('bar-tools', 'Bar tools: know the working end') : '') + sec.rows.map(([h,p]) =>
      '<div><div class="small bold brass2">'+esc(h)+'</div><div class="small dim lh">'+esc(p)+'</div>'
      + (mechanics && h === 'Ice' ? craftPictureHTML('ice', 'Ice: four forms') : '')
      + (mechanics && (h === 'Garnish' || h === 'Garnish (DeGroff doctrine)') ? '<a class="teaching-reference-link" href="#/notes/garnish">Citrus garnish cuts</a>' : '') + '</div>').join('') + '</div>' : '';
    return '<div class="panel" style="padding:0 16px">'
      + '<button class="accordion-btn'+(isOpen?' open':'')+'" aria-expanded="'+(isOpen?'true':'false')+'" data-act="note-open" data-t="'+esc(sec.title)+'" data-open="'+noteOpenMark(isOpen)+'">'
      + '<span>'+esc(sec.title)+'</span><span style="color:var(--brass)">'+(isOpen?'−':'+')+'</span></button>'+body+'</div>';
  }).join('') + platesHTML() + garnishNoteHTML() + glossaryHTML() + videoSettingsHTML() + '</div>';
  state.noteJump = false;
  return html;
}

function renderRiffs(){
  const r = state.riff;
  if(!r.frame){
    const frames = RIFFS.map((f,i) =>
      '<button class="btn btn-ghost" style="text-align:left" data-act="riff-frame" data-f="'+i+'">'
      + '<span class="bold">'+esc(f.label)+'</span><br>'
      + '<span class="tiny dim font-tix" style="font-weight:400">'+f.lines.join(' / ')+'</span></button>').join('');
    return '<div class="col">'
      + '<div class="panel p5 col" style="gap:14px">'
      + '<div class="eyebrow">Riff builder</div>'
      + '<div class="small dim lh">Regan’s templates aren’t for memorizing — they’re for improvising. Pick a frame; the ledger deals you a random base and modifiers. Build the full drink in your head — amounts, method, glass, garnish — then reveal the frame’s answer and see which classics already live in that slot.</div>'
      + '<div class="col-sm">'+frames+'</div></div>'
      + '<div class="tiny dim lh" style="padding:0 4px">This is how the Boulevardier was born: someone looked at a Negroni and asked "what if bourbon?" Every classic was once a riff.</div>'
      + '</div>';
  }
  const d = r.deal;
  const picksLine = Object.entries(d.picks).map(([k,v]) =>
    '<span class="chip brass" style="text-transform:none;letter-spacing:0.03em">'+esc(k)+': '+esc(v)+'</span>').join(' ');
  if(!r.revealed){
    return '<div class="col">'
      + '<div class="row between tiny dim"><span>'+esc(r.frame.label)+'</span><button class="chip" data-act="riff-back">Change frame</button></div>'
      + '<div class="panel p5 col tc" style="align-items:center">'
      + '<div class="eyebrow">Your challenge</div>'
      + '<div class="row center">'+picksLine+'</div>'
      + '<div class="small dim lh" style="max-width:420px">Build the complete drink out loud: exact amounts, shake or stir, glass, garnish. What would you name it? Then check your work.</div>'
      + '<div class="row center"><button class="btn btn-brass" data-act="riff-reveal">Reveal the frame</button>'
      + '<button class="btn btn-ghost" data-act="riff-deal">Re-deal</button></div></div></div>';
  }
  const sp = baseSpirit(d.picks.base || '');
  let neighbors = COCKTAILS.filter(c => c.family===r.frame.fam && (!sp || c.spirit===sp)).slice(0,3);
  if(!neighbors.length) neighbors = COCKTAILS.filter(c => c.family===r.frame.fam).slice(0,3);
  const nChips = neighbors.map(n => '<button class="chip" data-act="tool-open" data-i="'+idxOf(n.name)+'">'+esc(n.name)+'</button>').join(' ');
  const lines = d.resolved.map(l => '<div class="spec-line"><span>·</span><span>'+esc(l)+'</span></div>').join('');
  const ask = r.critique
    ? critiqueHTML(r.frame, d)
    : '<button class="btn btn-ghost tiny" data-act="riff-critique">Slide it to the bar manager for a critique →</button>';
  return '<div class="col">'
    + '<div class="row between tiny dim"><span>'+esc(r.frame.label)+'</span><button class="chip" data-act="riff-back">Change frame</button></div>'
    + '<div class="panel p5 col" style="align-items:center">'
    + '<div class="ticket"><div class="ticket-inner">'
    + '<div class="tc"><div class="tix-label">Riff on the '+esc(r.frame.fam)+' family</div>'
    + '<div class="tix-name">UNNAMED — YOURS TO CHRISTEN</div></div>'
    + '<div class="tix-rule"></div>'+lines+'<div class="tix-rule"></div>'
    + '<div><span class="tix-label">Push it </span>'+esc(d.twist)+'</div>'
    + '</div></div>'
    + '<div class="tc"><div class="eyebrow mb1">Classics living in this slot</div><div class="row center">'+(nChips||'<span class="tiny dim">uncharted territory — even better</span>')+'</div></div>'
    + '<div class="row center">'+categoryVideoHTML(r.frame.fam,'family')+'</div>'
    + ask
    + '<div class="row center"><button class="btn btn-brass" data-act="riff-deal">Deal another</button></div>'
    + '</div></div>';
}

