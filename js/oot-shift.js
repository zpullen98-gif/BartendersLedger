/* Source: WorldTable/static/service/oot-shift.js. Ship the same file to both
   sibling js directories. Recommendations are exercises. Names, prices and
   the two matches resolve from the loaded menu. No grades in the exam store. */
(function (w) {
  'use strict';
  if (!w) return;
  // The first guest orders one cocktail. The other guests share a wine
  // decision. A revised cap covers the drink and ONE wine option, never both.
  const cases = [];
  function seat(group,dish,drink,glass,bottle,n,cap,plate,bar,wine,reply,change,answer,why) {
    cases.push({group,id:'d-'+dish,drink:'b-'+drink,glass:'w-'+glass,bottle:'w-'+bottle,n,cap,plate,bar,wine,reply,change,answer,why});
  }
  const brunch = 'Breakfast & lunch', dinner = 'Dinner', tasting = 'Dinner tasting', sweet = 'Dessert';
  seat(dinner,'uvvfcgyf','olsmh04y','5luyxb98','3pcqa2ty',3,145,
    'I love warm spices but worry about heat. How big are the scallops, and where does the heat come from?',
    'I’ll have the house rye classic, with anise on the nose. What gives it that aroma?',
    'The rest of us would like a fragrant German white by the glass. Can it handle the smoke and chili?',
    'I’d try the Berres Riesling from the Mosel. Its brightness lifts the brown butter. Let me taste the open bottle to see how much sweetness it brings to the chili oil.',
    'Could we switch to Prüm instead? Does Kabinett mean it will be sweet?',
    'Kabinett alone doesn’t tell us how sweet it tastes. Let me check that bottle. It also puts us over your limit, so shall we keep the Berres while I look for another option?',
    'Separate the U-10 size grade from three on the plate. Distinguish vadouvan aroma from chilli oil. Never promise sweetness from the Prädikat alone.');
  seat(dinner,'vkj3174r','nrh063pq','nb66m5o8','mcovz280',2,90,
    'I’m picturing a whole lobster tail. What comes in the Louie, and how rich is it?',
    'I’ll start with something sparkling and tropical with a tart finish. What fruit goes in?',
    'We’d like dry American bubbles by the glass. Does the egg make this too rich?',
    'Argyle Brut from Oregon has enough fruit for the sweet claw meat. The bubbles freshen each bite of avocado and egg.',
    'Actually, could we share a still French white instead? I like a little texture.',
    'I’d switch to La Pépière Muscadet. Its texture suits the yolk and the bright, savory finish leaves the lobster in focus. May I bring the bottle?',
    'Identify claw and knuckle, rémoulade and the texture of the egg. Explain why the still wine can do the job without bubbles.');
  seat(dinner,'px8l7owr','15i9pacz','uw1bb9ax','3dewjxlz',3,200,
    'Is the fish definitely trout? What does amandine mean here?',
    'I know the Classic Sazerac. Can I try the Willett version? What changes in the rinse?',
    'We like California Chardonnay. What brings the butter and the lemon together?',
    'I’d suggest Gainey from the Sta. Rita Hills. The wine has the weight for the butter and potato, with a citrus note that follows the preserved peel.',
    'We could share a premier cru Chablis. Would that change the grape or the effect of the pairing?',
    'We’d stay with Chardonnay. Droin’s Vaillons puts the focus on freshness against the butter, with enough texture for the almond crumble. Shall I check that vintage?',
    'Confirm the catch. Account for both the Marcona almonds and the crumble. Separate a change in origin from a change in variety.');
  seat(dinner,'00p5tuen','zhkirowb','j69emzt9','f53clius',2,85,
    'Is that the same lamb as the tasting menu? I want the one with pastry.',
    'I’ll take something bitter and strong with rye and vermouth. What gives it that edge?',
    'We’d like a dry southern Rhône red by the glass. What works with the spices?',
    'Domaine de Durban’s red Beaumes-de-Venise has ripe fruit to follow the orange and warm spice in the jus. I’d choose it for the richness of the braise.',
    'We want a small bottle instead. We’ve also seen a sweet wine called Beaumes-de-Venise. Did we ask for the wrong wine?',
    'The glass I suggested is the red. The sweet Muscat is a separate wine. For a smaller bottle I’d offer the 375 ml Raspail-Ay Gigondas. Its peppery fruit suits that spiced jus.',
    'Distinguish daube, puff pastry and spiced jus from the chop. Say the colour, appellation and smaller bottle size before taking the order.');
  seat(dinner,'hc5kkjlm','m0mhbaq8','qwrup3j0','vea2csvj',3,145,
    'How large is the filet tonight? What sauce and sides come with it?',
    'I’ll start with your Cognac version of the Sazerac. What else is in it?',
    'We’d like Bordeaux by the glass. Do we need a powerful red for filet?',
    'I’d suggest Moulin d’Issan Bordeaux Supérieur. Its moderate grip suits a lean filet. I’ll confirm the sauce before we settle on the wine.',
    'If we switch to the Margaux bottle, could we stay within our limit? Is the glass also Margaux?',
    'The glass is Bordeaux Supérieur. Château La Tour de Mons is Margaux, and with the cocktail it takes us over budget. Shall we stay with the glasses while I check the sauce?',
    'Keep the weight, accompaniments, cooking method and price open until lineup. Distinguish the two appellations and include the Cognac cocktail in the total.');
  seat(dinner,'szzugxzi','y2j6pogy','naty4r19','p5wqkz9i',2,130,
    'What opens up when the parcel arrives? Is the fish in pastry?',
    'I’m skipping spirits and want something with a butterscotch flavor from the N/A list. What would you choose for me?',
    'For the two of us having wine, can we try a bright Spanish white with the crab and olives?',
    'I’d pour the Pazo das Brujas Albariño from Rías Baixas. Its citrus lifts the tomato and its salty finish works with the olives without covering the crab.',
    'Could the two wine drinkers share something Greek instead? Keep my friend’s drink separate.',
    'I’d offer Gaia’s Assyrtiko from Santorini. I like its freshness with the olives and the sweet crab. Shall I bring two wine glasses and keep your friend’s order as it is?',
    'Name the banana leaf and crab. Count only the two wine drinkers. For a strict alcohol restriction, verify the products with the bar.');
  seat(brunch,'1q0xk7jv','c0ei23l2','dbz9e960','8t8kp5ey',4,150,
    'I know Eggs Benedict. What makes the Hussarde different?',
    'I’ll start with a cold, creamy New Orleans breakfast cocktail. Is that dusting cinnamon?',
    'We’d like especially dry Champagne by the glass. Why does it work with both sauces?',
    'I’d pour Brennan’s Essential Extra Brut. The bubbles lift the hollandaise and yolk, and its toasty side works with the coffee-cured bacon and savory wine sauce.',
    'Could we just order a bottle of the same Champagne? Would we spend less?',
    'Four glasses cost less on this list. The bottle would also put us over your limit once I include the milk punch. Shall I keep the four glasses?',
    'Name marchand de vin as well as hollandaise. Identify nutmeg. Compare order totals without assuming how many glasses a bottle yields.');
  seat(brunch,'fs311zha','vvhi9iji','2zij5duw','atwx0lgo',3,70,
    'What’s the red tint in the sauce on Eggs Sardou? Where does the crunch come from?',
    'I’ll have your traditional Bloody Mary. What do you garnish it with?',
    'Can we have a Loire white with the spinach and artichokes? Something still and lively.',
    'I’d suggest the Famille Durand Sauvignon Blanc. Its herbal freshness picks up the spinach. I’d check a bite with the artichoke, which can make wine taste sweeter.',
    'Is that Sancerre? We’d also consider an Austrian bottle with a little pepper.',
    'The glass says Val de Loire, so I wouldn’t call it Sancerre. Loimer’s Lois Grüner Veltliner gives you a peppery lift with the spinach and cuts through the Choron. Would you like that bottle?',
    'Explain tomato in Choron and the crisp artichoke. Give the origin the label supports. Check that the change still fits the total.');
  seat(brunch,'vbtv3rru','xid4q2qi','5luyxb98','uwpmn81x',3,125,
    'How does the duck waffle balance sweet and savory? What’s in the butter?',
    'I’ll have the savory vodka drink with beef broth. How is that different from a Bloody Mary?',
    'We’d like an aromatic white by the glass with the maple glaze. What cuts the richness?',
    'I’d try Berres Old Vines Riesling. Its freshness cuts through duck fat while the fruit follows the mustard maple syrup. I’ll check how sweet it tastes today.',
    'Could we share a fuller white from Alsace? One of us thinks Pinot Gris must be light.',
    'I’d offer Albert Boxler Pinot Gris. I’d look for enough body for the duck and foie gras butter, with gentle spice alongside the mustard maple. May I check the bottle for you?',
    'Contrast rich butter with the sweet and sharp glaze. Name the bouillon and avoid inferring body or sweetness from the variety alone.');
  seat(brunch,'bqznncn6','ljw9o85u','fesbm1v5','zisvd8al',2,78,
    'Are the grits in a bowl? Where do the smoky and crunchy notes come from?',
    'I’d like a creamy fig drink from your N/A list while the others have wine.',
    'The two of us would like a dry, still pink wine by the glass. Will it work with the Creole sauce?',
    'I’d choose Minuty Prestige from Provence. The freshness works with tomato and the fruit plays off the smoky tasso. How do you feel about heat?',
    'What if we shared a light red instead? We’d like to avoid a drying finish.',
    'I’d suggest the Clos de la Roilette Fleurie, served slightly cool. Its juicy fruit and gentle grip suit the tasso. Shall I bring that for the two of you?',
    'Use the à la carte grit cake and okra chips. Keep the fig drink separate. Explain why a gentler red can work with this sauce.');
  seat(brunch,'1bvercoh','olsmh04y','naty4r19','31o8mfmw',2,75,
    'Is the pecan part of the fish or the sauce? I enjoy herbs but worry about bitterness.',
    'I’ll have a short, spicy rye drink served without ice. What scents the glass?',
    'A coastal Spanish white by the glass, please. How do you handle the bitter greens?',
    'I’d suggest the Albariño. It has enough fruit for the bitter edge of the chicory, with a fresh finish alongside the pecan chermoula.',
    'Could we switch to a half bottle of premier cru white Burgundy without exceeding our limit?',
    'The 375 ml Louis Michel Montmains Chablis would take us over once I include the Sazerac. Shall I keep the Albariño and check for a smaller option within budget?',
    'Locate the pecans in the chermoula. Keep the carrot emulsion separate from the braised chicory. Quote the half bottle as a distinct format.');
  seat(tasting,'zglricjh','15i9pacz','dbz9e960','ytf0l182',2,90,
    'What opens the dinner tasting? Is the Bloody Bull a drink or a course here?',
    'Before the first course I’d like a rye drink with an absinthe rinse. Which one?',
    'For the oysters we’d like Champagne by the glass. Why choose a dry style?',
    'I’d start with Brennan’s Essential Extra Brut. Its bubbles refresh after the bacon crumb and leave room for the brine. I’ll confirm tonight’s oyster preparation.',
    'Could we have a half bottle instead? Does the California one still count as Champagne?',
    'Schramsberg Blanc de Blancs is California sparkling wine. The 375 ml bottle fits the budget and brings a bright finish to the bacon. Would American bubbles suit you?',
    'Confirm the preparation at the pass. Distinguish the opening course from the morning cocktail. Ask permission to change the origin.');
  seat(tasting,'0m4q3e52','nrh063pq','5luyxb98','ryatol7k',2,75,
    'What comes after the oysters? Is the tuna cooked? I’m curious about the sauce.',
    'I’ll have a sparkling cocktail with lime and fruit before we start the menu.',
    'For the second course we’d like a fragrant white by the glass. How does it work with ginger?',
    'I’d try the Berres Riesling. Its citrus freshness suits the tuna. A little sweetness can soften the chili and ginger, so I’ll check how the open wine tastes.',
    'Could we switch to a half bottle of something French with a little sweetness?',
    'I’d offer a 375 ml bottle of Huet Le Mont Vouvray Demi-Sec. The Chenin brings orchard fruit for the ginger and a fresh finish for the tuna. Shall I check that bottle?',
    'Call the raw tuna, carrot and ginger aguachile and salsa seca. State the course, format and grape. The comparison is a practice selection.');
  seat(tasting,'e1tmhdoq','nu6icabd','y0ihoyc7','wltf5551',3,190,
    'For the third course, do we get the lamb in pastry? What is celeriac fondant?',
    'I’ll start the evening with a warming rum drink. I like baking spices and butterscotch.',
    'For the chop we’d like a lighter red from Burgundy by the glass. How does it suit the celery root?',
    'I’d suggest Damien Martin Bourgogne Pinot Noir. Its freshness lifts the butter in the celery root, with gentle grip for the herb-crusted chop.',
    'Could we change to a mature northern Rhône bottle for more spice? Can you promise it’s in good shape?',
    'I’d check Rostaing’s Ampodium Côte-Rôtie. I like the peppery side of Syrah with the herb crust. Let me confirm availability and check the bottle with the team before I promise its condition.',
    'One chop, seared celery root cooked in butter and stock, and lamb jus. Distinguish a regional Bourgogne from a named northern Rhône appellation.');
  seat(tasting,'kgmv4fmp','9nrnicgc','fksreaic','o6n4n781',3,250,
    'What’s the texture of the last course? Is there anything to break up all that chocolate?',
    'I’ll finish with a banana and chocolate cocktail instead of wine. Where does the dried fruit flavor come from?',
    'The rest of us would like a sweet French red by the glass. What stands up to the cocoa?',
    'I’d pour Chapoutier Banyuls. Its sweet dark fruit is a lovely match for the chocolate cream and softens the bitter edge of the cocoa nibs.',
    'Could we switch those glasses to the Malvasia Madeira? Is it a full bottle?',
    'The Broadbent comes in 500 ml. I like its toffee notes with the chocolate and its brightness with the lemon oil, but it takes us over your limit. Shall we keep the Banyuls?',
    'Check the final garnish. Identify Pedro Ximénez in the cocktail and give the listed Madeira size. Quote only this round, never an assumed tasting flight.');
  seat(sweet,'w6h1p19m','xs168hf4','u0ey048y','affs1m68',3,100,
    'What happens at the table when we order Bananas Foster? Is there a minimum?',
    'I’ll have the hot whiskey coffee. What gives this version its local flavor?',
    'We’d like something sweet from Hungary by the glass. What keeps the pairing fresh?',
    'I’d choose Royal Tokaji Late Harvest. Its honeyed fruit follows the caramelized bananas, and its acidity brightens the butter and ice cream.',
    'Could we change to a German bottle? Does Spätlese guarantee enough sweetness?',
    'I’d check the Hexamer Spätlese. I’d like honeyed fruit for the banana, but I would confirm the sweetness and condition before you decide. Shall I check it for you?',
    'Give the two-person minimum and the tableside rum flambé. Name chicory. Compare sweetness with the finished sauce, using the printed glass pairing first.');
  seat(sweet,'izx790wz','z5ckwig5','fksreaic','4npjd8x1',2,90,
    'Which flambéed dessert would you suggest for someone who prefers tart fruit to bananas?',
    'I’ll take the coffee cocktail with a nutty note. Where does that flavor come from?',
    'The two of us would like a sweet red with the cherries. Is there a French option by the glass?',
    'I’d choose Chapoutier Banyuls. Its dark fruit follows the cherries and the sweet finish stands up to the ice cream and Luxardo sauce.',
    'We usually drink Port. Can we switch to the Sandeman and keep to budget?',
    'The Sandeman Late Bottled Vintage Port takes us just over with the coffee cocktail. The Banyuls is a French fortified wine. Would you like to keep it or have me check for Port within your limit?',
    'Separate tart cherries from caramelised banana. Name Frangelico. Respect the limit even when the difference is small.');

  const cues = {
    'd-uvvfcgyf':'U-10 means fewer than ten per pound. I’ll check how hot the chili oil is today.',
    'd-vkj3174r':'We dress the salad with rémoulade.',
    'd-px8l7owr':'I’ll confirm today’s catch. Amandine refers to the almonds.',
    'd-00p5tuen':'The tasting menu features an herb-crusted chop instead.',
    'd-hc5kkjlm':'I’ll ask about the weight, sauce and sides before you order.',
    'd-bqznncn6':'The tasso brings the smoke.',
    'd-e1tmhdoq':'We finish with lamb jus. The pastry comes with the shank.',
    'd-w6h1p19m':'We prepare it for at least two guests. Shall I check that for tonight?'
  };
  const over = new Set(['d-uvvfcgyf','d-hc5kkjlm','d-1q0xk7jv','d-1bvercoh','d-kgmv4fmp','d-izx790wz']);
  const parse = v => {
    const s = String(v).trim().replace(/^\$\s*/, '');
    return /^\d{1,6}(\.\d{1,2})?$/.test(s) ? Math.round(Number(s)*100) : null;
  };
  const usd = n => '$'+(n/100).toFixed(n%100 ? 2 : 0);
  function resolve(h) {
    if (h?.id !== 'h-g02pdomw') return [];
    const active = new Map();
    for (const item of [...(h.dishes||[]),...(h.wines||[]),...(h.cocktails||[])]) {
      if (item?.id && item.name && !/^Past /i.test((item.section||'').trim()) && !h.removed?.[item.id]) active.set(item.id,item);
    }
    return cases.flatMap(t=>{
      const meal = t.group===brunch ? brunch : dinner;
      const [dish,drink,glass,bottle] = [t.id,t.drink,t.glass,t.bottle].map(id=>active.get(id));
      const p = dish?.pairing?.value;
      if (!dish?.meals?.includes(t.group===sweet ? dinner : t.group) ||
          ![drink,glass,bottle].every(x=>x?.meals?.includes(meal)) ||
          !dish.lines?.value?.s20 || !drink.lines?.value?.s10 ||
          p?.wineId!==t.glass || !Object.values(p.bottles||{}).some(x=>x?.wineId===t.bottle)) return [];
      const a=parse(drink.price), g=parse(glass.glass), b=parse(bottle.bottle);
      if (!a || !g || !b || a+g*t.n>100*t.cap || (a+b>100*t.cap)!==over.has(t.id)) return [];
      return [{...t,dish,drink,glass,bottle,a,g,b,totals:[a+g*t.n,a+b]}];
    });
  }
  const styles = `
.oot-round{--deep:#153b35;--accent:#784319;--edge:#b6a17e;--paper:#fcf6e7;--ink:#252e29;--box:#efe6d2;--on:#fffbef;max-width:49rem;box-sizing:border-box;margin:1rem auto 1.25rem;background:var(--paper);color:var(--ink);border:1px solid var(--edge);border-top:4px double var(--accent);border-radius:12px;padding:clamp(13px,3vw,24px);text-align:left;isolation:isolate;font:normal 16px/1.5 system-ui,sans-serif;overflow-wrap:anywhere}
[data-service="night"] .oot-round{--paper:#142825;--ink:#fff6dc;--box:#203e37;--deep:#f1d398;--accent:#edc385;--on:#132924;--edge:#a08861}
.oot-round *{box-sizing:border-box;min-width:0;max-width:100%;color:inherit}
.oot-round .or-title,.oot-round .or-ask{font:normal 1.45rem/1.23 Georgia,serif;letter-spacing:0;text-transform:none;margin:8px 0;color:var(--deep)}
.oot-round .or-ask{font-size:1.22rem;margin:12px 0}
.oot-round .or-kicker{font:bold 12px/1.5 system-ui;letter-spacing:.11em;text-transform:uppercase;color:var(--accent)}
.oot-round .or-note,.oot-round .or-label{display:block;margin:.5rem 0;font:normal 14px/1.5 system-ui;letter-spacing:normal;text-transform:none}
.oot-round .or-label{font-weight:650}
.oot-round .or-box{background:var(--box);border-radius:6px;padding:12px;margin:.75rem 0}
.oot-round .or-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:10px 0 0}
.oot-round .or-row>*{flex:1 1 auto}
.oot-round .or-link,.oot-round .or-btn,.oot-round .or-field,.oot-round summary{cursor:pointer;display:block;min-height:44px;height:auto;font:600 15px/1.35 system-ui;letter-spacing:normal;text-transform:none;border:1px solid var(--edge);border-radius:8px;background:var(--paper);color:var(--deep);text-align:center;padding:11px;white-space:normal;box-shadow:none;margin:0;touch-action:manipulation}
.oot-round .or-btn.or-go,.oot-round .or-btn:hover{background:var(--deep);color:var(--on);border-color:var(--deep)}
.oot-round .or-field{display:block;width:100%;font-size:16px;text-align:left;white-space:nowrap;text-overflow:ellipsis}
.oot-round input.or-field{cursor:text}
.oot-round .or-link{font-size:14px;text-decoration:underline;text-underline-offset:3px}
.oot-round summary{display:list-item;text-align:left;padding-left:8px}
.oot-round details{background:none;margin:8px 0;border:0;padding:0}
.oot-round :focus-visible{outline:3px solid var(--accent);outline-offset:3px}
.oot-round .or-title:focus{outline:none;scroll-margin-top:8rem}
.oot-round .or-price{font-weight:650;color:var(--accent);font-variant-numeric:tabular-nums;margin:6px 0}
.oot-round .or-turn{font:normal 16px/1.52 system-ui;letter-spacing:normal;text-transform:none;margin:6px 0}
`;
  function el(root,tag,cls,label) {
    const n=document.createElement(tag);
    if (cls) n.className='or-'+cls;
    if (label!=null) n.textContent=label;
    root.appendChild(n);
    return n;
  }
  const box=(r,c,t)=>el(r,'div',c,t);
  function button(root,label,fn,prime=false) {
    const n=el(root,'button',prime?'btn or-go':'btn',label);
    n.type='button';
    n.onclick=fn;
    return n;
  }
  function card(root,item) {
    if (!/^\/(table|ledger|codex)\//.test(location.pathname)) return;
    const route = {d:'/table/menu#',b:'/ledger/#drink=',w:'/codex/#wine='}[item.id[0]];
    const a=el(root,'a','link',item.name+' ↗');
    a.target='_blank';
    a.rel='noopener';
    a.href=route+encodeURIComponent(item.id);
    a.setAttribute('aria-label',item.name+' · Open study card in a new tab');
    if (navigator.onLine===false && w.caches) {
      const dir=route.split('/')[1];
      Promise.all(['','index.html','shell.html'].map(page=>w.caches.match('/'+dir+'/'+page,{ignoreSearch:true})))
        .then(entries=>{if(!entries.some(Boolean))a.remove()}).catch(()=>a.remove());
    }
  }
  const titles=['Explain the dish','Take the drink order','Recommend a glass','Handle a change'];
  const done = r => r.marks.every(Boolean);
  const missed = r => r.marks.filter(x=>x===2).length;
  const empty = () => ({step:0,marks:[0,0,0,0],open:false,amount:''});
  function clean(saved) {
    if (!Array.isArray(saved?.marks) || saved.marks.length!==4 ||
        !saved.marks.every(x=>[0,1,2].includes(x))) return empty();
    const step = saved.marks.indexOf(0);
    return {marks:saved.marks.slice(),step:step<0?4:step,open:!!saved.open,
      amount:typeof saved.amount==='string' ? saved.amount.slice(0,12) : ''};
  }
  function mount(host,h) {
    if (!host) return;
    const list=resolve(h);
    host.replaceChildren();
    if (!list.length) return;
    if (!document.getElementById('oot-shift-style')) {
      el(document.head,'style','',styles).id='oot-shift-style';
    }
    const key = w.OOT?.profiles?.key?.('oot.brennans.round.1') || 'oot.brennans.round.1';
    const panel=el(host,'section');
    panel.className='oot-round';
    panel.setAttribute('aria-label','Brennan’s service practice');
    let store={}, local=true;
    try { store=JSON.parse(w.localStorage.getItem(key)||'{}') || {}; } catch (_) { local=false; }
    const data=Object.fromEntries(list.map(t=>[t.id,clean(store[t.id])]));
    let t=list.find(x=>x.id===store.current)||list[0], r=data[t.id];
    function save() {
      if (!local) return;
      try {
        const old=JSON.parse(w.localStorage.getItem(key)||'{}');
        w.localStorage.setItem(key,JSON.stringify({...old,current:t.id,[t.id]:r}));
      } catch (_) { local=false; }
    }
    function move(x) { t=x; r=data[t.id]; }
    function start(x) { move(x); save(); render(true); }
    function render(active,focus=true) {
      panel.replaceChildren();
      box(panel,'kicker',active ? t.group+'  /  '+(r.step===4?'Review':'Turn '+(r.step+1)+' of 4') : 'Brennan’s  /  Service practice');
      const heading=el(panel,'h3','title',active?t.dish.name:'A table at Brennan’s');
      heading.tabIndex=-1;
      if (!local) box(panel,'note','Storage unavailable. Your score lasts until you leave this page.');
      if (!active) choose();
      else if (done(r)) recap();
      else turn();
      if (focus) {
        heading.focus({preventScroll:true});
        const rect=heading.getBoundingClientRect();
        if (rect.top<110 || rect.top>w.innerHeight*.5) heading.scrollIntoView({block:'start'});
      }
    }
    function choose() {
      box(panel,'turn','Talk a table through the dish, a cocktail and a wine. Then the guests change their minds. Can you keep the order within budget?');
      const grades=Object.values(data);
      box(panel,'note',grades.filter(done).length+' of '+list.length+' tables finished · '+grades.filter(g=>done(g)&&missed(g)).length+' to revisit');
      const label=el(panel,'label','label','Choose a table');
      const select=el(label,'select','field');
      for(const group of [dinner,brunch,tasting,sweet]){
        const items=list.filter(x=>x.group===group);
        if(!items.length)continue;
        const opt=el(select,'optgroup');
        opt.label=group;
        for(const x of items) {
          const g=data[x.id];
          const state=done(g)?(missed(g)?'Review':'Done'):g.step||g.open?'Turn '+(g.step+1):'';
          el(opt,'option','',x.dish.name+(state?' · '+state:'')).value=x.id;
        }
      }
      select.value=t.id;
      const go=button(box(panel,'row'),'',()=>start(t),true);
      const refresh=()=>{go.textContent=done(r)?'See scorecard':r.step || r.open?'Resume table':'Start table'};
      refresh();
      select.onchange=()=>{move(list.find(x=>x.id===select.value));refresh()};
      box(panel,'note','Use the saved menu for practice. Confirm prices, availability and preparations at lineup.');
    }
    function recap() {
      const n=missed(r);
      box(panel,'price',(4-n)+' of 4 ready'+(n?' · '+n+' to practise':' · Table complete'));
      box(panel,'turn',t.why);
      for (let i=0;i<4;i++) {
        const item=el(panel,'details');
        el(item,'summary','',(r.marks[i]===2?'Retry':'Ready')+' · '+titles[i]);
        model(item,i,false);
      }
      const row=box(panel,'row');
      if(n) button(row,'Retry missed turns',()=>{
        r.marks=r.marks.map(x=>x===2?0:1);r.step=r.marks.indexOf(0);start(t);
      },true);
      const others=list.slice(list.indexOf(t)+1).concat(list.slice(0,list.indexOf(t)));
      const next=others.find(x=>!done(data[x.id]));
      if(next) button(row,'Next table',()=>start(next),!n);
      button(row,'Practise all four again',()=>{data[t.id]=empty();start(t)});
      button(row,'All tables',()=>render(false));
    }

    function model(parent,i,live) {
      const modelBox=box(parent,'box');
      const who=[t.dish,t.drink,t.glass,t.bottle][i];
      box(modelBox,'label',who.name);
      if (i>=2) {
        const sum=t.totals[i-2], diff=100*t.cap-sum;
        const correct=parse(r.amount)===sum;
        if(live) box(modelBox,'kicker',correct?'Total correct':r.amount?'Check your total of '+usd(parse(r.amount)):'Walk through the total');
        box(modelBox,'price',usd(t.a)+' + '+(i===2?t.n+' × '+usd(t.g):usd(t.b))+' = '+usd(sum));
        box(modelBox,'turn',diff===0?'Exactly at the limit.':usd(Math.abs(diff))+(diff<0?' over the limit.':' left in the budget.'));
        if(who.region) box(modelBox,'note',who.region);
      }
      const response=[t.dish.lines.value.s20+(cues[t.id]?' '+cues[t.id]:''),
        t.drink.lines.value.s10+(t.id==='d-izx790wz'?' Frangelico brings the hazelnut flavor.':''),
        t.reply,t.answer][i];
      box(modelBox,'turn','“'+response+'”');
      if(i===3 && live)box(modelBox,'note',t.why);
      card(modelBox,who);
    }
    function turn() {
      const i=r.step, math=i>=2, prompt=[t.plate,t.bar,t.wine,t.change][i];
      box(panel,'note','One '+(i<2?'drink':t.drink.name)+' + '+t.n+' wine guests · '+usd(100*t.cap)+' for beverages before tax and tip');
      box(panel,'label',titles[i]);
      box(panel,'ask','“'+prompt+'”');
      if (math) {
        box(panel,'turn',i===2?'Quote the total for one drink and '+t.n+' glasses. Explain your pairing.':'Replace all '+t.n+' glasses with one bottle. Keep the drink. Quote the new total and ask before changing the order.');
      }
      if (!r.open) {
        let price,error;
        if (math) {
          const list=el(panel,'details');
          el(list,'summary','','Check menu prices');
          box(list,'note','Drink '+usd(t.a)+(i===2?' · Per glass '+usd(t.g):' · Bottle '+usd(t.b)));
          const label=el(panel,'label','label','Beverage total in dollars');
          price=el(label,'input','field');
          price.placeholder='Enter total or leave blank for help';
          price.inputMode='decimal';
          price.maxLength=12;
          price.value=r.amount;
          error=box(panel,'note');
          error.setAttribute('role','alert');
          price.oninput=()=>{r.amount=price.value;save()};
        } else box(panel,'note',i===0?'Give a 20-second description aloud. Address the guest’s concern.':'Name the drink and explain the detail the guest asked about.');
        const row=box(panel,'row');
        const check=button(row,math?'Check my answer':'Compare my answer',()=>{
          r.amount=price?.value.trim()||'';
          if (r.amount && parse(r.amount)==null) {
            error.textContent='Enter dollars and up to two decimal places, or leave blank to see the calculation.';
            price.focus();return;
          }
          r.open=true;save();render(true);
        },true);
        if(price)price.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();check.click()}};
        button(row,'All tables',()=>render(false));
      } else {
        model(panel,i,true);
        const retry=math && parse(r.amount)!==t.totals[i-2];
        box(panel,'note',retry?'This turn will return for another try.':'Did you answer the guest’s question and explain your choice aloud?');
        const row=box(panel,'row');
        function grade(mark) {
          r.marks[i]=mark;
          r.step=done(r)?4:r.marks.indexOf(0);
          r.open=false;r.amount='';
          save();render(true);
        }
        if (!retry) button(row,'Got it',()=>grade(1),true);
        button(row,retry?'Continue · retry later':'Review again',()=>grade(2),retry);
        button(row,'All tables',()=>render(false));
      }
    }
    render(false,false);
  }
  w.OOTShift={mount,resolve};
})(typeof window==='undefined'?null:window);
