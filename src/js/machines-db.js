/* =====================================================================
   HAHA Location Replacement Assessment 2.0
   Traditional Vending Machine Types (7+1) & 51+1 Model Database (EN / ZH)
   ===================================================================== */
'use strict';

const TRADITIONAL_TYPES = [
  {
    id: 'T1',
    code: 'T1',
    tier: 1,
    isFrozen: false,
    isOutdoor: false,
    isBank: false,
    name: {
      en: 'Ambient Spiral Snack Machine',
      zh: '老旧 / 常温螺旋零食机'
    },
    tierLabel: {
      en: 'High Priority · Strong Uplift',
      zh: '高潜力 · 优先替换'
    },
    summary: {
      en: 'Ambient-only coils limit high-margin cold drinks & fresh food, slow down slot-by-slot restocking, and restrict multi-item purchases.',
      zh: '纯常温无法售卖冷藏饮料与轻食，逐圈插弹簧补货慢且易卡货；替换为智能柜后品类扩展与连带客单提升最显著。'
    },
    powerNote: {
      en: 'Legacy snack machines typically draw 3A ambient power. Verify a standard 15A grounded outlet before installing a refrigerated Smart Cooler.',
      zh: '原机多为纯常温 3A 回路，替换为制冷 Smart Cooler 前请确认现场具备标准 15A 接地插座。'
    },
    baseUplift: { variety: 40, basket: 56, stock: 14, payment: 16 },
    repModelId: 'M20',
    defaultTradeIn: 900,
    defaultNewTradPrice: 5500,
    tcoDefaults: { visits: 6, restockMin: 35, cashMin: 10, serviceCalls: 0.6, jamRate: 1.5, staleRate: 1.0, maint: 40, elec: 6, machineCount: 1 }
  },
  {
    id: 'T2',
    code: 'T2',
    tier: 1,
    isFrozen: false,
    isOutdoor: false,
    isBank: false,
    name: {
      en: 'Refrigerated Fresh Food (Carousel / Spiral)',
      zh: '转盘 / 螺旋冷藏鲜食机'
    },
    tierLabel: {
      en: 'High Priority · Strong Uplift',
      zh: '高潜力 · 优先替换'
    },
    summary: {
      en: 'Discontinued carousel units suffer from low capacity (108–180 items), tight 4.1" shelf clearance, high spoilage, and costly parts.',
      zh: '传统转盘机已停产且容量仅 108–180 件、层高受限、临期损耗高；换 Smart Cooler 同占地容量翻倍且不挑餐盒尺寸。'
    },
    powerNote: {
      en: 'Existing fresh-food locations already carry a dedicated 15A circuit, making power compatibility straightforward.',
      zh: '原机自带 15A 强冷专用回路，电力天然兼容；同占地容量可提升 2–3 倍。'
    },
    baseUplift: { variety: 40, basket: 40, stock: 24, payment: 12 },
    repModelId: 'M46',
    defaultTradeIn: 1100,
    defaultNewTradPrice: 8500,
    tcoDefaults: { visits: 7, restockMin: 40, cashMin: 10, serviceCalls: 0.7, jamRate: 0.8, staleRate: 6.0, maint: 65, elec: 38, machineCount: 1 }
  },
  {
    id: 'T3',
    code: 'T3',
    tier: 1,
    isFrozen: false,
    isOutdoor: false,
    isBank: false,
    name: {
      en: 'Single-Unit Spiral Combo (Snack + Drink)',
      zh: '单体螺旋组合机 (零食 + 饮料)'
    },
    tierLabel: {
      en: 'High Priority · Core Target',
      zh: '高潜力 · 主力替换'
    },
    summary: {
      en: 'Proven food + drink demand, but lower beverage capacity (96–136 drinks) stocks out quickly and forces two separate taps for combo purchases.',
      zh: '点位本就有吃+喝刚需，但单体组合机下层饮料仅 96–136 瓶极易售罄，且买两件需刷两次卡；新买组合机价格普遍高于 HAHA。'
    },
    powerNote: {
      en: 'Refrigerated power is already available. Check doorway width if replacing extra-wide 46" combo cabinets.',
      zh: '原机已具备冷藏供电，请结合现场门宽确认搬运通道。'
    },
    baseUplift: { variety: 20, basket: 56, stock: 18, payment: 12 },
    repModelId: 'M37',
    defaultTradeIn: 2500,
    defaultNewTradPrice: 7500,
    tcoDefaults: { visits: 6, restockMin: 35, cashMin: 10, serviceCalls: 0.5, jamRate: 0.8, staleRate: 1.5, maint: 50, elec: 34, machineCount: 1 }
  },
  {
    id: 'T4',
    code: 'T4',
    tier: 1,
    isFrozen: false,
    isOutdoor: false,
    isBank: true,
    name: {
      en: '2-Machine Bank (2 Units → 1 Smart Cooler)',
      zh: '双机并排组合 (2 台传统机 → 并 1 台智能柜)'
    },
    tierLabel: {
      en: 'High Priority · Consolidation',
      zh: '高潜力 · 并机降本'
    },
    summary: {
      en: 'Consolidating two legacy machines into one large Smart Cooler cuts footprint, power, card reader/telemetry fees, and restock labor while enabling single-tap basket purchases.',
      zh: '用 1 台大容量智能柜替代 2 台传统机，释放一半占地，减少 1 台电费、1 套读卡月租与双机补货工时，并实现饮料+零食一次结算。'
    },
    powerNote: {
      en: 'Recommend sizing at Max 660 / Max 620S / Ultra 1200 based on combined daily orders of both machines.',
      zh: '建议按两台设备合并后的日均订单量，优先匹配 Max 660 / Max 620S / Ultra 1200。'
    },
    baseUplift: { variety: 14, basket: 40, stock: 6, payment: 10 },
    repModelId: 'M20',
    repModelId2: 'M01',
    defaultTradeIn: 1800,
    defaultNewTradPrice: 10500,
    tcoDefaults: { visits: 6, restockMin: 55, cashMin: 16, serviceCalls: 0.9, jamRate: 1.0, staleRate: 1.2, maint: 85, elec: 42, machineCount: 2 }
  },
  {
    id: 'T5',
    code: 'T5',
    tier: 2,
    isFrozen: false,
    isOutdoor: false,
    isBank: false,
    name: {
      en: 'Indoor Stacked Beverage Machine',
      zh: '室内堆叠式盲盒饮料机'
    },
    tierLabel: {
      en: 'Venue-Dependent · Moderate',
      zh: '视场景评估 · 中等潜力'
    },
    summary: {
      en: 'Opaque front and 6–13 SKUs restrict premium drinks and grab-and-go food, though high can capacity (500–800) keeps stockout uplift modest (2%).',
      zh: '盲盒前门仅 6–13 SKU 限制高毛利饮品与轻食陈列；因原机容量大（500–800 罐），缺货挽回预设保守设定为 2%。'
    },
    powerNote: {
      en: 'Strong fit for indoor offices, hospitals, and apartments; verify higher-margin demand before replacing low-price industrial/factory drink units.',
      zh: '适合室内写字楼、医院、公寓升级多品类；工厂低价罐装汽水点位建议先核实高毛利品需求。'
    },
    baseUplift: { variety: 22, basket: 45, stock: 6, payment: 12 },
    repModelId: 'M01',
    defaultTradeIn: 1000,
    defaultNewTradPrice: 4800,
    tcoDefaults: { visits: 4.5, restockMin: 25, cashMin: 10, serviceCalls: 0.3, jamRate: 0.3, staleRate: 0.5, maint: 35, elec: 32, machineCount: 1 }
  },
  {
    id: 'T6',
    code: 'T6',
    tier: 2,
    isFrozen: false,
    isOutdoor: false,
    isBank: false,
    name: {
      en: 'Glass-Front Robotic Arm / Elevator Machine',
      zh: '现代机械臂 / 升降梯玻璃门机'
    },
    tierLabel: {
      en: 'CapEx / Repair Cycle Opportunity',
      zh: '视换新与大修节点评估'
    },
    summary: {
      en: 'Already offers 35–60 visible SKUs, so sales uplift defaults are conservative; strongest case is at major repair or new-purchase cycles vs. $8k–$13k new traditional units.',
      zh: '原机已有 35–60 SKU 玻璃门，因此增长预设较保守；核心优势在于对比 $8k–$13k 新机采购价与昂贵的机械臂/升降轨维保。'
    },
    powerNote: {
      en: 'If the existing unit is under 2 years old and trouble-free, prioritize older machines first. Watch 40"–47" cabinet width during removal.',
      zh: '若原机购入不足 2 年且工况良好，建议先换其他老机；撤机时注意 40"–47" 超宽机身搬运通道。'
    },
    baseUplift: { variety: 10, basket: 30, stock: 6, payment: 8 },
    repModelId: 'M04',
    defaultTradeIn: 4500,
    defaultNewTradPrice: 10000,
    tcoDefaults: { visits: 5, restockMin: 30, cashMin: 8, serviceCalls: 0.6, jamRate: 0.8, staleRate: 0.8, maint: 55, elec: 20, machineCount: 1 }
  },
  {
    id: 'T7',
    code: 'T7',
    tier: 2,
    isFrozen: true,
    isOutdoor: false,
    isBank: false,
    name: {
      en: 'Frozen Food / Ice Cream Machine',
      zh: '深冷冷冻机 (冰淇淋 / 冻餐)'
    },
    tierLabel: {
      en: 'Specialty Fit · Freezer 550',
      zh: '细分高毛利 · 对标 Freezer 550'
    },
    summary: {
      en: 'Maps directly to HAHA Freezer 550 ($4,999 vs. $11k–$14k new traditional frozen machines) while eliminating Z400 dummy displays and vacuum packaging limits.',
      zh: '自动对标 HAHA Freezer 550（$4,999 vs 传统冷冻新机 $11k–$14k），同时解决 Z400 仅 12 SKU 静态假模型与吸盘挑包装问题。'
    },
    powerNote: {
      en: 'Automatically recommends Freezer 550. Verify at least ~15 daily frozen orders for healthy payback.',
      zh: '系统自动推荐 Freezer 550；建议点位日均冷冻订单 ≥ 15 单以保障回本周期。'
    },
    baseUplift: { variety: 30, basket: 35, stock: 14, payment: 12 },
    repModelId: 'M48',
    defaultTradeIn: 2000,
    defaultNewTradPrice: 12000,
    tcoDefaults: { visits: 4.5, restockMin: 30, cashMin: 8, serviceCalls: 0.5, jamRate: 0.8, staleRate: 1.0, maint: 65, elec: 45, machineCount: 1 }
  },
  {
    id: 'X',
    code: 'X',
    tier: 3,
    isFrozen: false,
    isOutdoor: true,
    isBank: false,
    name: {
      en: 'Outdoor Vandal-Resistant Machine (Not Recommended)',
      zh: '露天防暴 / 特殊户外机型 (暂不建议替换)'
    },
    tierLabel: {
      en: 'Not Recommended · Outdoor',
      zh: '红灯预警 · 暂不建议替换'
    },
    summary: {
      en: 'Exposed outdoor or high-vandalism sites (e.g., AMS 39-VRM The Outsider) are not suited for indoor open-door Smart Coolers.',
      zh: '纯露天淋雨或高防暴户外点位（如 AMS 39-VRM The Outsider）不适配室内开放门 Smart Cooler，建议把预算聚焦到室内优质点位。'
    },
    powerNote: {
      en: 'Smart Coolers require a sheltered, controlled indoor environment with reliable cellular/power access.',
      zh: 'Smart Cooler 需要室内或受控半室内安防环境与稳定网络及供电。'
    },
    baseUplift: { variety: 0, basket: 0, stock: 0, payment: 0 },
    repModelId: 'M39',
    defaultTradeIn: 5200,
    defaultNewTradPrice: 8800,
    tcoDefaults: { visits: 4, restockMin: 30, cashMin: 10, serviceCalls: 0.4, jamRate: 0.5, staleRate: 1.0, maint: 55, elec: 35, machineCount: 1 }
  }
];

