/* =====================================================================
   HAHA Location Replacement Assessment 2.0
   ===================================================================== */
'use strict';

const STORAGE_KEY     = 'haha_replace_v20_projects';
const ACTIVE_KEY      = 'haha_replace_v20_active';
const LANG_KEY        = 'haha_replace_v20_lang';
const LAST_BACKUP_KEY = 'haha_replace_v20_last_backup';

const MODELS = [
  { id: 'mini360',    name: 'Mini 360',    msrp: 2999, tag: 'compact',    img: 'assets/images/haha/mini360.webp?v=2',    spec: { en: 'Compact Single Door · Ideal for <10 orders/day · Chilled', zh: '紧凑单门 · 适配 <10 单/天小点位 · 冷藏' } },
  { id: 'plus440',    name: 'Plus 440',    msrp: 3499, tag: 'standard',   img: 'assets/images/haha/plus440.webp?v=2',    spec: { en: 'Standard Single Door · Ideal for 10–17 orders/day · Chilled', zh: '标准单门 · 适配 10–17 单/天中小型点位 · 冷藏' } },
  { id: 'pro542',     name: 'Pro 542',     msrp: 4499, tag: 'bestseller', img: 'assets/images/haha/pro542.webp?v=2',     spec: { en: 'US Best Seller · Ideal for 18–34 orders/day · Chilled', zh: '北美畅销单门 · 适配 18–34 单/天主力点位 · 冷藏' } },
  { id: 'max620s',    name: 'Max 620S',    msrp: 5499, tag: 'adscreen',   img: 'assets/images/haha/max620s.webp?v=2',    spec: { en: 'Large + Ad Screen · 35–55 orders/day · Premium Venues', zh: '大容量广告屏版 · 适配 35–55 单/天高端场景 · 冷藏' } },
  { id: 'max660',     name: 'Max 660',     msrp: 5099, tag: 'large',      img: 'assets/images/haha/max660.webp?v=2',     spec: { en: 'High-Capacity Single Door · 35–55 orders/day · Chilled', zh: '大容量单门 · 适配 35–55 单/天高周转点位 · 冷藏' } },
  { id: 'ultra1200',  name: 'Ultra 1200',  msrp: 6999, tag: 'double',     img: 'assets/images/haha/ultra1200.webp?v=2',  spec: { en: 'Double-Door Flagship · 55+ orders/day · High Traffic', zh: '双门旗舰大容量 · 适配 55+ 单/天高客流点位 · 冷藏' } },
  { id: 'freezer550', name: 'Freezer 550', msrp: 4999, tag: 'frozen',     img: 'assets/images/haha/freezer550.webp?v=2', spec: { en: 'Deep-Freeze Smart Cooler · Ice Cream & Frozen Meals', zh: '深冷冷冻智能柜 · 专为冰淇淋与冻餐点位打造' } }
];

const FREIGHT_FEE = 250;
const PREMIUM_VENUES = ['hotel', 'hospital', 'transit', 'gym', 'office_premium'];

// Growth assumptions (v2.0): differentiated presets by traditional machine type
// anchored to the Cantaloupe $1.57 -> $2.45 (+56%) AOV benchmark, minimum >=50% across T1–T7.
// Order growth = variety + stock + payment; AOV growth = basket.
// Compounded total sales growth = (1 + orderGrowth) * (1 + aovGrowth) - 1.
const UPLIFT_MATRIX_VERSION = 6;
const REVENUE_LINE = 1200;
const URGENCY_HIGH_LINE = 50;

function getTypeGrowthBase(typeId) {
  const mt = getTraditionalType(typeId);
  return Object.assign({}, mt.baseUplift);
}

