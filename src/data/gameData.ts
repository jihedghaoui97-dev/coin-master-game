import {
  CardDef,
  GameState,
  MockPlayer,
  SymbolId,
  TreasureMilestone,
  VillageDef,
} from '../types/game';

export const ASSETS = {
  heroBanner: '/src/assets/images/kingdom_hero_banner_1798730730135.jpg',
  oasisVillage: '/src/assets/images/village_oasis_palace_1798730730244.jpg',
  starlightVillage: '/src/assets/images/village_starlight_citadel_1798730730368.jpg',
  goldEmblem: '/src/assets/images/gold_card_emblem_1798730730940.jpg',
  silverEmblem: '/src/assets/images/silver_card_emblem_1798730731415.jpg',
  village3dOasis: '/src/assets/images/village_3d_oasis_1798732528400.jpg',
  bldPalace3d: '/src/assets/images/bld_palace_3d_1798732529051.jpg',
  bldTower3d: '/src/assets/images/bld_tower_3d_1798732529081.jpg',
  bldHouse3d: '/src/assets/images/bld_house_3d_1798732530067.jpg',
  bldSouk3d: '/src/assets/images/bld_souk_3d_1798732530930.jpg',
  bldGate3d: '/src/assets/images/bld_gate_3d_1798732530653.jpg',
};

export const SYMBOL_ORDER: SymbolId[] = [
  'coins',
  'gems',
  'attack',
  'raid',
  'shield',
  'spins',
];

export const SYMBOL_META: Record<
  SymbolId,
  {
    label: { ar: string; fr: string };
    desc: { ar: string; fr: string };
    accent: string;
    ring: string;
    bg: string;
    weight: number;
  }
> = {
  coins: {
    label: { ar: 'فلوس', fr: 'Pièces' },
    desc: { ar: 'كنز ذهب', fr: 'Or du royaume' },
    accent: '#fbbf24',
    ring: 'border-amber-400/70',
    bg: 'from-amber-900/60 via-amber-800/40 to-purple-950/80',
    weight: 30,
  },
  gems: {
    label: { ar: 'مجوهرات', fr: 'Joyaux' },
    desc: { ar: 'قوة وتطوير', fr: 'Pouvoirs rares' },
    accent: '#d946ef',
    ring: 'border-fuchsia-400/70',
    bg: 'from-fuchsia-900/60 via-purple-800/45 to-purple-950/80',
    weight: 18,
  },
  attack: {
    label: { ar: 'هجوم', fr: 'Attaque' },
    desc: { ar: 'مطرقة عالعدو', fr: 'Marteau rival' },
    accent: '#f97316',
    ring: 'border-orange-400/70',
    bg: 'from-orange-950/70 via-red-900/40 to-purple-950/80',
    weight: 16,
  },
  raid: {
    label: { ar: 'سرقة كنز', fr: 'Vol Trésor' },
    desc: { ar: 'احفر الخزينة', fr: 'Ouvre le coffre' },
    accent: '#f59e0b',
    ring: 'border-yellow-300/70',
    bg: 'from-yellow-900/55 via-amber-900/40 to-purple-950/80',
    weight: 14,
  },
  shield: {
    label: { ar: 'درع', fr: 'Bouclier' },
    desc: { ar: 'يحمي قريتك', fr: 'Protège le village' },
    accent: '#38bdf8',
    ring: 'border-sky-400/70',
    bg: 'from-sky-950/70 via-indigo-900/45 to-purple-950/80',
    weight: 12,
  },
  spins: {
    label: { ar: 'سبينات', fr: 'Spins +' },
    desc: { ar: 'دورات زيادة', fr: 'Tours bonus' },
    accent: '#4ade80',
    ring: 'border-emerald-400/70',
    bg: 'from-emerald-950/70 via-teal-900/40 to-purple-950/80',
    weight: 10,
  },
};