const LEGACY_MTYPE_MAP = {
  snack: 'T1',
  beverage: 'T5',
  combo: 'T3',
  frozen: 'T7',
  other: 'T1'
};

function normalizeMachineType(rawType) {
  if (TRADITIONAL_TYPES.some(t => t.id === rawType)) return rawType;
  return LEGACY_MTYPE_MAP[rawType] || 'T1';
}

function getTraditionalType(typeId) {
  const norm = normalizeMachineType(typeId);
  return TRADITIONAL_TYPES.find(t => t.id === norm) || TRADITIONAL_TYPES[0];
}

// 51 US Traditional Vending Models (M01–M51) + Classic 2-Machine Bank (M52)
const TRADITIONAL_MODELS = [
  { id: 'M01', brand: 'Dixie-Narco', model: '501E (E-Series)', type: 'T5', struct: { en: 'Stacked', zh: '堆叠式' }, status: { en: 'Discontinued (High Installed Base)', zh: '停产 (高存量)' }, cap: { en: '471–501 cans / 275–280 bottles · 9 sel.', zh: '471–501罐 / 275–280瓶 · 9选位' }, newRange: { en: 'Discontinued (New equiv. ~$4,800)', zh: '已停产 (同类新机 ~$4,800)' }, usedRange: { en: 'Refurb $1,595–$2,495 / As-Is $600–$1,200', zh: '翻新 $1,595–$2,495 / 二手 $600–$1,200' }, usedPrice: 900, newPrice: 4800, mdb: { en: 'MDB Cash (Add-on Reader)', zh: 'MDB 现金 (外挂刷卡)' }, width: '37"', power: { en: '115V 11.5A', zh: '115V 11.5A' }, outdoor: true, note: { en: 'Opaque blind-box door with only 9 SKUs and manual shim changes. Good indoor upgrade candidate; keep for rugged outdoor factories.', zh: '全封闭盲盒前门仅 9 选位、换瓶型需手动拆装垫片；室内写字楼适合升级智能柜，工厂室外慎换。' } },
  { id: 'M02', brand: 'Dixie-Narco', model: '600E (E-Series)', type: 'T5', struct: { en: 'Stacked', zh: '堆叠式' }, status: { en: 'Discontinued (High Installed Base)', zh: '停产 (高存量)' }, cap: { en: '571–600 cans / 300–348 bottles · 9 sel.', zh: '571–600罐 / 300–348瓶 · 9选位' }, newRange: { en: 'Discontinued', zh: '已停产' }, usedRange: { en: 'Refurb $1,800–$2,400 / As-Is $700–$1,300', zh: '翻新 $1,800–$2,400 / 二手 $700–$1,300' }, usedPrice: 1000, newPrice: 5400, mdb: { en: 'MDB Cash (Add-on Reader)', zh: 'MDB 现金 (外挂刷卡)' }, width: '37" (79"H)', power: { en: '115V 11.5A', zh: '115V 11.5A' }, outdoor: true, note: { en: 'Tall high-capacity version of 501E (900+ lbs shipping); still limited to 9 blind-box drink selections.', zh: '501E 加高大容量版（重 900+ lbs），仍受限于 9 个盲盒选位。' } },
  { id: 'M03', brand: 'Dixie-Narco', model: '276E (E-Series Narrow)', type: 'T5', struct: { en: 'Stacked', zh: '堆叠式' }, status: { en: 'Discontinued (Narrow Body)', zh: '停产 (窄体常用)' }, cap: { en: '276–336 cans / ~196 bottles · 6–7 sel.', zh: '276–336罐 / ~196瓶 · 6–7选位' }, newRange: { en: 'Discontinued', zh: '已停产' }, usedRange: { en: 'Refurb $1,495–$2,295 / As-Is $500–$1,100', zh: '翻新 $1,495–$2,295 / 二手 $500–$1,100' }, usedPrice: 800, newPrice: 4200, mdb: { en: 'MDB Cash (Add-on Reader)', zh: 'MDB 现金 (外挂刷卡)' }, width: '28–29"', power: { en: '115V 9–11.5A', zh: '115V 9–11.5A' }, outdoor: true, note: { en: 'Ultra-narrow 28–29" cabinet with only 6–7 SKUs; confirm doorway clearance before deploying a wider cooler.', zh: '28–29" 窄机身仅 6–7 选位，替换前务必核验现场窄门框宽度。' } },
  { id: 'M04', brand: 'Dixie-Narco / Crane', model: 'BevMax 4 (5800-4 Wide)', type: 'T6', struct: { en: 'Robotic Arm', zh: '机械臂式' }, status: { en: 'Active Flagship', zh: '在售主力' }, cap: { en: '405 cans / 360 bottles · 45 sel.', zh: '405罐 / 360瓶 · 45选位' }, newRange: { en: '$7,500–$11,000+', zh: '$7,500–$11,000+' }, usedRange: { en: 'Refurb $4,300–$5,400 / Used $3,700–$4,000', zh: '翻新 $4,300–$5,400 / 二手 $3,700–$4,000' }, usedPrice: 4000, newPrice: 9500, mdb: { en: 'MDB + Optional CPI Cashless', zh: 'MDB + 可选 CPI 刷卡' }, width: '47"', power: { en: '115V 7.5–10.2A', zh: '115V 7.5–10.2A' }, outdoor: false, note: { en: '47" wide cabinet; X-Y picker arm takes ~8s per bottle and struggles with square/odd bottles. Strongest replacement case at major repair or new-buy cycles.', zh: '47" 超宽机身难过标准单门；机械臂逐瓶取货约 8 秒且异形瓶易卡滞；新购或大修节点换 HAHA 极具财务优势。' } },
  { id: 'M05', brand: 'Dixie-Narco / Crane', model: 'BevMax 4 (3800-4 Narrow)', type: 'T6', struct: { en: 'Robotic Arm', zh: '机械臂式' }, status: { en: 'Active', zh: '在售主力' }, cap: { en: '315 cans / 280 bottles · 35 sel.', zh: '315罐 / 280瓶 · 35选位' }, newRange: { en: '$9,000–$10,000', zh: '$9,000–$10,000' }, usedRange: { en: 'Refurb $4,600–$5,300 / Used $3,500–$3,800', zh: '翻新 $4,600–$5,300 / 二手 $3,500–$3,800' }, usedPrice: 3800, newPrice: 9500, mdb: { en: 'MDB + Optional Cashless', zh: 'MDB + 可选刷卡' }, width: '40"', power: { en: '115V 7.5–10.2A', zh: '115V 7.5–10.2A' }, outdoor: false, note: { en: 'Narrower 7-column version of 5800-4; high new-machine CapEx and picker-arm maintenance.', zh: '5800-4 的 7 列窄版；新机近万美元，机械臂维保成本较高。' } },
  { id: 'M06', brand: 'Crane', model: 'BevMax MEDIA2 (5800-6 / 713)', type: 'T6', struct: { en: 'Robotic Arm', zh: '机械臂式' }, status: { en: 'Active Flagship', zh: '在售旗舰' }, cap: { en: '405 cans / 360 bottles · 45 sel.', zh: '405罐 / 360瓶 · 45选位' }, newRange: { en: '$11,000–$13,000+', zh: '$11,000–$13,000+' }, usedRange: { en: 'Refurb/Used $6,400–$8,000+', zh: '翻新/二手 $6,400–$8,000+' }, usedPrice: 6800, newPrice: 12000, mdb: { en: 'Integrated CPI (NFC) + 9" Touch', zh: '集成 CPI 刷卡 (NFC) + 9"屏' }, width: '47"', power: { en: '115V 7.5–10.2A', zh: '115V 7.5–10.2A' }, outdoor: false, note: { en: 'Modern flagship with 9" touchscreen & NFC; avoid replacing units under 2 yrs old, but HAHA saves $7,000+ vs. buying new.', zh: '现代高端旗舰，已有 NFC 与遥测；刚购入 <2 年不建议急换，但新购对比 HAHA 立省 $7,000+。' } },
  { id: 'M07', brand: 'Crane', model: 'BevMax MEDIA2 (3800-6 / 714)', type: 'T6', struct: { en: 'Robotic Arm', zh: '机械臂式' }, status: { en: 'Active Flagship', zh: '在售旗舰' }, cap: { en: '315 cans / 280 bottles · 35 sel.', zh: '315罐 / 280瓶 · 35选位' }, newRange: { en: '$11,000–$12,500', zh: '$11,000–$12,500' }, usedRange: { en: 'Limited used supply (~$6,000)', zh: '次新机稀缺 (~$6,000)' }, usedPrice: 6000, newPrice: 11500, mdb: { en: 'Integrated CPI + 9" Touch', zh: '集成 CPI 刷卡 + 9"屏' }, width: '40"', power: { en: '115V 7.5–10.2A', zh: '115V 7.5–10.2A' }, outdoor: false, note: { en: '7-column MEDIA2 flagship; keep uplift expectations conservative and focus on new-purchase CapEx savings.', zh: 'MEDIA2 窄版；本身配置较现代，增长预期应保持保守，主打换新 CapEx 优势。' } },
  { id: 'M08', brand: 'Royal Vendors', model: 'Merlin IV 650', type: 'T5', struct: { en: 'Stacked', zh: '堆叠式' }, status: { en: 'Discontinued (High Installed Base)', zh: '停产 (高存量)' }, cap: { en: '~650 cans / 240–288 bottles · 8–10 sel.', zh: '~650罐 / 240–288瓶 · 8–10选位' }, newRange: { en: 'Discontinued', zh: '已停产' }, usedRange: { en: 'Refurb $1,995–$3,450 / As-Is $500–$1,200', zh: '翻新 $1,995–$3,450 / 二手 $500–$1,200' }, usedPrice: 900, newPrice: 5000, mdb: { en: 'MDB (Verify older boards)', zh: 'MDB (早期老板需核实刷卡)' }, width: '37"', power: { en: '120V 9A', zh: '120V 9A' }, outdoor: true, note: { en: 'High-installed Coke-channel legacy vendor with 8–10 SKUs; good indoor upgrade target for higher-margin variety.', zh: '可乐系高存量老机，仅 8–10 选位，室内商业点位可升级高毛利智能柜。' } },
  { id: 'M09', brand: 'Royal Vendors', model: 'GIII 660 (RVCC 660)', type: 'T5', struct: { en: 'Stacked', zh: '堆叠式' }, status: { en: 'Active', zh: '在售主力' }, cap: { en: '660 cans / 288 bottles · 9–13 sel.', zh: '660罐 / 288瓶 · 9–13选位' }, newRange: { en: 'Bottler quote (~$5,200)', zh: '瓶装商询价 (~$5,200)' }, usedRange: { en: 'Refurb $1,800–$3,500 / Auction $400–$900', zh: '翻新 $1,800–$3,500 / 拍卖 $400–$900' }, usedPrice: 800, newPrice: 5200, mdb: { en: 'Native MDB + DEX', zh: '原生 MDB + DEX' }, width: '37"', power: { en: '120V 9A', zh: '120V 9A' }, outdoor: true, note: { en: 'Reliable single-stepper bottler workhorse, but still an opaque 9–13 SKU drink-only cabinet.', zh: '瓶装商单步进电机主力机，耐用但仍为盲盒低 SKU 纯饮料柜。' } },
  { id: 'M10', brand: 'Royal Vendors', model: 'GIII 804', type: 'T5', struct: { en: 'Stacked', zh: '堆叠式' }, status: { en: 'Active', zh: '在售主力' }, cap: { en: '804 cans / 336–360 bottles · 10–12 sel.', zh: '804罐 / 336–360瓶 · 10–12选位' }, newRange: { en: 'Bottler quote (~$5,800)', zh: '瓶装商询价 (~$5,800)' }, usedRange: { en: 'Limited used data (~$1,200)', zh: '样本较少 (~$1,200)' }, usedPrice: 1200, newPrice: 5800, mdb: { en: 'Native MDB + DEX', zh: '原生 MDB + DEX' }, width: '37" (79.5"H)', power: { en: '120V 9A', zh: '120V 9A' }, outdoor: true, note: { en: 'Ultra-high-capacity stacked vendor suited for heavy factories; indoor offices see stronger benefit from SKU expansion.', zh: '804 罐超高容量堆叠机，工厂高周转点位慎换，室内办公/医疗场景升级空间更大。' } },
  { id: 'M11', brand: 'Royal Vendors', model: 'Vision Vendor RVV-500', type: 'T6', struct: { en: 'Elevator Delivery', zh: '升降梯式' }, status: { en: 'Discontinued', zh: '停产 (存量)' }, cap: { en: '320 cans / 280 bottles · 40 sel.', zh: '320罐 / 280瓶 · 40选位' }, newRange: { en: 'Discontinued', zh: '已停产' }, usedRange: { en: 'Refurb $2,000–$3,500 / As-Is $800–$1,500', zh: '翻新 $2,000–$3,500 / 二手 $800–$1,500' }, usedPrice: 1200, newPrice: 8600, mdb: { en: 'MDB + DEX', zh: 'MDB + DEX' }, width: '39"', power: { en: '120V 9A', zh: '120V 9A' }, outdoor: false, note: { en: 'Discontinued 3-axis elevator beverage machine; plunger/elevator repairs are costly and parts are tightening.', zh: '停产三轴升降玻璃门饮料机，升降斗与推杆电机维修贵且配件渐缺，适合替换。' } },
  { id: 'M12', brand: 'Vendo', model: 'V21 V721', type: 'T5', struct: { en: 'Stacked', zh: '堆叠式' }, status: { en: 'Active', zh: '在售主力' }, cap: { en: '680 cans / 300 bottles · 10 sel.', zh: '680罐 / 300瓶 · 10选位' }, newRange: { en: '$4,700–$5,500', zh: '$4,700–$5,500' }, usedRange: { en: 'Refurb $2,000–$3,300 / As-Is $900–$1,500', zh: '翻新 $2,000–$3,300 / 二手 $900–$1,500' }, usedPrice: 1200, newPrice: 5100, mdb: { en: 'Full MDB + DEX', zh: '全功能 MDB + DEX' }, width: '39.5"', power: { en: '115V 8A (R290)', zh: '115V 8A (R290)' }, outdoor: true, note: { en: 'Popular shimless stacked drink vendor; still capped at 10 blind-box selections in indoor commercial venues.', zh: '美西常见无垫片堆叠主力机；室内商业点位受限于 10 个盲盒选位。' } },
  { id: 'M13', brand: 'Vendo', model: 'V21 V821', type: 'T5', struct: { en: 'Stacked', zh: '堆叠式' }, status: { en: 'Active', zh: '在售主力' }, cap: { en: '800 cans / 360 bottles · 10 sel.', zh: '800罐 / 360瓶 · 10选位' }, newRange: { en: '$5,200–$6,000+', zh: '$5,200–$6,000+' }, usedRange: { en: 'Refurb $2,800–$3,600 / As-Is $1,200–$1,800', zh: '翻新 $2,800–$3,600 / 二手 $1,200–$1,800' }, usedPrice: 1500, newPrice: 5600, mdb: { en: 'Full MDB + DEX', zh: '全功能 MDB + DEX' }, width: '39.5" (79"H)', power: { en: '115V 8A', zh: '115V 8A' }, outdoor: true, note: { en: 'Tall 800-can stacked unit common in large warehouses/outdoor areas; validate indoor premium demand before swapping.', zh: 'V721 加高大容量版，大厂与室外优势强，替换前需核实高毛利品需求。' } },
  { id: 'M14', brand: 'Vendo', model: 'Vue 40', type: 'T6', struct: { en: 'Elevator Delivery', zh: '升降梯式' }, status: { en: 'Discontinued', zh: '停产 (存量)' }, cap: { en: '504 cans / 320 bottles · 40 sel.', zh: '504罐 / 320瓶 · 40展示位' }, newRange: { en: 'Discontinued', zh: '已停产' }, usedRange: { en: 'Refurb $3,000–$4,500 / As-Is $1,200–$2,200', zh: '翻新 $3,000–$4,500 / 二手 $1,200–$2,200' }, usedPrice: 1700, newPrice: 8600, mdb: { en: 'MDB + DEX', zh: 'MDB + DEX' }, width: '41.5"', power: { en: '115V 15A', zh: '115V 15A' }, outdoor: false, note: { en: 'Discontinued elevator-bucket glass-front drink machine; ribbon-cable & elevator wear make it a strong replacement candidate.', zh: '停产升降斗玻璃门饮料机，随动排线与升降机构故障率高，适合大修节点替换。' } },
  { id: 'M15', brand: 'Selectivend', model: 'CB500 (3659)', type: 'T5', struct: { en: 'Stacked', zh: '堆叠式' }, status: { en: 'Active Entry-Level', zh: '入门畅销' }, cap: { en: '500 cans / 240 bottles · 10 sel.', zh: '500罐 / 240瓶 · 10选位' }, newRange: { en: '$3,500–$5,600', zh: '$3,500–$5,600' }, usedRange: { en: 'Used/Refurb $1,400–$2,200', zh: '二手/翻新 $1,400–$2,200' }, usedPrice: 1600, newPrice: 4500, mdb: { en: 'Native MDB + DEX', zh: '原生 MDB + DEX' }, width: '31.75"', power: { en: '115V 15A', zh: '115V 15A' }, outdoor: false, note: { en: 'Narrow 31.75" entry-level blind-box drink vendor; verify door clearance when upgrading small offices.', zh: '31.75" 窄体入门盲盒饮料机，中小办公室升级智能柜注意核验门宽。' } },
  { id: 'M16', brand: 'Seaga', model: 'Infinity INF5B', type: 'T5', struct: { en: 'Spiral / Coil', zh: '螺旋货道式' }, status: { en: 'Discontinued', zh: '停产 (已迭代)' }, cap: { en: '~240 items · 40–48 sel.', zh: '~240件 · 40–48选位' }, newRange: { en: 'Replaced by ENV5B', zh: '已被 ENV5B 替代' }, usedRange: { en: 'Used/Refurb $1,500–$2,800', zh: '二手/翻新 $1,500–$2,800' }, usedPrice: 1800, newPrice: 5500, mdb: { en: 'MDB + Drop Sensor', zh: 'MDB + 红外感应' }, width: '39"', power: { en: '115V 4–12A', zh: '115V 4–12A' }, outdoor: false, note: { en: 'Gravity-drop glass-front beverage vendor; cannot vend glass bottles and shakes carbonated cans.', zh: '重力跌落玻璃门饮料机，不支持玻璃瓶且易晃动碳酸饮料。' } },
  { id: 'M17', brand: 'Seaga', model: 'EnVision ENV5B', type: 'T5', struct: { en: 'Spiral / Coil', zh: '螺旋货道式' }, status: { en: 'Active', zh: '在售主力' }, cap: { en: '240–288 items · 40–48 sel.', zh: '240–288件 · 40–48选位' }, newRange: { en: '$4,495–$6,800', zh: '$4,495–$6,800' }, usedRange: { en: 'Refurb/Used $2,000–$3,200', zh: '翻新/二手 $2,000–$3,200' }, usedPrice: 2400, newPrice: 5600, mdb: { en: 'MDB + 4.3" LCD', zh: 'MDB + 4.3"彩屏' }, width: '39"', power: { en: '115V 15A (R290)', zh: '115V 15A (R290)' }, outdoor: false, note: { en: 'Common independent-operator beverage vendor; gravity drop still blocks glass bottles and delicate grab-and-go food.', zh: '独立运营商常见玻璃门饮料机，重力跌落仍限制玻璃瓶与易碎轻食。' } },
  { id: 'M18', brand: 'National Vendors', model: '147 (Classic Snack)', type: 'T1', struct: { en: 'Spiral / Coil', zh: '螺旋货道式' }, status: { en: 'Discontinued (High Installed Base)', zh: '停产 (高存量)' }, cap: { en: '300–400 items · 35–40 sel.', zh: '300–400件 · 35–40选位' }, newRange: { en: 'Discontinued (New equiv. ~$5,500)', zh: '已停产 (同类新机 ~$5,500)' }, usedRange: { en: 'Refurb $1,495–$2,200 / As-Is $500–$1,100', zh: '翻新 $1,495–$2,200 / 二手 $500–$1,100' }, usedPrice: 800, newPrice: 5500, mdb: { en: 'Non-MDB (Retrofit +$450–$700)', zh: '原厂非 MDB (改刷卡+$450–$700)' }, width: '38–40"', power: { en: '115V 3A (Ambient)', zh: '115V 3A (纯常温)' }, outdoor: false, note: { en: 'Prime replacement target: ambient-only, no drop sensor, non-MDB cashless retrofit is expensive. Verify 15A outlet.', zh: '高优先替换对象：纯常温、无防卡货光眼、非 MDB 改刷卡昂贵；换制冷智能柜请确认 15A 电源。' } },
  { id: 'M19', brand: 'National Vendors', model: '148 (Classic Snack 4-Wide)', type: 'T1', struct: { en: 'Spiral / Coil', zh: '螺旋货道式' }, status: { en: 'Discontinued (High Installed Base)', zh: '停产 (高存量)' }, cap: { en: '280–320 items · 28–32 sel.', zh: '280–320件 · 28–32选位' }, newRange: { en: 'Discontinued', zh: '已停产' }, usedRange: { en: 'Refurb $1,200–$2,600 / As-Is $500–$1,000', zh: '翻新 $1,200–$2,600 / 二手 $500–$1,000' }, usedPrice: 750, newPrice: 4800, mdb: { en: 'Non-MDB (Board upgrade needed)', zh: '原厂非 MDB' }, width: '32–33"', power: { en: '120V 3A (Ambient)', zh: '120V 3A (纯常温)' }, outdoor: false, note: { en: '4-wide narrow version of 147; ambient-only & non-MDB. Confirm doorway width and 15A power.', zh: '147 的 4 宽窄体版，纯常温非 MDB；替换前核验门宽与 15A 插座。' } },
  { id: 'M20', brand: 'National Vendors', model: '157 (Classic Snack)', type: 'T1', struct: { en: 'Spiral / Coil', zh: '螺旋货道式' }, status: { en: 'Discontinued (Most Liquid Refurb)', zh: '停产 (翻新最常见)' }, cap: { en: '350–400 items · 35–40 sel.', zh: '350–400件 · 35–40选位' }, newRange: { en: 'Discontinued (New equiv. ~$5,500)', zh: '已停产 (同类新机 ~$5,500)' }, usedRange: { en: 'Refurb $1,595–$2,395 / As-Is $700–$1,400', zh: '翻新 $1,595–$2,395 / 二手 $700–$1,400' }, usedPrice: 900, newPrice: 5500, mdb: { en: 'Native MDB + DEX', zh: '原生 MDB + DEX' }, width: '38.1"', power: { en: '115V 3A (Ambient)', zh: '115V 3A (纯常温)' }, outdoor: false, note: { en: 'One of the most common legacy snack machines in the US; ambient-only coils with slow slot-by-slot loading. High uplift replacing with cold drinks + basket sales.', zh: '北美存量极高的经典老弹簧零食机；纯常温且逐圈插弹簧耗时高，换智能柜后解锁冷藏饮料与连带增长。' } },
  { id: 'M21', brand: 'National Vendors', model: '158 (Classic Snack 4-Wide)', type: 'T1', struct: { en: 'Spiral / Coil', zh: '螺旋货道式' }, status: { en: 'Discontinued', zh: '停产 (高存量)' }, cap: { en: '320–400 items · 32 sel.', zh: '320–400件 · 32选位' }, newRange: { en: 'Discontinued', zh: '已停产' }, usedRange: { en: 'Refurb $1,800–$2,395', zh: '翻新 $1,800–$2,395' }, usedPrice: 900, newPrice: 4800, mdb: { en: 'MDB Supported', zh: '支持 MDB' }, width: '32"', power: { en: '115V 3A (Ambient)', zh: '115V 3A (纯常温)' }, outdoor: false, note: { en: '4-wide narrow version of 157; check 34" commercial doorways and 15A outlet availability.', zh: '157 的 4 宽窄版，纯常温；替换需核验 34" 门框与 15A 电源。' } },
  { id: 'M22', brand: 'National Vendors', model: '167 (Classic Snack)', type: 'T1', struct: { en: 'Spiral / Coil', zh: '螺旋货道式' }, status: { en: 'Discontinued', zh: '停产 (高存量)' }, cap: { en: '350–400 items · 40 sel.', zh: '350–400件 · 40选位' }, newRange: { en: 'Discontinued', zh: '已停产' }, usedRange: { en: 'Refurb $2,000–$3,000 / As-Is $900–$1,800', zh: '翻新 $2,000–$3,000 / 二手 $900–$1,800' }, usedPrice: 1300, newPrice: 5500, mdb: { en: 'Native MDB + SureVend', zh: '原生 MDB + SureVend' }, width: '39"', power: { en: '115V 3A (Ambient)', zh: '115V 3A (纯常温)' }, outdoor: false, note: { en: 'Updated 157 with MDB/SureVend, still restricted to ambient single-item snacks.', zh: '157 升级款，仍受纯常温与单件购买限制，升级冷藏智能柜可明显拉升客单价。' } },
  { id: 'M23', brand: 'National Vendors', model: '168 (Classic Snack 4-Wide)', type: 'T1', struct: { en: 'Spiral / Coil', zh: '螺旋货道式' }, status: { en: 'Discontinued', zh: '停产 (高存量)' }, cap: { en: '320–400 items · 32 sel.', zh: '320–400件 · 32选位' }, newRange: { en: 'Discontinued', zh: '已停产' }, usedRange: { en: 'Refurb $2,000–$3,000', zh: '翻新 $2,000–$3,000' }, usedPrice: 1300, newPrice: 4800, mdb: { en: 'Native MDB + SureVend', zh: '原生 MDB + SureVend' }, width: '32"', power: { en: '115V 3A (Ambient)', zh: '115V 3A (纯常温)' }, outdoor: false, note: { en: '4-wide narrow version of 167 with drop sensors; ambient-only 3A circuit.', zh: '167 窄体版配防卡货光眼，纯常温 3A 回路。' } },
  { id: 'M24', brand: 'Crane', model: 'Merchant 6 (181)', type: 'T1', struct: { en: 'Spiral / Coil', zh: '螺旋货道式' }, status: { en: 'Discontinued', zh: '停产 (已迭代)' }, cap: { en: '480–564 items · 48–60 sel.', zh: '480–564件 · 48–60选位' }, newRange: { en: 'Superseded (Orig. $4k–$5.5k+)', zh: '已迭代 (原 $4k–$5.5k+)' }, usedRange: { en: 'Used/Refurb $2,800–$3,495', zh: '二手/翻新 $2,800–$3,495' }, usedPrice: 2500, newPrice: 7500, mdb: { en: 'MDB + SureVend', zh: 'MDB + SureVend' }, width: '46.5"', power: { en: '115V 3A (Ambient)', zh: '115V 3A (纯常温)' }, outdoor: false, note: { en: 'Wide 6-column ambient snack machine; large footprint without refrigeration.', zh: '6 宽大箱体纯常温零食机，占地宽但无制冷能力。' } },
  { id: 'M25', brand: 'Crane', model: 'Merchant Ambient MEDIA2 (186)', type: 'T1', struct: { en: 'Spiral / Coil', zh: '螺旋货道式' }, status: { en: 'Active', zh: '在售主力' }, cap: { en: '38–48 sel. (4-Wide)', zh: '38–48选位 (4宽)' }, newRange: { en: 'Quote (~$6,500)', zh: '询价 (~$6,500)' }, usedRange: { en: 'Limited used supply (~$3,000)', zh: '次新稀缺 (~$3,000)' }, usedPrice: 3000, newPrice: 6500, mdb: { en: 'Integrated CPI + 9" Touch', zh: '集成 CPI 刷卡 + 9"屏' }, width: '33"', power: { en: '115V 3A (Ambient)', zh: '115V 3A (纯常温)' }, outdoor: false, note: { en: 'Modern 4-wide touchscreen ambient snack vendor; lacks cold drinks/fresh food capability.', zh: '现代 4 宽触控常温零食机，仍受限于纯常温与单品出货。' } },
  { id: 'M26', brand: 'Crane', model: 'Merchant Ambient MEDIA2 (187)', type: 'T1', struct: { en: 'Spiral / Coil', zh: '螺旋货道式' }, status: { en: 'Active Flagship', zh: '在售主力' }, cap: { en: '550–564 items · 58–72 sel.', zh: '550–564件 · 58–72选位' }, newRange: { en: '$6,500–$8,500+', zh: '$6,500–$8,500+' }, usedRange: { en: 'Limited used supply (~$3,500)', zh: '次新稀缺 (~$3,500)' }, usedPrice: 3500, newPrice: 7500, mdb: { en: 'Integrated CPI + 9" Touch', zh: '集成 CPI 刷卡 + 9"屏' }, width: '44–46.5"', power: { en: '115V 3A (Ambient)', zh: '115V 3A (纯常温)' }, outdoor: false, note: { en: 'High-end 6-wide ambient snack machine costing $6.5k–$8.5k new yet still unable to sell refrigerated drinks or food.', zh: '6 宽旗舰常温零食机，新机高达 $6.5k–$8.5k 却仍仅能售卖常温零食。' } },
  { id: 'M27', brand: 'Automatic Products (AP)', model: 'Snackshop 111', type: 'T1', struct: { en: 'Spiral / Coil', zh: '螺旋货道式' }, status: { en: 'Discontinued', zh: '停产 (高存量)' }, cap: { en: '300–350 items · 28–32 sel.', zh: '300–350件 · 28–32选位' }, newRange: { en: 'Discontinued', zh: '已停产' }, usedRange: { en: 'Refurb $1,450–$1,800 / As-Is $500–$1,000', zh: '翻新 $1,450–$1,800 / 二手 $500–$1,000' }, usedPrice: 750, newPrice: 4800, mdb: { en: 'Non-MDB (No Drop Sensor)', zh: '原厂非 MDB (无光眼)' }, width: '33.5" × 27.6"D', power: { en: '120V 3A (Ambient)', zh: '120V 3A (纯常温)' }, outdoor: false, note: { en: 'Shallow 27.6" depth cabinet for tight hallways; check Smart Cooler depth & 15A outlet before swapping.', zh: '27.6" 浅进深老机，狭窄走廊替换前请核实智能柜进深与 15A 电源。' } },
  { id: 'M28', brand: 'Automatic Products (AP)', model: 'Snackshop 112', type: 'T1', struct: { en: 'Spiral / Coil', zh: '螺旋货道式' }, status: { en: 'Discontinued', zh: '停产 (高存量)' }, cap: { en: '320–590 items · 28–32 sel.', zh: '320–590件 · 28–32选位' }, newRange: { en: 'Discontinued', zh: '已停产' }, usedRange: { en: 'Refurb $1,495–$1,900', zh: '翻新 $1,495–$1,900' }, usedPrice: 800, newPrice: 4800, mdb: { en: 'Usually retrofitted MDB', zh: '多已改 MDB 主板' }, width: '33.5"', power: { en: '120V 3A (Ambient)', zh: '120V 3A (纯常温)' }, outdoor: false, note: { en: 'Deeper version of AP 111; legacy ambient-only coil vendor ideal for Smart Cooler upgrade.', zh: 'AP 111 加深版，老旧纯常温弹簧机，高优先替换对象。' } },
  { id: 'M29', brand: 'Automatic Products (AP)', model: 'Snackshop 113', type: 'T1', struct: { en: 'Spiral / Coil', zh: '螺旋货道式' }, status: { en: 'Discontinued (High Installed Base)', zh: '停产 (高存量)' }, cap: { en: '400–610 items · 40–45 sel.', zh: '400–610件 · 40–45选位' }, newRange: { en: 'Discontinued', zh: '已停产' }, usedRange: { en: 'Refurb $1,600–$2,400 / As-Is $600–$1,300', zh: '翻新 $1,600–$2,400 / 二手 $600–$1,300' }, usedPrice: 900, newPrice: 5500, mdb: { en: 'Non-MDB (No Drop Sensor)', zh: '原厂非 MDB (无光眼)' }, width: '33.5–38.9"', power: { en: '120V 3A (Ambient)', zh: '120V 3A (纯常温)' }, outdoor: false, note: { en: 'Very common legacy snack machine; non-MDB & no drop sensors make replacement ROI fast.', zh: '存量极高的停产老机，原厂无光眼非 MDB，维护和插弹簧人工成本高，替换回报快。' } },
  { id: 'M30', brand: 'Automatic Products (AP)', model: 'Snackshop 123 (Silver Star)', type: 'T1', struct: { en: 'Spiral / Coil', zh: '螺旋货道式' }, status: { en: 'Discontinued (Popular Refurb)', zh: '停产 (热门存量)' }, cap: { en: '310–617 items · 40 sel.', zh: '310–617件 · 40选位' }, newRange: { en: 'Discontinued', zh: '已停产' }, usedRange: { en: 'Refurb $1,500–$2,500 / As-Is $700–$1,300', zh: '翻新 $1,500–$2,500 / 二手 $700–$1,300' }, usedPrice: 1000, newPrice: 5500, mdb: { en: 'Native MDB + DEX', zh: '原生 MDB + DEX' }, width: '38.9"', power: { en: '120V 3A (Ambient)', zh: '120V 3A (纯常温)' }, outdoor: false, note: { en: 'Electronic upgrade of AP 113; still ambient-only with low ceiling on basket size.', zh: 'AP 113 电子升级款，仍受纯常温与单件购买制约。' } },
  { id: 'M31', brand: 'AMS', model: 'Classic Snack 39-640', type: 'T1', struct: { en: 'Spiral / Coil', zh: '螺旋货道式' }, status: { en: 'Active', zh: '在售主力' }, cap: { en: 'Up to 617 items · 40 sel.', zh: '最高617件 · 40选位' }, newRange: { en: '$4,600–$5,200', zh: '$4,600–$5,200' }, usedRange: { en: 'Refurb $1,900–$2,200 / Used $1,400–$1,700', zh: '翻新 $1,900–$2,200 / 二手 $1,400–$1,700' }, usedPrice: 1600, newPrice: 4900, mdb: { en: 'Native MDB + Sensit Sensor', zh: '原生 MDB + Sensit 光幕' }, width: '39"', power: { en: '120V 3A (Ambient)', zh: '120V 3A (常温)' }, outdoor: false, note: { en: 'Popular 5-wide ambient snack vendor; new retail price ($4.6k–$5.2k) already exceeds HAHA Pro 542.', zh: '在售经典 5 宽零食机，配红外防卡货但标准版无制冷；新机售价已高于 HAHA Pro 542。' } },
  { id: 'M32', brand: 'AMS', model: 'Classic Snack 35-632 (4-Wide)', type: 'T1', struct: { en: 'Spiral / Coil', zh: '螺旋货道式' }, status: { en: 'Active', zh: '在售主力' }, cap: { en: '~508 items · 32 sel.', zh: '~508件 · 32选位' }, newRange: { en: '$4,200–$4,900', zh: '$4,200–$4,900' }, usedRange: { en: 'Used/Refurb $1,800–$2,400', zh: '二手/翻新 $1,800–$2,400' }, usedPrice: 1800, newPrice: 4600, mdb: { en: 'Native MDB + Sensit', zh: '原生 MDB + Sensit' }, width: '35"', power: { en: '115V 3A (Ambient)', zh: '115V 3A (常温)' }, outdoor: false, note: { en: '35" narrow version of AMS Classic Snack designed for 36" standard commercial doors.', zh: '35" 窄体经典零食机，便于通过标准 36" 商业单门。' } },
  { id: 'M33', brand: 'U-Select-It (USI)', model: 'Evoke 6 (3606)', type: 'T1', struct: { en: 'Spiral / Coil', zh: '螺旋货道式' }, status: { en: 'Active', zh: '在售主力' }, cap: { en: 'Up to 733 items · 48–83 sel.', zh: '最高733件 · 48–83选位' }, newRange: { en: '$6,500–$7,380+', zh: '$6,500–$7,380+' }, usedRange: { en: 'Used/Clearance $4,500–$5,500', zh: '二手/清仓 $4,500–$5,500' }, usedPrice: 4800, newPrice: 6900, mdb: { en: 'Native MDB + iVend', zh: '原生 MDB + iVend' }, width: '46"', power: { en: '115V 3A (Ambient)', zh: '115V 3A (常温)' }, outdoor: false, note: { en: 'Large 6-wide ambient snack machine near $7k new with no refrigeration.', zh: '6 宽大零食机，新机近 $7,000 但仍纯常温；换新节点 HAHA 性价比高。' } },
  { id: 'M34', brand: 'Seaga', model: 'Infinity INF5S', type: 'T1', struct: { en: 'Spiral / Coil', zh: '螺旋货道式' }, status: { en: 'Discontinued', zh: '停产 (已迭代)' }, cap: { en: '450–550+ items · 40–60 sel.', zh: '450–550+件 · 40–60选位' }, newRange: { en: 'Superseded (Orig. $3.5k–$4.5k)', zh: '已迭代 (原 $3.5k–$4.5k)' }, usedRange: { en: 'Used/Refurb $1,200–$2,500', zh: '二手/翻新 $1,200–$2,500' }, usedPrice: 1500, newPrice: 4500, mdb: { en: 'MDB + Drop Sensor', zh: 'MDB + 红外感应' }, width: '39"', power: { en: '115V 4A (Ambient)', zh: '115V 4A (常温)' }, outdoor: false, note: { en: 'Independent-operator ambient snack machine; upgrading unlocks cold drinks and multi-item baskets.', zh: '独立运营商常见老款常温零食机，换智能柜可解锁冷藏饮品与多件连带。' } },
  { id: 'M35', brand: 'Crane', model: 'Merchant Combo MEDIA2 (471)', type: 'T3', struct: { en: 'Spiral / Coil', zh: '螺旋货道式' }, status: { en: 'Active', zh: '在售主力' }, cap: { en: 'Up to 40 sel. (Dual-Zone)', zh: '最多40选位 (双温区)' }, newRange: { en: '$9,800–$10,195', zh: '$9,800–$10,195' }, usedRange: { en: 'Limited used supply (~$4,000)', zh: '次新稀缺 (~$4,000)' }, usedPrice: 4000, newPrice: 9900, mdb: { en: 'Integrated CPI + 9" Touch', zh: '集成 CPI 刷卡 + 9"屏' }, width: '33"', power: { en: '115V 15A', zh: '115V 15A' }, outdoor: false, note: { en: '4-wide dual-zone combo nearing $10k new — more than 2× the price of HAHA Pro 542.', zh: '4 宽高端双温组合机，新机近万美元，购置成本比 HAHA 贵一倍以上。' } },
  { id: 'M36', brand: 'Crane', model: 'Merchant Combo MEDIA2 (472)', type: 'T3', struct: { en: 'Spiral / Coil', zh: '螺旋货道式' }, status: { en: 'Active Flagship', zh: '在售主力' }, cap: { en: 'Up to 60 sel. (~350–480 items)', zh: '最多60选位 (~350–480件)' }, newRange: { en: '$9,895–$10,195', zh: '$9,895–$10,195' }, usedRange: { en: 'Refurb $3,500–$5,500 / As-Is $1,700–$3,400', zh: '翻新 $3,500–$5,500 / 二手 $1,700–$3,400' }, usedPrice: 2800, newPrice: 10000, mdb: { en: 'Integrated CPI + 9" Touch', zh: '集成 CPI 刷卡 + 9"屏' }, width: '46"', power: { en: '115V 15A', zh: '115V 15A' }, outdoor: false, note: { en: '6-wide flagship combo; gravity drop still excludes glass bottles and new price tops $10k.', zh: '6 宽双温组合旗舰，重力落货不支持玻璃瓶，新机破万美元。' } },
  { id: 'M37', brand: 'AMS', model: 'Visi-Combo 39-VCF', type: 'T3', struct: { en: 'Spiral / Coil', zh: '螺旋货道式' }, status: { en: 'Active Benchmark', zh: '在售标杆' }, cap: { en: '270–320 items (~120 drinks) · 36 sel.', zh: '270–320件 (仅~120饮料) · 36选位' }, newRange: { en: '$6,500–$8,400+', zh: '$6,500–$8,400+' }, usedRange: { en: 'Refurb $3,800–$5,300 / Used $2,500–$3,200', zh: '翻新 $3,800–$5,300 / 二手 $2,500–$3,200' }, usedPrice: 2800, newPrice: 7400, mdb: { en: 'Native MDB + Sensit + Health Lock', zh: '原生 MDB + Sensit + 卫生锁' }, width: '39"', power: { en: '115V 10.8A (1,242W)', zh: '115V 10.8A (1242W)' }, outdoor: false, note: { en: 'US refrigerated combo benchmark, but only ~120 drink slots stock out fast and heated glass draws 1,242W.', zh: '全美冷藏组合标杆，但下层饮料位偏少易卖空、三层加热玻璃功耗高、新机显著贵于 HAHA。' } },
  { id: 'M38', brand: 'AMS', model: 'Visi-Combo 35-VCF (Narrow)', type: 'T3', struct: { en: 'Spiral / Coil', zh: '螺旋货道式' }, status: { en: 'Active', zh: '在售主力' }, cap: { en: '200–300 items · 37 sel.', zh: '200–300件 · 37选位' }, newRange: { en: '$4,300–$7,000', zh: '$4,300–$7,000' }, usedRange: { en: 'Cold Refurb $3,500–$4,800', zh: '冷藏版翻新 $3,500–$4,800' }, usedPrice: 2600, newPrice: 6500, mdb: { en: 'Native MDB + Sensit', zh: '原生 MDB + Sensit' }, width: '35"', power: { en: '115V 7–10.8A', zh: '115V 7–10.8A' }, outdoor: false, note: { en: 'Narrow 35" combo with tighter capacity (200–300 items) prone to frequent drink stockouts.', zh: '35" 窄体冷藏组合机，总容量偏小易缺货，换智能柜连带和容量提升明显。' } },
  { id: 'M39', brand: 'AMS', model: '39-VRM (The Outsider Outdoor)', type: 'X', struct: { en: 'Spiral (Outdoor Armored)', zh: '螺旋货道式 (户外装甲)' }, status: { en: 'Active Outdoor Niche', zh: '细分主力' }, cap: { en: '250–350 items · 40 sel.', zh: '250–350件 · 40选位' }, newRange: { en: '$8,000–$9,500+', zh: '$8,000–$9,500+' }, usedRange: { en: 'Refurb/Used $5,000–$6,000', zh: '翻新/二手 $5,000–$6,000' }, usedPrice: 5200, newPrice: 8800, mdb: { en: 'Vandal-Resistant MDB + Sealed Reader', zh: '防暴 MDB + 防水刷卡' }, width: '39"', power: { en: '120V Outdoor GFCI', zh: '120V 户外 GFCI' }, outdoor: true, note: { en: 'Not recommended for Smart Cooler replacement: armored weatherproof outdoor cabinet for exposed lots, parks, and car washes.', zh: '红灯预警：露天防暴防雨装甲机（停车场/洗车场/公园），开放门智能柜不适配此类露天环境。' } },
  { id: 'M40', brand: 'Wittern', model: 'Futura Combo 3589', type: 'T3', struct: { en: 'Spiral / Coil', zh: '螺旋货道式' }, status: { en: 'Active Entry Bestseller', zh: '入门畅销' }, cap: { en: '353 items (217 snack + 136 drink) · 29 sel.', zh: '353件 (217零食+136饮料) · 29选位' }, newRange: { en: '$3,999–$4,500', zh: '$3,999–$4,500' }, usedRange: { en: 'Used $2,000–$3,500', zh: '二手 $2,000–$3,500' }, usedPrice: 2500, newPrice: 4300, mdb: { en: 'MDB (Reader +$450)', zh: 'MDB (刷卡另+$450)' }, width: '34.75"', power: { en: '115V 15A', zh: '115V 15A' }, outdoor: false, note: { en: 'Highly active entry combo on used market; only 136 drink slots & 29 SKUs cause frequent stockouts and split card taps.', zh: '二手挂牌极活跃的入门组合机；下层仅 136 瓶饮料易缺货、29 选位有限且买水+零食需分次结算。' } },
  { id: 'M41', brand: 'U-Select-It (USI)', model: 'Alpine VT5000', type: 'T3', struct: { en: 'Spiral / Coil', zh: '螺旋货道式' }, status: { en: 'Discontinued', zh: '停产 (已迭代)' }, cap: { en: '50–60 sel. (Dual-Zone)', zh: '50–60选位 (双温区)' }, newRange: { en: 'Historical $5,500–$6,800', zh: '历史 $5,500–$6,800' }, usedRange: { en: 'Used/Refurb $2,200–$3,800', zh: '二手/翻新 $2,200–$3,800' }, usedPrice: 2600, newPrice: 7500, mdb: { en: 'MDB + iVend', zh: 'MDB + iVend' }, width: '41" × 38"D', power: { en: '115V 15A', zh: '115V 15A' }, outdoor: false, note: { en: 'Heavy 846-lb discontinued combo without elevator; cannot safely vend glass bottles or salads.', zh: '厚重停产变温组合机 (846 lbs)，无升降梯不支持玻璃瓶和易散沙拉。' } },
  { id: 'M42', brand: 'U-Select-It (USI)', model: 'Evoke Elevator (VT5/ST5)', type: 'T6', struct: { en: 'Elevator Delivery', zh: '升降梯式' }, status: { en: 'Active', zh: '在售主力' }, cap: { en: '28–60 sel. (~270 drinks)', zh: '28–60选位 (~270瓶罐)' }, newRange: { en: '$7,500–$9,600+', zh: '$7,500–$9,600+' }, usedRange: { en: 'Used/Refurb $4,500–$6,000', zh: '二手/翻新 $4,500–$6,000' }, usedPrice: 5000, newPrice: 8600, mdb: { en: 'MDB + FLEX Connect', zh: 'MDB + FLEX Connect' }, width: '41" × 38"D', power: { en: '115V 8.5–10.5A', zh: '115V 8.5–10.5A' }, outdoor: false, note: { en: 'Soft-landing elevator combo/food vendor costing $8k–$9.6k new with complex elevator rail maintenance.', zh: '软着陆升降组合/鲜食机，新机高达 $8k–$9.6k 且升降轨道维护成本高，换新节点优势明显。' } },
  { id: 'M43', brand: 'Seaga', model: 'Infinity INF5C', type: 'T3', struct: { en: 'Spiral / Coil', zh: '螺旋货道式' }, status: { en: 'Discontinued', zh: '停产 (已迭代)' }, cap: { en: '371 items (only 96 drinks) · 36 sel.', zh: '371件 (仅96饮料+275零食) · 36选位' }, newRange: { en: 'Replaced by ENV5C', zh: '已被 ENV5C 替代' }, usedRange: { en: 'Used/Refurb $1,200–$2,500', zh: '二手/翻新 $1,200–$2,500' }, usedPrice: 1600, newPrice: 5800, mdb: { en: 'MDB + Drop Sensor', zh: 'MDB + 红外感应' }, width: '39"', power: { en: '115V 15A', zh: '115V 15A' }, outdoor: false, note: { en: 'Only 96 drink slots stock out constantly; Smart Cooler delivers major capacity & basket uplift.', zh: '下层仅 96 瓶饮料极易售罄，替换为智能柜后饮料容量和连带购买显著提升。' } },
  { id: 'M44', brand: 'Seaga', model: 'EnVision ENV5C', type: 'T3', struct: { en: 'Spiral / Coil', zh: '螺旋货道式' }, status: { en: 'Active', zh: '在售主力' }, cap: { en: '371 items (only 96 drinks) · 36 sel.', zh: '371件 (仅96饮料+275零食) · 36选位' }, newRange: { en: '$4,495–$7,930', zh: '$4,495–$7,930' }, usedRange: { en: 'Used $2,500–$3,500', zh: '二手 $2,500–$3,500' }, usedPrice: 2800, newPrice: 5800, mdb: { en: 'MDB + 4.3" LCD', zh: 'MDB + 4.3"彩屏' }, width: '39"', power: { en: '115V 15A (R290)', zh: '115V 15A (R290)' }, outdoor: false, note: { en: 'Common starter-package combo; 96-drink lower section limits volume and gravity drop prevents glass bottles.', zh: '创业套餐常见组合机；下层仅 96 瓶饮料容量不足，重力落货不支持玻璃瓶。' } },
  { id: 'M45', brand: 'National Vendors', model: 'Shoppertron 431', type: 'T2', struct: { en: 'Rotating Carousel', zh: '转盘式' }, status: { en: 'Discontinued', zh: '停产 (细分经典)' }, cap: { en: '132–138 items · 9-tier carousel', zh: '132–138件 · 9层转盘' }, newRange: { en: 'Discontinued', zh: '已停产' }, usedRange: { en: 'Refurb $2,000–$3,500 / As-Is $800–$1,500', zh: '翻新 $2,000–$3,500 / 二手 $800–$1,500' }, usedPrice: 1100, newPrice: 9500, mdb: { en: 'MDB + Health Control Lock', zh: 'MDB + 卫生温控锁' }, width: '38"', power: { en: '115V 15A Dedicated', zh: '115V 15A 专用回路' }, outdoor: false, note: { en: 'Prime replacement target: 4.1" tight shelf height blocks salad bowls, low capacity, high spoilage & health-lock shutoffs.', zh: '停产 9 层转盘鲜食机：每层净空仅 4.1" 放不下大碗沙拉、总装量低、超 41°F 锁机停售，高优先替换。' } },
  { id: 'M46', brand: 'National Vendors', model: 'Shoppertron 432', type: 'T2', struct: { en: 'Rotating Carousel', zh: '转盘式' }, status: { en: 'Discontinued (Classic)', zh: '停产 (细分经典)' }, cap: { en: '108–115 items · 9-tier carousel', zh: '108–115件 · 9层转盘' }, newRange: { en: 'Discontinued (Equiv. $8.5k–$12.9k)', zh: '已停产 (替代参考 $8.5k–$12.9k)' }, usedRange: { en: 'Refurb $2,000–$5,400 / As-Is $800–$1,500', zh: '翻新 $2,000–$5,400 / 二手 $800–$1,500' }, usedPrice: 1100, newPrice: 9500, mdb: { en: 'MDB + Health Control Lock', zh: 'MDB + 卫生温控锁' }, width: '38"', power: { en: '115V 15A Dedicated', zh: '115V 15A 专用回路' }, outdoor: false, note: { en: 'Classic 9-tier carousel holding only ~110 items; Smart Cooler triples capacity and fits full-size salads & meal boxes.', zh: '经典 9 层转盘鲜食机，容量仅 ~110 件且临期报废高；换 HAHA 同占地容量翻 2–3 倍、大餐盒全兼容。' } },
  { id: 'M47', brand: 'AMS', model: 'Visi-Diner 39-VD (Cold Food)', type: 'T2', struct: { en: 'Spiral / Coil', zh: '螺旋货道式' }, status: { en: 'Active', zh: '在售主力' }, cap: { en: '~180 items · 30 sel.', zh: '~180件 · 30选位' }, newRange: { en: '~$7,050', zh: '约 $7,050' }, usedRange: { en: 'Limited used data (~$3,000)', zh: '样本较少 (~$3,000)' }, usedPrice: 3000, newPrice: 7050, mdb: { en: 'Native MDB + NAMA Health Lock', zh: '原生 MDB + NAMA 卫生锁' }, width: '39"', power: { en: '120V 7–10A (Heated Glass)', zh: '120V 7–10A (加热玻璃)' }, outdoor: false, note: { en: 'Active glass-front cold food vendor (~180 items); coil spacing & drop height restrict large bowls while costing $7k+ new.', zh: '在售玻璃门鲜食机，装量仅约 180 件且大碗异形沙拉受螺旋尺寸限制，新机售价高于 HAHA。' } },
  { id: 'M48', brand: 'Fastcorp', model: 'Z400 (Frozen Ice Cream)', type: 'T7', struct: { en: 'Vacuum / Suction', zh: '真空吸盘式' }, status: { en: 'Discontinued (Benchmark)', zh: '停产 (深冷标杆)' }, cap: { en: '350–425 items · 12 sel.', zh: '350–425件 · 12选位' }, newRange: { en: 'Discontinued (DIVI VR $11k–$14k)', zh: '已停产 (DIVI VR $11k–$14k)' }, usedRange: { en: 'Refurb $3,600–$4,000 / As-Is $1,500–$2,500', zh: '翻新 $3,600–$4,000 / 二手 $1,500–$2,500' }, usedPrice: 2000, newPrice: 12500, mdb: { en: 'MDB Compatible', zh: 'MDB 兼容' }, width: '37–40"', power: { en: '115V 10A (-20°F)', zh: '115V 10A (-20°F)' }, outdoor: false, note: { en: 'Static dummy display with only 12 SKUs and smooth-packaging vacuum limits; maps directly to HAHA Freezer 550 ($4,999).', zh: '前窗仅静态假模型展示、仅 12 SKU、真空吸盘挑光滑外包装；直接对标 HAHA Freezer 550 ($4,999)。' } },
  { id: 'M49', brand: 'U-Select-It (USI)', model: 'Alpine Combi 3000 (Frozen)', type: 'T7', struct: { en: 'Spiral (Deep Freeze)', zh: '螺旋货道式 (深冷)' }, status: { en: 'Active', zh: '在售主力' }, cap: { en: '320–540 items · 28–36 sel.', zh: '320–540件 · 28–36选位' }, newRange: { en: '$11,000–$12,500', zh: '$11,000–$12,500' }, usedRange: { en: 'Used/Refurb $5,500–$7,500', zh: '二手/翻新 $5,500–$7,500' }, usedPrice: 6000, newPrice: 11800, mdb: { en: 'Native MDB + iVend', zh: '原生 MDB + iVend' }, width: '29.5" × 38"D', power: { en: '115V 13A Dedicated', zh: '115V 13A 专用回路' }, outdoor: false, note: { en: 'Active glass-front freezer priced $11k–$12.5k new — HAHA Freezer 550 cuts equipment CapEx by over 55%.', zh: '在售玻璃门冷冻机高达 $11k–$12.5k，HAHA Freezer 550 ($4,999) 购机成本直接便宜一半以上。' } },
  { id: 'M50', brand: 'Fastcorp', model: 'DIVI VR (Vacuum Frozen)', type: 'T7', struct: { en: 'Vacuum / Suction', zh: '真空吸盘式' }, status: { en: 'Active Flagship', zh: '在售旗舰' }, cap: { en: 'Modular chest freezer bins', zh: '多料仓模块化深冷' }, newRange: { en: '$11,000–$14,000+', zh: '$11,000–$14,000+' }, usedRange: { en: 'Limited used supply (~$6,500)', zh: '次新稀缺 (~$6,500)' }, usedPrice: 6500, newPrice: 12500, mdb: { en: 'Touch Cashless + 24" Media Opt.', zh: '触控无现金 + 24"屏选配' }, width: '39.4" × 39.5"D', power: { en: '115V 10A', zh: '115V 10A' }, outdoor: false, note: { en: 'Current-gen Z400 successor exceeding $11k–$14k new; Freezer 550 delivers significantly faster payback.', zh: 'Z400 现役迭代款，采购单价超万美元，Freezer 550 投资回收快得多。' } },
  { id: 'M51', brand: 'Fastcorp', model: 'DIVI LP-L (Specialty Retail)', type: 'T6', struct: { en: 'Vacuum / Suction', zh: '真空吸盘式' }, status: { en: 'Active Niche', zh: '细分在售' }, cap: { en: 'Up to ~500 items · 48 sel.', zh: '最多~500件 · 48选位' }, newRange: { en: 'Quote ($6,000–$11,000+)', zh: '询价 ($6,000–$11,000+)' }, usedRange: { en: 'Refurb $4,500–$6,000', zh: '翻新 $4,500–$6,000' }, usedPrice: 5000, newPrice: 9000, mdb: { en: 'Touch Cashless + Optional ID Check', zh: '触控无现金 + 身份核验选配' }, width: '38.6" × 38.6"D', power: { en: '120V / 220V', zh: '120V / 220V' }, outdoor: false, note: { en: 'Specialty/age-verified robotic retail unit; for standard food & beverage locations HAHA offers lower CapEx.', zh: '特种/年龄核验零售机，普通食品饮料点位用 HAHA 投资更具性价比。' } }
];

