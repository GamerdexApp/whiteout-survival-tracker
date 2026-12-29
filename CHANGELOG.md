# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.8.0] - 2026-12-29

### Added

- Formation Builder: a new page for Bear Trap and Crazy Joe, each with seven formations. Name each formation, pick an Infantry, Lancer and Marksman hero, and set the troop share of each type. The squad size is the Deployment Capacity from the Bonuses page plus the capacity of the picked heroes. Bear Trap also adds Cyrille's Ursa's Bane. A pet boost adds the Snow Ape and a gem boost adds 10% or 20%. In Bear Trap, formation 1 is the Rally Lead and formations 2 to 7 are joiners, and a joiner squad size limit caps the joiners. In Crazy Joe, formation 1 is the Rally and holds heroes only, and a Fill troops button spreads all Infantry evenly over formations 2 to 7, then the Lancers, then fills the rest with Marksmen, with an Undo. Each plan sets its troops as a percent of the squad or as a troop count, with a toggle. Crazy Joe starts with counts and Bear Trap starts with percents. Fill troops writes exact counts in the count mode. A troop check adds up what the seven formations need and shows what you have left or are short, counting troops from the lowest tier you choose
- Settings: an Export (WOS Nerds) tab downloads a file for the Import button of the Bear Hunt calculator. Pick the chief. A card lists what the file holds: the heroes you own with their star, tier and exclusive weapon level, All Troops Lethality and Attack, the highest troop tier of each type with the Fire Crystal level of its camp and the Cave Lion, Snow Ape, Saber-tooth Tiger and Frostscale Chameleon skills (a pet that is not unlocked writes 0), and the squad size. Pick a starter hero for each troop type, a minister buff and a Deployment Capacity boost item. The squad size is your Deployment Capacity plus the Troop Capacity that each starter gives at its level, and only the starters you pick are marked as starters in the file. One Hero Gear set per troop type adds its Lethality (Goggles and Boots) and the Expedition Attack milestones of its pieces to the gear stats of the file. The picks save on each chief, so the next export starts from them. The trap level buff and rosarion mode are not in the file

### Changed

- Settings: the squad size in the Bear Hunt export includes the Deployment Capacity of Cyrille's Ursa's Bane

### Fixed

- Pets: a pet at level 10, 20 and so on that is not advanced yet keeps the skill tier of the level before. Before, it used the next tier. This changes the Snow Ape squad capacity in the export and the Cave Hyena construction speed in the Buildings plan

## [0.7.0] - 2026-12-29

### Added

- Core Events: State of Power shows an Update scoring card when the chief still has counts saved on the old Chief Charm and Chief Gear score rows. The button exports those plans again from their saved plans on the same day, with the new material rows, and clears the counts typed on the old rows. Undo restores the earlier data. A chief with no old counts sees nothing and uses the material rows at once
- Wiki: the Wish Shop lists the Bunjee Tower and the Swimming Pool

### Changed

- Chief Gear and Chief Charms: State of Power now scores the materials used (Charm Guide, Charm Design, Charm Secrets, Lunar Amber, Design Plans, Polishing Solution and Hardened Alloy, which pays once for each 50) and not the score. Export to event, the points you can earn, the Plan overview and the wiki calculators use the new rows. The other events still score by score
- Chief Gear plan: the Do you have enough check counts conversions of spare Design Plans only once a piece of Chief Gear is Legendary or has a Legendary level as its goal. Before, it waited for server day 180. The Chief Charm check already waits for level 11
- Game data: the package is now 0.14.0

## [0.6.0] - 2026-12-25

### Added

