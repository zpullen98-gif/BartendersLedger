# The Bartender's Ledger — PWA

Installable, offline-first bartending study app. Vanilla JS, no frameworks, no build step.
Split from a single-file claude.ai artifact into this project (Aug 2026).

## Past cocktails, under Brennan's (1 December 2026)

The owner asked, in his words, to "move the others to a past cocktail tab under Brennan's in the Bartenders Ledger", and for each new winter drink "a detailed tableside description at the top like the rest" connected to "any relevant knowledge we have or similar cocktails". The winter edition (WorldTable branch winter-cocktails, launching 3 December 2026) files eight new drinks and sets the eight 1946 drinks past, in a section that begins "Past " (the engine's `isPast`).

- **The list is the served drinks**: `hsRows(h, meal, past)` (js/house-study.js) returns the served rows by default and the past ones with `past` true; the cocktail list, its section select, its jumps, its count and the Guest at the table deck (`houseRoleDeck`, js/house-bar.js) deal served drinks only, as Say it back already did.
- **The room**: Past cocktails is a room of the Menu group, `#/menu/view/past` (`state.menu.view = 'past'`), the third word of the Menu group's sub-nav after The menu and Fall 2026, drawn by `houseStudyPastHTML` and reached too by a door at the foot of the list (`#hs-past-h`). One row a past drink, priced "was $n". A row opens the same study card; Back (history) returns to the room and focuses the row, a cold past card climbs to the room (`applyParent`), and Next and Previous walk the past drinks only. The room draws only when the house holds a past drink.
- **A past card** keeps its say line, three timed lines, answers and notes, reads "Past cocktail", "was $n" and "Price as printed ... no longer poured", gives the kept why line under "Why it left the menu" and calls The build "As it was poured".
- **Connections** were already there and the winter drinks reach them: `hsCompareHTML` links each kept `ledger` comparison to `#/library/<slug>` (the Library's own cocktail pages, never invented), In this app links the canon, producers, glossary and the house's own words. check-past-cocktails-browser holds that every winter drink draws at least one link and that every Ledger comparison on the whole house resolves to a page.
- **The gate**: `node tools/check-past-cocktails-browser.mjs` (`OOT_SHARED`, `LEDGER_PLAYWRIGHT`, `--shots` with `LEDGER_QA_OUTPUT`, `--mutations`) serves this checkout itself and holds the list, the room, a past card, Next, Back, the cold climb, the eight winter drinks' tableside order and their connections at 390 by 844 with service workers blocked; `--mutations` breaks a temporary copy eight ways and expects red each time. check-import's pins for the section order, the list's rows and the Guest at the table deck now describe the winter edition and fail against the 1 December pack until it is cut.
- **The worker**: ledger-v115 (v114 at the cut; v115 lets a price printed at two meals wrap on a card, menus of 29 December 2026).

## Producers and flagships, the cask houses (23 November 2026)

The owner asked, in his words: "we will move to the Bartenders Ledger and do the same by adding 5 of the most famous and well known producers of each style such as Pappy Van Winkle for wheated bourbon, the same for all region's of Scotland, Cognac, Armagnac, etcetera", and "make this the best app possible to help me learn and progress in my career". "The same" is the Sommelier's Codex's Producers and flagships. Here it is a page of the Cask Atlas (Whisky & Brandy): for every style five houses a bartender is expected to know, each with the one bottling a guest asks for told in depth (what is in the bottle, how and where it is made, the wood and the time, the strength, how it tastes, how it is poured, the words on its label, the line to say at the table) and the story behind it, two recall cards and two questions. Wave one is whole: 32 groups in six families (American 11, Scotch 8, Irish 3, Japanese 2, World 2, Brandy 6), 160 houses, 320 recall cards, 320 questions and 800 sources, about 79,800 reading words, every record read by an author and a refuter. It is a study page, never a statement of what the house pours.

- **The files**: `js/data-caskhouses.js` (`CASK_HOUSES = { meta, families, groups, houses }`: the edition, the roster's counts, `partial: false` and `unrefuted: 0`, the families in order, the groups in roster order with their five pick keys, one house a line; GENERATED, pure ASCII, never hand edited), `js/ui-caskhouses.js` (function declarations only, every name `caskHouse*`, every hook `typeof` guarded) and `css/caskhouses.css` (`.caskhouse-*` only, the house tokens in day and night service, no picture, every control 44px). The hooks: ui-casks.js (the router reads `#/casks/houses[/<group>[/<house>]]`, the Atlas home draws the section with its door to the root and a door a group, a chapter with groups and no style draws Five producers, a run row of a house card opens the house, Today's cask study deals a due house card and never an unseen one), ui-caskstyles.js (a style whose group is built draws Five producers after The houses to name), ui-backbar.js (a shelf bottle a house names draws that house's door), ui-reference.js (a Library producer a house names draws In Producers and flagships), ui-nav.js (cardByKey, deckDef, the Practise rows, studyHashOf, navAct), ui-study.js (cardKey, the `FC_MODES` row `caskhouses`, the card face, `QUIZ_LABELS` Producers and flagships, buildRound), ui-new.js (the search entries), quiz-learning.js (Learn why reads the house) and app.js (after render, key ownership). The namespace is `caskhouse` throughout: the acts `caskhouse-*`, the decks `caskhouses` and `caskhouses:again`, the quiz mode `caskhouses`, the source `Cask Houses`.
- **The addresses**: the root at `#/casks/houses` (the families in order, a row a group with its style and its five labels, Study, Find a label), a group at `#/casks/houses/<group>` (one line on its style, its doors to the style and the chapter, the five houses as cards, the group's deck and quiz), a house at `#/casks/houses/<group>/<house>` (Say it, The place, Made by, The year; At the table; The flagship with the label's terms; The story; Other bottlings; Traps; On the shelf; In the Ledger; Recall before you reveal and Sources, both closed; Previous and Next within the group). Back climbs house, group, root, the Whisky & Brandy tab, Home; a bad house lands on its group and a bad group on the root. A house opened from a revealed card, a round's results or a cask run is reference reading, so Back returns to it, and a door from a style, a shelf bottle or the Library Backs to where it was opened.
- **Kept apart**: the cards are `src: 'Cask Houses'`, two a house, keyed `Cask Houses · <pick key>/<card id>`: the pick's key from the roster, the card's short id from its fragment, nothing minted, so a reworded card and a swapped bottling keep their keys. They stay out of `allDrinks()`, Due today, the session, the academic modes and the levels; a grade before Flip is refused and grading writes the card's own key alone. The quiz deals ten questions round robin across the groups (or the one group asked for), each carrying its card's key as `ckey` and no bank key, and writes one Recent rounds row and nothing else.
- **The pipeline**, `tools/caskhouses/`, is never shipped (its README has every mode): `plan.json` (the roster: 32 groups of five picks in chunks c1 to c11, a pick being the label a guest asks for with `madeBy` for the distillery behind it, the one `flagship`, the planner's `why` and `note`, the links `shelf` and `library`, the group's `style` and `chapter`, and each group's `swaps`, thirteen agreed: two of the house, eleven of the bottling), `plan-lanes/` (the planners' six lane files with the alternates), `BRIEF.md` (the authors' and refuters' contract), `schema.mjs` (the one validator, its voice lists imported from the shelf's, the styles' and the brew's schemas; `--caps`, `--test`), `people.json` (the living never named, 448 today, and the historic dead whose names would otherwise be refused; it only grows), `show.mjs` (what the Ledger already says of a label), `fragments/` (one a group, five records each, the pilot `wheated-bourbon.json`), `reviews/` (the refuters' reads, every change with was, now, why and sources), `keys.v1.json` and `build-log.json`. Authors and refuters run `show`, `--caps` and `--lint` and nothing else; `node tools/caskhouses/build-caskhouses.mjs` is the whole build (every group of the roster sound and every record carrying a refuter's `checked`, or nothing is written), `--check` proves the shipped file and the keys are the build, `--plan` proves the roster against the shipped data, `--partial` and `--partial --unrefuted` were the pilot's and are not used again. Change a fragment or the roster and build; never edit `js/data-caskhouses.js`.
- **The keys are frozen**: `--freeze` ran on 23 November 2026 with the roster whole, and `keys.v1.json` holds 320 keys, `frozen: true`. From now the build may add a key and never loses one, a lost key refuses the build, and a group whose keys are frozen always ships, so a fragment that goes missing or unsound stops the build rather than taking a person's saved cards with it. A pick's key never changes; a later bottling swap keeps it.
- **The facts**: every fact rests on two sources or one primary (the producer's own pages for its dates and methods, the regulation for a legal class); what could not be sourced was left out and said in the record's report, which never ships. Nobody living is named anywhere, in prose, a card, a question, a source's title or its address; the dead are named once with their dates. No price, score, medal, scarcity or superlative, British spelling, no dash. What the refuters left open stands in each record's `checked.open` and in its group's review for the owner: a front label unread, a strength that differs by market, a date two sources give two ways.
- **The gates**: `node tools/check-caskhouses.mjs` loads the shipped app from index.html into check-caskstyles' DOM harness and holds the data (D1 the build and every fragment sound, D2 the roster's order and the counts pinned in `FROZEN`: 32 groups, 160 houses, 320 cards, 320 questions, D3 pure ASCII, the voice and the stylesheet, D4 nobody living, no price, no house name, no dash, D5 every link resolving, drawn as its door and landing, D6 the quiz dealt 2,000 times, and no key told by its echo, the one option of the four that repeats a word of the stem) and the wiring (W1 the cards and the keys, W2 kept apart, W3 the addresses and Back through real taps, W4 every page rendered, W5 the doors in, W6 the deck and Today's cask study, W7 the quiz, W8 the Practise rows, search and key ownership, W9 the partial states); 64 checks. `--release` refuses a data file whose meta says partial, holds an unrefuted record or whose keys are not frozen; `--mutations` breaks the shipped files twenty eight ways and expects red from the check written for each. `LEDGER_JS=<dir>` points it at another copy's js/ (its index.html one folder up names the scripts), as check-caskstyles does; the roster, fragments, schema and build stay this checkout's, and the copy's data file must be the source's byte for byte. `node tools/check-caskhouses-browser.mjs` (`LEDGER_URL` or `LEDGER_PREVIEW_URL`, `LEDGER_PLAYWRIGHT` or `PLAYWRIGHT_MODULE`, `LEDGER_AXE`, `LEDGER_QA_OUTPUT` for the screenshots) holds the cold root, every group and every house, the bad addresses, the Back chain to the Whisky & Brandy tab and Home, the doors in from the Atlas home, a style, a shelf bottle and the Library, the search, a group's deck and quiz through the real handlers, 375 and 390 in day and night (nothing wider than the screen, every control 44px, no dash and no mark at or above U+2190, axe on each page) with the root, the wheated bourbon group and Pappy Van Winkle, Lagavulin, Hennessy and Jameson photographed at 390, a clean console and a reload offline; 1,833 checks. check-caskstyles-browser expects Five producers on a style whose group is built. Run both with check-caskstyles, check-backbar, check-nav, check-import and check.mjs.
- **The worker**: ledger-v113 carries the whole build and the review's reworded questions, with the older pages set right from the readers' sources in the same branch (the liquor shelf, the whisky styles, the Cask Atlas, the Library and the Practise list).

## At the table, every whisky style (5 November 2026)

The owner asked for every whisky style a guest may name, each with the words to present it at the table, to the liquor shelf's tableside standard. "At the table: every style" lives in the Cask Atlas (Whisky & Brandy): 34 styles in five families (American whiskey 15, Scotch whisky 10, Irish whiskey 4, Japanese whisky 4, Canadian whisky 1), 34 recall cards, 102 quiz questions, 377 sources and 9 doors to liquor shelf bottles, about 22,600 reading words. It is a study page about each style, never a statement of what the house pours.

- **The files**: `js/data-caskstyles.js` (`CASK_STYLES`: the edition, the families and the styles in roster order, each with its roster terms and neighbour beside the fragment's fields; GENERATED, pure ASCII, never hand-edited), `js/ui-caskstyles.js` (function declarations only, every name `caskStyle*`, every hook `typeof` guarded) and `css/caskstyles.css` (`.caskstyle-*` only, the house tokens in day and night service, no picture, every control 44px; the Sources panel is scoped to `.caskstyle-page`, because casks.css's `.cask-atlas details` otherwise takes its padding). The hooks: ui-casks.js (the router reads `#/casks/style/<id>`, the home draws the section after Today's cask study, each chapter draws Styles to present, a run row of a style card opens the style, and Today's cask study deals a due style card, never an unseen one), ui-backbar.js (each bottle a style lists draws Its style at the table between In the Ledger and Recall, read from `CASK_STYLES`), ui-nav.js (cardByKey, deckDef, the Practise rows after the Cask Atlas door, studyHashOf, navAct), ui-study.js (cardKey, the `FC_MODES` row `caskstyles` right after `backbar`, the card face, `QUIZ_LABELS` Every style at the table, buildRound), ui-new.js (the search entries, and the trend line leaving `caskstyles` rounds out), quiz-learning.js (Learn why reads the style) and app.js (key ownership, the grade before Flip refused, the round written as one Recent rounds row). The namespace is `caskstyle` throughout: the acts `caskstyle-*`, the CSS `.caskstyle-*`, the decks `caskstyles` and `caskstyles:again`, the quiz mode `caskstyles`, the source `Cask Styles`.
- **The addresses**: the section on the Cask Atlas home at `#/casks`, a style at `#/casks/style/<id>`; a bad, broken or missing id lands on the home. Back from a style climbs to the Cask Atlas home, then Home, and a cold style walks up the same way by replaces. A style opened from a run, a revealed card or a round is reference reading, so Back returns to it; a chapter's door and a bottle's door each Back to where they were opened.
- **The home's section**: the heading At the table: every style, a line on what a style page holds, the counts, Practise the cards, Take the quiz and Due or missed, then one group per family in roster order (American, Scotch, Irish, Japanese, Canadian) with a row per style (its name, its ten second line and, where it has them, "On the liquor shelf:" and its bottles), and the line that the cards and the quiz change no level and no Due today.
- **A style**, in this order: the name, Say it (when the name needs it) and the family; Practise the cards and Take the quiz; At the table (the forty-five second line large in the house reading face, The sale under a brass rule, the ten and twenty second lines quiet below); How we pour it (neat, with water, on the rocks, in a highball, the glass, the classic, those that fit); What guests ask; The law; How it is made; How it tastes; How it differs, with its neighbour as a link; The houses to name (houses and brands, never a statement of what the house pours); On our shelf, Read the chapter and The classics it belongs in, each only when the style has entries for it; Recall before you reveal and Sources, both closed; Previous and Next within its family.
- **Kept apart**: the cards are `src: 'Cask Styles'`, one per style, keyed `Cask Styles · <id>/recall` (frozen in tools/caskstyles/keys.v1.json), out of `allDrinks()`, Due today, the session, the academic modes and the levels. The decks are `caskstyles` and `caskstyles:again` (due or missed) and the flashcard mode is `caskstyles`; the front is blind, a grade before Flip is refused, and grading writes the card's own key and nothing else. The quiz (mode `caskstyles`) deals ten styles round robin across the five families, one question each, every question carrying its card's key and no bank key, and writes one Recent rounds row and nothing to `progress.qa`, a level or a card.
- **The pipeline**, `tools/caskstyles/`, is never shipped: `plan.json` (the roster: each style's id, name, family, authoring chunk s1 to s7, terms, neighbour, Cask Atlas chapters, liquor shelf bottles, canon cocktails and an author's note; the three seeds wheated bourbon, Islay and Irish single pot still), `style.txt` (how a style is written: the fields and their word caps, the law field naming its instrument and saying "No legal category of its own" first where there is none, a proposal called a proposal, taste in "often" and "usually" and never a promise for every bottle, the people rule, the language), `schema.mjs` (the one validator), `people.json` (living people never to name, read with tools/backbar/people.json), `proper-nouns.json` (read with the shelf's), `houses.json` (the houses and brands a fragment may name), `fragments/` (one per style), `reviews/` (the refutation sweeps, `check-s2-s4-s6.json` and `check-s1-s3-s5-s7.json`, every fix by kind and what held), `keys.v1.json` and `build-log.json`. `node tools/caskstyles/build-caskstyles.mjs` refuses a fragment that fails the schema, puts the styles in roster order and escapes everything beyond ASCII; `--check` proves the file is what it writes, `--complete` fails while a roster style has no fragment, `--seed` holds the three seeds and `--partial` builds what passes and lists the rest. Change a fragment or the roster and build; never edit `js/data-caskstyles.js`.
- **The facts**: each style states its rule close to the instrument as written: 27 CFR 5.143 and 5.88 for the American styles, Tennessee Code 57-2-106 of 2013 with its one charcoal exception, the Scotch Whisky Regulations 2009 (Islay and Campbeltown its two localities, the Islands Highland in law), the Irish whiskey technical file, the Japan Spirits & Liqueurs Makers Association standard (an association standard binding its members, not a law) and Canada's Food and Drug Regulations through the Canadian Food Compositional Standards. The primary hosts (eCFR, Cornell, govinfo, ttb.gov) could not be opened in the sessions that wrote them, so every fact came from search extracts of those and independent sources, as on the liquor shelf; the 2026 Irish consultations and Japan's proposed geographical indication are stated as proposals. Two refutation sweeps then read every style again: a taste promised for every bottle now says usually or often, and each correction is listed in `reviews/`. Nobody living is named; a style is told by its historic founders and houses only.
- **The corrections to the chapters**, made by the factual review that went with the styles: American single malt published 18 December 2024 and in force from 19 January 2025, mashed, distilled and matured in the United States with distillation at one distillery; Tennessee whiskey named as its 2013 law, Tennessee Code 57-2-106, with its one charcoal exception, the Senate amendment source replaced by the code; straights of one type mixed stay straight only from one state, across states a blend of straight whiskies; the 2026 Irish consultation on other cereals in pot still whiskey a proposal; the Japanese association logo of March 2025 and its aim of a binding standard; wheat often found softer and rounder, one influence among yeast, barrel, proof and age, the line the liquor shelf's two Wellers now share; the degree signs written as words. `build-casks.mjs` accepts a source `checked` on 27 October or 5 November 2026, and every source the review touched carries the later date. Reading at 390 in day and night then moved Tennessee's forty-five second line to "much of what bourbon asks", let the Japanese blended one read "sold as Japanese whisky" and put the mizuwari, served long, in the highball glass.
- **The gates**: `node tools/check-caskstyles.mjs` loads the shipped app from index.html (`LEDGER_JS` for another copy) in check-backbar's DOM harness and holds the data (D1 the shape through the schema, D2 the counts pinned in `FROZEN`: 34 styles, 34 recall cards, 102 questions, D3 the caps and the sale's two sentences, D4 the voice and the stylesheet, D5 nobody named and no price, D6 the chapter, shelf, canon and neighbour links resolving and landing, D7 the quiz dealt 2,000 times round robin, D8 the build's own output) and the wiring (W1 the keys and the frozen keys.v1.json, from which no key may leave, W2 kept apart, W3 the addresses and Back, W4 the rendering, W5 recall and Today's cask study, W6 the quiz through the click, W7 the Practise rows and search); 62 checks, and `--mutations` proves it can fail twelve ways. `node tools/check-caskstyles-browser.mjs` (`LEDGER_URL` or `LEDGER_PREVIEW_URL`, `LEDGER_PLAYWRIGHT` or `PLAYWRIGHT_MODULE`, `LEDGER_AXE`) holds the cold home and every style, a bad id, the Back chain, a chapter's and a bottle's door, a recall run and a quiz round through the real handlers, Today's cask study, 320, 390 and 1120 in day and night (nothing wider than the screen, every control 44px, no dash and no mark at or above U+2190, axe on the section, a style and the doors) and a reload offline; 518 checks. check-nav holds a style lit by Whisky & Brandy, the round trips and the Back chains (19 mutations); check.mjs holds the Cask Atlas reaching the styles; check-backbar's W8 holds every bottle's style door (11 mutations); check-import's fit map knows the `caskstyles` mode. Run both alongside the Cask Atlas, liquor shelf, navigation, import and shell gates. The gates that call Playwright's `expect` need `@playwright/test` in `LEDGER_PLAYWRIGHT` or `PLAYWRIGHT_MODULE`, and check-casks-browser's Windows axe path is met by a link in a scratch folder, never by editing the gate. The source worker is ledger-v101.

## The liquor shelf, the house's back bar (4 November 2026)

The owner photographed the back bar on 4 November 2026 and asked for every bottle on it under the house's tab: a deep dive on each and the words to present it at the table. The liquor shelf is a sub-view of the house's page in Bar studies, after Coffee and tea, with its own door on the Bar studies overview. It is the whole shelf: 29 bottles written in the bar's four groups (Liqueurs and amari 10, Cognac 1, Tequila, mezcal and pisco 10, American whiskey 8), 12 bottles to confirm at the bar, 29 recall cards, 87 quiz questions and 224 sources (207 of them links out, the rest the Cask Atlas, the producer library and the pack). It is a study page, never a statement of what the house stocks, pours or charges.

- **The files**: `js/data-backbar.js` (`BACKBAR_GUIDE`: the edition, the groups, the bottles in plan order and the confirm rows; GENERATED, pure ASCII, never hand-edited), `js/ui-backbar.js` (function declarations only, every hook `typeof` guarded, on the Coffee and tea pattern) and `css/backbar.css` (the house tokens in day and night service, no picture, every control 44px). The hooks: house-flow.js (the Bar studies sub-nav after Coffee and tea, and the door on the overview), ui-menu.js (renderMenu's branch), ui-nav.js (cardByKey, deckDef, the Practise rows, studyHashOf, routeNow, navSync's reference reading, the parent, navAct, applyNavRoute and the `#/menu/view` allowlist), app.js (after render, key ownership, the menu view reset, `backbar-q` in `captureLiveInputs`), ui-study.js (cardKey, the `FC_MODES` row `backbar`, the card face, `QUIZ_LABELS`, buildRound), ui-new.js (the search entries, and the trend line leaving `backbar` rounds out) and quiz-learning.js (Learn why reads the bottle). The namespace is `backbar` throughout, so nothing meets the stock's `SHELF`: `state.backbar = { item, q }`, `state.menu.view = 'backbar'`, the acts `backbar-*`, the CSS `.backbar-*`.
- **The addresses**: the shelf at `#/menu/backbar`, a bottle at `#/menu/backbar/<id>`; `#/menu/view/backbar` reads as the shelf and an unknown id falls to it. Back from a bottle climbs to the shelf, then Bar studies, the menu and Home, and a cold bottle walks up the same way by replaces.
- **The shelf**: the heading The liquor shelf, Practise the cards, Take the quiz, Due or missed and a labelled search (Find a bottle, the results repainted alone, the count in a status line); then the groups in the bar's order, one row per bottle (its name, what it is made from, the maker and the place, and "Read from part of the label" on a probable bottle); then To confirm at the bar, each row with its photograph number, where it stands, what can be read and its lineup question.
- **A bottle**, in this order: the name, Say it, Also asked for as, Made by (the maker and the place) and, on a probable bottle, "Read from part of the label: confirm the bottle at lineup."; Practise the cards, Take the quiz, The whole shelf; At the table (the forty-five second line large in the house reading face, The sale under a brass rule, the ten and twenty second lines quiet below); How we pour it (neat, on the rocks, the glass, the classic); At the house; The facts (made from, age, cask, strength, the law, made by, where, then how it is made and how it tastes); What guests ask; The story; Watch for; In the Ledger (the producer library, the Cask Atlas chapter, the canon cocktails and the house's producer profiles); Recall before you reveal and Sources, both closed.
- **The house, read live**: At the house lists only the current house's drinks and dishes whose printed spec, printed ingredients, kept ingredient names or linked ingredient components name one of the bottle's match terms as a whole phrase (folded: accents off, lower case), an occurrence inside a longer term of another bottle never counting ("Stagg" inside "George T. Stagg"). With the shipped pack that is Green Chartreuse in Five Minutes More and nothing else. From the same house lists the house's producer profiles whose maker names one of the bottle's family terms, each under "Who makes it" with the drinks it belongs to. Then come the bottle's lineup questions and the one fixed pointer, "Allergens: confirm at lineup." `houseUses` and `houseFamily` in tools/backbar/schema.mjs state the rule, and the page and both gates use it. The data names no house, the page reads the house's name at every draw, and no price is drawn.
- **Kept apart**: the cards are `src: 'Back Bar'`, one per bottle, keyed `Back Bar · <id>/recall` (frozen in tools/backbar/keys.v1.json), out of `allDrinks()`, Due today, the academic modes and the levels. The decks are `backbar` and `backbar:again` (due or missed) and the flashcard mode is `backbar`; a grade before Flip is refused, and grading writes the card's own key and nothing else. The quiz (mode `backbar`, `QUIZ_LABELS` The liquor shelf) deals ten bottles round robin across the four shelves, one question each, every question carrying its card's key and no bank key, and writes one Recent rounds row and nothing to `progress.qa`, a level or a card.
- **The pipeline**, `tools/backbar/`, is never shipped: `plan.json` (the roster: each bottle's id, the name as the label prints it, its group, its photograph, clear or probable, its authoring chunk, where it stands and what the label reads, its house match and family terms, its Library links and whether it is a yearly release; the twelve confirm rows; what each photograph shows), `style.txt` (how a bottle is written: the fields and their word caps, the facts rule, the people rule, the language), `schema.mjs` (the one validator), `people.json` (living people never to name), `proper-nouns.json`, `companies.json`, `fragments/` (one per bottle), `reviews/` (the refutation sweeps, `check-k2-k4.json` and `check-k1-k3-k5.json`, every fix listed), `keys.v1.json` and `build-log.json`. `node tools/backbar/build-backbar.mjs` refuses a fragment that fails the schema, puts the bottles in plan order, writes the confirm rows from the plan and escapes everything beyond ASCII; `--check` proves the file is what it writes, `--complete` fails while a roster bottle has no fragment and `--partial` builds what passes and lists the rest. With `OOT_SHARED` the build log reports what At the house and From the same house find for each bottle. Change a fragment or the plan and build; never edit `js/data-backbar.js`.
- **The photographs are the evidence**: `tools/backbar/photos/shelf-2026-11-04-1.jpg` to `-5.jpg` are the owner's own, kept under tools/ and never shipped or cached. Each bottle names the photograph it stands in. A clear bottle's label is legible there; a probable one (Luxardo Fernet Amaro, Ambrosia Aperitivo, Maestro Dobel Special Edition, Lunazul) is partly legible and named by research, so the page says so and keeps its lineup question. A bottle the photographs cannot name is a confirm row, never a fragment. The facts were researched from search extracts of the producers' pages and independent sources, because outside pages could not be opened in full in the sessions that wrote them: a figure stands only where the producer's own page or two sources give it, a disagreement reads as "about" or a range, and the rest became a lineup question. A yearly or batch release (O.F.C., Thomas H. Handy, George T. Stagg, Stagg) never gives one year's proof as the bottle's: its strength begins "varies by release" (drawn with a capital) and the label is the answer.
- **To confirm at the bar** (12): the round crystal decanter on the top shelf; the round decanter beside the Martell XO; the etched whiskey decanter left of Thomas H. Handy; the black figural bottle at the end of the tequila shelf; the bottles with lime green, orange and pink wax tops beside the Rabbit Hole; the green bottles with red capsules below the liqueurs (one may be Luxardo Maraschino); the clear bottle behind Mathilde Cassis; the two clear bottles behind Drambuie; the amber Leyenda del Milagro with the orange neck label; the bottle with the cream label behind Thomas H. Handy; the gold-stoppered bottle behind Chambord; and the second antlered bottle behind Stagg, its label showing 23. Eleven written bottles carry a lineup question of their own as well (which batch, which year, which expression, what the label states). When lineup answers one, a confirm row that becomes a bottle moves out of the confirm group in plan.json with its house and library terms and gains a fragment, its key joins keys.v1.json and `FROZEN` in check-backbar moves to the new counts; an answered ask leaves its fragment, and a probable bottle whose expression is now known gains its match term in the plan and the fragment together.
- **The gates**: `node tools/check-backbar.mjs` loads the shipped app from index.html (`LEDGER_JS` for another copy, `OOT_SHARED` for the House engine and the pack) and holds the data (D1 the shape through the schema, D2 the counts pinned in `FROZEN`: 29 bottles, 12 to confirm, 29 recall cards, 87 questions, D3 the word caps, D4 the language and the stylesheet, D5 nobody named, D6 every link resolving and landing, D7 the quiz dealt 2,000 times, D8 the build's own output), the wiring (W1 the keys and the frozen keys.v1.json, from which no key may leave, W2 kept apart, W3 the addresses and Back, W4 the rendering, W5 the recall, W6 the quiz through the real click, W7 the doors) and the house (H1 only exact matches, H2 from the same house, H3 the rows drawn with no price and the house's name read live); `--mutations` proves it can fail ten ways. `node tools/check-backbar-browser.mjs` (`LEDGER_URL` or `LEDGER_PREVIEW_URL`, `LEDGER_PLAYWRIGHT` or `PLAYWRIGHT_MODULE`, `OOT_SHARED`) holds the cold addresses, the shelf and every bottle drawn, the search, the Back chain, the keyboard, a recall run and a quiz round through the real handlers, 320, 390 and 1120 in day and night (nothing wider than the screen, every control 44px, no dash and no mark at or above U+2190), no request to a video host, the house read live with its card, and a reload offline. check-nav holds the lit word, the round trips, the sub-nav order and the Back chains; check.mjs holds the sub-nav offering it; check-import's fit map knows the `backbar` mode. Run both alongside the existing navigation, import, house-flow, brew and shell gates. The source worker moved on with every style (see above).

## The Cask Atlas (27 October 2026)

The primary bar now reads Home, Brennan's (the live house name), Whisky &
Brandy, Practise, Library, More. The new `casks` destination sits immediately
after the house. At phone widths it is a three-column, two-row bar with full
labels; this supersedes the older five-word navigation notes below. Today's
study, Practise, the Brennan's learning view and global search also lead here.

The Cask Atlas has 18 full chapters, 72 recall prompts and 54 scenario questions.
Production, maturation and blending lead into American, Canadian, Irish,
Scottish, Japanese and world whisky; Cognac, Armagnac and Calvados are correctly
identified as brandies. Tasting, guest service, food pairing and cocktail
structure finish the course. Facts, deeper explanations, tableside wording,
pitfalls, related chapters and dated primary sources stay together. These are
general study examples, not claims about the house's current stock or recipes.

Edit the three reviewed `tools/casks/chapters-*.json` fragments, then run
`node tools/casks/build-casks.mjs`. Never hand-edit `js/data-casks.js`.
`--check` validates structure, IDs, answer keys, links and generated parity.
Source dates are evidence of review, not a promise of automatic rule updates.
In particular, preserve the distinction between Japanese association standards
and legislation, the American single malt transition, Cognac's updated 73.7%
distillation limit, and first fill in Scotch usage. The older reference primers
were brought into line with those distinctions.

`js/ui-casks.js` owns `#/casks`, `#/casks/<chapter>`,
`#/casks/practice/<scope>` and the `/cards` or `/quiz` run suffix. Scope is `all`
or a chapter ID. Cold run URLs open practice setup. A chapter detour preserves
the exact live run and Back restores it. A new round explicitly replaces the
in-memory run. Source links are HTTPS-only and all content is escaped.

Study keys are `Cask Atlas · <chapter>/<recall|quiz>/<prompt>`; keep these IDs
stable. The existing card scheduler and backup/merge machinery hold progress.
Today deals up to ten due/new recall cards, with unseen material interleaved
across chapters. Revealing alone never grades. Quiz options shuffle with their
answer keys; each response records once and each completed quiz saves one
`mode: 'casks'` result. Both recall and quiz setup offer due/missed reviews;
Record's weakest-question shortcuts open the exact atlas prompt in its own
mode. Missed-question retries carry `replay: true`. Academic
level pools and marks are independent. The three atlas assets are shell cached;
external sources require a connection.

Run `tools/check-casks-browser.mjs` for real-control journey, search, all chapter
routes, quiz and recall guards, chapter detours, retry, backup recovery, day/night,
phone/desktop fit and scoped accessibility. `LEDGER_URL` can target the public
candidate; `LEDGER_PLAYWRIGHT` overrides the local Playwright module and
`LEDGER_QA_OUTPUT` saves evidence. Existing home, navigation, import and release
gates remain required. The source worker moved on with the liquor shelf (see above).

## Run it

```bash
py serve.py 8631
```

Then open http://localhost:8631. Use `serve.py` (not `python -m http.server`) — it sends
`Cache-Control: no-cache` so edits show up on reload.

## Architecture

- `index.html` — shell + script tags. **Load order matters**: classic scripts share one
  global scope; everything loads in original source order. Asset URLs carry `?v=N`.
- `js/data-core.js` — COCKTAILS (365, in twelve named books: `c.tier` is a drink's key into `TIER_NAMES`, and `BOOK_ORDER` is the order they read in), FAMILIES, KNOWLEDGE, STUDY
- `js/engine.js` — helpers, `store`/`progress` persistence, balance engine, riff dealer, state
- `js/data-questions.js` — scenario/knowledge question packs
- `js/data-lore.js` — LORE (a story for all 365 cocktails) + GLOSSARY (68 terms)
- `js/data-service.js` — **Behind the Stick**: SERVICE_STUDY (5 sections, 82 rows: wine, law & refusal, register, conflict & safety, glassware), SERVICE_REF (67 reference entries), and 87 topic-tagged KNOWLEDGE questions
- `js/data-ontap.js` — **On Tap**: ONTAP_STUDY (11 sections, 110 rows: the pour, beer-clean glass, the system, gas & balance, cask/pumps/growlers, tasting & faults, cellar & condition, the styles, how beer is made, cider & perry, sake & mead), ONTAP_REF (115 cards: 63 styles under `dom:"styles"`, 17 faults under `dom:"faults"`, 14 under `dom:"cider"`, 21 under `dom:"sake"`; **all 115 are a flashcard deck source, so a name is a primary key**), and 115 KNOWLEDGE questions. A card's facts are per family, not per tab: cider and mead carry a Sweetness row and sake carries Sweetness plus Polish, which is safe because nothing grades an On Tap card by fact label. The new prose after the move is written dash-free on purpose, so data-ontap.js is byte-identical in both trees except for the 44 lines that came from Behind the Stick. Beer left Behind the Stick, where it had been the largest of six domains and the one that tab opened on. Two beer GLASSES stayed behind in SERVICE_REF under glassware on purpose: a lesson moves when the tab answering its question moves, a reference card stays where the object lives
- `js/data-coffee.js` — **Coffee & Tea**: COFFEE_STUDY (9 sections, 70 rows: the machine, the shot, milk & latte art, filter & cold brew, tea service, the leaf, matcha & chai, spiked & service, faults), COFFEE_REF (34 cards: 12 espresso drinks, 6 brew methods, 8 teas, 8 faults). **REFERENCE AND VIDEO ONLY, deliberately**: COFFEE_REF is NOT in DECK_SOURCES, allDrinks, groupsFor or cardTicket, which is the older Behind the Stick shape rather than On Tap's. Every consumer of a *_REF array names it explicitly and there is no generic loop over reference tabs, so this costs nothing and lies about nothing. The shape is still ONTAP_STUDY's, so making it drillable later is a handful of lines in ui-study.js.
- `js/data-coffee-films.js` — **MACHINE WRITTEN, never hand-edit**: 18 pinned YouTube films keyed `sec` + `slugify(rowTitle)`. `tools/films-add.mjs` is the only thing that may write a title or channel and takes both from the oEmbed response in the run that proved the id resolves; `tools/films.candidates.json` has no such field and the schema refuses one. Titles are escaped to pure ASCII so a borrowed em dash cannot spend the suite's dash headroom, and `check.mjs` fails on a literal non-ASCII byte in the SOURCE, which is the fingerprint of a hand edit. `tools/check-films.mjs` re-asks YouTube before a release and is deliberately NOT a gate.
- `js/ui-coffee.js` — `renderCoffee` (renderOnTap with the identifiers swapped), the film player, and the computed drinks index. **The playing video id is never put in state**: render() does one innerHTML and destroys any iframe, so `cof-play` early-returns like `lib-print-go` and `cof-ref` repaints only `#cof-refs` and restores focus by hand. Had the id lived in state, every chip tap would have restarted the film with sound. Offline emits no thumbnail and no dead button. `cofIndex()` derives the 40 drink links from the ingredient vocabulary rather than a typed list, so a renamed drink cannot leave a dead link, and they are `<a href>` because `data-hash` is wired to exactly one listener in this app.
- `js/data-brew.js` and `js/ui-brew.js`: **Coffee and tea, the house's page** (`BREW_GUIDE`, GENERATED by `tools/brew/build-brew.mjs`, never hand-edited, pure ASCII; the page, its decks and its quiz). See "Coffee and tea, the house's page" below. `css/brew.css` is its art, from the house tokens only
- `js/data-backbar.js` and `js/ui-backbar.js`: **The liquor shelf, the house's back bar** (`BACKBAR_GUIDE`, GENERATED by `tools/backbar/build-backbar.mjs`, never hand-edited, pure ASCII; the shelf, a bottle, its deck and its quiz). See "The liquor shelf, the house's back bar" above. `css/backbar.css` is its art, from the house tokens only
- `js/srs.js` — SM-2-lite scheduler (`scheduleCard`, `srsMigrate`, `srsForecast`)
- `js/ui-study.js` — home (+dashboard), families, library (+print mode), flashcards, quiz, notes, riffs
- `js/ui-practice.js` — tasting room, practice drills, tools (batching/ABV/cost/convert/**My Data**)
  The stock panel that used to live here is the Menu tab's Stock view now; the engine
  (`SHELF`, `missingFor`, `bestNextBottles`, `eightySixReport`) stayed in `engine.js`.
- `js/ui-reference.js` — shots, zero proof, producers
- `js/ui-prep.js` — prep room, video-link builders
- `js/ui-menu.js` — Menu: the venue's own list, the bar's stock, and what can be poured right now
- `js/menu-desk.js`: GENERATED by `WorldTable/tools/port-desk.mjs`, never hand-edited. The Menu Desk (reader, sorter, desk file, inbox) as one classic script, with `parseMenuText` as the adapter every existing caller uses; `WorldTable/tools/check-port.mjs` proves it says what the TypeScript says
- `js/menu-drinks.js` — the desk's cocktail share read as drinks (`menuDrinkFromDeskItem`, `menuDraftsFromDesk`, `menuDraftFromText`). NEVER invents a quantity: the spec is the desk's, parts as printed, and a price not in the row's own lines is blanked and flagged
- `js/menu-read.js` — the photograph and address doors (ported; no downloaded OCR engine, no CORS proxy of ours)
- `js/ui-import.js` — **The Menu Desk**: the four doors, the two engines (Read it here; Ask the Maître d' when `window.OOT.maitre` is present), the review step, the hand-off of the other rooms' rows to the shared desk inbox (`oot-menu-desk-v1`, only on the suite's origin, detected by `location.pathname` starting `/ledger`), the desk-file download and import, and the "N cocktails from the Menu Desk" chip the Menu tab and Home show. The desk file is a DRAFT read into the review list and never merged into `progress.bar`: a row reaches the list only through `saveBarRecord`
- `js/ui-new.js` — nav clusters, hash router, search overlay, SVG charts, riff critique, ornaments/glass icons, export/import
- `js/data-levels.js`: **MACHINE WRITTEN, never hand-edit**: `LEVEL_ITEMS[sub][level]`, every item of the Ledger at its level, emitted from `tools/levels/placements.json` by `tools/levels/set-levels.mjs --emit`, pure ASCII
- `js/levels.js`: **the four levels' engine**: what each level holds, what counts as met, the word and the figure, `firstUnmetLevel` and `todayLevel`, the training doors as descriptors (`trainTarget`, `applyTarget`), the quiz rounds from a cell, and the level test (`buildLevelTest`, `ltStart/ltPick/ltNext`). Top level is literals and function declarations only (check-levels reads `LEVEL_TEST_SHAPE` in a bare sandbox)
- `js/ui-levels.js`: the four levels' screens: the home (`homeHTML`, which `renderHome` returns), a level's page (`renderLevel`), the test (`renderLevelTest`), Mine with the record (`renderMine`, `recordHTML`), and `clusterChromeHTML`, the Library's shelf and the one way back that replace the sub-row
- `js/house-study.js`: **the study view of the house's drinks** (WorldTable `docs/study-menus-design.md`, the Ledger's part). See "The study view" below. `css/house-menu.css` is its art, built from house.css's tokens and components only
- `js/ui-nav.js`: **the tabs, Back and the history** (the consolidation, 4 October 2026, and the five words, 18 October 2026; WorldTable `docs/consolidation-design.md`, the Ledger's part). See "The tabs: five words" below. Top level is literals and function declarations only, so `tools/check-nav.mjs` and `tools/check-import.mjs` load it with no document
- `js/app.js` — `render()`, the one delegated click handler (`data-act`), keyboard shortcuts, boot, SW registration
- `sw.js` — cache-first service worker, explicit precache list

## Checks

`node tools/check-nav.mjs`: the five words, Back and the history, on the SHIPPED app (every script in index.html, app.js's boot included) in a small DOM harness: a history with real entries, back() and popstate, a location read from the entry, both storages in memory, and a tap that is the delegated click a real tap makes on the element found in the rendered markup. It holds the five words and their order, every TABS id in one cluster and every id TABS held before the consolidation (a frozen list), every route round-tripping to the same screen key, the parent map total and never the screen itself, the owner's flashcard chain as four pushes with `ootd` 1 to 4 and four Backs down to Home, a flip and the next card writing no entry, a cold deep link walking up with replaces, one action one entry (a search hit, `gotoHash`, and an entry the browser made for a hash link adopted rather than doubled), the quick quiz's results surviving Study this card and Back, Study the misses dealing exactly the missed cards, a cold finished round falling to Quizzes, every old address landing with one Back to its parent, the home four cards and nothing else, one Back and no "Back to" on every screen, no numeral, dash or glyph on the new screens, Due today one number in the pill, the row and the root, and the Library's "At other levels", the depth on a reload (from the entry's state, and from the mirror only on a reload) and 0 on a fresh arrival at the mirrored address, Print cards as `#/library/print` with one Back and no second way back, and, with the House engine and the Brennan's pack beside the checkout (`../../shared/` or `../../worldtable/static/shared/`, or `OOT_SHARED`; absent is a note and a skip), a `#drink=` link held until the wake opening its card in place of the arrival and a cold `#/menu/section/{slug}` keeping its section and address through the wake; since 18 October 2026 the five words' keys and what each owns, the lit word screen by screen, the house's word read from a renamed house, the Practise root at `#/practise`, the Quizzes page under it, the Back chains of the house's page (card, list, Home; section, list, Home) and a jump that writes no entry (see "Brennan's, the house tab"); and Coffee and tea, the house's page: its index and an entry lit by the house's word, the index, an entry and its deck round-tripping at `#/menu/brew[/<id>]` (with `#/menu/view/brew` read as the index and an unknown entry falling to it), both screens in the sweep, the sub-nav to an entry by its row and three Backs to the index, the menu and Home, a cold entry walking up the same way by replaces, and the house's word from the page landing on the house's page with nothing open (see "Coffee and tea, the house's page"). `--mutations` proves it can fail sixteen ways (a replaceState in the push path, a missing parent, a sixth word, Back drawn twice, `location.hash` back in gotoHash, the new-card top-up taken out, the mirror read on a fresh arrival, a held drink opened by a push, a held section rewritten before the wake, Print cards not a screen, a "Back to" crumb, a house producer not its own screen, the house's page climbing to the level again, the house's word drawn as the literal, the Practise root printed as `#/flashcards`, a Coffee and tea entry climbing past its index).

`node tools/check-levels.mjs`: the four levels' gate: every item placed exactly once, the fixed rules (the Core Dozen and the Classics Canon are Barback, every drink; the Extended Canon is Bartender, every drink; no other book is ever Barback), every craft question filed under a subsection, `BOOK_ORDER` every book once in the order the levels climb (each book's mean level in the placements, a tie in key order), `js/data-levels.js` exactly what the placements emit and pure ASCII, the supply every level test needs (`SUPPLY`), every drill's `ready` figure stated in its description, and `LEVEL_TEST_SHAPE` inside the supply. Prints the placement per level per subsection.

`node tools/check-home.mjs`: the four levels' screens, loaded from index.html's own script list and held to the shared contract on three records (fresh, partial, Barback met): the home is exactly the four cards then the four doors, each card labelled by its name alone, each card's word and figure equals the gate's OWN reckoning from the placements and the records, the current card is the level the gate works out, the Today door names the level it deals from; every level page has its eight subsections and every door resolves; every level test deals seventeen, ends on what got away with no percentage, no score and no verdict, writes no quiz round, and records the sitting; every Read door names where it goes; a level's Quiz door on the beer and coffee cards draws the card, blind, with the name nowhere in its facts; the Record door lands on the record's heading; and no level is named by a numeral anywhere it is shown (the home, a level page and its switch, the test, the way back, the Library's level filter, the flashcards' level line, a level round's history label, the record's level tests). Mutation-tested: a pooled share in place of the mean, a quiz screen without the card, an unmasked card and an expiring "met" each fail it, and so does a numeral put back at any one of the ten sites that print a level. It holds the books too: no "tier" reaches the Library, the flashcards setup, a drink's chip, the search index or a level page; the book filter (Library and flashcards) lists the books the chosen level holds, in book order, as "name (count at the level)", and falls back to Every book; a drink's chip is its level and its book; the Library reads by level, then book, then name; every level page names its books in book order as 44px doors with their count and where they continue, and each door lands on the Library at that level and that book. Mutation-tested fourteen ways (a Tier chip, a Tier subtitle, the key's order, an unscoped or numbered option, no fallback in either filter, the books reversed, no continuation line, no books, a door that drops its book, counts that leak across levels, the books by key).

`node tools/check.mjs` — the first gate. Family standards (3–5 observable marks
and a fault per family, every cocktail's family resolves, no mark names a
specific drink, forked-method marks carry a condition word) plus the closures:
LORE↔COCKTAILS both ways, unique slugs per routed collection (through the app's
own `slugify`, extracted from ui-new.js at run time), SHELF preset ids resolve,
`sw.js` ASSETS agrees with index.html both directions (including fonts
referenced from CSS, icons from HTML, and manifest icons), and a commit that
changes any cached asset after the last sw.js change without bumping CACHE
fails the build. Run it after any data or asset edit; every check has been
proven able to fail.

`node tools/check-ingredients.mjs` — the second gate, over the ingredient
vocabulary in js/data-ingredients.js. It exists because what it checks failed
silently for years: 104 regexes stood where the vocabulary is now, and a spec
line no pattern matched became a need the matcher could not see. A need it
could not see was a need that did not exist, so a drink whose spirit was
unreadable read as MAKEABLE. 169 of 817 spec lines matched nothing, and the
Zero-proof station preset, a shelf with no alcohol on it, offered a Hot Toddy
and a Whiskey Highball. Nothing on screen said so.

It checks: every spec line in COCKTAILS, SHOTS and NA_DRINKS resolves to an
ingredient or a declared NOTE_LINES instruction; the vocabulary is well formed
(parents exist, no cycles, no id or alias claimed twice); every requirement is
reachable from some stock chip, which is what makes strict upward substitution
safe rather than a silent trap; no drink requires nothing at all; preset ids
resolve; the 104 pre-vocabulary shelf ids all still land somewhere under
`migrateShelf`, which is frozen as a literal in the check file so that deleting
a row cannot make the check vacuously pass; and the alcohol-free shelf claims
exactly one cocktail, the Nojito, which is a real mocktail. Honour
`LEDGER_JS=<dir>` to run it against another build.

`node tools/check-caskhouses.mjs`: Producers and flagships (see its section above), the data and the wiring on the shipped app, 63 checks; `--release` refuses a partial, unrefuted or unfrozen build, `--mutations` proves it can fail twenty six ways, and `LEDGER_JS=<dir>` points it at another copy's js/, as check-caskstyles takes it (so the site's check-wings can give it the wing as a target, with the roster, fragments and build read from this checkout and the wing's data file held to the source's bytes). `node tools/check-caskhouses-browser.mjs`: the same page in a real browser, its addresses, Back chain, doors in, deck, quiz, 375 and 390 in day and night and a reload offline. Run them beside `build-caskhouses.mjs --check`, `build-caskstyles.mjs --check`, `build-backbar.mjs --check` and `build-casks.mjs --check`.

The browser gates, `tools/check-*-browser.mjs` with check-art-viewer and check-method-offline, take `LEDGER_URL` (or `LEDGER_PREVIEW_URL`) for the served Ledger, `LEDGER_PLAYWRIGHT` or `PLAYWRIGHT_MODULE`, `LEDGER_AXE` and `OOT_SHARED`. Those that call Playwright's `expect` need `@playwright/test`; where its browsers are not the ones installed, a scratch module that re-exports it and launches the installed chromium by `executablePath` serves, never an edit to a gate.

## Update discipline (deploying a change)

### Read after answering, 26 October 2026

`js/quiz-learning.js` supplies the shared **Learn why** disclosure after an
answer in multiple choice rounds, missed-answer review, revealed flashcards,
Say it back and Guest at the table. `css/quiz-learning.css` uses the service
theme tokens, 16px reading and 44px controls. Load the helper before `app.js`.
Question adapters preserve exact `houseItemId` and `ckey` instead of inferring
the source from the prompt. The reader consumes existing records and kept
person marks only; it does not add facts, specifications or progress writes.
Dish and wine pairing context uses each kind's own formula labels. Wine
readings include the kept profile, food connections and serving advice.

Native disclosure keeps the answered screen in place. Full study links use the
existing Back history; the card, chosen answer and score remain in memory.
`quizLearnOwnsKey` prevents the global quiz/flashcard shortcuts from treating
Enter, Space or arrows inside the reading as another answer or grade. Fall,
Bar Compass and Brew already had exact reading links after reveal; their labels
now begin with Learn why. General service feedback says "Service details
matched" because a record may supply fewer than three service fields.

Run `tools/check-quiz-learning-browser.mjs` with `LEDGER_PLAYWRIGHT` pointing to
Playwright and `LEDGER_URL` to the running source (default port 8787). It uses
an isolated browser profile and the canonical pack from `OOT_SHARED`, never
the user's study record. See `docs/quiz-learning-review-2026-10-26.txt` for the
coverage and remaining source limits. Keep this browser gate alongside the
existing navigation, import, house-flow, Fall, Compass and Brew checks.

### Brennan's learning flow, 23 October 2026

The house tab now groups its reading and practice into **Menu**, **Bar studies**,
**Service rehearsal** and **House reference**. `js/house-flow.js` and
`css/house-flow.css` render this navigation and the three learning hubs.
The Menu keeps the existing `#/menu` address, its drink cards and its section
addresses. The hubs use `#/menu/view/studies`, `#/menu/view/rehearsal` and
`#/menu/view/reference`. Fall stays with Menu; Compass and Coffee and tea sit
under Bar studies; Stock and Add drinks sit under House reference. Every old
collection and card address still works. A cold Back climbs through the owning
group; an in-app Back returns to the actual opener.

`hsListHTML` is now the menu alone: a search, a labelled section selector and
native category disclosures, closed initially. Search or a selected section
reveals its matching rows. `study.expanded` remembers manually opened categories
in memory; `study.q`, `study.sec`, the exact opening row and scroll remain through
card visits and practice. The old jump helpers remain callable for compatibility,
but their duplicate jump row and chip row are no longer drawn.

Bar studies holds the Compass, 69-entry coffee and tea guide, illustrated method
studies, wider craft references and all house videos. Service rehearsal presents
recall, description and guest conversation in that order, plus today's study and
focused rounds. House reference holds producers, the existing house lists,
glassware and menu management. No house data, deck ID or progress key changes.
Reading disclosures live in `state.menu.flowKept`, keyed by house and view, never
in saved progress. Exact opener signatures include `data-deck` and `data-mode`.

`tools/check-house-flow-browser.mjs` verifies the compact menu, relocated content,
filters, old links, Back/focus/scroll, unmodified progress, custom and empty
houses, day/night service and mobile layouts. Run alongside the existing
navigation, import, brew, Compass, fall, artwork and shell gates. The older
descriptions of jump rows and six menu buttons below describe the prior layout.

1. Edit files.
2. Bump `?v=N` on the changed files' URLs in `index.html` (any new number).
3. **Bump `CACHE` in `sw.js`** (`ledger-v2` → `ledger-v3`). This is the whole update
   mechanism — installed clients show a "new edition is pressed" toast, tap to refresh.
4. If you add a file, add it to `ASSETS` in `sw.js` AND a `<script>`/`<link>` tag.

## The four levels

By the owner's decision of 26 September 2026, shared with the World Table and the Codex, and reshaped by the consolidation of 4 October 2026 and the five words of 18 October 2026 (see "The tabs" below): the home is the four level cards (Barback, Bartender, Head Bartender, Bar Manager) and nothing else; the nav is Home · Brennan’s · Practise · Library, then a quiet More; each level is the same eight subsections at its difficulty (Cocktails; Shots and Zero Proof; On Tap; Spirits and Producers; Technique and Method; Behind the Stick; The Prep Room; Coffee and Tea), listed on its page behind "Show what {Level} holds"; every level ends on its test, which is the last row of Quizzes. Nothing is locked.

**A level is its name, never a numeral** (the owner, 27 September 2026: anyone who works a bar knows the levels by these names). Nothing a reader sees or hears numbers a level: not the home cards, the level page's title or its switch, the test ("The Barback test"), the way back ("Back to Head Bartender"), the Today door, the Library's level filter, the flashcards' "Dealing from" line, a level round's history label or the record's level tests. `n`, 1 to 4, is still the key in `LEVEL_ITEMS`, `progress.levels`, `data-n`, the `level-N-sub` quiz modes and every other stored or routed place, and `levelInfo(n).name` is how a screen prints it. There is no `roman()` and no `num` field any more.

**The books live inside the levels** (the owner, 27 September 2026: the twelve cocktail tiers were a second numbered ladder beside the four levels, and they are named books now, never numbered anywhere a reader sees or hears one). `c.tier` stays each drink's key into `TIER_NAMES`, and `state.lib.tier` and `state.fc.tier` still hold it, so no record, backup or stored filter changed. `BOOK_ORDER` (js/data-core.js) is the one order the books read in, by the mean level of their drinks: the Core Dozen and the Classics Canon (Barback, every drink), the Extended Canon and the highballs (Bartender, every drink), then Modern Craft Classics, the Martini Book, Tiki, Drinks of the World, Frozen, Dessert and After-Dinner, the Golden Age, and the Obscura. A level page's Cocktails names its books in that order as doors (`levelBooksHTML`, `data-act="book"`, `bookTarget` into `applyTarget`) with each book's count at the level and "Continues at" the next level that holds more of it; the Library's and the flashcards' book filter (`bookOptions`, `bookHeld`, both scoped by the level) lists only the books the level holds; a drink's chip is `drinkPlace(c)`, its level and its book; the search subtitle is family, spirit and book. The Library sorts by level, then book, then name; the session deals a level's cocktails book by book; the Ticket Rail and the picked drills deal `everydayCocktails()`, the drinks placed at Barback or Bartender, where the first four or six keys stood before. See `tools/levels/README.md`.

- **Placement** (`tools/levels/README.md` is the standard and the procedure): 1,150 items, 57 by rule and 1,093 by agents (assigner, challenger, reconciler per chunk, one cross-subsection critic). The authored record is `tools/levels/placements.json`; move an item there and run `node tools/levels/set-levels.mjs --emit`. A new drink, question, drill or section fails `check-levels` until it is placed.
- **Met**: a card with three honest wins and more right than wrong (`cardMet`: `isMastered`'s rule without its expiry, so a level met does not un-meet itself the night a review falls due); a bank question answered right once (`progress.qa`, keyed `qKey(k)` = `'q:' + slugify(q).slice(0, 64)`, written by `qaRecord` from the quiz, a level round and the level test); a drill logged once at its `ready` figure (`DRILLS[].ready`: `lt`, `ge`, `order` for the rail, `whole` for the hold round). Sections, producers, flights, prep sheets, plates and riff frames are read, never graded.
- **The figure**: Untouched, then N% met clamped to 1..99, then Met; a level's N is the MEAN of its subsections' shares, empty ones excluded. Which level a reader is on (`firstUnmetLevel`) and which level Tonight's Session deals new cards from (`todayLevel`, the lowest unmet level with a card never seen) are derived every time and never stored.
- **Tonight's Session** deals My Bar first as before, then the level's cocktails book by book in `BOOK_ORDER`, then its shots, zero proof and coffee; the On Tap seat stays inside the level (a level with no beer left deals none from another), and a level whose only unseen cards are on the wall deals the wall in every seat; reviews come from everything touched. The Today door says what the hand deals: "Today deals from Barback.", "Today deals from your menu, then Barback." (the level's name) or "Reviews only tonight." (check-import pins all three).
- **The doors**: a level page's subsection titles open their Read target (`readDoorTarget`, the Library filtered to the level for Cocktails); the training doors left the page with the consolidation (Flashcards, Quizzes and Hands on are tabs and rows now), and `trainTarget` stays for the checks and the old addresses; Hands on opens the first drill not yet met with its panel in sight (`state.practice.jump`); a Notes door scrolls to the note it opened (`state.noteJump`, ported from the wing); the Maître d' door opens her only where her client is here or can be fetched, else the Tools page that says how she is brought in.
- **Blind fact cards**: a question on a beer or coffee card IS the card, so `renderQuiz` draws `q.factCard`, and `tapTicketHTML(x, true)` masks every word of the name four letters and longer where a fact repeats it (`maskName`). A level round asks each unit once (`levelQuizSource` returns the ways per unit, `levelRound` picks one).
- **The level test** (`buildLevelTest`, `LEVEL_TEST_SHAPE`): seventeen questions across the eight subsections, from the level, decoys from the whole book, what is not yet met first; tickets grade the card (`gradeCardKey`, extracted from `recordCard`), bank questions write `progress.qa`. Untimed. It ends on "What got away, with the right answers." or "Nothing got away." and never on a score; it writes no `progress.quizzes` row, only `progress.levels`.
- **Coffee & Tea is a deck source** (`'Coffee'` in `DECK_SOURCES` and `FACT_SOURCES`, `allDrinks`, `cardTicket` through `tapTicketHTML`, `groupsFor`), shaped like On Tap, so its subsection has something to meet. `cardKey` is `'Coffee · ' + name`.
- **No sub-row**: `NAV_CLUSTERS` still HOLDS every tab (check.mjs requires it, and the lit word follows it), but a cluster tap lands on its first tab's root and the sheet is never opened. Every tab but Home carries the one Back, and the Library's tabs the shelf of the eleven (`clusterChromeHTML`). check.mjs pins the five words and their order.
- The masthead is the page's h1 on every tab, so a level page is h2 then h3 beneath it; the current card carries `aria-current="step"` (a tap navigates, so it is not a toggle) and the words "Your level".

## The tabs: five words (the consolidation, 4 October 2026, and the five words, 18 October 2026)

The owner's answers, shared by the three apps: the consolidation of 4 October 2026 gave four tabs and a quiet More, Back on every screen but Home returning to the exact previous screen, flashcards and quizzes at the centre (WorldTable `docs/consolidation-design.md`, sections 2 and 4, the Critic's changes binding); the five words of 18 October 2026, after the Table's of 17 October and the Codex's, read **Home · Brennan’s · Practise · Library**, then the quiet **More**. Home is the four levels; a level's page opens on Today's study; the house's word is the house's own drinks; Practise holds the decks, the rounds and the drills. `js/ui-nav.js` holds the router and the roots; "Brennan's, the house tab" below is what the five words changed.

- **The tabs**: `NAV_CLUSTERS` is `home` (home, level), `brennans` (menu: every `#/menu` address, its sub-views The Bar Compass, Fall 2026, Coffee and tea, The stock and Add drinks included), `practise` (flashcards, quiz, practice, riffs), `library` (the ten shelves and `videos`), `more` (mine, record, tools). The second word is drawn as the current house's name (`houseTabWord`, read at every draw and escaped), the literal `Brennan’s` before a house loads. `TABS` kept every id and gained `record` and `videos`; `mine` is More and its label says so. More is drawn quiet (`cl-more`, `bnav-more`: a rule before it and a lighter weight) and lit only on a More screen; the lit word carries `aria-current="page"`, and a level test being sat lights Practise. A word lands on its root, never a remembered sub-screen (`navTab`); the lit word on its root scrolls to the top and writes no entry. Keys 1 to 5 tap the five words. Search left the bar: the Library root's first door is Search everything and `/` still opens the overlay. The Practise word carries Due today's count (`dueToday`), with " due" for a screen reader.
- **The history**: every screen change pushes one entry and every change within a screen replaces it (`syncRoute(kind)` is `navSync`). A screen is its KEY, the route without in-screen state (a flip, the next card, a chip, a search box, a section chosen on the study list, show all). Each entry's state carries `ootd` (the in-app depth), `ootk` (its key) and `ootp` (the key beneath it), merged with whatever was there; the depth is mirrored to sessionStorage `oot-nav-ledger-v1`, read at boot only when the entry carries no `ootd` and `performance.getEntriesByType('navigation')[0].type` is `reload` (a fresh arrival at the address the app last showed, from another room or the hub, starts at depth 0, or Back would leave the app), and the scroll of each address to `oot-scroll-ledger-v1` (sixty, oldest dropped), put back two frames after a pop. A push onto the key beneath (closing what was opened, a tab tapped back to the root it came from, the house's word tapped on a card opened from its page) is a `history.back()` instead, so no dead entry is left. `popstate` renders the entry (`navPop`); an entry the browser made for a hash link is adopted one deeper, never pushed again; `gotoHash` and every `a[href^="#/"]` in the view go through the router and never assign `location.hash`. A pop puts focus back on the control that opened the screen (`navOpener`); a push focuses the new heading without scrolling.
- **Back** (`backRowHTML`, drawn by `clusterChromeHTML`): `button.chip` in `div.crumb.backrow`, the word Back and nothing else, sticky at the top; once its sentinel rises above 56px (one IntersectionObserver on `.back-sentinel` with `rootMargin` `-56px` at the top, `NAV_BADGE_BAND`) it is marked stuck and moves to x 64, before it can reach the suite's badge's band (y 10 to 54). Depth above 0: `history.back()`. Depth 0: the screen's logical parent (`parentTab`, `applyParent`) with a replace, so a cold link walks up to Home and the history never grows. Every tab root's parent is Home, the house's page and the Practise root included; the Quizzes page's is the Practise root. With depth 0 and a referrer from another room, one line says the phone's back gesture returns there. No screen carries a second way back: the study card's "Back to the menu", the deck's Quit, the board's Back to decks, the level test's Leave and Back to, and Say it back's Close all went.
- **The chosen level**: `chosenLevel()` reads localStorage `oot-level-ledger-v1` (through `OOT.profiles.key` in the wing) else `firstUnmetLevel()`; opening a level page or choosing one from the scope chip sets it; Home's Your level is it. `dealLevel()` is the level Due today and Tonight's Session deal new cards from: the chosen level once one is chosen, else `todayLevel()` as before. The scope chip (`scopeChipHTML`) heads the Practise, Quizzes and Library roots: "{Level} · show all levels", or "All levels · show {Level} only"; show all is in the address (`/all`) and never stored. A Library search with nothing at the level lists the other levels' matches under "At other levels".
- **The level page** (`renderLevel`): the name, the blurb, the standing; **Today's study** (Due today, Quick quiz, Your culinary terms, Fall menu practice, The Bar Compass: today's ten, Explore The Bar Compass, Next reading, Tonight's session, each a door; check-home pins the eight); **My restaurant** (the house line, the desk's waiting line, the count, the Fall 2026 and Bar Compass doors, one lead door to the house's page named by the house, the sections as chips to `#/menu/section/{slug}`, the method studies' door, The Menu Desk); **Search** (`#lv-q`, its results repainted alone); "Show what {Level} holds" (the eight subsections and the books, closed); "Another level", the switch, at the foot so Today's study is in the first screen at 390 by 844.
- **Due today** (`dueToday`): the cards due, then new cards to make the run up, twenty at most and ten new at most, from `sessionDeckParts` (the menu first); one function gives the run, the row's line, the root's line and the pill, and Tonight's Session deals the same hand. Nothing due and nothing new opens the quick quiz.
- **Practise** (the Flashcards root relabelled, `fcPickHTML`, `#/practise[/all]`): `state.fc.stage` `pick` is the root, in this order: Due today, Quick quiz, My restaurant (the house's decks, then Drills on the menu, then the Fall 2026, Bar Compass and Coffee and tea rows), the level's decks and books with a row to The {Level} rounds (the Quizzes page), What it's made of, Words, Reference cards, Hands on, and the level's test last. `setup` is a deck's screen (its name, "{n} cards · {m} learnt", Narrow this deck, Choose how to study), `run` the one card screen ("Card {i} of {n} · {deck}", Front and Answer, Flip, Got it, Again) and its Deck done, and `board`. A deck is an id and a preset (`deckDef`, `applyDeck`): `menu`, `menu:{slug}`, `menu-weak`, `menu-line10/20/45`, `menu-parts`, `menu-offer`, `menu-words`, `drink:{id}`, `cocktails`, `cocktails:{book}`, `shots`, `zero-proof`, `on-tap`, `coffee`, `everything`, `trouble`, `unmastered`, `misses`, and the runs `due` and `session`. `state.fc.only` holds a deck's own cards where fcPool's filters cannot (one drink, the misses, the menu's words); the menu's words are the shared engine's term cards, graded under `Words · {front}`, a key the orphan sweep never touches. The study view's Flash cards buttons open these decks (its own deck went), graded through `gradeCardKey` on the same keys.
- **Quizzes** (`quizRootHTML`, `#/quiz[/all]`, its parent the Practise root): `state.quiz.stage` `setup` is the page (Quick quiz, My restaurant, the level's subject rounds and the topic rounds, Hands on, the level test last, Recent rounds), kept for the old links and for Practise's row to the rounds (`quiz-root`, at Practise's own scope); `house` is Say it back or Guest at the table (`houseDrillOpen` lands here). The rows the two pages share are drawn once (`quickQuizHTML`, `houseDrillRows`, `handsOnRows`, `levelTestHTML`). The quick quiz is `buildRound('quick')` (`buildQuickRound`: five from the menu, five from the chosen level, each side topped up), recorded as each builder records and as one `progress.quizzes` row labelled "Quick quiz" (`QUIZ_LABELS`). Results: "What you missed", each miss with Answer and Study this card (its study place, a push) or Read about it (where its level reads it), then Replay the misses and Study the misses (`#/flashcards/misses/{keys}/card`).
- **More** (`renderMine` is `moreHTML`): Record and progress (`#/record`, the record), Tools (each `#/tools/{view}`, and The stock), Backup and data (My Data), The Maître d', Settings (`#/tools/video`), About (the privacy line, In the ledger and the pillars, moved off the record). The Library gains `#/videos`, the house's videos list.
- **Addresses**: every old address stays and lands (`#/mybar/...`, `#/service/beer`, `#/level`, `#/level/{slug}`, `#drink=<id>`, `#/mine`, `#/menu`, `#/flashcards`, `#/quiz`, `#/tools`, `#/practice`). Added: `#/practise[/all]` (the Practise root; `#/flashcards[/all]` still reads as it and prints the new form), `#/library/print` (Print cards, a screen with the Library as its parent: the one Back closes it, and it has no button of its own), `#/flashcards[/board|/{deck}[/card]]`, `#/flashcards/misses/{keys}[/card]`, `#/quiz[/all|/quick|/{mode}[/done]|/say|/guest]`, `#/practice/{view}`, `#/tools/{view}`, `#/level/{slug}/test`, `#/menu/section/{slug}`, `#/menu/view/{stock|add}`, `#/library/all`, `#/record`, `#/videos`. A run's address (a card, a round, its results) renders from memory on a pop while the run is held, and falls to its parent on a cold load. A cold `#/menu/section/{slug}` before the house has woken is held in `NAV_WANT_SEC` with its address kept, applied by `navTryWantSection` from `houseStudyRetry` after each wake and repaint, and dropped once a house with drinks lacks it or the menu is left.

## The study view (3 October 2026)

When a house with cocktails is current and "Edit the menu" is off, the house's tab's first sub-view (`#/menu`, the bar's second word since 18 October 2026) is `houseStudyHTML()` (js/house-study.js) instead of `menuListHTML()`: one hook in `renderMenu`. `houseStudyOn()` is `houseHere()`, a current house with named cocktails, `!state.menu.study.editAll` and the `menu` sub-view. The switch is not stored, so every load opens on the study view; with no engine or no house the Menu tab is exactly today's.

- **State**: `state.menu.study = { q, sec, open, editAll, deck, y, jump, pushed, lastId, from, scrollCard, kept }`, made at load by house-study.js the way house-bar.js makes `state.house`. The shift filter (All day and the house's `meals`) is a per-device convenience in `localStorage` under `oot-study-meal-v1`, wrapped in try; an item with no `meals`, or whose `meals` name none of the house's meals (the Roost Bar's three carry the room, the breakfast tasting's pours carry the tasting), shows under every meal. The facts line (menus read, the count) sits at the foot of the list beside "Also in the house", so the first row clears the bottom nav at 390 by 844 (measured: row top 717, nav 779).
- **Kept marks only, and no allergen**. Every house read goes through `hsKept` (`by === 'person'`). The service note is printed verbatim under the fixed eyebrow "Your words. Allergens: confirm at lineup."; nothing here ticks, infers or says what a guest may eat.
- **The card** follows the design's section 1.3 in order (the way back, the position and Next, counted over the whole menu with the words "Not on the {meal} list" when the shift or search hides the drink; the eyebrow; the name and `priceLine`, with "Prices as printed on ..."; Say it; the three lines open, with no button (In ten seconds, In twenty seconds, In forty-five seconds, since 18 October 2026: see "Brennan's, the house tab"); the guest line where it differs from the twenty; Offer next, each name and its comma one inline-block piece; About it; The build with `ticketHTML` once, an empty glass, method or garnish drawn as "not printed; confirm with the bar" and never a dash; the upsells as `hs-open` buttons, Poured with as Table links; the five parts; On the floor; the service note; In this app; In the other rooms; the three doors; her unkept lines in one sentence; Edit and the named neighbours).
- **In this app** is matched at run time by `hsNameIn` over folded text, never hand mapped: the canon by name (seven characters or two words) or by the first clause of the house family, linked to `#/library/<slug>` with the words "Its build is the classic's, not ours." and never the canon's quantities; the first two sentences of its LORE, last in the block inside a closed disclosure labelled "The Library's story, not the house's" (the house's coaching may contradict the Library); GLOSSARY terms in the spec, method, glass, garnish and kept parts; PRODUCERS in the spec and name; the vocabulary's reading of the spec (a `?` sentinel left out) with a door to The stock; the house's lexicon terms; the scenarios Guest at the table deals, each opening it.
- **The links across the rooms** (`hsRoomHref`) are drawn only when `location.pathname` starts `/ledger`, the target is in the current house, and the network is up or the room's own entry point answers from the cache (`hsAskInstalled`); otherwise the name is words. A dish opens at `/table/menu#<id>`, a wine at `/codex/#wine=<id>`.
- **Addresses**: `#drink=<id>` (the id matched by `/^[dbw]-[a-z0-9]{8}$/` and nothing looser) is read once by `houseStudyDeepLink()` in the boot block, immediately before `applyRoute()`, and replaced by `#/menu/<slug>`; a drink not yet in the house is held in `HS_WANT` and tried again after each wake (`houseSyncInNow`) and each `houseRepaint`, then dropped after the first sync of a house with drinks that lacks it; opened after a wake, it is a replace (`state.navForce`), so the card takes the arrival's entry at depth 0 and the phone's gesture still returns to the room that linked it. While the study view shows, `applyRoute`'s menu branch calls `houseStudyRoute(row)`, so the global search's `#/menu/<slug>` opens the study card and not the Build pane, and `#/menu` closes it; `currentRoute` writes the open card's slug through `houseStudyRouteSlug()`. `hs-open` from the list is one history entry (the render's push, js/ui-nav.js; `hsPush` and `hsReplace` stand aside while the history model runs), so the phone's back gesture and the one Back close the card; Next and Previous replace it.
- **Scroll and focus**: one `innerHTML` repaints the tab, so `hs-open` keeps `window.scrollY` in `study.y`, the card's heading carries `data-open` once (render focuses it) and `houseStudyAfterRender()` (called from `houseAfterRender`) scrolls the card's top into sight; on Back it scrolls to `study.y` and focuses, with `preventScroll`, the row that opened the card (`study.from`, set when a card opens from the list, a route or `#drink=`), not the row of the card Next or Previous reached (`lastId`). The search box `hs-q` repaints `#hs-rows` alone on input and writes the live region; it is in `captureLiveInputs` all the same.
- **Flash cards**: `FC_MODES` gains `study` (The house card), fitting `d.src === 'My Bar' && hasKeptLines(d)`, its back drawn by `houseCardBackHTML('study')` from `hsCardBack`. `state.fc.section` (default `'All'`) narrows a My Bar card in `fcPool` to a house section, and a menu deck's screen shows a section select (`fc-section`, heard on change, in `captureLiveInputs`). Since the consolidation the study view keeps no deck of its own: Flash cards, a section's Flash cards, My weak ones and a card's own Flash cards open the Flashcards tab's `menu`, `menu:{slug}`, `menu-weak` and `drink:{id}` decks, graded through `gradeCardKey` on the same keys. My weak ones is the `trouble` rule.
- **Drill this section** is a `mybar` round narrowed by `state.quiz.section` in `buildRound` (wrong answers still from the whole list), cleared when another round starts; a section with fewer than four drinks that make a card offers the whole menu and says why. Both drill buttons open the round under Practise (their words said Quizzes until 18 October 2026).
- **The checks**: check-import.mjs holds the study view as the default with a house (23 rows in the house's order, eight sections), Edit the menu and the card's Edit opening today's list and Build pane, the Classic Sazerac card (the canon link, no canon quantity, the upsells as buttons, $13 once, Bitters and Rinse, the eyebrow, no checked box), Catalina Island's Table link on `/ledger/` and none off it, the canon on nine or more drinks and producers on four or more, `#drink=` and the routes, the deck (house drinks only, the section scope, Got it after Flip, the record, the weak deck), the input ids in `captureLiveInputs`, and the no-OOT chain.

- **Open disclosures ride with the card** (the producer walk-through, 10 October 2026): `study.kept = { card, open }` holds the card's open producer profiles (`p:<component id>`), components (`c:<component id>`) and the Library's story (`story`, its `data-keep`), read from the `toggle` event that `houseStudyAfterRender` hears in the view's capture phase (`hsKeepKeyOf`, `hsKeepOpen`) and drawn open by `hsOpenAttr`. A plain `<details>` forgot on every paint, so Back from the library's entry, Flash these producers or All producers closed the profile while the router put the old scroll back over a page some 2,400 px shorter. A card opened afresh (`study.jump === 'card'`) starts with none open. check-import holds it.
- **Who makes it and the library**: `hsLibraryProducer` matches a producer's who (else its component's name) to the general library on folded words, never by a map: a name's forms (the whole, and each part of a bracket or a slash, four characters or more), a form as a run of words or, with two words or more, every word standing whole in any order ('Mattei Cap Corse' in 'L.N. Mattei, makers of Cap Corse Mattei'), and a one-word form never behind a capitalised word of the same name unless that word opens the text (the Hennessy of 'Moët Hennessy' is the group's). The who card says a founded phrase as its own sentence (`hsFoundedSentence`, the engine's `foundedSentence`). check-import holds both, and that no drink card of the shipped pack and nothing the Producers tab shows (every primer and entry opened) carries an em dash.

## What a drink is made of (5 October 2026)

The House carries components (ingredients, techniques, stories, one card each, shared by every item) and each item's comparisons (WorldTable CLAUDE.md, "The components and the comparisons"). On the study card, after the build: **What it's made of** (`hsMadeOfHTML`, the kinds as eyebrows, each component a closed `hs-more` disclosure with its say, explanation, card and videos, then Flash these components, `hs-comp-cards`) and **Compare with** (`hsCompareHTML`: a Ledger cocktail opens `#/library/<slug>` here, a Table recipe or technique and a Codex door are links into their rooms through `hsRoomLink` on the suite's path, a classic is words). The Flashcards tab gains the decks `components`, `components:{kind}` and `item-components:{id}` (`componentCards` in ui-nav.js, `FC_MODES` row `component`, cards graded under `Components · {front}`, a key the orphan sweep never touches); `item-components` deals in the card's order (`DECK_BASE.ordered`). The engine's door puts `buildFlashcards` on `houseLib` itself, not under `drills`: both `menuWordCards` and `componentCards` read either location. The menu word deck was repaired on 15 October 2026; its existing `Words · {front}` progress keys remain unchanged. check-import holds the card, the order and the decks over the pack with components put on the Classic Sazerac.

## The Bar Compass (15 October 2026)

`js/data-bar-compass.js` is an authored teaching collection; `js/ui-bar-compass.js`
renders it at `#/menu/compass`, a drink at `#/menu/compass/<house-id>`, and an
unscored workshop at `#/menu/compass/workshop/<id>`. Today's study and My restaurant
both offer a direct entry. The 32 profiles cover 26 alcoholic cocktails, two
temperance drinks and four coffee or juice refreshments. Nine are the existing fall
cocktails, linked to their ingredient studies rather than duplicated as new drinks.
Family assignments explain a structural interpretation; missing house measures,
methods, glasses and garnishes stay missing. Every comparison explains both a
connection and a difference. Availability and historical menu evidence stay distinct.

Each profile has four recall prompts, keyed `Bar Compass · <house-id>/<recall-id>`.
Keep those IDs stable when editing prose. The `compass` flashcard mode uses the
existing scheduler, card records and backups, outside the academic level pools.
`compass:today` deals ten prompts, spreading them across drinks and moving prompts
already answered today behind the others. `compass:all`, `compass:again`,
`compass:item:<id>` and `compass:family:<id>` offer explicit scopes. Blind fronts
show no teaching pictures or answers; grading requires a flip. Reading or opening
an unscored workshop never writes study progress.

Current-house links require an exact saved ID and name. The authored guide never
overwrites personal menu edits, and it identifies itself as a reviewed snapshot.
Library links require an exact canon name. Source URLs accept HTTPS; an uploaded
sheet without a public URL remains a provenance note. New assets belong in both
index.html and the worker shell. Run `node tools/check-bar-compass.mjs` and
`node tools/check-bar-compass-browser.mjs`; the latter accepts `LEDGER_URL` for
the published preview. The existing navigation and import gates remain required.

## Dev gotchas (hard-won)

- **Stale caches**: `?nosw` in the URL skips SW registration. The SW precaches with
  `cache:'reload'` requests so it never snapshots the browser's stale HTTP cache.
- **bfcache**: navigating to an already-visited URL can restore the old JS heap without
  re-executing scripts. When testing, use a unique query string (`?fresh=anything`).
- **Progress data**: localStorage key `bartenders-ledger-v1`. Never rename fields
  (`cards{r,w,ef,ivl,reps,due,last}`, `quizzes`, `practice`, `tastings`, `vidPrefs`, `shelf`, `bar`, `eightySix`, `eightySixAt`, `pours`, `bottles`, `spills`, `openBottles`, `streakData`, `qa{r,w,last}` per bank question key, `levels` per level `[{ts,total,miss}]`).
  **Every new progress field needs a named clause in `dataImport`'s merge** — unnamed
  incoming stores are silently ignored, which is right for prefs and wrong for records.
  All changes must be additive; `srsMigrate` is idempotent and runs at boot.
- **The Menu tab is called Menu; its records still say `My Bar`.** `cardKey()` is
  `src + ' · ' + name` and `src` comes from `DECK_SOURCES`, so the literal
  `'My Bar'` is a PRIMARY KEY baked into every SRS record and every backup ever
  exported, as well as a filter value in six engines. `srcLabel()` in `ui-study.js`
  is the join: route it through every site that PRINTS a source, leave the literal
  at every site that COMPARES one. Renaming the key would strand every record or
  blind the orphan sweep in `dataImport`, and both failures are silent.
  `TAB_WAS` in `ui-new.js` heals old `#/mybar/<slug>` links.
- **The importer never invents a quantity.** A menu prints ingredients and,
  sometimes, measures. An ounce invented anywhere in `js/menu-drinks.js` reaches
  `lineOz`, and from there `balanceOf`, `estimateABV`, the batch sheet and the
  pour-cost sheet, so a bartender is shown a printed percentage that came from
  nowhere. `tools/check-import.mjs` runs the REAL `lineOz` over every produced
  spec line and asserts every measure it finds is a substring of the raw line
  the row came from, and that `3/4 oz lime` is one part reading 0.75 and never
  a part reading `4 oz` (the desk masks the fraction slash before it splits;
  `MD_LIST_SEP` in menu-drinks.js is the same separator set with the same
  mask). The book's measures are offered as an explicit one-tap fill and never
  applied in bulk. Blank is a true answer; a guess is not.
- **Drafts.** `saveBarRecord(f, id, { allowEmptySpec: true })` is the importer's
  licence and nobody else's: a row the menu printed as a name and nothing else
  is filed with `draft: true`, shown on the list as "needs a spec", and skipped
  by the stock report (`pourSources`, the Stock view's pool, `menuStatus`) and
  by `missingFor`, which fails closed on a draft with a `?` sentinel. It is
  dealt by no flashcard deck (`fcPool`), no Menu quiz round, no mixed-round
  menu question, no rail (`railDeal` always required a spec) and no Tonight's
  Session (`sessionCardPool` is the one seam under `sessionDeckParts`, the
  empty-deck fallback in `startSession` and the dashboard's count; the venue's
  list deals FIRST in that ladder, so an unfiltered pool made the draft the
  first new card every night), and
  `menuCardCount()` is the count behind every promise of a card, including
  the four-drink floor on the Menu round: four names with no spec would open
  a round of nothing. The cost and taste panes need no guard, because
  `unmeasuredReason` and `menuBalanceWords` already answer an empty spec in
  words. Giving it a line clears the flag, because the flag is derived from
  the spec at save.
  `normalizeBarRecords` runs at boot and on the backup import, in BOTH its
  branches (the merge's menu clause runs the backup's list through it before
  any record is pushed or replaces one; the replace branch runs it right after
  `progress = p`), so a spec-less record from any source is a draft rather than
  a false "ready to pour" from "Merged." onwards and not only from the next
  reload. `saveBarRecord` does not call it: it derives `draft` itself from the
  spec it files.
- **Her marks.** `rec.maitre` is the Maître d's block (`guest`, `say`, `why`,
  `pairs`, `origin`, `method`, `glass`, `garnish`, `ingredientsNamed`, each
  `{ value, by:'maitre'|'person', ts, model? }`, plus `kept[]`). A mark is
  hers until `by === 'person'` (Keep and Edit both set it); an unkept mark
  reaches no drill, no rail, no deck, and no plain record field. `saveBarRecord`
  and `normalizeBarRecord` carry it; the backup import's menu clause merges it
  through `mergeMaitre` (newer record's block, `kept` unioned on `ts|q`). There
  is no allergen field in the block and never will be.
  The drink's Build pane is where a person decides, with Keep, Edit and
  Discard on every mark (`data-f` names the field, `guest` when absent):
  `menuGuestHTML` for the guest line, which has no plain field, so Keep and
  Edit set `by:'person'` on the MARK; `menuFieldMarksHTML` for `method`,
  `glass` and `garnish`, which have one each, so Keep writes the value INTO
  the plain field through `keepMaitreField` → `saveBarRecord` and drops the
  mark (a draft keeps the importer's licence there, because Keep changes no
  spec). `saveBarRecord` takes the form's block whenever the form CARRIES one,
  even an empty one; only a form with no `maitre` key keeps the record's,
  or the last mark kept off would come straight back.
- **The desk inbox merges by kind and name, never by id.** So "It is a dish"
  on the shared origin cannot be a write of the re-kinded row (another kind is
  another key, and the cocktail row would stay beside it, re-offered to the
  bar and shown to the World Table twice). `importReKindInbox` rebuilds the
  slot instead: the row goes by id, the re-kinded one comes in, `taken` stays,
  `clear` then `write`; only while the slot's `source.hash` is this list's,
  else the row rides the download and the block says so.
- **Refusals on the Menu Desk are said once.** `importErr` sets `i.err` and
  calls `say()`; the shown div carries no `role=alert`, because `render()`
  re-inserts it on every act and an inserted alert is announced again each
  time. The never-twice panel and the desk file's size notice follow the same
  rule; only `#imp-busy` keeps `role=status`, since its text changes ARE the
  announcement.
- **`tools/check-import.mjs` is the third gate**: the World Table's own
  `menu-parse` and `menu-link` suites ported from vitest to `node:test` and
  pointed at the SHIPPED files through `vm`, plus the cocktail cases written
  here and the desk cases over the three fixtures in `tools/fixtures/` (copied
  from `WorldTable/src/lib/desk/fixtures`, never edited here: the round trip
  `readMenu` → `menuDrinkFromDeskItem` → `saveBarRecord`, the raw-substring
  measure rule, the price guard, drafts in every deck including Tonight's
  Session and the backup import's two branches, `mergeMaitre`,
  `keepMaitreField`, the re-kind rebuild of a Map-backed shared inbox by id,
  and the never-twice answer said once through `say()`). The food fixtures
  are kept verbatim on purpose: they exercise the same code path and rewriting
  them as cocktails would drop coverage while looking like work.
- **Live inputs**: `render()` rebuilds `#view`, eating anything typed into an input.
  `captureLiveInputs()` in app.js grabs the known live fields into state before every
  delegated-handler render — add any NEW live input's id to that list when you mint one.
  Her marks under Edit are two ids into one slot (`mb-guest` for the guest line's
  textarea, `mb-hers` for a field mark's input, both into `state.menu.lines.text`),
  and one is open at a time, keyed on `state.menu.lines.f`. TRAP: `captureLiveInputs`
  runs AFTER the act branches, so an act that USES a live input's text (`lines-keep`,
  like `imp-read` before it) reads the box itself at the top of its branch; read from
  state alone, Keep after Edit filed her original words and threw the person's away.
- **Wing sync**: the OutsideOfTime wing (`OutsideOfTime/ledger/`) diverges deliberately
  (OOT.profiles `KEY()` in engine/app, the dash-free wording, nobody named: the pillars by
  their sources and five renamed questions, a note and a prep sheet, whose level keys
  `KEY_ALIAS` in tools/levels/lib.mjs maps to this repo's). Every level file (data-levels,
  levels, the tools) is identical in both trees; ui-levels.js differs only in the record's
  words. Sync = three-way `git merge-file -p wing base new` per file with base = the
  last synced upstream commit (currently `d0175e6`); lineage-check both inheritances;
  bump wing `?v=`/CACHE past the WING's own numbers (wing CACHE uses the oot-ledger- prefix, not ledger-).
- **Shared helpers with mirror rules**: `specUnits()` in engine.js splits 'oz each:'
  lines — balanceOf and estimateABV both read through it; `strengthBand()` in
  engine.js is the one served-ABV scale (the Tools panel and the Dealer's Choice
  quiz both use it — never fork a second scale).
- **Adding drinks**: LORE is keyed by exact `name`. Router slugs come from `slugify(name)`.
- **`node tools/check-options.mjs`** is the fourth gate: does option LENGTH give the answer away?
  Gates pick-longest at 27% (chance is 25%) and unique-longest keys at 25. Repaired 2026-09-12 from
  37.4% / 58 keys to 15.9% / 20. **Both mirror scores are printed for a reason**: forcing a
  distractor to beat the key on every flagged question took pick-longest to 5.7% and handed
  avoid-the-longest 30%, which is the same tell inverted. The walk-back rule: a key only one or two
  characters longer than its longest distractor was never a cue a human could use, so those
  repairs were reverted. Judge the bank on the WORST of the three strategies, not on the gated one.
- **Quiz questions** carry an optional `topic` (`service` | `ontap` | `wine` | `craft`). `beerwine`
  retired when beer got its own tab; `MODE_WAS` in ui-study.js maps it to `wine` at the one place a
  persisted mode is read, which is a history label and never a round builder. Four sites know the
  topic keys and must change together: `topicOf`, `knowledgeByTopic`, the hardcoded array in
  `spreadKnowledge`, and `QUIZ_MODES`. Miss the third and a dead topic silently deals the WHOLE
  bank, because `knowledgeByTopic` ends `return pool.length ? pool : KNOWLEDGE`. Legacy entries
  have none: `topicOf()` sends anything starting "SCENARIO —" to `service`, everything else to `craft`.
  `buildRound(mode)` shuffles options — never pass `k.options` through unshuffled, since most
  authored entries put the answer in slot 2.
- **Drills**: a `hidden:true` DRILLS entry (e.g. `rail`) charts on the dashboard but is skipped by the
  drills list — that's how the Ticket Rail lives in its own view. `pick:N` makes the drill deal its own subjects.
- **Streak**: `progress.streakData = {last, n, hands, lastHands}`. A night counts on cards+quiz;
  only a logged physical drill increments `hands`. Breaking the streak resets both.

## Shared day and night service

`js/oot-service.js` is an exact copy of the canonical
`WorldTable/static/service/oot-service.js`. Update the canonical file first;
do not fork the controller in this wing. It reads the device preference
`oot.service.v1`, applies `html[data-service="day"|"night"]`, and exposes
`OOT.service.get/set/subscribe`. `css/service-day.css` owns this wing's day
palette and exceptions for filled controls, art headers and status text.
It is screen-only; wine/ingredient illustrations and printed recipes keep
their colours. Both files belong in the worker shell cache.

The Ledger's level picker restores focus to its surviving scope button
after a choice, Show all/one, or Escape. Keep the scope options' associated
group and run `node tools/check-nav.mjs` after changing that flow.

## Icons

The decorative glass symbol illustrates only the first vessel named in a
printed glass field. `glassIconKey` in `js/ui-new.js` keeps Irish coffee, Nick
and Nora, tiki, copper, punch and demitasse shapes distinct. Unknown or blank
fields draw no glass; never infer a house's glass or garnish from a classic.

`icons/icon.svg` is the master. Regenerate PNGs with `@resvg/resvg-js`
(see git-less scratch script pattern: render at 512/192/180 + maskable at 80% on felt).

## Reviewed teaching pictures

`js/data-teaching-images.js` is the reviewed registry, populated only after
artwork is approved. Each stable key holds `{src,width,height,alt,caption}`;
optional `thumb` holds `{src,width,height}` with exactly the same aspect ratio.
Optional `labels` is the numbered HTML key; `notes`, when present, has exactly
one plain-text reading cue per label. Neither field accepts markup.
The first glass-shapes reference
has nine vessel names only and explicitly asks the reader to confirm each
drink's glass with the bar; it makes no house drink-to-glass assignments.
Only versioned WebPs in `img/brennans/`, `img/cards/` and `img/plates/` qualify.
Use `LedgerTeaching.figure(id)` at the relevant reading surface or revealed
answer. An absent entry returns no markup. Do not expose answer pictures on a
blind flashcard front. Captions and alt text describe the actual reviewed art,
with any provisional classic glass clearly distinguished from house practice.
`LedgerTeaching.disclosure(id,title)` loads the picture only when opened. It is
used at the foot of the menu list and within Library's Glassware reference;
individual house cards remain unchanged.
The three craft sheets live in `img/plates/`: `garnish-citrus-v1.webp` (eight
cuts), `ice-v1.webp` (four forms), and `bar-tools-v1.webp` (ten tools), each
with a same-frame `.thumb.webp`. Notes has a routed `#/notes/garnish` panel
beside Technique Plates. Mechanics offers tools at the head and ice beside
its Ice row, so Barback's Technique and Method reading reaches both. The
matching prep sheets and Behind the Stick also offer these references.
Only actual named citrus cuts in a ticket's kept garnish field earn a link;
blind tickets and unspecified house garnishes do not. `LedgerTeaching.lesson`
draws an image and its readable key only in an explicitly opened panel.
The general guidance neither assigns house garnishes nor fixes jigger/spoon
capacities. Ice size alone does not promise a dilution rate. The old muddler
engraving now has a blunt flat working face, consistent with the new tools key.

Primary review references (4 October 2026): Diageo Bar Academy's
[Essential Bar Skills: Garnish](https://www.diageobaracademy.com/en-us/home/bartender-skills-and-techniques/essential-bar-skills-garnish)
for crosswise wheels, lengthwise wedges and peel twists; Cocktail Kingdom's
[equipment catalogue](https://cocktailkingdom.com/products/ultimate-kit-stainless-steel)
for tool identities; and Dave Arnold's
[original crushed/whole ice experiment](https://cookingissues.com/2009/12/03/cocktail-science-does-crushed-ice-dilute-more/)
for the distinction between surface meltwater and size alone. The latter
supports the narrowed Ice notes, not a universal promise for every method.

An opened reference offers an in-app modal viewer with its live numbered key,
notes, review context and sources. The raw-image new-tab link remains a fallback.
`LedgerTeaching.isViewerOpen()` guards app shortcuts; native dialog inertness,
Tab containment, Escape and close restore focus without grading the underlying
card. Offline status is based on validated cache readback, not on image load.
Closing and reopening retries an illustration only after both size choices fail;
successful images stay in place and unopened references request nothing.

`js/teaching-images.js` is loaded by both the page and the worker. Requested,
validated images use `ledgerart-v1-<encoded installation directory>`, separate
from shell updates and the other rooms. Limits are 512 KiB per image, 64 saved
images and 16 MiB overall, with oldest entries evicted first. No collection is
downloaded automatically. Finished images loaded before the first worker claim
are warmed through that installation's worker; unseen lazy images stay unseen.
Failed downloads retain the readable lesson and can be retried by reopening.
`LedgerTeaching.forget()` removes only this installation's optional art cache.
Unknown paths in those three teaching namespaces are network-only. Saved bodies
are revalidated before use. Worker registration uses `updateViaCache: 'none'`
so imported registry/helper scripts revalidate with each worker update.

Never overwrite a published image. A correction uses a new `-vN.webp` path and
registry entry. Keep pictures out of shell `ASSETS`; the two registry/helper
scripts are shell assets. Run `node tools/check-art.mjs`, the wiring/home/nav
gates, and phone/offline browser QA after art integration. `tools/load-wing.mjs`
supplies the browser URL primitive so existing engine gates load this layer.
The current masthead remains the original picture, with a 768 by 512 WebP
variant selected below 640px. Regenerate that size from the original without
changing its composition. The public sync tool accepts new web images under
`img/`; verify all four method sequences arrive with their data module.

## Methods of service

`js/data-method-studies.js` holds four unscored method studies. The renderer in
`js/ui-method-studies.js` uses the existing Notes routes: `#/notes/studies` and
`#/notes/studies/{id}`. Library and My restaurant open the collection; exact house
and component IDs connect relevant study cards and revealed flashcard answers.
The original `img/studies/*-v1.svg` sequences are small shell-cached diagrams,
with live A/B/C steps, recall, guest language, sources and house checkpoints.
`tools/make-method-art.mjs` records their original construction. New editions
must use new image paths. They are general methods, never a measured house build.

Keep references off blind fronts. Build, cloze and service modes show optional
studies only after checking; inline disclosures never grade or change a card.
`methodStudyOwnsKey` protects native disclosure and link keyboard behaviour.
Run `check-method-studies.mjs`, `check-art-viewer.mjs` and the isolated browser
check `check-method-studies-browser.mjs` alongside the existing gates. The browser
check accepts `LEDGER_PREVIEW_URL`, `LEDGER_PLAYWRIGHT` and `LEDGER_QA_OUTPUT`.
The legacy foam drill retains its old units and history, explicitly separated
from current service-quality observations; do not reinterpret its stored seconds.

## Fall 2026 menu study

`#/menu/fall` opens the curated food and cocktail collection; `#/menu/fall/{id}`
opens a reading card. My restaurant, Menu, search and Today's study provide
doors. Ledger starts on Cocktails; Food remains one tap away. The existing
service palette applies to both collections and all four reading panels.

The canonical content is `WorldTable/src/lib/data/fall-menu-2026.json`.
Run that repo's `node tools/port-fall-menu.mjs` to generate Ledger's
`js/data-fall-menu.js`, or add `--check` to verify parity. Edit the canonical
file, never its generated copy. The collection includes the eight supplied
dishes, nine unmeasured cocktails, source links, pronunciation where useful,
ingredient notes, origins, service checks and seven recall prompts per item.
House ingredients come from the uploaded sheets; general research does not
establish a Brennan's recipe. Preserve unresolved dietary terms and the
distinction between sheet notes and actual service clearance.

`js/ui-fall-menu.js` adapts the collection to the existing Flashcards machine.
Its keys are `Fall 2026 · {itemId}/{drillId}`: keep IDs stable when editing
wording. Reading never writes personal House, My Bar, stock or kept notes, and
the collection never enters measured builds or `allDrinks()`. Grading writes
only the existing flashcard record. Sources and full-card links appear after
Flip. Opening a full card retains the revealed question for Back, including
when the same reading card originally launched practice.

Decks are `fall`, `fall:food` (also `fall:dish`), `fall:cocktail`,
`fall:tableside`, `fall:again`, `fall:today` and `fall:item:{id}`.
Today's separate fall door deals ten prompts: last missed first, unseen next,
then oldest learned. New questions are interleaved across dishes and cocktails.
The ordinary Due today pool and count stay unchanged. No new storage format or
import approval mark is created. The data and renderer are shell cached.

Run `tools/check-fall-menu.mjs` and `tools/check-fall-menu-browser.mjs` alongside
the existing home, nav, import and engine gates. The browser gate accepts
`LEDGER_PLAYWRIGHT`, `LEDGER_PREVIEW_URL` and `LEDGER_QA_OUTPUT`; it uses an
isolated profile and checks cold routes, reading, recall, Back, keyboard
ownership, 320/390/1120 layouts, both service palettes and offline reload.

### Fall teaching artwork

`js/data-fall-menu-art.js` is generated from World Table's reviewed fall art
catalogue. The page and worker load it before `teaching-images.js`, which adapts
its 17 entries to the existing exact-path optional artwork registry. Each has
one full image and a smaller thumbnail under `img/fall-2026/`. New editions
need new versioned paths. Keep every file under the registry's 512 KB limit;
the shared 64-entry and 16 MB bounds still accommodate the complete catalogue.
Images are never shell precached. List cards request only lazy thumbnails;
reading cards show the plate with its caption and three to five teaching cues.

Recall fronts contain no picture, image URL, cue or reference. Revealed answers
offer a closed disclosure that requests artwork only after opening. Enlarging,
saving, reading and returning never grade a card or alter personal records.
`fallOwnsKey` protects the disclosure's keyboard controls and the shared native
dialog isolates its own shortcuts. The guide describes illustrative ingredients,
not confirmed plating, garnishes, glassware, quantities or house techniques.
Run `tools/check-fall-art.mjs` and `tools/check-fall-art-browser.mjs` alongside
the existing artwork, fall menu and navigation gates.

## Brennan's, the house tab (18 October 2026)

The owner asked for the treatment the World Table (17 October) and the Sommelier's Codex (18 October) had: the house as its own tab, the drink list filed under the house's own headings in the order the menus print them, starting with the cocktail list a guest is handed, every drink card opening on its ten, twenty and forty-five second lines, and Practise holding the decks, the quizzes and the drills. The session plan's section "NOW (18 Oct 2026)" is the specification. What a maintainer needs:

- **The bar** reads Home · Brennan’s · Practise · Library and the quiet More (`NAV_CLUSTERS` keys `home`, `brennans`, `practise`, `library`, `more`, js/ui-new.js). The second word is the house's name (`houseTabWord`: the current house's `name`, read at every draw and escaped; the literal `Brennan’s`, the shipped pack's own name, before a house loads or with no engine). It owns `menu`, so every `#/menu` address (the list, a card, a section, The Bar Compass, Fall 2026, Coffee and tea, The stock, Add drinks) lights it. Practise owns `flashcards`, `quiz`, `practice` and `riffs`, and lights while a level test is sat (`clusterOf`); the due pill rides on it. Home keeps `home` and `level`. The phone bar needed no new rule: measured in Chromium at .65rem with its letter spacing, the columns are 72.4 wide at 375 and 75.4 at 390, Brennan’s is 64.4 at most and Practise with a two figure pill 65.4, so the five words sit in one row 50 tall with 3 to 7 px to spare (the figures are in css/house.css's comment).
- **The taps** (`navTab`, js/app.js): the house's word lands on the list with nothing open (the card, the section, the search, the editor, the deck, the jump, `state.menu.open`, the sub-view and `NAV_WANT_SEC` cleared); Practise lands on the Practise root (stage `pick`, its scope reset). From a card or a sub-view the tap is the page (the router takes the card's entry back when the page is beneath it, else it pushes); on the page it only scrolls and writes no entry. Keys 1 to 5 follow the words.
- **The addresses**: `#/menu` and every `#/menu…` address are unchanged. The Practise root prints `#/practise` (or `#/practise/all`), key `practise`; `#/practise/<anything>` and `#/flashcards[/all]` read as it. Decks and cards keep `#/flashcards/{deck}[/card]`; the Quizzes page keeps `#/quiz` with its h2 and rows. The parents (`parentTab`, `applyParent`): the house's page is a tab root whose parent is Home (it was the level page); a card climbs to the list; a section chosen (a cold `#/menu/section/{slug}`) climbs to the whole list, then Home; a sub-view to the list; the Quizzes page to the Practise root; a round to the Quizzes page; the level test to the Quizzes page as before.
- **The page** (`hsListHTML`, js/house-study.js): the house's name as its h2 and the header as before, then a jump row (`nav.hs-jumps[aria-label="On this page"]` of `button.chip.hs-chip[data-act="hs-jump"]`, 44 px, wrapping): The cocktail list (the first section), Eye openers and coffee (Classic Eye Openers), Bubbles (Bubbles at {house}), After dinner (Dessert Cocktails), The Roost Bar (Luxury Roost Bar Cocktails), then Fall 2026, The Bar Compass, Coffee and tea, Producers and Videos where the page draws them. The map (`HS_JUMP_SECTIONS`) is keyed by the menus' headings with `{house}` filled from the house's own name, so house-study.js carries no house name of its own; any other house gets one button per section under the section's own name. A jump (`hsJump`) scrolls its heading clear of the sticky Back and search bar and focuses it, with no address, no history and no render; a button whose section a search or a chosen section takes off the page is hidden (`hsJumpsSync`, after every keystroke and paint). Each section is `section.panel.hs-sec#hs-s-{slug}` with its `h3.hs-sec-name` "Section · n" and its Flash cards as before, in the pack's order, which is now the menus': Billboard Songs from 1946, Temperance, 1946, Sazerac Selections, Classic Eye Openers, Coffee, Cold Pressed Juices, Bubbles at Brennan's, Dessert Cocktails, Coffee Cocktails, Luxury Roost Bar Cocktails (filed in the pack by the WorldTable builder's `house` `cocktailOrder`). After the rows come the doors (`hsDoorsHTML`, each under an `h3.hs-h3` a jump lands on): the Fall 2026, Bar Compass and Coffee and tea doors (`fallMenuDoorHTML`, `barCompassDoorHTML` and `brewDoorHTML`, called and never copied) and The producers (`data-act="lv-producers"`, with its count line), then the house's lists and videos as before.
- **The level page**: My restaurant keeps the house line, the desk's line, the count, the Fall 2026 and Bar Compass doors, the section chips, the method studies' door and The Menu Desk; its Study the menu rows (Study the whole menu, Flashcards for the menu, Drill the menu, The producers) became one lead door, `data-act="lv-menu"`, named by the house ("The drinks as the house prints them, the cards, the producers, the Fall 2026 drinks and the Bar Compass."). Today's study is unchanged (its eight rows, pinned by check-home).
- **The card** (`hsCardHTML`): Say it, then `section.hs-lines` (a visually hidden h3 The lines, `#hs-lines-h`) holding In ten seconds (`p.hs-ten`, 18px, the brass rule), In twenty seconds (`p.hs-line.hs-twenty`) and In forty-five seconds (`p.hs-line.hs-fortyfive`, the house reading face at 20px, the size the ten had, under the same rule), all open with no button; then the guest line where it differs from the twenty; then Offer next; then About it and the rest unchanged. `st.l20`, `st.l45` and the two Hide words went; the `hs-toggle` act is kept inert (it returns false and draws nothing), so an event from an old page does nothing. The flash card back and Say it back are untouched, and the drill buttons dropped "(Quizzes)" from their words.
- **Practise** (`fcPickHTML`, js/ui-nav.js, its h2 Practise): Due today, Quick quiz (the Quizzes page's round, one push, Back returns here), My restaurant (the house's decks, then Drills on the menu: Drill the menu, Pair the menu, Say it back, Guest at the table, The Ticket Rail; then the Fall 2026 and The Bar Compass rows, unchanged, and since its page the Coffee and tea rows), the level's decks and books with one row to The {Level} rounds (`quiz-root`: the Quizzes page at Practise's own scope), What it's made of, Words, Reference cards, Hands on, and the level's test last. The rows the Quizzes page shares are one function each (`quickQuizHTML`, `houseDrillRows`, `handsOnRows`, `levelTestHTML`), and the Quizzes page draws the same markup it did before.
- **What stayed where**: the Fall 2026 and Bar Compass files are untouched and their doors stand where their gates assert them (the rows on the level page, Today's study, the Practise root's rows, the menu's sub-nav The menu, The Bar Compass, Fall 2026, The stock, Add drinks). The Producers tab stays in the Library with the house's bar as its top group; the page reaches it by its door. Every record, deck id, card key and old address held: no screen was added and nothing was re-keyed.
- **The gates**: check.mjs pins the five words and their keys. check-nav pins the words, the keys and what each owns, the lit word screen by screen, the bar as drawn, the house's word read from a renamed house on the bar and on the lead door, the Practise addresses round trip, the chain Home, a level, Practise, a deck and its card and the four Backs down, the Quizzes page one push under Practise, a cold `#/quiz` walking up Practise then Home, `#/menu`'s first Back Home, the house's word from a card, from The Bar Compass and on its own page, a jump writing no entry, the cold card and section chains, the producers door on the page, Coffee and tea's lit word, round trips, screens and Back chains, and sixteen mutations. check-home pins the level page's one lead door and the Practise root's order with the test last. check-import pins every drink card's three lines open and in order with no toggle, the jump row and its targets (a renamed house and another house's sections included), the section heads in the menus' order with their ids, the Sazerac Selections deck, the producers door on the page, the hooks, and the PEOPLE rule over every drink's lines and guest line.

## Coffee and tea, the house's page (18 October 2026)

The owner asked for every coffee and tea a guest may ask for under the house's tab, each with a full description, how to make it and a video, the house's own coffees first, with a deck and a quiz on Practise kept apart from level progress. It is a sub-view of the house's page: the index at `#/menu/brew`, an entry at `#/menu/brew/<id>` (`#/menu/view/brew` reads as the index and an unknown id falls to it), reached from the menu's sub-nav after Fall 2026, the door and the jump button between The Bar Compass and the producers, the Practise rows after The Bar Compass, and search.

- **The namespace** is `brew` throughout, so nothing meets the Library's Coffee & Tea shelf (the tab `coffee`, `cof*`, the deck `coffee`, the src `Coffee`): functions `brew*`, acts `brew-*`, `state.brew = { item, q, group }`, `state.menu.view = 'brew'`, CSS `.brew-*`, the input `brew-q` (in `captureLiveInputs`), the door `hs-brew-h` (`HS_WORDS.brewH`), the decks `brew`, `brew:again`, `brew:coffee`, `brew:tea` and `brew:group:<group>`, the flashcard mode `brew` right after `fall`, the quiz mode `brew` (`QUIZ_LABELS.brew`), and the cards `src: 'Brew Guide'` keyed `Brew Guide · <id>/make`. On screen it is "Coffee and tea". Keep the ids and the keys: they are frozen.
- **The files**: `js/data-brew.js` (`BREW_GUIDE`: the groups, the house's ids and the tea ask, the asks, the reviewed companies and the entries), `js/ui-brew.js` (function declarations only, on the Bar Compass and Fall 2026 pattern, every hook `typeof` guarded) and `css/brew.css` (the house tokens, no new colour, font or picture, every control 44px). The hooks: ui-menu.js (the sub-nav and its render line), ui-nav.js (cardByKey, deckDef, the Practise rows, studyHashOf, routeNow, navSync's reference reading, applyParent, navAct, applyNavRoute and its reset, the view allowlist), app.js (after render, key ownership, the grade before Flip refused, the menu view reset, captureLiveInputs), ui-study.js (cardKey, FC_MODES, the card face, the deck done names, QUIZ_LABELS, buildRound), ui-new.js (the search entries, and the trend line leaving `brew` rounds out) and house-study.js (the door).
- **The pipeline**, `tools/brew/`, is never shipped: `plan.json` (the 69 entries in twelve groups after At the house, each with its group, its kind, how the house serves it, its Library links, its World Table recipe, its search phrase and its Library film), `style.txt` (how an entry is written), `schema.mjs` (the one validator), `people.json`, `proper-nouns.json`, `companies.json`, then `fragments/`, `reviews/` and `videos/` (the evidence for every video found by search, with the checker's sign-off). `node tools/brew/build-brew.mjs` refuses a fragment that fails the schema or has no passing review, fills each ask id from the plan, puts the entries in plan order and escapes everything beyond ASCII; `--check` proves the file is what it writes, `--seed` builds the three seeds (espresso, cortado, black tea) and `--partial` builds what passes and lists the rest. Change a fragment and build; never edit `js/data-brew.js`.
- **What is the house's and what stays general**: every method is a general method, not the house build, and each entry says so once, in How to make it. The house's own six (the chicory coffee, the Congregation single origin, the Café Glacé, the Irish Coffee, the Espresso Martini and Ralph's Coffee) are read live from the current house by id and drawn in the order its menus print them: the section, the name, the printed price and the printed list, Open the house card, and the general entries that teach them. Nothing else about the house is stated: an entry that is not printed says so and names its lineup question, read live from the pack by its id (its own words only where the pack has none), and the tea note says no tea is printed. The data names no house and no person, and the house's name is read from the house at every draw, so neither ui-brew.js nor house-study.js writes it. A video is one external link under our own label: a person's channel ships with no title or channel, a company is named only from the reviewed list, Search for another video is always there, nothing is embedded and nothing asks YouTube on a render.
- **Kept apart**: the cards stay out of `allDrinks()`, Due today, the academic modes and the levels, and grading writes the card's own key and nothing else. A quiz round (ten entries round robin across the groups, one question each, every question carrying its card's key and no bank key) writes one Recent rounds row in mode `brew` and nothing to `progress.qa`, a level or a card; Study this card opens the entry and Back keeps the results.
- **The gates**: `node tools/check-brew.mjs` loads the shipped app from index.html (`LEDGER_JS` for another copy, `OOT_SHARED` for the House engine and the pack, `WORLDTABLE_SRC` for the recipe links) and holds the data (D1 the shape through the schema, D2 the counts pinned at freeze and `REQUIRED_IDS`, D3 the word caps, D4 the language and the stylesheet, D5 nobody named, D6 the videos, D7 every link resolving and every Library card but the faults linked, D8 the quiz and 2,000 rounds dealt, D9 the build's own output), the wiring (W1 the keys and `tools/brew/keys.v1.json`, W2 kept apart, W3 the addresses and Back, W4 the rendering, W5 the recall, W6 the quiz through the real click, W7 the doors) and the house (H1 the six in menu order, H2 the asks and the components resolving, H3 the live rows, the door and the house card); `--mutations` proves it can fail eight ways. A seed build (`BREW_SEED=1`, or fewer entries than the plan) skips only the counts and the coverage. At freeze the integrator pins the video count in the gate's `FROZEN` and writes `keys.v1.json`, and from then on no key may leave it. `node tools/check-brew-browser.mjs` (`LEDGER_URL` or `LEDGER_PREVIEW_URL`, `LEDGER_PLAYWRIGHT`) holds the cold addresses, the search, the chips, the Back chain, a practice run with a forged early grade refused, a quiz to one Recent rounds row with Study this card and Back, the keyboard, 320, 390 and 1120 in day and night (nothing wider than the screen, every control 44px, no dash and no glyph), no request to YouTube on any render, the house's rows and door, and a reload offline. check-nav holds the lit word, the round trips, the screen sweep, the Back chains and the house's word from the page; check-import's fit map knows the `brew` mode.