export const VILLAGES: VillageDef[] = [
  {
    id: 'oasis_doree',
    index: 0,
    name: { ar: 'قرية الواحة الذهبية', fr: 'Oasis Dorée' },
    subtitle: { ar: 'سماء صافية ونخيل وذهب', fr: 'Palmiers, soleil et or' },
    image: ASSETS.oasisVillage,
    completionBonus: { coins: 15000, gems: 35, spins: 25 },
    buildings: [
      { id: 'o_palace', name: { ar: 'القصر الذهبي', fr: 'Palais Doré' }, baseCost: 1200, icon: 'palace' },
      { id: 'o_tower', name: { ar: 'برج القمر', fr: 'Tour de Lune' }, baseCost: 1100, icon: 'tower' },
      { id: 'o_fountain', name: { ar: 'دار الياقوت', fr: 'Maison Rubis' }, baseCost: 850, icon: 'house' },
      { id: 'o_bazaar', name: { ar: 'سوق الحرير', fr: 'Souk de Soie' }, baseCost: 950, icon: 'bazaar' },
      { id: 'o_gate', name: { ar: 'باب الواحة', fr: 'Porte de l’Oasis' }, baseCost: 750, icon: 'gate' },
    ],
  },
  {
    id: 'carthage_royale',
    index: 1,
    name: { ar: 'قصر قرطاج الملكي', fr: 'Palais de Carthage' },
    subtitle: { ar: 'غروب ذهبي وتيجان البحر', fr: 'Coucher doré et couronnes' },
    image: ASSETS.heroBanner,
    completionBonus: { coins: 30000, gems: 55, spins: 35 },
    buildings: [
      { id: 'c_palace', name: { ar: 'قصر قرطاج', fr: 'Palais Carthage' }, baseCost: 2600, icon: 'palace' },
      { id: 'c_tower', name: { ar: 'برج المنارة', fr: 'Tour du Phare' }, baseCost: 2400, icon: 'tower' },
      { id: 'c_fountain', name: { ar: 'دار المرجان', fr: 'Maison Corail' }, baseCost: 1900, icon: 'house' },
      { id: 'c_bazaar', name: { ar: 'سوق اللؤلؤ', fr: 'Souk des Perles' }, baseCost: 2200, icon: 'bazaar' },
      { id: 'c_gate', name: { ar: 'باب المجد', fr: 'Porte Royale' }, baseCost: 1700, icon: 'gate' },
    ],
  },
  {
    id: 'starlight_amethyst',
    index: 2,
    name: { ar: 'مملكة النجوم البنفسجية', fr: 'Citadelle Améthyste' },
    subtitle: { ar: 'أبراج الكريستال فوق السحاب', fr: 'Tours de cristal et étoiles' },
    image: ASSETS.starlightVillage,
    completionBonus: { coins: 55000, gems: 80, spins: 45 },
    buildings: [
      { id: 's_palace', name: { ar: 'قصر الأرجوان', fr: 'Palais Pourpre' }, baseCost: 4800, icon: 'palace' },
      { id: 's_tower', name: { ar: 'برج المجرة', fr: 'Tour Stellaire' }, baseCost: 4300, icon: 'tower' },
      { id: 's_fountain', name: { ar: 'دار النجوم', fr: 'Maison Étoile' }, baseCost: 3400, icon: 'house' },
      { id: 's_bazaar', name: { ar: 'سوق الجواهر', fr: 'Souk des Gemmes' }, baseCost: 4000, icon: 'bazaar' },
      { id: 's_gate', name: { ar: 'باب الكريستال', fr: 'Porte Cristal' }, baseCost: 3100, icon: 'gate' },
    ],
  },
  {
    id: 'diamond_sky',
    index: 3,
    name: { ar: 'حصن الماس السماوي', fr: 'Forteresse Diamant' },
    subtitle: { ar: 'قمة مملكة المجوهرات', fr: 'Sommet du royaume' },
    image: ASSETS.starlightVillage,
    completionBonus: { coins: 90000, gems: 120, spins: 60 },
    buildings: [
      { id: 'd_palace', name: { ar: 'قصر الماس', fr: 'Palais Diamant' }, baseCost: 8000, icon: 'palace' },
      { id: 'd_tower', name: { ar: 'برج النور', fr: 'Tour de Lumière' }, baseCost: 7200, icon: 'tower' },
      { id: 'd_fountain', name: { ar: 'دار السلطان', fr: 'Maison Royale' }, baseCost: 5800, icon: 'house' },
      { id: 'd_bazaar', name: { ar: 'سوق الكنوز', fr: 'Souk Impérial' }, baseCost: 6800, icon: 'bazaar' },
      { id: 'd_gate', name: { ar: 'باب التاج', fr: 'Porte Couronne' }, baseCost: 5200, icon: 'gate' },
    ],
  },
];