- Wiki: a Wish Station page with the 16 Wishes (task, Fire Crystal level, when each opens and its rewards), the Wish Shop by section with costs in Wish Sigils and limits, the six Development Index reward tiers, and a Wish Sigils calculator that gives the minimum and maximum for each day and week from the Development Index and the Farm. A button loads the Development Index of your chief from its buildings, and a chief picker shows when there is more than one
- Heroes: Jordan, Nikola and Aisha, the Generation 18 heroes, with their stats, skills, exclusive weapons and shard sources. The unlocked hero generation goes up to 18 in the chief dialog and in backup files
- Daybreak Island: the Lumber Camp card shows its icon, and a Timbermill card sits between the Lumber Camp and the Tree of Life. It has the icon, an owned switch, the Life Essence per hour for each worker and the capacity
- Hero Gear: the piece cards in the Plan flyout are grouped by gear set. A set linked to a hero shows the hero name and the set name above its pieces, and the sets are ordered by hero name, with sets that have no hero last. Each group lists its pieces in the game order: Goggles, Gloves, Belt, Boots. The note about speed controls under the result is gone
- Heroes: the Do you have enough check in the Hero plan counts the Hero Shard Chests and the Hero Widget Chests of each generation, and the weapon puzzle pieces of each hero. A hero uses its own shards and pieces first. The chests of a generation are one stock for every planned hero of that generation, and each shard and widget chest counts as one. A weapon with levels in the plan gets its own row with the pieces you hold
- Troops: each tier on the Troops page shows its troop icon next to the tier name, and the icon is dimmed while the tier is locked
- Resources: the Pet tab of All items has an Any pet chest card. It shows the Taming Manuals, Energizing Potions and Strengthening Serums you would get if every Pet Advancement Materials Custom Chest you own were opened as that reward
- Resources: the Backpack section of Core Resources has a 100 pack for every resource, normal and Secured, so each of the eight rows runs from 100 to 1M. Before, only Coal and Iron had a 100 pack, and not in the Secured rows

### Changed

- Game data: the package is now 0.13.0
- Overview: the planner shortages for Meat, Wood, Coal and Iron count the loose stock, the packs, the Secured packs and the Custom Resource chests, the same as the plan checks on every other page. Before, they counted only the loose stock
- Core Events: the King of Icefield days no longer show the day note, such as the Chief Charm score list on day 1
- Core Events: the King of Icefield Event log and history have no alliance rank, since the event scores players alone, and its days no longer show the plan line under the day name
- Core Events: the SvS Total Points card counts days 1 to 5 only, and the Battle Phase stays in its own line below it
- Experts: when the held affinity points or skill EXP pay for more than one level, the Enough line shows the range, such as levels 91 to 94, up to the highest level they cover
- Experts: the line under the toolbar no longer repeats the level 10 rule, that every change saves at once, or the count of locked experts
- Chief Gear: the Plan stock check counts spare Design Plans toward Lunar Amber first, then Polishing Solution, then Hardened Alloy once the converter is unlocked, each within its weekly limit
- Chief Gear: the Plan button sits at the far right of the tab row on desktop, and stays full width under the tabs on mobile
- Chief Gear: the Chief Gear and Chief Charms tabs no longer show the lines about saving at once and about goals being read only, and the Plan flyout no longer repeats that goals are set there
- Resources: the subtitle of the Core Resources tab no longer shows the chief name, and the All items line no longer repeats that every change saves at once
- Buildings: the Chief order note in the Plan flyout states what Double Time adds and when it counts, and the percent and the minutes come from the data package
- Resources: on the All items tab, a Speedups card shows its minutes after the days and hours, such as "-> 100,000 min", and no longer lists each speedup below. A Resources card puts Loose, Packs and Secured packs on separate rows. The Affinity card no longer lists the gifts
- CDN usage: game images, landing screenshots and the app icon are cached in the browser for 30 days, so returning visitors no longer ask the CDN for every image on each page view
- CDN usage: wiki record pages and history entry pages are generated once per address and then served from the CDN instead of running a function on every request
- Images: icons, expert portraits and Tundra Album pieces load lazily and decode asynchronously, so images outside the screen are not fetched at page load

## [0.5.0] - 2026-12-15

### Added

- Skins: 13 new City Skins from the data package, each with its icon and a 2% Troops Attack bonus. The Avatar Frame, Name Card and Nameplate names no longer repeat their type
- Experts: Justus is on the Experts page with his affinity, skills and Talent, and his affinity counts on the Bonuses page like the other experts. The package has no power values for him yet, so his card shows Power Unknown, the power tiles say how many experts are left out, the Experts plan shows his power gain as Unknown, and the Overview Power card lists him as an item without a value
- Bonuses: the talents of Natalia and Jeronimo count. Natalia adds her percent to Troops Attack and Troops Defense, and Jeronimo adds his to Troops Lethality and Troops Health. Only an owned hero counts, and only the talent levels that the hero's star has unlocked, up to the talent level saved on the Heroes page
- Chiefs: a Count VIP in bonuses switch in the chief dialog. It is on by default. Turning it off leaves the VIP bonuses out of the Bonuses page and out of the speeds that the plans start from, and the VIP level stays saved. A backup file with a VIP switch that is not on or off is refused
- Buildings: the Facilities tab shows the power of each facility, and the power of the facilities you have built counts in the Current power tile on the Buildings tab and in the Buildings row of the Power card on Overview. The possible power on Overview includes every facility. A facility with no power value in the package shows Unknown, and Overview lists it as an item without a value
- Wiki: the Buildings page shows the power of each facility, and the Monument facility is listed
- Wiki: the Heroes page shows the troop capacity of each hero level next to the power

