import { RecipeDef } from '../types';

export const RECIPES: RecipeDef[] = [
  // === SMELTING (Furnace) ===
  {
    id: 'smelt_bronze',
    name: 'Bronze Bar',
    category: 'smelting',
    skill: 'smithing',
    level: 1,
    xp: 22,
    inputs: [
      { itemId: 'copper_ore', qty: 1 },
      { itemId: 'tin_ore', qty: 1 },
    ],
    output: { itemId: 'bronze_bar', qty: 1 },
    station: 'Furnace',
  },
  {
    id: 'smelt_iron',
    name: 'Iron Bar',
    category: 'smelting',
    skill: 'smithing',
    level: 15,
    xp: 35,
    inputs: [{ itemId: 'iron_ore', qty: 1 }],
    output: { itemId: 'iron_bar', qty: 1 },
    station: 'Furnace',
  },
  {
    id: 'smelt_steel',
    name: 'Steel Bar',
    category: 'smelting',
    skill: 'smithing',
    level: 30,
    xp: 55,
    inputs: [
      { itemId: 'iron_ore', qty: 1 },
      { itemId: 'coal', qty: 2 },
    ],
    output: { itemId: 'steel_bar', qty: 1 },
    station: 'Furnace',
  },
  {
    id: 'smelt_mithril',
    name: 'Mithril Bar',
    category: 'smelting',
    skill: 'smithing',
    level: 45,
    xp: 85,
    inputs: [
      { itemId: 'mithril_ore', qty: 1 },
      { itemId: 'coal', qty: 2 },
    ],
    output: { itemId: 'mithril_bar', qty: 1 },
    station: 'Furnace',
  },
  {
    id: 'smelt_adamant',
    name: 'Adamant Bar',
    category: 'smelting',
    skill: 'smithing',
    level: 60,
    xp: 120,
    inputs: [
      { itemId: 'adamant_ore', qty: 1 },
      { itemId: 'coal', qty: 3 },
    ],
    output: { itemId: 'adamant_bar', qty: 1 },
    station: 'Furnace',
  },
  {
    id: 'smelt_rune',
    name: 'Runite Bar',
    category: 'smelting',
    skill: 'smithing',
    level: 75,
    xp: 185,
    inputs: [
      { itemId: 'runite_ore', qty: 1 },
      { itemId: 'coal', qty: 4 },
    ],
    output: { itemId: 'rune_bar', qty: 1 },
    station: 'Furnace',
  },

  // === SMITHING (Anvil) ===
  { id: 'smith_bronze_sword', name: 'Bronze Sword', category: 'smithing', skill: 'smithing', level: 1, xp: 30, inputs: [{ itemId: 'bronze_bar', qty: 1 }], output: { itemId: 'bronze_sword', qty: 1 }, station: 'Anvil' },
  { id: 'smith_bronze_helm', name: 'Bronze Helm', category: 'smithing', skill: 'smithing', level: 3, xp: 45, inputs: [{ itemId: 'bronze_bar', qty: 2 }], output: { itemId: 'bronze_helm', qty: 1 }, station: 'Anvil' },
  { id: 'smith_bronze_plate', name: 'Bronze Platebody', category: 'smithing', skill: 'smithing', level: 6, xp: 85, inputs: [{ itemId: 'bronze_bar', qty: 3 }], output: { itemId: 'bronze_plate', qty: 1 }, station: 'Anvil' },
  { id: 'smith_iron_scimitar', name: 'Iron Scimitar', category: 'smithing', skill: 'smithing', level: 15, xp: 62, inputs: [{ itemId: 'iron_bar', qty: 2 }], output: { itemId: 'iron_scimitar', qty: 1 }, station: 'Anvil' },
  { id: 'smith_iron_axe', name: 'Iron Hatchet', category: 'smithing', skill: 'smithing', level: 16, xp: 48, inputs: [{ itemId: 'iron_bar', qty: 1 }], output: { itemId: 'iron_axe', qty: 1 }, station: 'Anvil' },
  { id: 'smith_iron_pick', name: 'Iron Pickaxe', category: 'smithing', skill: 'smithing', level: 16, xp: 52, inputs: [{ itemId: 'iron_bar', qty: 2 }], output: { itemId: 'iron_pickaxe', qty: 1 }, station: 'Anvil' },
  { id: 'smith_iron_plate', name: 'Iron Platebody', category: 'smithing', skill: 'smithing', level: 22, xp: 115, inputs: [{ itemId: 'iron_bar', qty: 3 }], output: { itemId: 'iron_plate', qty: 1 }, station: 'Anvil' },
  { id: 'smith_iron_arrows', name: 'Iron Arrows (×15)', category: 'smithing', skill: 'smithing', level: 15, xp: 40, inputs: [{ itemId: 'iron_bar', qty: 1 }, { itemId: 'feathers', qty: 10 }], output: { itemId: 'iron_arrow', qty: 15 }, station: 'Anvil' },
  { id: 'smith_steel_sword', name: 'Steel Longsword', category: 'smithing', skill: 'smithing', level: 30, xp: 110, inputs: [{ itemId: 'steel_bar', qty: 2 }], output: { itemId: 'steel_longsword', qty: 1 }, station: 'Anvil' },
  { id: 'smith_steel_plate', name: 'Steel Platebody', category: 'smithing', skill: 'smithing', level: 35, xp: 165, inputs: [{ itemId: 'steel_bar', qty: 3 }], output: { itemId: 'steel_plate', qty: 1 }, station: 'Anvil' },
  { id: 'smith_steel_arrows', name: 'Steel Arrows (×15)', category: 'smithing', skill: 'smithing', level: 30, xp: 65, inputs: [{ itemId: 'steel_bar', qty: 1 }, { itemId: 'feathers', qty: 10 }], output: { itemId: 'steel_arrow', qty: 15 }, station: 'Anvil' },
  { id: 'smith_mithril_scimitar', name: 'Mithril Scimitar', category: 'smithing', skill: 'smithing', level: 45, xp: 175, inputs: [{ itemId: 'mithril_bar', qty: 2 }], output: { itemId: 'mithril_scimitar', qty: 1 }, station: 'Anvil' },
  { id: 'smith_mithril_plate', name: 'Mithril Platebody', category: 'smithing', skill: 'smithing', level: 50, xp: 245, inputs: [{ itemId: 'mithril_bar', qty: 3 }], output: { itemId: 'mithril_plate', qty: 1 }, station: 'Anvil' },
  { id: 'smith_adamant_sword', name: 'Adamant Blade', category: 'smithing', skill: 'smithing', level: 60, xp: 240, inputs: [{ itemId: 'adamant_bar', qty: 2 }], output: { itemId: 'adamant_sword', qty: 1 }, station: 'Anvil' },
  { id: 'smith_adamant_plate', name: 'Adamant Platebody', category: 'smithing', skill: 'smithing', level: 65, xp: 340, inputs: [{ itemId: 'adamant_bar', qty: 3 }], output: { itemId: 'adamant_plate', qty: 1 }, station: 'Anvil' },
  { id: 'smith_rune_scimitar', name: 'Runite Scimitar', category: 'smithing', skill: 'smithing', level: 75, xp: 380, inputs: [{ itemId: 'rune_bar', qty: 2 }], output: { itemId: 'rune_scimitar', qty: 1 }, station: 'Anvil' },
  { id: 'smith_rune_plate', name: 'Runite Platebody', category: 'smithing', skill: 'smithing', level: 80, xp: 560, inputs: [{ itemId: 'rune_bar', qty: 3 }], output: { itemId: 'rune_plate', qty: 1 }, station: 'Anvil' },

  // === COOKING (Range / Campfire) ===
  { id: 'cook_shrimp', name: 'Shrimps', category: 'cooking', skill: 'cooking', level: 1, xp: 30, inputs: [{ itemId: 'raw_shrimp', qty: 1 }], output: { itemId: 'cooked_shrimp', qty: 1 }, station: 'Range' },
  { id: 'cook_bread', name: 'Hearth Bread', category: 'cooking', skill: 'cooking', level: 1, xp: 40, inputs: [{ itemId: 'wheat', qty: 1 }], output: { itemId: 'bread', qty: 1 }, station: 'Range' },
  { id: 'cook_trout', name: 'Silver Trout', category: 'cooking', skill: 'cooking', level: 15, xp: 70, inputs: [{ itemId: 'raw_trout', qty: 1 }], output: { itemId: 'cooked_trout', qty: 1 }, station: 'Range' },
  { id: 'cook_salmon', name: 'Salmon Fillet', category: 'cooking', skill: 'cooking', level: 25, xp: 95, inputs: [{ itemId: 'raw_salmon', qty: 1 }], output: { itemId: 'cooked_salmon', qty: 1 }, station: 'Range' },
  { id: 'cook_lobster', name: 'Lobster', category: 'cooking', skill: 'cooking', level: 40, xp: 135, inputs: [{ itemId: 'raw_lobster', qty: 1 }], output: { itemId: 'cooked_lobster', qty: 1 }, station: 'Range' },
  { id: 'cook_shark', name: 'Charred Shark', category: 'cooking', skill: 'cooking', level: 60, xp: 220, inputs: [{ itemId: 'raw_shark', qty: 1 }], output: { itemId: 'cooked_shark', qty: 1 }, station: 'Range' },

  // === FLETCHING ===
  { id: 'fletch_arrows', name: 'Bronze Arrows (×15)', category: 'fletching', skill: 'fletching', level: 1, xp: 28, inputs: [{ itemId: 'logs', qty: 1 }, { itemId: 'feathers', qty: 10 }], output: { itemId: 'bronze_arrow', qty: 15 }, station: 'Knife / Workbench' },
  { id: 'fletch_shortbow', name: 'Shortbow', category: 'fletching', skill: 'fletching', level: 1, xp: 32, inputs: [{ itemId: 'logs', qty: 2 }], output: { itemId: 'shortbow', qty: 1 }, station: 'Knife / Workbench' },
  { id: 'fletch_oak_bow', name: 'Oak Shortbow', category: 'fletching', skill: 'fletching', level: 15, xp: 62, inputs: [{ itemId: 'oak_logs', qty: 2 }], output: { itemId: 'oak_bow', qty: 1 }, station: 'Knife / Workbench' },
  { id: 'fletch_willow_bow', name: 'Willow Bow', category: 'fletching', skill: 'fletching', level: 30, xp: 105, inputs: [{ itemId: 'willow_logs', qty: 2 }], output: { itemId: 'willow_bow', qty: 1 }, station: 'Knife / Workbench' },
  { id: 'fletch_yew_bow', name: 'Yew Longbow', category: 'fletching', skill: 'fletching', level: 45, xp: 165, inputs: [{ itemId: 'yew_logs', qty: 2 }], output: { itemId: 'yew_bow', qty: 1 }, station: 'Knife / Workbench' },
  { id: 'fletch_magic_bow', name: 'Magic Bow', category: 'fletching', skill: 'fletching', level: 65, xp: 265, inputs: [{ itemId: 'magic_logs', qty: 2 }], output: { itemId: 'magic_bow', qty: 1 }, station: 'Knife / Workbench' },
  { id: 'fletch_rune_arrows', name: 'Runite Arrows (×15)', category: 'fletching', skill: 'fletching', level: 60, xp: 160, inputs: [{ itemId: 'yew_logs', qty: 1 }, { itemId: 'rune_bar', qty: 1 }, { itemId: 'feathers', qty: 10 }], output: { itemId: 'rune_arrow', qty: 15 }, station: 'Knife / Workbench' },

  // === CRAFTING ===
  { id: 'craft_leather_cowl', name: 'Leather Cowl', category: 'crafting', skill: 'crafting', level: 1, xp: 26, inputs: [{ itemId: 'cowhide', qty: 1 }], output: { itemId: 'leather_cowl', qty: 1 }, station: 'Spinning Wheel' },
  { id: 'craft_leather_body', name: 'Leather Body', category: 'crafting', skill: 'crafting', level: 5, xp: 45, inputs: [{ itemId: 'cowhide', qty: 2 }], output: { itemId: 'leather_body', qty: 1 }, station: 'Spinning Wheel' },
  { id: 'craft_sapphire', name: 'Cut Sapphire', category: 'crafting', skill: 'crafting', level: 12, xp: 52, inputs: [{ itemId: 'uncut_sapphire', qty: 1 }], output: { itemId: 'sapphire', qty: 1 }, station: 'Spinning Wheel' },
  { id: 'craft_studded', name: 'Studded Ranger Mail', category: 'crafting', skill: 'crafting', level: 22, xp: 98, inputs: [{ itemId: 'cowhide', qty: 2 }, { itemId: 'iron_bar', qty: 1 }], output: { itemId: 'studded_body', qty: 1 }, station: 'Spinning Wheel' },
  { id: 'craft_ruby', name: 'Cut Ruby', category: 'crafting', skill: 'crafting', level: 28, xp: 85, inputs: [{ itemId: 'uncut_ruby', qty: 1 }], output: { itemId: 'ruby', qty: 1 }, station: 'Spinning Wheel' },
  { id: 'craft_wizard_robe', name: 'Arcane Robes', category: 'crafting', skill: 'crafting', level: 25, xp: 120, inputs: [{ itemId: 'silk', qty: 3 }, { itemId: 'water_rune', qty: 5 }], output: { itemId: 'wizard_robe', qty: 1 }, station: 'Spinning Wheel' },
  { id: 'craft_amulet_power', name: 'Amulet of Power', category: 'crafting', skill: 'crafting', level: 35, xp: 165, inputs: [{ itemId: 'sapphire', qty: 1 }, { itemId: 'silk', qty: 1 }, { itemId: 'coins', qty: 150 }], output: { itemId: 'amulet_power', qty: 1 }, station: 'Spinning Wheel' },
  { id: 'craft_ruby_ring', name: 'Ruby Ring', category: 'crafting', skill: 'crafting', level: 38, xp: 145, inputs: [{ itemId: 'ruby', qty: 1 }, { itemId: 'coins', qty: 100 }], output: { itemId: 'ruby_ring', qty: 1 }, station: 'Spinning Wheel' },
  { id: 'craft_diamond_signet', name: 'Diamond Signet', category: 'crafting', skill: 'crafting', level: 55, xp: 280, inputs: [{ itemId: 'diamond', qty: 1 }, { itemId: 'rune_bar', qty: 1 }], output: { itemId: 'diamond_signet', qty: 1 }, station: 'Spinning Wheel' },

  // === HERBLORE ===
  { id: 'herb_attack', name: 'Attack Potion', category: 'herblore', skill: 'herblore', level: 1, xp: 36, inputs: [{ itemId: 'sunleaf', qty: 1 }, { itemId: 'vial', qty: 1 }], output: { itemId: 'attack_potion', qty: 1 }, station: 'Apothecary Table' },
  { id: 'herb_antipoison', name: 'Antipoison Tonic', category: 'herblore', skill: 'herblore', level: 12, xp: 62, inputs: [{ itemId: 'moonherb', qty: 1 }, { itemId: 'vial', qty: 1 }], output: { itemId: 'antipoison', qty: 1 }, station: 'Apothecary Table' },
  { id: 'herb_strength', name: 'Strength Potion', category: 'herblore', skill: 'herblore', level: 22, xp: 92, inputs: [{ itemId: 'sunleaf', qty: 1 }, { itemId: 'moonherb', qty: 1 }, { itemId: 'vial', qty: 1 }], output: { itemId: 'strength_potion', qty: 1 }, station: 'Apothecary Table' },
  { id: 'herb_prayer', name: 'Prayer Draught', category: 'herblore', skill: 'herblore', level: 32, xp: 135, inputs: [{ itemId: 'moonherb', qty: 1 }, { itemId: 'bones', qty: 1 }, { itemId: 'vial', qty: 1 }], output: { itemId: 'prayer_potion', qty: 1 }, station: 'Apothecary Table' },
  { id: 'herb_ward_elixir', name: 'Fen Ward Elixir', category: 'herblore', skill: 'herblore', level: 15, xp: 160, inputs: [{ itemId: 'sunleaf', qty: 1 }, { itemId: 'moonherb', qty: 1 }, { itemId: 'water_rune', qty: 3 }], output: { itemId: 'ward_elixir', qty: 1 }, station: 'Apothecary Table', description: 'Required for Draught of the Fen.' },
  { id: 'herb_super_combat', name: 'Super Combat Elixir', category: 'herblore', skill: 'herblore', level: 48, xp: 240, inputs: [{ itemId: 'emberroot', qty: 1 }, { itemId: 'moonherb', qty: 1 }, { itemId: 'vial', qty: 1 }], output: { itemId: 'super_combat_potion', qty: 1 }, station: 'Apothecary Table' },

  // === RUNECRAFTING ===
  { id: 'rc_air', name: 'Air Runes (×4)', category: 'runecrafting', skill: 'runecrafting', level: 1, xp: 28, inputs: [{ itemId: 'rune_essence', qty: 1 }], output: { itemId: 'air_rune', qty: 4 }, station: 'Elemental Altar', altarElement: 'air' },
  { id: 'rc_water', name: 'Water Runes (×4)', category: 'runecrafting', skill: 'runecrafting', level: 1, xp: 30, inputs: [{ itemId: 'rune_essence', qty: 1 }], output: { itemId: 'water_rune', qty: 4 }, station: 'Elemental Altar', altarElement: 'water' },
  { id: 'rc_earth', name: 'Earth Runes (×3)', category: 'runecrafting', skill: 'runecrafting', level: 12, xp: 38, inputs: [{ itemId: 'rune_essence', qty: 1 }], output: { itemId: 'earth_rune', qty: 3 }, station: 'Elemental Altar', altarElement: 'earth' },
  { id: 'rc_nature', name: 'Nature Runes (×2)', category: 'runecrafting', skill: 'runecrafting', level: 18, xp: 52, inputs: [{ itemId: 'rune_essence', qty: 1 }], output: { itemId: 'nature_rune', qty: 2 }, station: 'Elemental Altar', altarElement: 'nature' },
  { id: 'rc_fire', name: 'Fire Runes (×3)', category: 'runecrafting', skill: 'runecrafting', level: 25, xp: 64, inputs: [{ itemId: 'rune_essence', qty: 1 }], output: { itemId: 'fire_rune', qty: 3 }, station: 'Elemental Altar', altarElement: 'fire' },
  { id: 'rc_chaos', name: 'Chaos Runes (×2)', category: 'runecrafting', skill: 'runecrafting', level: 40, xp: 90, inputs: [{ itemId: 'rune_essence', qty: 1 }], output: { itemId: 'chaos_rune', qty: 2 }, station: 'Elemental Altar', altarElement: 'chaos' },
  { id: 'rc_blood', name: 'Blood Runes (×2)', category: 'runecrafting', skill: 'runecrafting', level: 55, xp: 145, inputs: [{ itemId: 'rune_essence', qty: 1 }], output: { itemId: 'blood_rune', qty: 2 }, station: 'Elemental Altar', altarElement: 'blood' },

  // === CONSTRUCTION ===
  { id: 'con_plank', name: 'Saw Oak Plank (×2)', category: 'construction', skill: 'construction', level: 1, xp: 30, inputs: [{ itemId: 'oak_logs', qty: 1 }, { itemId: 'coins', qty: 15 }], output: { itemId: 'plank', qty: 2 }, station: 'Estate Workbench' },
  { id: 'con_plank_basic', name: 'Saw Plank (from Logs)', category: 'construction', skill: 'construction', level: 1, xp: 20, inputs: [{ itemId: 'logs', qty: 2 }, { itemId: 'coins', qty: 10 }], output: { itemId: 'plank', qty: 1 }, station: 'Estate Workbench' },
  { id: 'con_plank_amber', name: 'Saw Amber Plank (×4)', category: 'construction', skill: 'construction', level: 22, xp: 68, inputs: [{ itemId: 'amber_logs', qty: 1 }, { itemId: 'coins', qty: 25 }], output: { itemId: 'plank', qty: 4 }, station: 'Estate Workbench' },

  // === NEW SMELTING & SMITHING (FROSTSTEEL & SUN) ===
  { id: 'smelt_frost', name: 'Froststeel Bar', category: 'smelting', skill: 'smithing', level: 55, xp: 145, inputs: [{ itemId: 'frost_ore', qty: 1 }, { itemId: 'coal', qty: 2 }], output: { itemId: 'frost_bar', qty: 1 }, station: 'Furnace' },
  { id: 'smith_frostplate', name: 'Froststeel Plate', category: 'smithing', skill: 'smithing', level: 62, xp: 390, inputs: [{ itemId: 'frost_bar', qty: 3 }, { itemId: 'frost_shard', qty: 1 }], output: { itemId: 'frostplate', qty: 1 }, station: 'Anvil' },
  { id: 'smith_frost_halberd', name: 'Glacier Halberd', category: 'smithing', skill: 'smithing', level: 68, xp: 450, inputs: [{ itemId: 'frost_bar', qty: 2 }, { itemId: 'frost_shard', qty: 2 }], output: { itemId: 'frost_halberd', qty: 1 }, station: 'Anvil' },
  { id: 'smith_sun_scimitar', name: 'Sunspire Scimitar', category: 'smithing', skill: 'smithing', level: 48, xp: 220, inputs: [{ itemId: 'mithril_bar', qty: 2 }, { itemId: 'sun_scarab', qty: 1 }], output: { itemId: 'sun_scimitar', qty: 1 }, station: 'Anvil' },

  // === NEW COOKING & FEASTS ===
  { id: 'cook_crab', name: 'Spiced Crab', category: 'cooking', skill: 'cooking', level: 18, xp: 76, inputs: [{ itemId: 'raw_crab', qty: 1 }], output: { itemId: 'cooked_crab', qty: 1 }, station: 'Range' },
  { id: 'cook_venison', name: 'Roasted Venison', category: 'cooking', skill: 'cooking', level: 28, xp: 112, inputs: [{ itemId: 'raw_venison', qty: 1 }], output: { itemId: 'roasted_venison', qty: 1 }, station: 'Range' },
  { id: 'cook_honey_cake', name: 'Meadow Honey Cake', category: 'cooking', skill: 'cooking', level: 22, xp: 98, inputs: [{ itemId: 'wheat', qty: 1 }, { itemId: 'honey', qty: 1 }], output: { itemId: 'honey_cake', qty: 1 }, station: 'Range' },
  { id: 'cook_spiced_stew', name: 'Sun-Spiced Stew', category: 'cooking', skill: 'cooking', level: 36, xp: 148, inputs: [{ itemId: 'cooked_crab', qty: 1 }, { itemId: 'sun_spice', qty: 1 }], output: { itemId: 'spiced_stew', qty: 1 }, station: 'Range' },
  { id: 'cook_frost_salmon', name: 'Frost Salmon', category: 'cooking', skill: 'cooking', level: 48, xp: 195, inputs: [{ itemId: 'raw_frost_salmon', qty: 1 }], output: { itemId: 'cooked_frost_salmon', qty: 1 }, station: 'Range' },
  { id: 'cook_golden_pie', name: 'Golden Feast Pie', category: 'cooking', skill: 'cooking', level: 52, xp: 235, inputs: [{ itemId: 'wheat', qty: 2 }, { itemId: 'honey', qty: 1 }, { itemId: 'sun_spice', qty: 1 }], output: { itemId: 'golden_pie', qty: 1 }, station: 'Range' },
  { id: 'cook_ember_soup', name: 'Ember Pepper Soup', category: 'cooking', skill: 'cooking', level: 55, xp: 250, inputs: [{ itemId: 'cooked_lobster', qty: 1 }, { itemId: 'emberroot', qty: 1 }], output: { itemId: 'ember_soup', qty: 1 }, station: 'Range' },
  { id: 'cook_sun_feast', name: 'Royal Sun Feast', category: 'cooking', skill: 'cooking', level: 68, xp: 420, inputs: [{ itemId: 'cooked_shark', qty: 1 }, { itemId: 'roasted_venison', qty: 1 }, { itemId: 'sun_spice', qty: 1 }], output: { itemId: 'sun_feast', qty: 1 }, station: 'Range' },

  // === NEW CRAFTING ===
  { id: 'craft_emerald', name: 'Cut Emerald', category: 'crafting', skill: 'crafting', level: 20, xp: 68, inputs: [{ itemId: 'uncut_emerald', qty: 1 }], output: { itemId: 'emerald', qty: 1 }, station: 'Spinning Wheel' },
  { id: 'craft_emerald_amulet', name: 'Emerald Amulet', category: 'crafting', skill: 'crafting', level: 32, xp: 145, inputs: [{ itemId: 'emerald', qty: 1 }, { itemId: 'silk', qty: 1 }, { itemId: 'coins', qty: 120 }], output: { itemId: 'emerald_amulet', qty: 1 }, station: 'Spinning Wheel' },
  { id: 'craft_desert_cloak', name: 'Dune Nomad Cloak', category: 'crafting', skill: 'crafting', level: 36, xp: 165, inputs: [{ itemId: 'silk', qty: 3 }, { itemId: 'sun_spice', qty: 1 }], output: { itemId: 'desert_cloak', qty: 1 }, station: 'Spinning Wheel' },

  // === NEW HERBLORE DRAUGHTS & BUFF ELIXIRS ===
  { id: 'herb_gatherers', name: 'Gatherer’s Draught', category: 'herblore', skill: 'herblore', level: 10, xp: 65, inputs: [{ itemId: 'sunleaf', qty: 1 }, { itemId: 'honey', qty: 1 }, { itemId: 'vial', qty: 1 }], output: { itemId: 'gatherers_draught', qty: 1 }, station: 'Apothecary Table' },
  { id: 'herb_swiftness', name: 'Windstep Draught', category: 'herblore', skill: 'herblore', level: 18, xp: 88, inputs: [{ itemId: 'sunleaf', qty: 1 }, { itemId: 'air_rune', qty: 2 }, { itemId: 'vial', qty: 1 }], output: { itemId: 'swiftness_draught', qty: 1 }, station: 'Apothecary Table' },
  { id: 'herb_vitality', name: 'Vitality Flask', category: 'herblore', skill: 'herblore', level: 28, xp: 125, inputs: [{ itemId: 'moonherb', qty: 1 }, { itemId: 'honey', qty: 1 }, { itemId: 'vial', qty: 1 }], output: { itemId: 'vitality_flask', qty: 1 }, station: 'Apothecary Table' },
  { id: 'herb_fire_ward', name: 'Fire Ward Draught', category: 'herblore', skill: 'herblore', level: 34, xp: 155, inputs: [{ itemId: 'emberroot', qty: 1 }, { itemId: 'water_rune', qty: 3 }, { itemId: 'vial', qty: 1 }], output: { itemId: 'fire_ward_draught', qty: 1 }, station: 'Apothecary Table' },
  { id: 'herb_frost_ward', name: 'Frost Ward Draught', category: 'herblore', skill: 'herblore', level: 38, xp: 175, inputs: [{ itemId: 'frost_lotus', qty: 1 }, { itemId: 'fire_rune', qty: 3 }, { itemId: 'vial', qty: 1 }], output: { itemId: 'frost_ward_draught', qty: 1 }, station: 'Apothecary Table' },
  { id: 'herb_sage', name: 'Sage’s Elixir', category: 'herblore', skill: 'herblore', level: 42, xp: 195, inputs: [{ itemId: 'voidbloom', qty: 1 }, { itemId: 'moonherb', qty: 1 }, { itemId: 'vial', qty: 1 }], output: { itemId: 'sage_elixir', qty: 1 }, station: 'Apothecary Table' },
  { id: 'herb_berserker', name: 'Berserker Elixir', category: 'herblore', skill: 'herblore', level: 54, xp: 295, inputs: [{ itemId: 'emberroot', qty: 1 }, { itemId: 'sun_spice', qty: 1 }, { itemId: 'vial', qty: 1 }], output: { itemId: 'berserker_elixir', qty: 1 }, station: 'Apothecary Table' },
  { id: 'herb_vampiric', name: 'Vampiric Draught', category: 'herblore', skill: 'herblore', level: 58, xp: 330, inputs: [{ itemId: 'voidbloom', qty: 1 }, { itemId: 'blood_rune', qty: 2 }, { itemId: 'vial', qty: 1 }], output: { itemId: 'vampiric_draught', qty: 1 }, station: 'Apothecary Table' },
  { id: 'herb_xp_incense', name: 'Scholar’s Incense', category: 'herblore', skill: 'herblore', level: 45, xp: 225, inputs: [{ itemId: 'voidbloom', qty: 1 }, { itemId: 'frost_lotus', qty: 1 }, { itemId: 'vial', qty: 1 }], output: { itemId: 'xp_incense', qty: 1 }, station: 'Apothecary Table' },

  // === LEGENDARY ARCHAEOLOGY RELIC UPGRADES ===
  { id: 'relic_dawnbreaker', name: 'Reforge Dawnbreaker', category: 'smithing', skill: 'smithing', level: 55, xp: 520, inputs: [{ itemId: 'sun_scimitar', qty: 1 }, { itemId: 'relic_sunblade_hilt', qty: 1 }, { itemId: 'rune_bar', qty: 2 }], output: { itemId: 'dawnbreaker_scimitar', qty: 1 }, station: 'Anvil', description: 'Unite the Sunspire Scimitar with an ancient Solar Hilt Relic.' },
  { id: 'relic_elderwood', name: 'Bind Elderwood Fang', category: 'crafting', skill: 'crafting', level: 50, xp: 480, inputs: [{ itemId: 'briarfang', qty: 1 }, { itemId: 'relic_briar_totem', qty: 1 }, { itemId: 'voidbloom', qty: 3 }], output: { itemId: 'elderwood_fang', qty: 1 }, station: 'Craft Workbench', description: 'Fuse Briarfang with the excavated Heartwood Totem.' },
  { id: 'relic_astral_staff', name: 'Attune Astral Voidstaff', category: 'runecrafting', skill: 'runecrafting', level: 52, xp: 560, inputs: [{ itemId: 'vaelkor_staff', qty: 1 }, { itemId: 'relic_star_astrolabe', qty: 1 }, { itemId: 'blood_rune', qty: 12 }], output: { itemId: 'astral_voidstaff', qty: 1 }, station: 'Runecraft Altar', description: 'Unify Vaelkor’s Staff with the Starfall Astrolabe.' },
];