export const CARDS_CATALOG: CardDef[] = [
  // 10 Silver Cards (common, tradeable between players)
  {
    id: 's_jasmine',
    rarity: 'silver',
    name: { ar: 'مشموم الياسمين', fr: 'Jasmin d’Argent' },
    description: { ar: 'رمز البهجة التونسية، تتبدل بسهولة مع الأصحاب.', fr: 'Échangeable avec vos amis.' },
    setName: { ar: 'كنوز تونس', fr: 'Trésors de Tunisie' },
    tradeValueCoins: 500,
    emblemVariant: 0,
  },
  {
    id: 's_lantern',
    rarity: 'silver',
    name: { ar: 'فانوس السهرة', fr: 'Lanterne du Soir' },
    description: { ar: 'يضوّي دروب الواحة في ليالي الكنز.', fr: 'Éclaire la route du trésor.' },
    setName: { ar: 'كنوز تونس', fr: 'Trésors de Tunisie' },
    tradeValueCoins: 600,
    emblemVariant: 1,
  },
  {
    id: 's_key',
    rarity: 'silver',
    name: { ar: 'مفتاح الخزينة', fr: 'Clé du Coffre' },
    description: { ar: 'يفتح أبواب الأسواق والغنائم.', fr: 'Ouvre les marchés du royaume.' },
    setName: { ar: 'كنوز تونس', fr: 'Trésors de Tunisie' },
    tradeValueCoins: 650,
    emblemVariant: 2,
  },
  {
    id: 's_ring',
    rarity: 'silver',
    name: { ar: 'خاتم الفيروز', fr: 'Bague Turquoise' },
    description: { ar: 'قطعة فضية مزيّنة بحجرة سماوية.', fr: 'Argent fin serti de turquoise.' },
    setName: { ar: 'حليّ الفضة', fr: 'Bijoux d’Argent' },
    tradeValueCoins: 700,
    emblemVariant: 3,
  },
  {
    id: 's_shield',
    rarity: 'silver',
    name: { ar: 'درع الحارس', fr: 'Écu du Gardien' },
    description: { ar: 'يحكي على شجاعة حراس القصر.', fr: 'Symbole des gardiens royaux.' },
    setName: { ar: 'حليّ الفضة', fr: 'Bijoux d’Argent' },
    tradeValueCoins: 750,
    emblemVariant: 4,
  },
  {
    id: 's_compass',
    rarity: 'silver',
    name: { ar: 'بوصلة الصحراء', fr: 'Boussole du Désert' },
    description: { ar: 'تدلّك على القرى اللي فيها فلوس برشة.', fr: 'Guide vers les grands trésors.' },
    setName: { ar: 'حليّ الفضة', fr: 'Bijoux d’Argent' },
    tradeValueCoins: 800,
    emblemVariant: 5,
  },
  {
    id: 's_carpet',
    rarity: 'silver',
    name: { ar: 'زربية القيروان', fr: 'Tapis de Kairouan' },
    description: { ar: 'منسوجة بخيوط فضة وبنفسجي أصيل.', fr: 'Tissé de fils d’argent et pourpre.' },
    setName: { ar: 'فنون المملكة', fr: 'Arts du Royaume' },
    tradeValueCoins: 900,
    emblemVariant: 6,
  },
  {
    id: 's_tea',
    rarity: 'silver',
    name: { ar: 'براد التاي باللوز', fr: 'Théière Royale' },
    description: { ar: 'يجمع الصحاب في قاعدة لمتنا الحلوة.', fr: 'Rassemble les amis du village.' },
    setName: { ar: 'فنون المملكة', fr: 'Arts du Royaume' },
    tradeValueCoins: 850,
    emblemVariant: 7,
  },
  {
    id: 's_pearl',
    rarity: 'silver',
    name: { ar: 'لؤلؤة الساحل', fr: 'Perle du Sahel' },
    description: { ar: 'تلمع كي تضوي عليها شمس الصباح.', fr: 'Brille sous le soleil doré.' },
    setName: { ar: 'فنون المملكة', fr: 'Arts du Royaume' },
    tradeValueCoins: 950,
    emblemVariant: 8,
  },
  {
    id: 's_drum',
    rarity: 'silver',
    name: { ar: 'دربوكة الفرح', fr: 'Darbouka de Fête' },
    description: { ar: 'تضرب كي تكمل قرية ولا تربح كبير.', fr: 'Résonne lors des grandes victoires.' },
    setName: { ar: 'فنون المملكة', fr: 'Arts du Royaume' },
    tradeValueCoins: 1000,
    emblemVariant: 9,
  },

  // 6 Ultra-Rare GOLD Cards (ONLY sent by the game owner!)
  {
    id: 'g_crown',
    rarity: 'gold',
    name: { ar: 'تاج المملكة الأعظم', fr: 'Couronne Suprême' },
    description: { ar: 'نادرة برشة · يبعثها صاحب اللعبة وحدو مع مفاجأة ضخمة!', fr: 'Ultra rare · Envoyée uniquement par le propriétaire !' },
    setName: { ar: 'الأساطير الذهبية', fr: 'Légendes d’Or' },
    tradeValueCoins: 0,
    surpriseBonus: { coins: 35000, gems: 90, spins: 40 },
    emblemVariant: 0,
  },
  {
    id: 'g_phoenix',
    rarity: 'gold',
    name: { ar: 'عنقاء الأرجوان', fr: 'Phénix Pourpre' },
    description: { ar: 'طائر ذهبي يجلب حظ أسطوري وسبينات بالبرشة.', fr: 'Oiseau d’or apportant un énorme bonus.' },
    setName: { ar: 'الأساطير الذهبية', fr: 'Légendes d’Or' },
    tradeValueCoins: 0,
    surpriseBonus: { coins: 45000, gems: 120, spins: 55 },
    emblemVariant: 1,
  },
  {
    id: 'g_amethyst',
    rarity: 'gold',
    name: { ar: 'قلب الأميثيست', fr: 'Cœur d’Améthyste' },
    description: { ar: 'جوهرة القصر المخفية، فيها مفاجأة مجوهرات كبيرة.', fr: 'Joyau royal offrant une pluie de gemmes.' },
    setName: { ar: 'الأساطير الذهبية', fr: 'Légendes d’Or' },
    tradeValueCoins: 0,
    surpriseBonus: { coins: 30000, gems: 160, spins: 35 },
    emblemVariant: 2,
  },
  {
    id: 'g_hammer',
    rarity: 'gold',
    name: { ar: 'مطرقة السلاطين', fr: 'Marteau Impérial' },
    description: { ar: 'قوة ملكية تضاعف الهيبة وتعطيك هدية كبيرة.', fr: 'Puissance d’or avec surprise royale.' },
    setName: { ar: 'الأساطير الذهبية', fr: 'Légendes d’Or' },
    tradeValueCoins: 0,
    surpriseBonus: { coins: 50000, gems: 100, spins: 50 },
    emblemVariant: 3,
  },
  {
    id: 'g_chest',
    rarity: 'gold',
    name: { ar: 'خزينة قرطاج السرية', fr: 'Trésor de Carthage' },
    description: { ar: 'كنز مخبي من قرون، كي يتحل يملا جيبك ذهب!', fr: 'Coffre légendaire rempli d’or et de tours.' },
    setName: { ar: 'الأساطير الذهبية', fr: 'Légendes d’Or' },
    tradeValueCoins: 0,
    surpriseBonus: { coins: 65000, gems: 140, spins: 60 },
    emblemVariant: 4,
  },
  {
    id: 'g_star',
    rarity: 'gold',
    name: { ar: 'نجمة الحظ الذهبية', fr: 'Étoile du Destin' },
    description: { ar: 'أغلى بطاقة في مملكة المجوهرات الكل!', fr: 'La carte la plus précieuse du royaume !' },
    setName: { ar: 'الأساطير الذهبية', fr: 'Légendes d’Or' },
    tradeValueCoins: 0,
    surpriseBonus: { coins: 85000, gems: 200, spins: 80 },
    emblemVariant: 5,
  },
];