const TRAD_IMG_ALIAS = { M16: 'M17', M28: 'M27', M43: 'M44' };

function getTraditionalModelImage(modelId) {
  if (!modelId) return '';
  const key = TRAD_IMG_ALIAS[modelId] || modelId;
  return 'assets/images/trad/' + key + '.webp?v=2';
}

function getTraditionalTypeImages(machine) {
  const m = machine || {};
  const mt = getTraditionalType(m.type);
  if (mt.isBank) {
    const m1 = getTraditionalModel(m.modelId);
    const m2 = getTraditionalModel(m.modelId2);
    const id1 = (m1 && m1.id) || mt.repModelId || 'M20';
    const id2 = (m2 && m2.id) || mt.repModelId2 || 'M01';
    const rep1 = getTraditionalModel(id1);
    const rep2 = getTraditionalModel(id2);
    return [
      { src: getTraditionalModelImage(id1), label: rep1 ? (rep1.brand + ' ' + rep1.model) : '', isRep: !m1 },
      { src: getTraditionalModelImage(id2), label: rep2 ? (rep2.brand + ' ' + rep2.model) : '', isRep: !m2 }
    ];
  }
  const mod = getTraditionalModel(m.modelId);
  const id = (mod && mod.id) || mt.repModelId || 'M20';
  const ref = getTraditionalModel(id);
  return [{ src: getTraditionalModelImage(id), label: ref ? (ref.brand + ' ' + ref.model) : '', isRep: !mod }];
}