### Changed

- Buildings: the Monument has no unlock level in the package, so it shows Unknown for its unlock level and is open at any Furnace level
- Game data: the package is now 0.12.1

### Fixed

- King of Icefield and Hall of Chief: the notes above the points tables no longer say that a wiki image is cut off or that rows are missing
- Experts: Start learning lists every unlocked skill that is below its top level, including a skill whose next level is locked by the affinity level or the total skill level. The skill holds the EXP up to its top level, as in the game

## [0.4.0] - 2026-11-26

### Added

- Plan Overview: a page under Research, shown once a plan is saved, with the number of saved plans next to it in the sidebar. It adds every saved plan together: a row of plan chips that turns a plan off everywhere on the page, tiles for the power gained, the SvS points targeted, the items short and the longest queue, a Do you have enough? table, a Points and power table, and a Full plan list with the time and power of each plan and a link to open it
- Plan Overview: Meat, Wood, Coal and Iron are summed across the plans and checked once against the backpack packs and the Custom Resource Chests. Steel, the Fire Crystal items, the speedups and the other items sit in their own groups, and each row has a bar that shows which plan uses how much. The other items group is collapsed until opened
- Plan Overview: the speedups show each plan's own speedups first. What they cannot cover goes to a General speedups row, with the amount each plan takes from its share. A plan with no general share stays in its own row and shows its shortage there
- Plan Overview: a Beasts chip plans the beast hunts from the overview in the same Plan beasts flyout as the SvS page, and saves to the same plan. The plan counts in the SvS points and the other event points, and has an Edit plan button in the Full plan list
- Heroes: tag up to five owned heroes as Top 5 and up to fifteen as Drill Camp in the Group section of the hero flyout. A Drill Camp hero takes the lowest level of the Top 5 heroes, and its level follows when a Top 5 level changes. Its level stepper is locked while the Top 5 sets it. The cards show a Top 5 or Drill Camp badge, and the Filters flyout has a Group filter. A hero that is not owned loses its tag
- Resources: the Core Resources tab has an Other section with Steel, Stamina cans, Hero XP and Gems, and the hero gear section lists the Common, Uncommon, Rare and Epic gear and gear chests, with the gear on one link and the chests on another. The Hero Gear Material tab shows a card with the Enhancement XP on hand, counted from the components and the gear
- Buildings, Research, Experts and Pets plans: the plan shows the core event points it can earn. The Pets plan counts the Wild Marks as if all were used
- Troops plan: the plan shows the Meat, Wood, Coal and Iron it needs against the stock, the points it can earn in the core events, and the estimated power gain. Promotions have their own capacity: the plan checks that you hold the troops of the tier to promote and stops at the number you have
- Experts and Heroes plans: the result shows the estimated power gain, in the same layout as the other plans
- Chief Gear plan: the plan counts the rare materials you can convert from the items you hold, for the levels you have unlocked. For example, Design Plans count towards the Amber when the conversion is open

### Changed

- Plan stock checks count the packs and the Custom Resource Chests, as well as the base amounts, for Meat, Wood, Coal and Iron, and list them in that order. Chests fill Iron first, then Coal, Wood and Meat
- Hero Gear plan: the Enhancement XP counts the components and the gear together. The Mythic gear counts the gear first and the chests after it
- The plan pages share one layout for the points, the resources, the power gain and the speed bonus, so the Buildings, Research, Troops, Experts, Pets, Heroes, Hero Gear and Chief Gear plans read the same way
- Game data package 0.11.0 and updated dependencies
- Sync waits 15 seconds without a save before it runs

### Fixed

- Sync: a field you edit while a sync runs keeps its value, and a digit typed during the sync is no longer lost
- Queues: a job that was already running when you started it shows the progress that has passed, not an empty bar. The Experts learning bar counts the time of the session that has run
- Pets plan: the note about the advancement scores of levels 10 to 30 and its source is removed