export const DAILY_CALENDAR_REWARDS = [
  { day: 1, coins: 2500, gems: 10, spins: 12, label: { ar: 'نهار 1', fr: 'Jour 1' } },
  { day: 2, coins: 4000, gems: 15, spins: 15, label: { ar: 'نهار 2', fr: 'Jour 2' } },
  { day: 3, coins: 6500, gems: 20, spins: 20, label: { ar: 'نهار 3', fr: 'Jour 3' } },
  { day: 4, coins: 9000, gems: 25, spins: 22, label: { ar: 'نهار 4', fr: 'Jour 4' } },
  { day: 5, coins: 12500, gems: 35, spins: 25, label: { ar: 'نهار 5', fr: 'Jour 5' } },
  { day: 6, coins: 18000, gems: 45, spins: 30, label: { ar: 'نهار 6', fr: 'Jour 6' } },
  {
    day: 7,
    coins: 45000,
    gems: 100,
    spins: 60,
    silverPack: true,
    label: { ar: 'نهار 7 الكبير!', fr: 'Grand Jour 7 !' },
  },
];

export interface WheelSector {
  id: string;
  label: { ar: string; fr: string };
  type: 'coins' | 'gems' | 'spins' | 'shield' | 'hammer';
  amount: number;
  color: string;
  textColor: string;
}