function getTraditionalModel(modelId) {
  if (!modelId) return null;
  return TRADITIONAL_MODELS.find(m => m.id === modelId) || null;
}

function getModelsForType(typeId) {
  const norm = normalizeMachineType(typeId);
  return TRADITIONAL_MODELS.filter(m => m.type === norm);
}

function getBankModelGroups(slot) {
  const snackModels = TRADITIONAL_MODELS.filter(m => m.type === 'T1');
  const drinkModels = TRADITIONAL_MODELS.filter(m => m.type === 'T5' || m.type === 'T6');
  const otherModels = TRADITIONAL_MODELS.filter(m => ['T3', 'T2', 'T7'].includes(m.type));
  if (slot === 2) {
    return [
      { key: 's1.optGrpDrink', models: drinkModels },
      { key: 's1.optGrpSnack', models: snackModels },
      { key: 's1.optGrpOther', models: otherModels }
    ];
  }
  return [
    { key: 's1.optGrpSnack', models: snackModels },
    { key: 's1.optGrpDrink', models: drinkModels },
    { key: 's1.optGrpOther', models: otherModels }
  ];
}

function getResidualReference(machine) {
  const mt = getTraditionalType(machine && machine.type);
  if (mt.isBank) {
    const m1 = getTraditionalModel(machine && machine.modelId);
    const m2 = getTraditionalModel(machine && machine.modelId2);
    if (m1 && m2) {
      return {
        amount: m1.usedPrice + m2.usedPrice,
        newPrice: m1.newPrice + m2.newPrice,
        source: 'bank2',
        label: m1.brand + ' ' + m1.model + ' + ' + m2.brand + ' ' + m2.model
      };
    }
    if (m1) {
      return {
        amount: m1.usedPrice + 900,
        newPrice: m1.newPrice + 4800,
        source: 'bank1',
        label: m1.brand + ' ' + m1.model + ' + #2 est.'
      };
    }
    if (m2) {
      return {
        amount: 900 + m2.usedPrice,
        newPrice: 5500 + m2.newPrice,
        source: 'bank1',
        label: '#1 est. + ' + m2.brand + ' ' + m2.model
      };
    }
    return { amount: mt.defaultTradeIn, newPrice: mt.defaultNewTradPrice, source: 'type', label: mt.code };
  }
  const mod = getTraditionalModel(machine && machine.modelId);
  if (mod) return { amount: mod.usedPrice, newPrice: mod.newPrice, source: 'model', label: mod.brand + ' ' + mod.model };
  return { amount: mt.defaultTradeIn, newPrice: mt.defaultNewTradPrice, source: 'type', label: mt.code };
}

function locText(obj, lang) {
  if (!obj) return '';
  if (typeof obj === 'string') return obj;
  return obj[lang] || obj.en || obj.zh || '';
}