## [0.3.0] - 2026-10-27

### Added

- Labyrinth: a page under Account, with a cave icon in the sidebar and the in-game icon in the header. Set the stage you have reached in each of the six zones to see the Glowstone you earn each week, the Labyrinth Cores, the Core milestones you have reached, the Labyrinth Shop and the raid rewards. Each zone pays 10 Glowstone for every cleared stage, once a week, on the first day the zone opens
- Labyrinth: a read only Justus card shows the level of his Glorious Gains skill from the Experts page and the Glowstone it adds to the week. The bonus stays at 0 until the package has his stat bonus and the Experts page lists him
- Labyrinth: a Formations flyout holds the formation of each zone. Land of Heroes and Gaia Heart each have three formations with one Infantry, one Lancer and one Marksman hero and a troop split that totals 100%. A hero can be in one formation of a zone only. The hero lists show the rarity dot, the name and the power with the hero gear power added, strongest first. Cave of Monsters, Charm Mine, Research Center and Gear Forge each have one troop split. One Save writes everything, with Undo
- Wiki: the Labyrinth event page lists the stages, troops and notes of each zone, and has a Glowstone section with the amount per stage, a full clear for the week and the Justus bonus, with a link to the Labyrinth page
- In-game icons: the event art shows on the Core Events header, the Overview Events, Core Today and Last Result cards, the Events page rows and Add event list, and the History page tabs, rows and result pages. The Core Events bonus card shows the expert portrait, and the point thresholds and rank rewards show item icons. Dailies reward lines show item icons
- The event filter on the History tab of the Events page shows the event icon on each row

### Changed

- Game data package 0.10.0: the Labyrinth zones list their troops, Gaia Heart lists all its stat sources, and each stage gives Glowstone
- Events: Add event no longer lists the Labyrinth, which has its own page

## [0.2.0] - 2026-10-27

### Added

- Resources: the Resources category on the All items tab shows a total card for Meat, Wood, Coal and Iron, and an Any card with the most each resource can reach from the Custom Resource chests; the Experts category shows cards for the Common Sigils, Books and total Affinity from the gifts
- Resources: a Core Resources tab with a collapsible Resources section for the Meat, Wood, Coal and Iron counts and the backpack stacks, including the Secured packs and the Custom Resource chests. It saves to the same counts as the All items tab, which keeps the earlier Resources view; a Fire Crystal section in one compact row holds the Fire Crystal, Fire Crystal Shard and Refined Fire Crystal counts; a Speedups section has one row per speedup type with a count for each duration; an Experts section holds the Expert Sigils, the affinity gifts, and the Common Expert Sigil and Book of Knowledge counts; a Pets section holds the advancement materials with the Pet Advancement Materials Custom Chest, and the pet food with the Wild Marks; a Hero Gear section holds the Enhancement XP Components, Essence Stones and Mithril, plus Mythic Hero Gear and the hero gear chests; a Chief Gear and Charms section holds the Chief Gear materials, the Chief Charm materials, and a row for their chests; a Hero Shards section lists the shard count of each hero up to the unlocked generation, and hides heroes with every star unless a switch is on; a General shards row shows the Rare, Epic and Mythic General Hero Shards, and hides the Rare or Epic one once every hero of that rarity has every star; rows for the Expedition and Exploration skill manuals, which hide once every hero of that rarity has maxed skills in that branch
- Daybreak Island: a Life Essence card sets the Life Essence count. It saves to the same count as the Resources page
- Heroes Plan: a Lucky Wheel card sets the hero, the spins (up to 150) and the starting tokens. It adds the estimated shards to that hero in the plan and counts the gems the spins cost in the stock check. Export to Core Events adds the spins on the same day as the hero shards
- VIP: a daily sign-in button that adds the XP of the streak day, with Undo. The streak grows each UTC day and starts again after a missed day, and a field to set the streak day of today

### Changed