export const WHEEL_SECTORS: WheelSector[] = [
  { id: 'w1', label: { ar: '15 سبين', fr: '15 Spins' }, type: 'spins', amount: 15, color: '#6b21a8', textColor: '#fef08a' },
  { id: 'w2', label: { ar: '5,000 ذهب', fr: '5 000 Or' }, type: 'coins', amount: 5000, color: '#d97706', textColor: '#ffffff' },
  { id: 'w3', label: { ar: '25 جوهرة', fr: '25 Joyaux' }, type: 'gems', amount: 25, color: '#4c1d95', textColor: '#f5d0fe' },
  { id: 'w4', label: { ar: 'درع كامل', fr: 'Bouclier' }, type: 'shield', amount: 1, color: '#0369a1', textColor: '#e0f2fe' },
  { id: 'w5', label: { ar: '30 سبين!', fr: '30 Spins !' }, type: 'spins', amount: 30, color: '#eab308', textColor: '#2e1065' },
  { id: 'w6', label: { ar: '12,000 ذهب', fr: '12 000 Or' }, type: 'coins', amount: 12000, color: '#581c87', textColor: '#fde047' },
  { id: 'w7', label: { ar: 'مطرقة ذهب', fr: 'Marteau Or' }, type: 'hammer', amount: 2, color: '#b45309', textColor: '#fef9c3' },
  { id: 'w8', label: { ar: '60 جوهرة', fr: '60 Joyaux' }, type: 'gems', amount: 60, color: '#7e22ce', textColor: '#ffffff' },
];

export const TREASURE_MILESTONES: TreasureMilestone[] = [
  { step: 1, target: 6, reward: { coins: 3000, gems: 12, spins: 10 } },
  { step: 2, target: 16, reward: { coins: 7500, gems: 20, spins: 18 } },
  { step: 3, target: 30, reward: { coins: 14000, gems: 35, spins: 25, silverPack: true } },
  { step: 4, target: 50, reward: { coins: 26000, gems: 55, spins: 35 } },
  { step: 5, target: 75, reward: { coins: 55000, gems: 110, spins: 55, silverPack: true } },
];

export interface ShopPowerItem {
  id: 'spins_small' | 'spins_big' | 'double_profit' | 'shield' | 'golden_hammer' | 'silver_pack';
  name: { ar: string; fr: string };
  desc: { ar: string; fr: string };
  costGems: number;
  highlight?: boolean;
  amountLabel: { ar: string; fr: string };
}

