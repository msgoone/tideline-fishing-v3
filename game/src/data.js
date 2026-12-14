// TRIPLEHOOK species table: 18 species in 3 depth lanes, 5 rarity tiers.
// lane 0 = shallow, 1 = mid, 2 = deep. kg = typical weight, coins = base price.
export const SPECIES = [
  { name: 'Sun Minnow',   lane: 0, tier: 0, kg: 0.4, coins: 12,  body: '#ffd23f', fin: '#ff8c42', size: 46 },
  { name: 'Reed Perch',   lane: 0, tier: 0, kg: 0.8, coins: 22,  body: '#7bd88f', fin: '#2e8b57', size: 58 },
  { name: 'Bubble Carp',  lane: 0, tier: 1, kg: 1.6, coins: 45,  body: '#ffb3c7', fin: '#ff5d8f', size: 72 },
  { name: 'Sky Koi',      lane: 0, tier: 2, kg: 2.4, coins: 110, body: '#f4f1de', fin: '#e07a5f', size: 84 },
  { name: 'Coin Tetra',   lane: 0, tier: 3, kg: 0.6, coins: 260, body: '#ffe66d', fin: '#f4a259', size: 52 },
  { name: 'Lantern Fry',  lane: 0, tier: 4, kg: 1.1, coins: 620, body: '#fff3b0', fin: '#ff9f1c', size: 66 },
  { name: 'Striped Bass', lane: 1, tier: 0, kg: 2.2, coins: 55,  body: '#90e0a8', fin: '#1b7a43', size: 88 },
  { name: 'Coral Trout',  lane: 1, tier: 1, kg: 3.1, coins: 95,  body: '#ff9770', fin: '#d64550', size: 96 },
  { name: 'Moon Pike',    lane: 1, tier: 2, kg: 4.6, coins: 210, body: '#b8c0ff', fin: '#5a189a', size: 112 },
  { name: 'Ember Eel',    lane: 1, tier: 2, kg: 3.8, coins: 240, body: '#ff6b35', fin: '#9d0208', size: 118 },
  { name: 'Glass Ray',    lane: 1, tier: 3, kg: 5.4, coins: 480, body: '#caf0f8', fin: '#0077b6', size: 124 },
  { name: 'Crown Salmon', lane: 1, tier: 4, kg: 6.8, coins: 980, body: '#ff8fa3', fin: '#c9184a', size: 128 },
  { name: 'Stone Catfish',lane: 2, tier: 0, kg: 5.9, coins: 150, body: '#8d99ae', fin: '#2b2d42', size: 120 },
  { name: 'Violet Grouper',lane: 2, tier: 1, kg: 7.4, coins: 280, body: '#9d4edd', fin: '#3c096c', size: 132 },
  { name: 'Abyss Angler', lane: 2, tier: 2, kg: 6.2, coins: 520, body: '#4361ee', fin: '#7209b7', size: 126 },
  { name: 'Golden Sturgeon',lane: 2, tier: 3, kg: 11.5, coins: 1150, body: '#f9c74f', fin: '#b5651d', size: 148 },
  { name: 'Pearl Leviathan',lane: 2, tier: 4, kg: 16.0, coins: 2400, body: '#e0fbfc', fin: '#3d5a80', size: 164 },
  { name: 'Volcano Koi',  lane: 2, tier: 4, kg: 9.6, coins: 1800, body: '#ef476f', fin: '#ffd166', size: 140 },
];
export const TIER_NAMES = ['COMMON', 'FINE', 'RARE', 'EPIC', 'LEGEND'];
export const TIER_COLORS = ['#cfe8d8', '#8be28b', '#4cc9f0', '#c77dff', '#ffd60a'];
export const LANE_NAMES = ['SHALLOW x1', 'MID x2', 'DEEP x4'];
export const LANE_Y = [268, 402, 536];
export const SHOP = [
  { id: 'hook', name: 'GOLD HOOKS', desc: '+bite speed', base: 300 },
  { id: 'lure', name: 'GLOW LURES', desc: '+rare odds', base: 450 },
  { id: 'line', name: 'STEEL LINE', desc: '+tension cap', base: 380 },
];
export const COMBO_MULT = [1, 1, 2, 5]; // index = fish landed this cast: 1 fish x1, 2 fish x2, all 3 hooks x5