- The Derived and Estimate badges and labels are removed from the Experts, Tech, Tundra Album, Skins, Heroes, Chief Gear, Core Events and Hero Upgrade calculator pages. The notes that explain an estimate stay
- Pets and Experts: the cards sit in a grid again, in rows read left to right, not in staggered columns
- Game data package 0.9.0: new Resources, Chief Material and Hero Gear Material item categories, a Shard item for every hero, the Enhancement XP Component split into the 10 and the 100, and new pieces and puzzle pictures in the Tundra Album
- Experts Plan: the expert list in Add an expert and the expert card show the sigil count of the expert. The card also shows the sigils an advancement costs next to the advance switch, the affinity needed for the goal or the next level, and the EXP needed for the chosen skill levels. The EXP available of a skill adds the learning session that runs now
- Heroes Plan: the hero list in Add a hero shows a dot for the rarity (blue Rare, purple Epic, gold Mythic) and badges for the generation and the class
- The Wiki lists Justus. The Experts page leaves him out until the package has his stat bonus

### Fixed

- Experts Plan: Export to Core Events adds the learning speedup minutes the plan uses, on the same event day as the books and the sigils
- Core Events: the expert level and the Read only badge on the SvS and Alliance Showdown bonus card stay on one line
- Flyouts and dialogs: the footer no longer scrolls with the page. Hidden screen reader text, such as the label of a radio group in the Troops plan, no longer stretches the panel past the screen
- Troops Plan: Export to Core Events puts the troops trained and the training speedup minutes on one event day, so one day is picked for both
- Troops Plan: the Export to Core Events button is in the footer with the other plan actions, not in the result card
- Pets Plan: the plan counts the Strengthening Serum, which the calculator already returned. The Pet Advancement Materials Custom Chests you hold fill what the plan is short of, Serums first, then Energizing Potions, then Taming Manuals. The rows say how much a chest covers, and a note says how many held chests are used and for which item, and when every chest is used. The result lists the chests used
- Experts: the page and the plan enforce the affinity level and the total skill level that each skill level needs, from the package. A skill stops at the level it can take now and says why, and a skill cannot drop below the level that other skill levels depend on
- Plans: the general speedups no longer count in full in every plan. The time check of the Buildings, Research, Troops and Experts plans has a field for the percent of the general speedup minutes the plan uses. It starts at 0 and the four plans together cannot pass 100%. The speedup count adds the applied general minutes
- Experts Plan: the available affinity counts the affinity gifts on the Resources page, so it no longer shows 0 when you hold gifts. Available affinity shows everything you hold, also when the plan needs none. The "still to get" lines share the gifts across the planned experts in order, after the points saved on each expert card
- Heroes Plan: Add a hero no longer lists a hero who has every star
- Heroes Plan: the result names the shards by rarity, such as Epic Hero Shards, because the amount adds the hero shards and the general shards
- Buildings Plan: Add a building no longer lists a building that is at its final level, such as the Research Center at level 30. Buildings that the server age has not unlocked stay in the list, greyed out

## [0.1.0] - 2026-10-18

First release.

### Added

- App shell with the sidebar, mobile drawer, chief switcher, Saved chip, toasts with Undo, and the Frostbound light and dark theme
- Chiefs: create, edit, search, sort, set active and delete with Undo, each with a server start date and the heroes unlocked
- Settings: language and region, number and date formats, calculator defaults, theme, backup export, import with a full check and a Merge or Replace review, and reset
- Buildings, Daybreak Island and Research with upgrade queues, Plan flyouts and an upgrade log
- Heroes, hero gear, Chief Gear, Experts, Pets and Troops
- Alliance, Facilities and Tech
- Resources and Bonuses
- VIP, Skins, Events and Tundra Album
- Core Events, Dailies and History with event logs
- Overview of the active Chief
- Wiki: read only reference pages for the game data, record pages, and the server timeline
- Search engine setup: sitemap, robots rules, page metadata, a social preview image and structured data for the app and the public Wiki pages
- Footer with links to the main pages, Settings, backup and the About tab, plus the disclaimer
- 19 languages with their own number and date formats, in text catalogs for every page
- Cloud sync to GitHub, Google Drive, Dropbox or OneDrive, with a first sync review, conflict handling and sign-in that stays valid between visits
- The tab of every tabbed page in the address, so a link opens the same tab
- Castle position, pet skill and Chief Order boosts on the Start upgrade and Start training flows, off at each start
- Alliance prestige buildings with a tier for each, counted on the Bonuses page
- Core event dates that fill in from the cycle set on the Events page
- Footer links to the privacy policy, the terms and an optional Discord invite from `NEXT_PUBLIC_DISCORD_INVITE`
- MIT license file

### Changed

- Tracker pages are marked noindex and left out of the sitemap. Only the Wiki is indexable.