export const SHOP_ITEMS: ShopPowerItem[] = [
  {
    id: 'spins_small',
    name: { ar: 'حزمة سبينات', fr: 'Pack Spins' },
    desc: { ar: 'زيد سبيناتك توّة وكمّل اللعب بلا ما تستنّى.', fr: 'Ajoute des spins instantanément.' },
    costGems: 25,
    amountLabel: { ar: '+20 سبين', fr: '+20 Spins' },
  },
  {
    id: 'spins_big',
    name: { ar: 'صندوق السبينات الملكي', fr: 'Coffre Royal Spins' },
    desc: { ar: 'أحسن قيمة باش تضرب هجومات وسرقات برشة!', fr: 'Meilleure valeur pour jouer longtemps.' },
    costGems: 60,
    highlight: true,
    amountLabel: { ar: '+60 سبين', fr: '+60 Spins' },
  },
  {
    id: 'double_profit',
    name: { ar: 'مضاعفة الربح x2', fr: 'Double Gain x2' },
    desc: { ar: 'دوبّل كل الفلوس والمجوهرات في السبين لمدة دقيقتين.', fr: 'Double pièces & joyaux pendant 2 min.' },
    costGems: 40,
    amountLabel: { ar: 'دقيقتين x2', fr: '2 min x2' },
  },
  {
    id: 'shield',
    name: { ar: 'درع الحماية الذهبي', fr: 'Bouclier d’Or' },
    desc: { ar: 'احمي قريتك من الهجوم والانتقام متاع المنافسين.', fr: 'Protège votre village des attaques.' },
    costGems: 20,
    amountLabel: { ar: '+1 درع', fr: '+1 Bouclier' },
  },
  {
    id: 'golden_hammer',
    name: { ar: 'المطرقة الذهبية', fr: 'Marteau d’Or' },
    desc: { ar: '3 ضربات قوية تضاعف الغنيمة وتكسّر الدفاع.', fr: '3 coups puissants à butin doublé.' },
    costGems: 35,
    amountLabel: { ar: '3 ضربات x2', fr: '3 coups x2' },
  },
  {
    id: 'silver_pack',
    name: { ar: 'ظرف بطاقات فضية', fr: 'Pack Cartes Argent' },
    desc: { ar: '3 بطاقات فضية للتجميع والتبديل مع الأصحاب.', fr: '3 cartes argent à collectionner / échanger.' },
    costGems: 30,
    amountLabel: { ar: '3 بطاقات', fr: '3 Cartes' },
  },
];

export const INITIAL_MOCK_PLAYERS: MockPlayer[] = [
  {
    id: 'p_yassine',
    name: 'ياسين بن علي',
    handle: '@yassine_tn',
    avatarEmoji: '🦁',
    villageIndex: 1,
    coins: 42500,
    shields: 1,
    isFriend: true,
    buildingsDamaged: [2],
    duplicateSilverCards: { s_lantern: 2, s_ring: 1, s_carpet: 2 },
    receivedGoldCards: [],
    lastActiveMinutesAgo: 4,
  },
  {
    id: 'p_meriem',
    name: 'مريم الساحلي',
    handle: '@meriem_sousse',
    avatarEmoji: '👑',
    villageIndex: 2,
    coins: 68900,
    shields: 2,
    isFriend: true,
    buildingsDamaged: [],
    duplicateSilverCards: { s_jasmine: 3, s_pearl: 2, s_tea: 1 },
    receivedGoldCards: [],
    lastActiveMinutesAgo: 9,
  },
  {
    id: 'p_amine',
    name: 'أمين الطرابلسي',
    handle: '@amine_carthage',
    avatarEmoji: '⚔️',
    villageIndex: 0,
    coins: 19400,
    shields: 0,
    isFriend: true,
    buildingsDamaged: [0, 3],
    duplicateSilverCards: { s_key: 2, s_compass: 2, s_drum: 1 },
    receivedGoldCards: [],
    lastActiveMinutesAgo: 15,
  },
  {
    id: 'p_salma',
    name: 'سلمى القروي',
    handle: '@salma_kairouan',
    avatarEmoji: '💎',
    villageIndex: 2,
    coins: 84200,
    shields: 1,
    isFriend: true,
    buildingsDamaged: [1],
    duplicateSilverCards: { s_shield: 2, s_carpet: 1, s_jasmine: 2 },
    receivedGoldCards: [],
    lastActiveMinutesAgo: 22,
  },
  {
    id: 'p_fares',
    name: 'فارس الحمامي',
    handle: '@fares_djerba',
    avatarEmoji: '🔥',
    villageIndex: 1,
    coins: 36700,
    shields: 0,
    isFriend: false,
    buildingsDamaged: [4],
    duplicateSilverCards: { s_drum: 2, s_lantern: 1 },
    receivedGoldCards: [],
    lastActiveMinutesAgo: 31,
  },
  {
    id: 'p_nour',
    name: 'نور الجلاصي',
    handle: '@nour_tunis',
    avatarEmoji: '🌙',
    villageIndex: 3,
    coins: 112000,
    shields: 2,
    isFriend: false,
    buildingsDamaged: [],
    duplicateSilverCards: { s_pearl: 2, s_ring: 2, s_tea: 2 },
    receivedGoldCards: [],
    lastActiveMinutesAgo: 5,
  },
];