// Dynamic growth preset calibration based on Step 01 machine type + existing payment & monitoring.
// - Mobile payment already present -> Payment Convenience retains 50% floor (never zeroed; tap-once-grab-all advantage remains)
// - Card (without mobile) already present -> Payment Convenience retains 75%
// - Remote monitoring already present -> Stockout Recovery retains 50%
function getCalibratedGrowthBase(machine) {
  const m = machine || {};
  const typeId = normalizeMachineType(m.type);
  const base = getTypeGrowthBase(typeId);
  const pays = Array.isArray(m.payments) ? m.payments : [];
  const hasMobile = pays.includes('mobile');
  const hasCard = pays.includes('card');
  const hasMon = m.monitoring === 'yes';

  const r1 = v => Math.round(v * 10) / 10;
  const stock = hasMon ? r1(base.stock * 0.5) : base.stock;
  const payment = hasMobile ? r1(base.payment * 0.5) : (hasCard ? r1(base.payment * 0.75) : base.payment);

  return {
    pct: { variety: base.variety, basket: base.basket, stock, payment },
    reason: {
      variety: 'preset',
      basket: 'preset',
      stock: (hasMon && base.stock > 0) ? 'hasMon' : 'preset',
      payment: (hasMobile && base.payment > 0) ? 'hasMobile' : ((hasCard && base.payment > 0) ? 'hasCard' : 'preset')
    }
  };
}

// Theoretical monthly electricity by HAHA model at U.S. EIA commercial avg ($0.14/kWh × 30 days):
// Single-door coolers (~3.0–4.0 kWh/24h real load; Pro 542 spec 2.65 kWh/24h) ≈ $15/mo
// Dual-door Ultra 1200 (6.2–8.75 kWh/24h spec) ≈ $30/mo; Freezer 550 (~7.5 kWh/24h) ≈ $32/mo
function getHahaModelElec(modelId) {
  if (modelId === 'ultra1200') return 30;
  if (modelId === 'freezer550') return 32;
  return 15;
}

function getTypeTcoBase(typeId, modelId) {
  const mt = getTraditionalType(typeId);
  const d = mt.tcoDefaults || {};
  return {
    routeWage: 25,
    techWage: 35,
    tripCost: 8,
    oldVisits: d.visits !== undefined ? d.visits : 6,
    oldRestockMin: d.restockMin !== undefined ? d.restockMin : 35,
    oldCashMin: d.cashMin !== undefined ? d.cashMin : 10,
    oldServiceCalls: d.serviceCalls !== undefined ? d.serviceCalls : 0.6,
    oldRepairMin: 45,
    oldJamRate: d.jamRate !== undefined ? d.jamRate : 1.5,
    oldStaleRate: d.staleRate !== undefined ? d.staleRate : 1.0,
    oldMaint: d.maint !== undefined ? d.maint : 40,
    oldElec: d.elec !== undefined ? d.elec : 6,
    hahaVisits: 4,
    hahaRestockMin: 15,
    hahaServiceCalls: 0.1,
    hahaRepairMin: 30,
    hahaElec: getHahaModelElec(modelId || (mt.isFrozen ? 'freezer550' : 'pro542')),
    hahaElecCustom: false
  };
}

function createBlankProject(locationName) {
  const defaultType = 'T1';
  const base = getTypeGrowthBase(defaultType);
  return {
    id: 'p_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
    schemaVersion: 4,
    scoringVersion: 3,
    updatedAt: new Date().toISOString(),
    meta: {
      locationName: locationName || '',
      venue: 'office_breakroom',
      city: '',
      state: '',
      date: todayStr()
    },
    machine: {
      type: defaultType,
      modelId: '',
      modelId2: '',
      age: '',
      condition: '',
      monitoring: '',
      payments: [],
      notes: []
    },
    baseline: {
      monthlySales: '',
      monthlyOrders: '',
      ordersEstimated: false,
      estimatedAov: 2,
      actualAov: 1.57,
      aovSource: 'aov',
      profitMode: 'actual',
      actualProfit: '',
      estMarginPct: 28,
      cogsRate: 45,
      cashlessShare: 70,
      cardFee: 5.95,
      readerFee: 9.95,
      platform: 15,
      other: 50,
      maintenance: 50
    },
    site: {
      deal: 'share',
      share: 10,
      rent: 0,
      overrideDeal: false,
      hahaShare: 10,
      hahaRent: 0
    },
    uplift: {
      initialized: true,
      _baseType: defaultType,
      _matrixVersion: UPLIFT_MATRIX_VERSION,
      variety: { pct: base.variety, custom: false },
      basket:  { pct: base.basket,  custom: false },
      stock:   { pct: base.stock,   custom: false },
      payment: { pct: base.payment, custom: false }
    },
    haha: {
      cogsRate: 45,
      processing: 5.95,
      shrinkage: 1.5,
      saas: 15,
      sim: 15,
      pos: 10,
      aiPerOrder: 0.05,
      maintenance: 15,
      other: 0,
      extraCosts: []
    },
    tco: Object.assign({ _baseType: defaultType, custom: false }, getTypeTcoBase(defaultType)),
    invest: {
      modelId: 'pro542',
      modelManual: false,
      finalPrice: '',
      newTradPrice: '',
      freight: true,
      freightAmount: FREIGHT_FEE,
      install: 0,
      removal: 0,
      tradeIn: 0,
      finance: {
        enabled: false,
        downPct: 10,
        term: 12,
        apr: 0,
        docFee: 50
      }
    }
  };
}

