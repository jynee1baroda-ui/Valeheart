export type TutorialStepKey =
  | 'move'
  | 'talk_aldric'
  | 'chop_tree'
  | 'mine_ore'
  | 'catch_fish'
  | 'toggle_light'
  | 'open_guide_or_map';

export interface TutorialStepDef {
  key: TutorialStepKey;
  title: string;
  instruction: string;
  tip: string;
  rewardText: string;
  coinsReward: number;
  bonusItemId?: string;
  bonusQty?: number;
  bonusSkill?: 'woodcutting' | 'mining' | 'fishing';
  bonusXp?: number;
  targetHint?: { x: number; z: number; label: string } | 'nearest_tree' | 'nearest_rock' | 'nearest_fish' | 'npc_aldric';
}

export const TUTORIAL_STEPS: TutorialStepDef[] = [
  {
    key: 'move',
    title: 'Take Your First Steps',
    instruction: 'Move around Oakhaven Square using WASD or by clicking the ground.',
    tip: 'Right-click drag or press Q/E to orbit the camera; scroll to zoom.',
    rewardText: '40 gp',
    coinsReward: 40,
    targetHint: { x: 0, z: -2.2, label: 'Town Square' },
  },
  {
    key: 'talk_aldric',
    title: 'Speak with Mayor Aldric',
    instruction: 'Follow the golden beacon and click Mayor Aldric by the north road.',
    tip: 'NPCs with golden marks offer quests, shops, banking, and upgrades.',
    rewardText: '60 gp + 2 Bread',
    coinsReward: 60,
    bonusItemId: 'bread',
    bonusQty: 2,
    targetHint: 'npc_aldric',
  },
  {
    key: 'chop_tree',
    title: 'Gather Wood',
    instruction: 'Click any Oak or Pine tree near Oakhaven to chop logs.',
    tip: 'Logs fuel Firemaking for cooking food and can be fletched into arrows.',
    rewardText: '60 gp + 40 Woodcutting XP',
    coinsReward: 60,
    bonusSkill: 'woodcutting',
    bonusXp: 40,
    targetHint: 'nearest_tree',
  },
  {
    key: 'mine_ore',
    title: 'Mine Ore',
    instruction: 'Click a Copper or Tin rock east of town to mine ore.',
    tip: 'Smelt Copper + Tin at a Furnace into Bronze Bars, then forge gear at an Anvil.',
    rewardText: '60 gp + 40 Mining XP',
    coinsReward: 60,
    bonusSkill: 'mining',
    bonusXp: 40,
    targetHint: 'nearest_rock',
  },
  {
    key: 'catch_fish',
    title: 'Fish the Silver River',
    instruction: 'Click a shimmering fishing spot along the river bank.',
    tip: 'Cook raw fish over a campfire or range to heal safely in combat.',
    rewardText: '60 gp + 40 Fishing XP',
    coinsReward: 60,
    bonusSkill: 'fishing',
    bonusXp: 40,
    targetHint: 'nearest_fish',
  },
  {
    key: 'toggle_light',
    title: 'Light Your Torch',
    instruction: 'Click your Torch in your Inventory pack (or light icon) to illuminate the dark.',
    tip: 'Nights, storms, and dungeons get genuinely dark. Better lanterns shine farther!',
    rewardText: '50 gp',
    coinsReward: 50,
  },
  {
    key: 'open_guide_or_map',
    title: 'Chart the Realm',
    instruction: 'Open the World Map or inspect your Skills tab to finish training.',
    tip: 'Use Waystones and the World Map to track quests, resources, and regions.',
    rewardText: '120 gp + Brass Lantern',
    coinsReward: 120,
    bonusItemId: 'brass_lantern',
    bonusQty: 1,
  },
];

export type GuideTabId = 'start' | 'controls' | 'combat' | 'skilling' | 'world';

export interface GuideSectionCard {
  title: string;
  items: string[];
}

export interface GuideTabDef {
  id: GuideTabId;
  label: string;
  intro: string;
  cards: GuideSectionCard[];
}