export function createInitialGameState(): GameState {
  const now = Date.now();
  const initialBuildings: Record<string, { level: number; damaged: boolean }> = {};
  VILLAGES.forEach((v) => {
    v.buildings.forEach((b) => {
      initialBuildings[b.id] = { level: 0, damaged: false };
    });
  });

  return {
    playerId: 'player_me',
    playerName: 'سلطان الواحة',
    language: 'ar',
    musicEnabled: false, // starts off until user taps audio or clicks Spin (browsers require user gesture)
    sfxEnabled: true,
    coins: 12000,
    gems: 85,
    spins: 50,
    maxAutoRegenSpins: 50,
    nextRegenAt: now + 90_000,
    shields: 2,
    maxShields: 3,
    betMultiplier: 1,
    doubleProfitUntil: 0,
    goldenHammerCharges: 1,
    currentVillageIndex: 0,
    buildings: initialBuildings,
    dailyStreakDay: 1,
    lastDailyClaimDate: null,
    freeGiftNextAt: now, // ready right away for first claim!
    wheelNextFreeAt: now, // 1 free wheel spin ready!
    eventPoints: 2,
    eventCycle: 1,
    eventClaimedSteps: [],
    silverCardCounts: {
      s_jasmine: 2, // duplicate ready to trade right away!
      s_lantern: 1,
      s_key: 1,
    },
    goldCardCounts: {},
    pendingGoldGifts: [],
    mockPlayers: INITIAL_MOCK_PLAYERS,
    activityLog: [
      {
        id: 'evt_init_1',
        type: 'incoming_attack',
        actorId: 'p_fares',
        actorName: 'فارس الحمامي',
        amountCoins: 1200,
        timestamp: now - 1000 * 60 * 18,
        revenged: false,
        canRevenge: true,
      },
      {
        id: 'evt_init_2',
        type: 'blocked_attack',
        actorId: 'p_yassine',
        actorName: 'ياسين بن علي',
        amountCoins: 0,
        timestamp: now - 1000 * 60 * 42,
        revenged: false,
        canRevenge: true,
      },
    ],
    redeemedCodes: [],
    ownerPin: '1234',
    totalSpinsDone: 0,
    totalAttacksWon: 0,
    totalRaidsWon: 0,
    lastSavedAt: now,
  };
}

export function getBuildingUpgradeCost(baseCost: number, currentLevel: number): number {
  return Math.round(baseCost * Math.pow(1.48, currentLevel));
}

export function formatNum(value: number): string {
  return new Intl.NumberFormat('en-US').format(Math.floor(value));
}

export function formatCountdown(targetMs: number, nowMs: number): string {
  const diff = Math.max(0, Math.ceil((targetMs - nowMs) / 1000));
  const m = Math.floor(diff / 60);
  const s = diff % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
