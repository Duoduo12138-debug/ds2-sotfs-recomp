(function () {
  "use strict";

  window.DS2_EN = {
    mapNames: [
      "Aldia's Keep",
      "Blue Sentinel Arena",
      "Brightstone Cove Tseldora + Lord's Private Chamber",
      "Brotherhood of Blood Arena",
      "Dark Chasm of Old",
      "Doors of Pharros",
      "Dragon Aerie + Dragon Shrine",
      "Dragon Memories",
      "Drangleic Castle + King's Passage + Throne of Want",
      "Forest of Fallen Giants",
      "Grave of Saints",
      "Harvest Valley + Earthen Peak",
      "Heide's Tower of Flame + Cathedral of Blue",
      "Huntsman's Copse + Undead Purgatory",
      "Iron Keep + Belfry Sol",
      "Majula",
      "Giant Memories (Vammar, Orro and Jeigh)",
      "No-man's Wharf",
      "Shaded Woods + Shrine of Winter",
      "Shrine of Amana",
      "The Gutter + Black Gulch",
      "The Lost Bastille + Sinner's Rise + Belfry Luna",
      "Things Betwixt",
      "Undead Crypt",
      "Shulva, Sanctum City + Dragon's Sanctum + Dragon's Rest + Cave of the Dead",
      "Brume Tower + Iron Passage + Memory of the Old Iron King",
      "Frozen Eleum Loyce + Grand Cathedral + Old Chaos + Frigid Outskirts",
      "Memory of the King"
    ],

    routeLabels: [
      "01 · Things Betwixt",
      "02 · Majula",
      "03 · Forest of Fallen Giants",
      "04 · Heide's Tower of Flame + Cathedral of Blue",
      "05 · No-man's Wharf",
      "06 · The Lost Bastille + Belfry Luna + Sinner's Rise",
      "07 · Huntsman's Copse + Undead Purgatory",
      "08 · Harvest Valley + Earthen Peak",
      "09 · Grave of Saints",
      "10 · The Gutter + Black Gulch",
      "11 · Shaded Woods (Shrine of Winter later)",
      "12 · Doors of Pharros",
      "13 · Brightstone Cove Tseldora + Lord's Private Chamber",
      "14 · Iron Keep + Belfry Sol",
      "15 · Shrine of Winter + Drangleic Castle + King's Passage",
      "16 · Shrine of Amana",
      "17 · Undead Crypt",
      "18 · Aldia's Keep",
      "19 · Dragon Aerie + Dragon Shrine",
      "20 · Dark Chasm of Old (optional)",
      "21 · Giant Memories (Vammar, Orro and Jeigh)",
      "22 · Dragon Memories (optional)",
      "23 · Memory of the King (optional)",
      "24 · Crown of the Sunken King: Shulva",
      "25 · Crown of the Old Iron King: Brume Tower",
      "26 · Crown of the Ivory King: Frozen Eleum Loyce",
      "27 · Throne of Want (final area)",
      "28 · Blue Sentinel Arena (optional PvP)",
      "29 · Brotherhood of Blood Arena (optional PvP)"
    ],

    routes: {
      "0": { title: "Aldia's Keep main route", points: ["Front gate", "Guardian Dragon arena", "Lift to Dragon Aerie"] },
      "2": { title: "Brightstone Cove main route", points: ["Royal Army Campsite", "Prowling Magus and Congregation", "The Duke's Dear Freja", "Primal Bonfire"] },
      "4": { title: "Dark Chasm destination", points: ["Darklurker"] },
      "5": { title: "Doors of Pharros", points: ["Gyrm's Respite bonfire", "Royal Rat Authority arena"] },
      "6": { title: "Dragon Shrine landmark", points: ["Ancient Dragon"] },
      "9": { title: "Forest of Fallen Giants main route", points: ["Cardinal Tower bonfire", "The Last Giant", "The Pursuer", "Nest to the Lost Bastille"] },
      "10": { title: "Grave of Saints destination", points: ["Royal Rat Vanguard arena"] },
      "11": { title: "Harvest Valley and Earthen Peak main route", points: ["Covetous Demon", "Poison Pool bonfire", "Mytha, the Baneful Queen", "Lift to Iron Keep"] },
      "12": { title: "Heide main route and side path", points: ["Heide's Ruin bonfire", "Dragonrider", "Licia of Lindelt", "Old Dragonslayer (Cathedral side path)"] },
      "13": { title: "Huntsman's Copse main route and side path", points: ["Undead Lockaway bonfire", "Bridge Approach bonfire", "Skeleton Lords", "Executioner's Chariot (optional)"] },
      "14": { title: "Iron Keep main route", points: ["Threshold Bridge bonfire", "Smelter Demon", "Passage beyond Smelter Demon", "Old Iron King", "Crown of the Old Iron King entrance (optional)"] },
      "15": { title: "Majula landmark", points: ["Majula bonfire"] },
      "16": { title: "Giant Memories landmarks (each memory is separate)", points: ["Memory of Vammar key area", "Memory of Orro exit", "Giant Lord", "Fragrant Branch of Yore near the Giant Lord"] },
      "17": { title: "No-man's Wharf destination", points: ["Flexile Sentry arena"] },
      "18": { title: "Shaded Woods main route and side path", points: ["Ruined Fork Road bonfire", "Shaded Ruins bonfire", "Scorpioness Najka", "Dark Chasm entrance (optional)"] },
      "19": { title: "Shrine of Amana main route", points: ["Demon of Song", "Door to Undead Crypt"] },
      "20": { title: "Black Gulch key route", points: ["Underground Giants", "The Rotten", "Dark Chasm entrance (optional)"] },
      "21": { title: "Lost Bastille main route and side path", points: ["McDuff's Workshop bonfire", "Ruin Sentinels", "Servants' Quarters bonfire", "Belfry Gargoyles (optional)", "The Lost Sinner", "Primal Bonfire"] },
      "23": { title: "Undead Crypt main route", points: ["Velstadt, the Royal Aegis", "Vendrick", "King's Ring"] },
      "castle": { title: "Drangleic Castle and King's Passage main route", points: ["King's Gate bonfire", "Twin Dragonriders", "Looking Glass Knight", "Lift to Shrine of Amana", "Dark Chasm entrance (optional)"] },
      "throne": { title: "Throne of Want final route", points: ["Throne Watcher and Defender fog gate", "Throne of Want arena"] }
    },

    items: {
      "22": { title: "Things Betwixt collection", items: [
        ["Stone Ring", "Rare ring", "Dropped by the ogre in the tutorial area; no reliable 3D pickup coordinate is available"],
        ["Handmaid's Ladle", "Quest weapon", "Defeat both ogres in the tutorial area, then speak to Milibeth"]
      ] },
      "9": { title: "Forest of Fallen Giants collection", items: [
        ["Great Soul Arrow", "Achievement spell", "Area source marker; also sold by Carhillion"],
        ["Melentia, Pate and Cale quest rewards", "Rare equipment", "Complete the relevant dialogue, summon and mansion-key requirements"]
      ] },
      "12": { title: "Heide and Cathedral of Blue collection", items: [
        ["Licia: miracle shop / Soothing Sunlight quest", "Miracles and quest", "NPC source marker; Soothing Sunlight requires completing her invasion quest"],
        ["Targray: Duel Bow / Blue Sentinels rewards", "Gesture and covenant", "Cathedral of Blue area source"],
        ["Old Leo Ring", "Rare ring", "Defeat the Old Dragonslayer"]
      ] },
      "17": { title: "No-man's Wharf collection", items: [
        ["Fireball / Emit Force", "Achievement spells", "No-man's Wharf ground-pickup area marker; it does not indicate the boss room"],
        ["Carhillion's spells and equipment", "Spell merchant", "Meet the Intelligence requirement and speak to him; he then moves to Majula"]
      ] },
      "13": { title: "Huntsman's Copse and Undead Purgatory collection", items: [
        ["Felkin: hex shop and Hexer's Set", "Achievement hexes", "Meet the INT/FTH requirement to receive the set and Sunset Staff"],
        ["Soul Spear / Flame Swathe", "Achievement spells", "Regional pickup sources"],
        ["Fist Pump / Brotherhood of Blood spell sources", "Gesture and covenant", "Associated with Creighton and Titchy Gren; covenant spells can also be bought in NG++"]
      ] },
      "11": { title: "Harvest Valley and Earthen Peak collection", items: [
        ["Chameleon / Great Soul Arrow / Lightning Spear", "Achievement spells", "Pickups in Harvest Valley and Earthen Peak"],
        ["Praise the Sun / Sunlight Spear", "Gesture and covenant", "Sunlight Altar and Rank 3 Heirs of the Sun reward"],
        ["Prostration", "All gestures", "Laddersmith Gilligan; it can also be learned later in Majula"]
      ] },
      "10": { title: "Grave of Saints collection", items: [
        ["Great Heal / Whisper of Despair", "Achievement spells", "Grave of Saints regional pickups"],
        ["Disc Chime / Royal Rat Vanguard Soul → Toxic Mist", "Rare weapon and spell", "The Disc Chime requires a jump; trade the boss soul with Straid"]
      ] },
      "20": { title: "The Gutter and Black Gulch collection", items: [
        ["Forgotten Key", "Key collectible", "Defeat the two Giants underground"],
        ["Dark Fog / Great Magic Weapon / Scraps of Life", "Achievement spells", "Sources in the Gutter, Black Gulch and Grandahl's area"],
        ["Old Dead One's Soul → Numbness", "NG+ achievement hex", "Trade the NG+ Rotten soul with Straid"]
      ] },
      "2": { title: "Brightstone Cove Tseldora collection", items: [
        ["Bonfire Ascetic", "Rare consumable", ""],
        ["Great Fireball / Soul Vortex", "Achievement spells", "Brightstone Cove regional pickups"],
        ["Crystal Soul Spear", "NG+ achievement spell", "Trade Freja's NG+ Old Paledrake Soul with Straid"],
        ["Ornifex boss-soul trades", "Rare weapons", "After rescuing her, trade for unique weapons at her Tseldora workshop"]
      ] },
      "15": { title: "Majula collection hub", items: [
        ["Dragon Talon (Sunken King DLC key)", "DLC key item", "Collection entrance for Shulva, Sanctum City"],
        ["Majula shops and relocated NPC collection", "Rings / sets / spells", "Shalquoir's rings, Maughlin's spending unlocks and relocated NPC shops"],
        ["Welcome / Joy and other quest gestures", "All gestures", "Saulden, Benhart and other NPCs; exhaust dialogue and meet summon requirements"],
        ["Soul Vortex / Great Lightning Spear", "Achievement spells", "Hidden-door area in the pit; requires the Forgotten Key"]
      ] },
      "16": { title: "Giant Memories collection", items: [
        ["Fragrant Branch of Yore", "Key item", ""],
        ["Giant Lord Soul → Repel", "Achievement hex", "Trade the Giant Lord Soul with Straid"],
        ["Hurrah / Benhart quest equipment", "Gesture and rare equipment", "Speak with Drummond and complete Benhart's summon quest"]
      ] },
      "18": { title: "Shaded Woods collection", items: [
        ["Red Tearstone Ring", "Rare ring", ""],
        ["Homing Soulmass", "Achievement spell", "Regional pickup; also sold by Ornifex"],
        ["Decapitate / Warmup", "All gestures", "Vengarl's Head and Manscorpion Tark"],
        ["Najka Soul → Soul Shower", "Achievement spell", "Trade the boss soul with Straid"],
        ["Ornifex rescue point", "Rare-weapon merchant", "After rescue, she moves to her workshop in Brightstone Cove"]
      ] },
      "5": { title: "Doors of Pharros collection", items: [
        ["Twisted Barricade", "Achievement hex", "Regional pickup"],
        ["Royal Rat Authority Soul → Acid Surge", "Achievement pyromancy", "Trade the boss soul with Straid"]
      ] },
      "14": { title: "Iron Keep and Belfry Sol collection", items: [
        ["Chaos Storm / Immolation", "Achievement pyromancies", "Iron Keep regional pickups"],
        ["Magerold's spells and rare equipment", "Merchant collection", "Spend souls and exhaust his dialogue to receive Covetous Gold Serpent Ring +1"],
        ["Berserker Set / Berserker Blade", "Rare drops", "Belfry Sol Mad Warrior exclusive drops; area marker"],
        ["Crown of the Old Iron King DLC collection entrance", "DLC spells and equipment", "Outcry, Dance of Fire, Fire Snake, Recollection and more are inside the DLC area"]
      ] },
      "21": { title: "Lost Bastille and Belfry Luna collection", items: [
        ["Bonfire Ascetic", "Rare consumable", ""],
        ["Straid: achievement spells and boss-soul trades", "Spells / rare weapons", "Unpetrify him for a central shop and trade point; area source marker"],
        ["Hidden Weapon", "Covenant achievement spell", "Bell Keepers Rank 2 reward"],
        ["Old Witch Soul → Flame Weapon", "NG+ achievement pyromancy", "Trade the Lost Sinner's NG+ soul with Straid"]
      ] },
      "23": { title: "Undead Crypt collection", items: [
        ["King's Ring", "Key item", ""],
        ["Great Lightning Spear / Warmth / Have Mercy", "Spells and gesture", "Agdayne's shop, regional pickups and gesture"],
        ["Vendrick's Soul and King's Set", "Rare equipment", "After defeating Vendrick, collect them in the hidden Shrine of Amana area"]
      ] },
      "0": { title: "Aldia's Keep collection", items: [
        ["Soul Geyser", "Achievement spell", "Aldia's Keep regional pickup"],
        ["Navlaan quest: Unleash Magic / Forbidden Sun", "Achievement spells", "Do not pull the release lever by mistake; follow the quest requirements for both spells"],
        ["Guardian Dragon Soul and rare dragon equipment", "Boss soul / drops", "Boss-soul trade and Keep-exclusive drops"]
      ] },
      "6": { title: "Dragon Aerie and Dragon Shrine collection", items: [
        ["Crystal Magic Weapon", "Achievement spell", "Dragon Shrine regional pickup"],
        ["Ashen Mist Heart / Ancient Dragon Soul collection", "Key and rare collectibles", "Speak with the Ancient Dragon; its soul is found in the Dragon Memory"],
        ["Black Dragon weapons and Dragon Knight Set", "Rare drops", "Exclusive drops from Dragon Shrine enemies"]
      ] },
      "4": { title: "Dark Chasm of Old collection", items: [
        ["Pilgrims of Dark rank rewards", "Achievement hexes", "Resonant Soul, Great Resonant Soul and Climax"],
        ["Darklurker Soul → Lifedrain Patch", "Achievement hex", "Trade the boss soul with Straid"]
      ] },
      "castle": { title: "Drangleic Castle and King's Passage collection", items: [
        ["Caitha's Chime", "Rare chime", ""],
        ["Soul Greatsword / Soul Spear / Firestorm / Great Combustion", "Achievement spells", "Drangleic Castle regional pickups"],
        ["Wellager: This One's Me / three NG++ achievement spells", "Gesture and spells", "In NG++, buy Wrath of the Gods, Bountiful Sunlight and Great Chaos Fireball"],
        ["Frozen Flower: Crown of the Ivory King DLC entrance", "DLC collection", "Soul Flash, Splintering Lightning Spear, Dark Dance and more are inside the DLC area"]
      ] },
      "19": { title: "Shrine of Amana collection", items: [
        ["Homing Crystal Soulmass / Firestorm / Sunlight Blade", "Achievement spells", "Shrine of Amana regional pickups"],
        ["Staff of Amana / Singer's Dress", "Rare drops", "Exclusive drops from regional enemies and the Demon of Song"],
        ["Entrance to Vendrick's Soul and King's Set", "Rare equipment", "The hidden door opens after Vendrick is defeated"]
      ] },
      "7": { title: "Dragon Memories collection", items: [
        ["Ancient Dragon Soul", "Unique boss soul", "Collect it inside the Dragon Memory; no reliable 3D marker is currently available"]
      ] },
      "24": { title: "Crown of the Sunken King DLC collection", items: [
        ["Elana's Soul → Wrathful Axe", "Boss-soul weapon", "Boss source marker; trade the soul with Ornifex"],
        ["Sinh's Soul → Yorgh's Spear", "Boss-soul weapon", "Boss source marker; trade the soul with Ornifex"]
      ] },
      "25": { title: "Crown of the Old Iron King DLC collection", items: [
        ["Fume Sorcerer drops: Blue Dagger / Umbral Dagger", "Rare enemy drops", "The Foyer marker represents the nearby Fume Sorcerer farming area"],
        ["Fume Knight Soul → Fume Sword / Fume Ultra Greatsword", "Boss-soul weapons", "Boss source marker; trade with Straid and Ornifex"],
        ["Soul of Sir Alonne → Bewitched Alonne Sword", "Boss-soul weapon", "Memory of the Old Iron King boss source; trade with Ornifex"],
        ["Smelter Demon Soul → Aged Smelter Sword", "Boss-soul weapon", "Iron Passage boss source; trade with Ornifex"],
        ["Soul of Nadalia fragments / Outcry", "Key collection and achievement pyromancy", "Destroy the Ashen Idols with Smelter Wedges and defeat Fume Knight, then trade the completed soul with Straid"]
      ] },
      "26": { title: "Crown of the Ivory King DLC collection", items: [
        ["Soul of Aava → Ivory Straight Sword", "Boss-soul weapon", "Boss source marker; trade with Ornifex"],
        ["Soul of the Ivory King → Ivory King Ultra Greatsword", "Boss-soul weapon", "Old Chaos boss source; trade with Ornifex"],
        ["Souls of Lud and Zallen → Loyce Greatsword / Loyce Shield", "Boss-soul weapons", "Frigid Outskirts boss source; trade with Ornifex"],
        ["Ice Rapier / Retainer's Short Sword / Rampart Golem weapons", "Regional rare drops", "Exclusive drops from Eleum Loyce enemies; Lower Garrison is shown as the source area"],
        ["Soul of Alsanna → Eleum Loyce", "Quest weapon", "Give Alsanna 50 Loyce Souls, then trade her soul with Ornifex"]
      ] },
      "27": { title: "Memory of the King collection", items: [
        ["Vendrick's Blessing", "Final three-crowns reward", "Bring the three DLC crowns and the King's Crown, then speak to Vendrick inside the memory"]
      ] },
      "throne": { title: "Throne of Want final checklist", items: [
        ["Final boss-soul trades and pre-NG+ cleanup", "Collection reminder", "Before starting the next journey, finish NPC, covenant, boss-soul and DLC cleanup"]
      ] }
    },

    ui: {
      documentTitle: "DS2 3D Map",
      viewportLabel: "3D map view",
      brand: "DS2 3D Map",
      mapSelectLabel: "Select map",
      compact: "Compact",
      compactTitle: "Restore the compact overlay in the top-right corner",
      reset: "Reset",
      resetTitle: "Reset camera",
      edges: "Edges",
      edgesTitle: "Show or hide mesh edges",
      route: "Route",
      routeTitle: "Show or hide the recommended exploration route",
      items: "Items",
      itemsTitle: "Show or hide collection and rare-item markers",
      bonfires: "B",
      bonfiresTitle: "Show or hide every bonfire location on the current map",
      weapons: "W",
      weaponsTitle: "Show or hide weapons and shields that can be picked up on this map",
      rings: "R",
      ringsTitle: "Show or hide rings that can be picked up on this map",
      spells: "S",
      spellsTitle: "Show or hide sorceries, miracles, pyromancies and hexes that can be picked up on this map",
      npcs: "N",
      npcsTitle: "Show or hide NPC locations",
      secrets: "H",
      secretsTitle: "Show or hide illusory walls, Pharros rooms and breakable passages",
      follow: "Follow",
      followTitle: "Focus the camera on the area around the player",
      view: "View",
      viewTitle: "Follow the in-game camera and automatically choose an unobstructed map-camera position",
      interior: "Cut",
      interiorTitle: "Automatically detect interiors and cut away ceilings and upper floors near the player",
      language: "ZH",
      languageTitle: "Switch to Chinese",
      lock: "Lock",
      lockTitle: "Locked mode lets mouse input pass through the overlay",
      hide: "Hide",
      hideTitle: "Hide the overlay",
      routePanelLabel: "Exploration route landmarks",
      itemPanelLabel: "Collection and rare-item markers",
      pickupPanelLabel: "Collection, bonfire, weapon, ring, spell, NPC and hidden-passage markers",
      gamepadStatus: "Gamepad map mode",
      playerWaiting: "Live tracking: waiting for the game",
      initializing: "Initializing…",
      hint: "Left-drag: rotate · Right-drag: pan · Wheel: zoom · Double-click: reset",
      switchingMap: "Player area detected; switching map…",
      playerWrongMapRoute: "The player is not on this map; route guidance is unavailable",
      playerWrongMap: "The player is not on this map · switch areas",
      liveTracking: "Live tracking",
      heading: "Heading",
      waitingForCoordinates: "Waiting for player coordinates to show the next objective",
      trackingPrefix: "Live tracking: ",
      unsupportedRoute: "This game version is not supported for route tracking",
      trackingPaused: "Live tracking paused",
      gamepadHelp: "Gamepad map mode · Touchpad: full/compact window · Left stick: manual rotation (disables View follow) · L3: toggle View follow · Right stick: pan · L2/LT, R2/RT: zoom · L1/LB, R1/RB: change map · Triangle/Y: all markers · Circle/B: exit · Mic button: toggle mode",
      nextObjective: "Next: ",
      alongRoute: " · about {distance} m along route",
      offRoute: " · about {distance} m off route",
      noRoute: "No verified route coordinates are available for this area",
      routeLegend: " (cyan/green = traversable route; gold = current segment)",
      matchingRoute: "Matching the player's current route segment…",
      loadPlayerForObjective: "Load player coordinates to show the next objective",
      noItems: "No approved item coordinates are available for this area",
      itemLegend: "Blue = exact pickup · Pink = achievement/spell · Orange = rare/quest · D = enemy-drop area · Purple = DLC; ‘Area’ markers are not exact pickup points",
      collectibleLegend: "I = key item · B = bonfire · W = weapon/shield · R = ring · S = spell · N = NPC · D = enemy-drop area · H = hidden passage; inventory and bonfires are read automatically; NPCs are detected at close range",
      keyItemSection: "Key items",
      bonfireSection: "Bonfires",
      weaponSection: "Weapons and shields",
      ringSection: "Rings",
      spellSection: "Sorceries, miracles, pyromancies and hexes",
      npcSection: "NPCs",
      secretSection: "Hidden passages",
      markCompleted: "Click to mark as acquired / discovered",
      routeIncompleteCollectible: "Click to build a route; Shift-click to mark as acquired / discovered",
      routeImportantItem: "Click to build a route to this marker",
      unmarkCompleted: "Click to clear the completion mark",
      unmarkAutoCompleted: "Auto-detected; click to clear it and prevent automatic re-marking",
      itemCompleted: "Acquired",
      spellCompleted: "Acquired",
      bonfireCompleted: "Lit",
      npcCompleted: "Met",
      secretCompleted: "Discovered",
      collectibleRouteWaiting: "Route target: ",
      collectibleRouteWaitingSuffix: " · waiting for the player's position on this map",
      collectibleRouteTarget: "Route target: ",
      collectibleRouteBuilt: "Item route created: ",
      collectibleRouteArrived: "Near target: ",
      collectibleRouteRemaining: " · about {distance} m along route",
      collectibleRouteApproximate: " · navigation meshes are disconnected; the final segment is a direct guide",
      collectibleRouteCancelled: "Item route cancelled",
      autoDetected: "Auto-detected",
      autoProgressActive: "Auto-detection active",
      autoProgressWaiting: "Auto-detection: waiting for game data",
      autoProgressLimits: "Unchecked does not prove uncollected: items used, sold or stored before the first scan may be missed. Shift-click to correct.",
      sourceReminder: "Source/quest reminder, not an uncollected state; Shift-click to mark complete",
      sourceReminderLabel: "Source/quest reminder (not an uncollected state)",
      enemyDropSource: "Enemy drop · area source (not a fixed pickup)",
      mixedDropSource: "Boss-soul trade / enemy drop · area source (not a fixed pickup)",
      inventoryIds: "inventory IDs",
      litBonfires: "lit bonfires",
      noCollectibles: "No markers in the enabled categories for this map",
      distanceUnit: "m",
      floorAbove: "↑ upper level {height} m",
      floorBelow: "↓ lower level {height} m",
      area: "Area",
      loading: "Loading: ",
      loaded: " · loaded",
      mapLoadFailed: "Map failed to load: ",
      unknownScriptError: "Unknown script error"
    }
  };
}());