export const GUIDE_TABS: GuideTabDef[] = [
  {
    id: 'start',
    label: 'Quick Start',
    intro: 'Welcome to Valeheart, a living fantasy realm inspired by classic open-world RPGs. Gather resources, master skills, uncover hidden shrines, and grow stronger at your own pace.',
    cards: [
      {
        title: 'First 10 Minutes',
        items: [
          'Talk to Mayor Aldric in Oakhaven Square for your opening quest.',
          'Chop logs, mine copper/tin ore, and fish along the Silver River.',
          'Cook your fish on a range or fire so you can heal during combat.',
          'Follow the main cobblestone and dirt roads to explore neighboring regions.',
        ],
      },
      {
        title: 'Core Progression Loop',
        items: [
          'Gathering skills feed crafting skills: Mining -> Smithing -> Stronger Armor & Weapons.',
          'Woodcutting -> Firemaking & Fletching; Fishing -> Cooking; Herblore -> Buff Draughts.',
          'Higher skill levels unlock rare resources, Agility shortcuts, and secret doors.',
          'NPCs react to your milestones, quests, and regional reputation.',
        ],
      },
    ],
  },
  {
    id: 'controls',
    label: 'Controls',
    intro: 'Valeheart supports both classic point-and-click play and direct keyboard movement. You can rebind keys anytime in Options -> Input.',
    cards: [
      {
        title: 'Movement & Interaction',
        items: [
          'Left-click ground, NPCs, resources, or enemies to walk and interact automatically.',
          'Use WASD (or Arrow keys) for direct movement and Space to attack/loot nearby.',
          'Right-click any entity or ground loot to open its full context menu.',
          'Walk close to dropped loot or click it directly — rare beams shine taller.',
        ],
      },
      {
        title: 'Camera & Shortcuts',
        items: [
          'Hold Right-click (or Middle-click) and drag to rotate the camera smoothly.',
          'Press Q / E to orbit left or right, and scroll the mouse wheel to zoom.',
          'Press Escape to close open windows or cancel menus.',
          'Toggle Reduced Motion, High Contrast, and Night Brightness in Options.',
        ],
      },
    ],
  },
  {
    id: 'combat',
    label: 'Combat',
    intro: 'Combat rewards smart preparation: bring food, watch enemy weaknesses, and swap combat styles when facing armored or magical foes.',
    cards: [
      {
        title: 'Weapon Styles & Weaknesses',
        items: [
          'Melee (Swords/Axes): reliable front-line strikes; strong vs archers & beasts.',
          'Ranged (Bows): strike from distance; strong vs mages and flying creatures.',
          'Magic (Staves/Runes): elemental bursts; melts heavily armored knights & golems.',
          'Equip shields, helmets, amulets, and rings to boost defense and max hits.',
        ],
      },
      {
        title: 'Survival & Death',
        items: [
          'Eat cooked food (Bread, Trout, Lobster, Honey Cake) mid-fight to restore HP.',
          'Brew potions and draughts for temporary strength, defense, or skilling boosts.',
          'Take Slayer contracts for bonus combat XP, gold, and rare trophy drops.',
          'Watch boss attack wind-ups and glowing telegraphs inside dungeons.',
        ],
      },
    ],
  },
  {
    id: 'skilling',
    label: 'Skilling',
    intro: 'Every skill unlocks real opportunities across the world rather than just flat numbers.',
    cards: [
      {
        title: 'Gathering & Production',
        items: [
          'Mining + Smithing: forge bronze, iron, steel, mithril, and frostite gear.',
          'Woodcutting + Firemaking + Fletching: craft campfires, bows, and arrows.',
          'Fishing + Cooking: turn river and ocean catches into hearty healing meals.',
          'Farming + Herblore: tend soil patches and brew potent adventure draughts.',
        ],
      },
      {
        title: 'Exploration & Mastery',
        items: [
          'Agility unlocks shortcut ledges, bridges, and quicker mountain routes.',
          'Construction upgrades your personal Oakhaven estate with crafting stations.',
          'Complete Achievement Diaries, Clue Scrolls, and Collections for unique rewards.',
          'Collect rare skilling & boss pets that follow beside you on your journeys.',
        ],
      },
    ],
  },
  {
    id: 'world',
    label: 'World & Light',
    intro: 'Time flows through dawn, daylight, sunset, dusk, and deep night. Weather shifts organically across biomes.',
    cards: [
      {
        title: 'Lighting & Darkness',
        items: [
          'Click a Torch, Brass Lantern, Warded Candle, or Sunstone Lantern in your pack to light it.',
          'Town lampposts glow warmly at dusk, and dungeon rooms require a personal light source.',
          'Adjust Night Brightness in Options -> Graphics if you prefer brighter shadows.',
          'Weather (Rain, Fog, Snow) changes atmosphere and visibility across regions.',
        ],
      },
      {
        title: 'Secrets & Travel',
        items: [
          'Follow cobblestones, dirt highways, boardwalks, and trails — every path leads somewhere.',
          'Inspect ancient Lore Stones, hidden wall seams, and repairable bridges.',
          'Unlock Waystones around Valeheart for rapid fast travel between towns.',
          'Watch for dynamic World Events and wandering merchants along major roads.',
        ],
      },
    ],
  },
];
