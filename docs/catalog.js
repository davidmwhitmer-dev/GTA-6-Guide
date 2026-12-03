// GTA VI, PS5 story mode. Last reviewed on November 21, 2026.
// Each sequence begins after the in-game phone and shoulder-button setup.
(() => {
  const powerpyx = { name: "PowerPyx", url: "https://www.powerpyx.com/gta-6-all-cheats/" };
  const pcgamer = { name: "PC Gamer", url: "https://www.pcgamer.com/games/grand-theft-auto/gta-6-cheats-list/" };
  const gtabase = { name: "GTA Base", url: "https://www.gtabase.com/gta-6/gta-6-cheats-ps5-cheat-codes" };
  const kotaku = { name: "Kotaku", url: "https://kotaku.com/the-most-helpful-gta-6-cheat-codes-and-how-to-access-them-2000758546" };
  const gamesradar = { name: "GamesRadar+", url: "https://www.gamesradar.com/games/grand-theft-auto/gta-6-cheats/" };
  const radiotimes = { name: "Radio Times", url: "https://www.radiotimes.com/technology/gaming/gta-6-cheats-cheat-codes" };
  const biglead = { name: "The Big Lead", url: "https://www.thebiglead.com/gta-6-cheat-codes/" };
  const tracker = { name: "Vice City Tracker", url: "https://www.vicecitytracker.com/cheats/pinhole" };
  const wire = { name: "GTA6Wire", url: "https://gta6wire.net/guides/gta-6-cheats" };
  const usualSources = [gtabase, powerpyx, pcgamer];

  function group(category, rows) {
    return rows.map(([id, name, effect, unlock, sequence = "", notes = "", sources = usualSources]) => ({
      id, name, category, effect, unlock, sequence, notes, sources
    }));
  }

  self.CATALOG = [
    ...group("Player", [
      ["money", "$250,000 Cash", "Receive a quarter of a million dollars for this session.", "Finish the main story.", "URDLULDR", "PowerPyx lists story completion. Radio Times also lists $250,000 earned by fencing goods. If it stays locked, check Progress → Cheats.", [powerpyx, pcgamer, radiotimes]],
      ["drunk", "Drunk", "Give both partners the drunk effect.", "Run up a $2,500 alcohol tab.", "ULRUULRULR", "", [pcgamer, powerpyx]],
      ["raise-heat", "Raise Heat Level", "Increase the heat across the map.", "Escape a three-star pursuit 25 times.", "LDRDUDU"],
      ["raise-wanted", "Raise Wanted Level", "Raise your wanted level and draw police attention.", "Escape a three-star pursuit 50 times.", "LDRDURU"],
      ["unlimited-focus", "Unlimited Focus", "Keep your focus meter from draining.", "Finish the main story.", "DUUDUDUDUR"],
      ["no-fall-damage", "No Fall Damage", "Land without taking fall damage.", "Survive 20 falls from 40 feet."],
      ["parachute", "Parachute", "Equip a parachute.", "Log 50 skydives or BASE jumps from at least 300 feet."],
      ["body-armor", "Body Armor", "Add protective armor to your loadout.", "Finish 100 workouts.", "DULUUUUUDD"],
      ["repair-vehicle", "Repair Vehicle", "Restore the vehicle you are using.", "Win 10 races across Gellhorn Raceway, Thrillbilly Mud Club and Boone Speedway."],
      ["unlimited-nitrous", "Unlimited Nitrous", "Keep vehicle boost and fuel topped up.", "Land 50 stunt jumps."]
    ]),
    ...group("Combat", [
      ["max-ammo", "Max Ammo", "Restock ammunition for every weapon.", "Earn 25 shooting-range medals of bronze or higher.", "DURDLLUUDL", "PC Gamer lists 20 medals. PowerPyx and GTA Base list 25. Check your in-game tracker.", [powerpyx, gtabase, pcgamer]],
      ["infinite-ammo", "Infinite Ammo", "Keep firing without using up your ammo supply.", "Earn 25 shooting-range medals of silver or higher.", "DURDLLUDDD", "PC Gamer and GTA Base end this sequence with Down. Kotaku ends it with Up, which those guides assign to No Reload.", [pcgamer, gtabase, kotaku]],
      ["no-reload", "No Reload", "Fire continuously without changing magazines.", "Earn 25 gold medals at shooting ranges.", "DURDLLUDDU", "Kotaku assigns this same input to Infinite Ammo. PC Gamer and GTA Base list it for No Reload.", [pcgamer, gtabase, kotaku]],
      ["explosive-weapons", "All Explosive Weapons", "Equip the full set of explosive weapons with ammunition.", "Use 100 grenades."],
      ["incendiary-ammo", "Incendiary Ammo", "Switch your rounds to incendiary ammunition.", "Deal fire damage to 100 enemies."],
      ["exploding-bottles", "Exploding Bottles", "Make damaged bottles detonate.", "Use 100 Molotov cocktails."],
      ["explosive-shotgun", "Explosive Shotgun", "Equip a Shortstraw shotgun loaded with explosive shells.", "Deal explosive damage to 100 enemies."],
      ["hauners-h-at", "Hauners H-AT", "Equip the Hauners H-AT launcher.", "Destroy 100 vehicles."],
      ["attack-force", "Attack Force", "Send targets flying when you land a hit.", "Finish the main story.", "DULLRDDUD", "PC Gamer and GTA Base show two Left presses together. GTA6Wire reports a shorter GameSpot variant with just one Left.", [pcgamer, gtabase, wire]],
      ["exploding-balls", "Exploding Balls", "Make sports balls detonate on contact.", "Deal explosive damage to 20 enemies.", "DULLRDDUR"],
      ["vehicle-force", "Vehicle Force", "Launch targets when you collide with them in a vehicle.", "Defeat 25 enemies with a vehicle.", "DULLRDLUD"]
    ]),
    ...group("Vehicles", [
      ["interstate-ambulance", "Interstate Ambulance", "Spawn an ambulance.", "Register the Interstate Ambulance in Progress."],
      ["airboat-09", "Airboat 09", "Spawn an airboat.", "Finish five Survival challenges."],
      ["bravado-banshee", "Bravado Banshee", "Spawn a Banshee sports car.", "Finish the Combat challenge set."],
      ["tuff-bmx", "Tuff BMX", "Spawn a BMX bike.", "Finish five Fitness challenges."],
      ["maibatsu-boomazoom", "Maibatsu Boomazoom", "Spawn a Boomazoom.", "Finish five Shopping challenges.", "LURDLLUL"],
      ["nagasaki-carbon-rs", "Nagasaki Carbon RS", "Spawn a Carbon RS motorcycle.", "Finish the Exploration challenge set."],
      ["vapid-dominator", "’65 Vapid Dominator", "Spawn a classic Dominator muscle car.", "Finish the Fitness challenge set."],
      ["progen-emerus", "Progen Emerus", "Spawn an Emerus supercar.", "Finish the Vehicle challenge set."],
      ["inflatable-flamingo", "Inflatable Flamingo", "Spawn a rideable flamingo float.", "Smash 50 cocaine flamingo collectibles."],
      ["mtl-pumper", "MTL Pumper", "Spawn a fire engine.", "Register the MTL Pumper in Progress.", "LURDLRRU", "PC Gamer and GTA Base assign this sequence to the Pumper. Kotaku labels it Bulldozer.", [pcgamer, gtabase, kotaku]],
      ["vapid-stanier-taxi", "Vapid Stanier G2 Taxi", "Spawn a Stanier taxi.", "Finish five Sports challenges."],
      ["hauners-lazer", "Hauners P-996 Lazer", "Spawn a Lazer fighter jet.", "Finish every challenge across all categories."],
      ["hvy-bulldozer", "HVY Bulldozer", "Spawn a bulldozer.", "Register the HVY Bulldozer in Progress.", "LURDLRRD", "PC Gamer and GTA Base end on Down. Kotaku ends on Up, the input those guides give for the MTL Pumper.", [pcgamer, gtabase, kotaku]],
      ["lapwing-mallard", "Lapwing Mallard", "Spawn a Mallard aircraft.", "Finish five Vehicle challenges."],
      ["brimstone-golfer", "Brimstone Golfer", "Spawn a Golfer.", "Finish the Sports challenge set."],
      ["hauners-rhino", "Hauners Rhino Tank", "Spawn a Rhino tank.", "Finish the Survival challenge set."],
      ["maibatsu-sanchez", "Maibatsu Sanchez", "Spawn a Sanchez dirt bike.", "Finish five Criminal challenges."],
      ["nagasaki-sea-sparrow", "Nagasaki Sea Sparrow", "Spawn a Sea Sparrow helicopter.", "Finish five Exploration challenges."],
      ["speeder-700-gt", "Speeder 700 GT", "Spawn a Speeder 700 GT.", "Finish five Combat challenges."],
      ["truffade-thrax", "Truffade Thrax", "Spawn a Thrax supercar.", "Finish the Shopping challenge set."],
      ["western-zombie", "Western Zombie Bobber", "Spawn a Zombie Bobber motorcycle.", "Finish the Criminal challenge set."]
    ]),
    ...group("World", [
      ["move-time-forward", "Move Time Forward", "Advance the in-game clock.", "Collect 10 watches."],
      ["pause-time", "Pause Time of Day", "Hold the time of day in place.", "Collect 20 watches."],
      ["cycle-weather", "Cycle Weather", "Switch to the next weather condition.", "Finish the main story. Some guides also require a fully revealed map.", "DRUDRUR", "PowerPyx lists story completion, while GamesRadar+ lists map discovery. Progress → Cheats shows the condition on your save.", [powerpyx, gamesradar, pcgamer]]
    ]),
    ...group("Filters", [
      ["golden-hour", "Golden Hour", "Frame the scene in widescreen with a warm gold tint.", "Log four hours holding hands."],
      ["powdered-sugar", "Powdered Sugar", "Turn the scenery bright white with glittering highlights.", "Scan every piece of space debris using WAiNK."],
      ["pinhole", "Pinhole", "See the world through a pinhole-camera filter.", "Take down 25 gang operations alongside your partner.", "DDURRULLUD", "The Big Lead and Vice City Tracker publish this input. PC Gamer and PowerPyx list the filter with its sequence still undetermined.", [biglead, tracker, pcgamer]],
      ["neon-jungle", "Neon Jungle", "Light the scene with neon highlights.", "Discover the full set of 16 Girlypop vehicles."],
      ["yesteryear", "Yesteryear", "Give the screen a monochrome CRT television look.", "Discover the Ridgway."],
      ["cataclysm", "Cataclysm", "Cover the scene in heavy smoke.", "Register Martha’s Vamos in Progress.", "DDURRULLRR"],
      ["videotape", "Videotape", "Give the screen the look of an analog video recording.", "Do 50 activities with your partner."],
      ["dark-mirror", "Dark Mirror", "Invert the scene and darken the world.", "Earn $500,000 from vehicle sales."],
      ["migraine", "Migraine", "Warp and blur the image.", "Last six minutes at a six-star wanted level."],
      ["dollhouse", "Dollhouse", "Intensify the colors and narrow the frame.", "Spend eight hours with your partner.", "DDURRULLDR"],
      ["bubblegum", "Bubblegum", "Add sparkle to a purple-and-yellow palette.", "Collect the 24 Vice City Flamingos cards."],
      ["fast-forward", "Fast Forward", "Add motion blur while clouds rush across the sky.", "Meditate 50 times."],
      ["fisheye", "Fisheye", "Bend the view into a fisheye lens.", "Land 100 fish."],
      ["faded-glory", "Faded Glory", "Switch to the look of an old color CRT television.", "Pull off 50 store robberies with your partner.", "DDURRULLLR"],
      ["pixel-art", "Pixel Art", "Render the world in chunky pixels.", "Earn $250,000 from collectible sales."],
      ["hellscape", "Hellscape", "Add shimmering heat and fiery red-orange tones.", "Steal 100 police vehicles."]
    ])
  ];
})();