function createSampleProject() {
  const p = createBlankProject('Breakroom #1 — Bldg A');
  p.meta = {
    locationName: 'Breakroom #1 — Bldg A',
    venue: 'office_breakroom',
    city: 'Austin',
    state: 'TX',
    date: todayStr()
  };
  p.machine = {
    type: 'T1',
    modelId: 'M20',
    modelId2: '',
    age: 9,
    condition: 'fair',
    monitoring: 'no',
    payments: ['coin', 'bill'],
    notes: [1, 3]
  };
  const base = getTypeGrowthBase('T1');
  p.baseline.monthlySales = 1500;
  p.baseline.monthlyOrders = '';
  p.baseline.ordersEstimated = false;
  p.baseline.profitMode = 'actual';
  p.baseline.actualProfit = 375;
  p.baseline.actualAov = 1.57;
  p.baseline.aovSource = 'aov';
  if (typeof syncBaselineAov === 'function') syncBaselineAov(p, 'aov');
  p.site = { deal: 'share', share: 10, rent: 0, overrideDeal: false, hahaShare: 10, hahaRent: 0 };
  p.uplift = {
    initialized: true,
    _baseType: 'T1',
    _matrixVersion: UPLIFT_MATRIX_VERSION,
    variety: { pct: base.variety, custom: false },
    basket:  { pct: base.basket,  custom: false },
    stock:   { pct: base.stock,   custom: false },
    payment: { pct: base.payment, custom: false }
  };
  p.invest.modelId = 'pro542';
  p.invest.modelManual = false;
  p.invest.freight = true;
  p.invest.finance = { enabled: true, downPct: 10, term: 12, apr: 0, docFee: 50 };
  return p;
}

function dealTerms(deal, share, rent) {
  const shareOn = deal === 'share' || deal === 'combo';
  const rentOn = deal === 'rent' || deal === 'combo';
  return {
    share: shareOn ? clamp(num(share), 0, 100) : 0,
    rent: rentOn ? Math.max(0, num(rent)) : 0
  };
}

function amortize(principal, aprPct, months) {
  const p = Math.max(0, num(principal));
  const n = Math.max(1, Math.round(num(months)));
  const r = Math.max(0, num(aprPct)) / 100 / 12;
  if (p === 0) return 0;
  if (r === 0) return p / n;
  const f = Math.pow(1 + r, n);
  return (p * r * f) / (f - 1);
}

function recommendedModel(dailyOrders, machineType, venue) {
  const orders = Number(dailyOrders) || 0;
  const mt = getTraditionalType(machineType);
  if (mt.isFrozen) return 'freezer550';
  if (orders > 55) return 'ultra1200';
  if (orders >= 35) return PREMIUM_VENUES.includes(venue) ? 'max620s' : 'max660';
  if (orders >= 18) return 'pro542';
  if (orders >= 10) return 'plus440';
  return 'mini360';
}
