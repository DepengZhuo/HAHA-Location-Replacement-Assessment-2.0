/* =====================================================================
   HAHA Location Replacement Assessment 2.0
   ===================================================================== */
'use strict';

function num(v) {
  if (v === '' || v === null || v === undefined) return 0;
  const n = parseFloat(v);
  return isFinite(n) ? n : 0;
}
function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }
function round1(v) { return Math.round(v * 10) / 10; }
function steppedOrder(value, deltaY) {
  const current = Math.round(num(value));
  return Math.max(0, current + (deltaY < 0 ? 1 : -1));
}

/* Monthly Sales is the fixed anchor. Monthly Orders and Actual AOV are the
   two linked fields:
   - editing AOV       -> Monthly Orders = round(Monthly Sales ÷ AOV)
   - editing Orders    -> Actual AOV    = round2(Monthly Sales ÷ Orders)
   - editing Sales     -> keep the last-edited field fixed and recalculate
                          the other one.
   Orders are rounded to whole units because they represent counts; AOV keeps
   two decimals. */
function syncBaselineAov(p, source) {
  if (!p || !p.baseline) return;
  const b = p.baseline;
  if (!['aov', 'orders'].includes(b.aovSource)) b.aovSource = 'aov';

  const sales = Math.max(0, num(b.monthlySales));
  const aov = Math.max(0, num(b.actualAov));
  const orders = Math.max(0, num(b.monthlyOrders));

  if (source === 'aov') {
    b.aovSource = 'aov';
    b.monthlyOrders = sales > 0 && aov > 0 ? Math.round(sales / aov) : 0;
    // Rebase AOV to the rounded order count; display keeps two decimals.
    if (b.monthlyOrders > 0) b.actualAov = sales / b.monthlyOrders;
  } else if (source === 'orders') {
    b.aovSource = 'orders';
    b.monthlyOrders = Math.round(orders);
    if (sales > 0 && b.monthlyOrders > 0) b.actualAov = sales / b.monthlyOrders;
  } else if (source === 'sales') {
    // Editing Monthly Sales always derives orders from the current AOV first;
    // it never preserves an older order count. AOV is then rebased to the
    // rounded order count.
    if (sales > 0 && aov > 0) {
      b.aovSource = 'aov';
      b.monthlyOrders = Math.round(sales / aov);
      if (b.monthlyOrders > 0) b.actualAov = sales / b.monthlyOrders;
    } else if (sales > 0 && orders > 0) {
      b.aovSource = 'orders';
      b.monthlyOrders = Math.round(orders);
      b.actualAov = sales / b.monthlyOrders;
    } else {
      b.monthlyOrders = 0;
    }
  }
  // Orders are always whole units.
  if (b.monthlyOrders > 0) b.monthlyOrders = Math.round(b.monthlyOrders);
}

function paybackText(m, months) {
  if (!m.hasData) return '—';
  if (!Number.isFinite(months)) return t('s2.paybackUnavailable');
  if (m.finance.cashDueAtSigning <= 0) return t('s2.noUpfrontCash');
  return monthsFmt(months);
}

/* Finance investment paybacks are not tied to signing cash, so they do not
   use the "no upfront cash" branch. */
function financePaybackText(m, months) {
  if (!m.hasData) return '—';
  if (!Number.isFinite(months)) return t('s2.paybackUnavailable');
  return monthsFmt(months);
}

function interestPaidWithin(principal, aprPct, months, horizon) {
  const p = Math.max(0, num(principal));
  const n = Math.max(1, Math.round(num(months)));
  const r = Math.max(0, num(aprPct)) / 100 / 12;
  if (p === 0 || r === 0) return 0;
  const pmt = amortize(p, aprPct, n);
  let balance = p;
  let interest = 0;
  const count = Math.min(Math.max(0, Math.round(num(horizon))), n);
  for (let i = 0; i < count; i++) {
    const part = balance * r;
    interest += part;
    balance = Math.max(0, balance - (pmt - part));
  }
  return interest;
}

function compute(p) {
  /* 1. Traditional Machine Identification & Replacement Suitability (v2.0) */
  const tradType = getTraditionalType(p.machine.type);
  const tradModel = getTraditionalModel(p.machine.modelId);
  const tradModel2 = tradType.isBank ? getTraditionalModel(p.machine.modelId2) : null;
  const residualRef = getResidualReference(p.machine);
  const isOutdoorWarn = !!(tradType.isOutdoor || p.meta.venue === 'outdoor');
  const fitStatus = isOutdoorWarn ? 'low' : (tradType.tier === 1 ? 'high' : (tradType.tier === 2 ? 'medium' : 'low'));
  const calGrowth = getCalibratedGrowthBase(p.machine);
  const baseUp = calGrowth.pct;
  const baseReason = calGrowth.reason;
  const baseOrderPct = baseUp.variety + baseUp.stock + baseUp.payment;
  const baseAovPct = baseUp.basket;
  const baseTotalPct = ((1 + baseOrderPct / 100) * (1 + baseAovPct / 100) - 1) * 100;

  const ageKnown = p.machine.age !== '' && p.machine.age !== null && p.machine.age !== undefined;
  const ageVal = num(p.machine.age);
  const ageValid = !ageKnown || (isFinite(Number(p.machine.age)) && Number(p.machine.age) >= 0);
  const pays = Array.isArray(p.machine.payments) ? p.machine.payments : [];
  const payAnswered = pays.length > 0;
  const hasCard = pays.includes('card');
  const hasMobile = pays.includes('mobile');

  // Step 01 only requires a non-empty location name (and valid non-negative age if entered).
  const step1Complete = !!(String(p.meta.locationName || '').trim() && ageValid);

  const hiddenRepairRisk = (ageKnown && ageVal >= 7) || p.machine.condition === 'poor';

  const rationale = [];
  if (isOutdoorWarn) rationale.push({ code: 'outdoorWarn' });
  if (ageKnown && ageVal >= 7) rationale.push({ code: 'age', vars: { years: Math.round(ageVal) } });
  if (p.machine.condition === 'poor') rationale.push({ code: 'condition' });
  if (payAnswered && !hasCard && !hasMobile) rationale.push({ code: 'noCashless' });
  else if (payAnswered && !hasMobile) rationale.push({ code: 'noMobile' });
  if (p.machine.monitoring === 'no') rationale.push({ code: 'monitoring' });
  if (!rationale.length && step1Complete) rationale.push({ code: 'default' });

  /* 2. Single-Source Sales Baseline (30-day backend basis) */
  const b = p.baseline;
  const oldSales = Math.max(0, num(b.monthlySales));
  const storedOrders = Math.max(0, num(b.monthlyOrders));
  const storedAov = Math.max(0, num(b.actualAov));
  // Monthly Orders and Actual AOV are linked fields maintained by
  // syncBaselineAov()/normalization. Compute uses the stored values directly:
  // a cleared field stays incomplete instead of silently inventing a value.
  const oldAov = storedAov;
  // Orders are always whole units, including for imported/malformed data.
  const oldMonthlyOrders = Math.round(storedOrders);
  const oldDailyOrders = oldMonthlyOrders > 0 ? oldMonthlyOrders / 30 : 0;

  // Retained for backward compatibility; growth defaults now follow Traditional Machine Type.
  const quadrantId = tradType.tier;

  const siteTerms = dealTerms(p.site.deal, p.site.share, p.site.rent);
  const oldSiteFee = oldSales * siteTerms.share / 100 + siteTerms.rent;

  const tcoCfg = p.tco || getTypeTcoBase(p.machine.type);
  const hasCash = pays.includes('coin') || pays.includes('bill') || !payAnswered;
  const routeWage = Math.max(0, num(tcoCfg.routeWage));
  const techWage = Math.max(0, num(tcoCfg.techWage));
  const tripCost = Math.max(0, num(tcoCfg.tripCost));
  const oldVisits = Math.max(0, num(tcoCfg.oldVisits));
  const oldRestockMin = Math.max(0, num(tcoCfg.oldRestockMin));
  const oldCashMin = hasCash ? Math.max(0, num(tcoCfg.oldCashMin)) : 0;
  const oldServiceCalls = Math.max(0, num(tcoCfg.oldServiceCalls));
  const oldRepairMin = Math.max(0, num(tcoCfg.oldRepairMin));
  const oldRestockCost = oldVisits * (oldRestockMin / 60) * routeWage;
  const oldCashCost = oldVisits * (oldCashMin / 60) * routeWage;
  const oldTripCost = (oldVisits + oldServiceCalls) * tripCost;
  const oldRepairCost = oldServiceCalls * (oldRepairMin / 60) * techWage;
  const oldLabor = oldRestockCost + oldCashCost + oldTripCost + oldRepairCost;
  const oldLaborHours = oldVisits * ((oldRestockMin + oldCashMin) / 60) + oldServiceCalls * (oldRepairMin / 60);
  const oldJamLoss = oldSales * clamp(num(tcoCfg.oldJamRate), 0, 100) / 100;
  const oldStaleLoss = oldSales * clamp(num(tcoCfg.oldStaleRate), 0, 100) / 100 * clamp(num(b.cogsRate), 0, 100) / 100;
  const oldLoss = oldJamLoss + oldStaleLoss;
  const oldMaintTco = Math.max(0, num(tcoCfg.oldMaint));
  const oldElecTco = Math.max(0, num(tcoCfg.oldElec));
  const oldMaintElec = oldMaintTco + oldElecTco;

  const oldDetail = {
    cogs: oldSales * clamp(num(b.cogsRate), 0, 100) / 100,
    commission: oldSiteFee,
    processing: oldSales * clamp(num(b.cashlessShare), 0, 100) / 100 * clamp(num(b.cardFee), 0, 100) / 100,
    reader: Math.max(0, num(b.readerFee)),
    platform: Math.max(0, num(b.platform)),
    other: Math.max(0, num(b.other)),
    maintenance: Math.max(0, num(b.maintenance))
  };

  let oldProfitCalc = 0;
  let oldCostCalc = 0;
  let profitComplete = true;
  const provided = value => value !== '' && value !== null && value !== undefined && Number.isFinite(Number(value));
  const within = (value, min, max) => provided(value) && Number(value) >= min && Number(value) <= max;
  if (b.profitMode === 'actual') {
    profitComplete = provided(b.actualProfit);
    oldProfitCalc = profitComplete ? num(b.actualProfit) : 0;
    oldCostCalc = oldSales - oldProfitCalc;
  } else if (b.profitMode === 'detail') {
    const detailInputsComplete = within(b.cogsRate, 0, 100) && within(b.cashlessShare, 0, 100) &&
      within(b.cardFee, 0, 100) && within(b.readerFee, 0, Infinity) && within(b.platform, 0, Infinity) &&
      within(b.other, 0, Infinity) && within(b.maintenance, 0, Infinity) &&
      ['share', 'rent', 'combo', 'none'].includes(p.site.deal) &&
      ((p.site.deal !== 'share' && p.site.deal !== 'combo') || within(p.site.share, 0, 100)) &&
      ((p.site.deal !== 'rent' && p.site.deal !== 'combo') || within(p.site.rent, 0, Infinity));
    profitComplete = detailInputsComplete;
    oldCostCalc = oldDetail.cogs + oldDetail.commission + oldDetail.processing + oldDetail.reader +
      oldDetail.platform + oldDetail.other + oldDetail.maintenance;
    oldProfitCalc = oldSales - oldCostCalc;
  } else if (b.profitMode === 'margin') {
    profitComplete = within(b.estMarginPct, 0, 100);
    oldProfitCalc = profitComplete ? oldSales * clamp(num(b.estMarginPct), 0, 100) / 100 : 0;
    oldCostCalc = oldSales - oldProfitCalc;
  } else {
    profitComplete = false;
  }
  const oldProfit = profitComplete ? oldProfitCalc : null;
  const oldCost = profitComplete ? oldCostCalc : null;
  const oldMargin = profitComplete && oldSales > 0 ? (oldProfitCalc / oldSales) * 100 : null;

  /* 4. Growth assumptions: three order drivers + one AOV driver. */
  const up = p.uplift;
  const vPct = Math.max(0, num(up.variety.pct));
  const bPct = Math.max(0, num(up.basket.pct));
  const sPct = Math.max(0, num(up.stock.pct));
  const pPct = Math.max(0, num(up.payment.pct));

  const orderRaw = vPct + sPct + pPct;
  const orderPct = orderRaw;
  const aovPct = bPct;

  const hahaMonthlyOrders = oldMonthlyOrders * (1 + orderPct / 100);
  const hahaDailyOrders = hahaMonthlyOrders / 30;
  const projectedAov = oldAov * (1 + aovPct / 100);
  const hahaAov = projectedAov;
  const hahaSales = hahaMonthlyOrders * hahaAov;

  // Order-driver impacts are valued at baseline AOV; the basket impact is the
  // AOV effect on projected orders. Together they reconcile to total growth.
  const varietyRev = (vPct / 100) * oldSales;
  const stockRev   = (sPct / 100) * oldSales;
  const paymentRev = (pPct / 100) * oldSales;
  const basketRev  = hahaMonthlyOrders * (hahaAov - oldAov);
  const totalRevenueGrowth = hahaSales - oldSales;
  const aovGrowthPct = aovPct;
  const totalRevenueGrowthPct = oldSales > 0 ? (hahaSales / oldSales - 1) * 100 : 0;
  const appliedPct = {
    variety: vPct,
    basket: bPct,
    stock: sPct,
    payment: pPct
  };

  /* 5. HAHA P&L */
  const h = p.haha;
  const hahaTerms = p.site.overrideDeal
    ? dealTerms(p.site.deal, p.site.hahaShare, p.site.hahaRent)
    : siteTerms;

  const cogsRate = clamp(num(h.cogsRate), 0, 100);
  const procRate = clamp(num(h.processing), 0, 100);
  const shrinkRate = clamp(num(h.shrinkage), 0, 100);
  const aiPerOrder = Math.max(0, num(h.aiPerOrder));

  const hahaVisits = Math.max(0, num(tcoCfg.hahaVisits));
  const hahaRestockMin = Math.max(0, num(tcoCfg.hahaRestockMin));
  const hahaServiceCalls = Math.max(0, num(tcoCfg.hahaServiceCalls));
  const hahaRepairMin = Math.max(0, num(tcoCfg.hahaRepairMin));
  const hahaRestockCost = hahaVisits * (hahaRestockMin / 60) * routeWage;
  const hahaTripCost = (hahaVisits + hahaServiceCalls) * tripCost;
  const hahaRepairCost = hahaServiceCalls * (hahaRepairMin / 60) * techWage;
  const hahaLabor = hahaRestockCost + hahaTripCost + hahaRepairCost;
  const hahaLaborHours = hahaVisits * (hahaRestockMin / 60) + hahaServiceCalls * (hahaRepairMin / 60);

  // Determine effective HAHA model upfront so Section D electricity auto-matches the active model
  const basisDailyOrders = oldDailyOrders;
  const recModelId = recommendedModel(basisDailyOrders, p.machine.type, p.meta.venue);
  const forecastModelId = recommendedModel(hahaDailyOrders, p.machine.type, p.meta.venue);
  const forecastDailyOrders = hahaDailyOrders;
  const effectiveModelId = p.invest.modelManual ? p.invest.modelId : recModelId;
  const activeModel = MODELS.find(m => m.id === effectiveModelId) || MODELS[2];
  const recModel = MODELS.find(m => m.id === recModelId) || MODELS[2];
  const hahaElecAuto = getHahaModelElec(effectiveModelId);
  const hahaElecTco = tcoCfg.hahaElecCustom ? Math.max(0, num(tcoCfg.hahaElec)) : hahaElecAuto;

  const hahaCogs = hahaSales * cogsRate / 100;
  const hahaShareCost = hahaSales * hahaTerms.share / 100;
  const hahaRent = hahaTerms.rent;
  const hahaSiteFee = hahaShareCost + hahaRent;
  const hahaProcessing = hahaSales * procRate / 100;
  const hahaShrinkage = hahaSales * shrinkRate / 100;
  const extraCosts = Array.isArray(h.extraCosts) ? h.extraCosts : [];
  const extraCostTotal = extraCosts.reduce((sum, item) => sum + Math.max(0, num(item && item.amount)), 0);
  const hahaFixed = Math.max(0, num(h.saas)) + Math.max(0, num(h.sim)) + Math.max(0, num(h.pos)) +
    Math.max(0, num(h.maintenance)) + Math.max(0, num(h.other)) + extraCostTotal;
  const hahaAi = hahaMonthlyOrders * aiPerOrder;
  // HAHA Standard Fixed / Protocol 5 Fees: Processing + AI + SaaS + SIM + POS
  const hahaSoftware = Math.max(0, num(h.saas)) + Math.max(0, num(h.sim)) + Math.max(0, num(h.pos)) + hahaAi;
  const hahaStandardFees = hahaProcessing + hahaSoftware;
  const hahaOtherCost = hahaShrinkage + Math.max(0, num(h.maintenance)) +
    Math.max(0, num(h.other)) + extraCostTotal;

  const hahaCost = hahaCogs + hahaSiteFee + hahaProcessing + hahaShrinkage + hahaFixed + hahaAi;
  const hahaProfit = hahaSales - hahaCost;
  const hahaMargin = hahaSales > 0 ? (hahaProfit / hahaSales) * 100 : 0;

  const varRateSum = (cogsRate + hahaTerms.share + procRate + shrinkRate) / 100;
  const fixedTotal = hahaFixed + hahaRent;
  const zeroGrowthProfit = oldSales - (oldSales * varRateSum) - fixedTotal - (oldMonthlyOrders * aiPerOrder);

  // Independent Field Operational TCO Comparison — Plan A (3 pure field-opex buckets:
  // ① Restocking & Repair Labor, ② Shrinkage/Jam/Spoilage at SAME baseline sales, ③ Maintenance & Electricity).
  // Does NOT double-count Section C's 5 Fixed Protocol Fees and does NOT modify A/C/F Net Profit.
  const oldLossPct = oldSales > 0 ? (oldLoss / oldSales) * 100 : 0;
  const oldTotalOpexTco = oldLabor + oldLoss + oldMaintElec;
  // Apples-to-apples comparison on current baseline sales (oldSales).
  // HAHA eliminates mechanical jams ($0), while open-door shrinkage + expiry (no expiry-date tracking)
  // are covered by Section C's editable shrinkage reserve rate.
  const hahaTotalLossTco = oldSales * shrinkRate / 100;
  const hahaLossPct = oldSales > 0 ? (hahaTotalLossTco / oldSales) * 100 : shrinkRate;
  const hahaMaintElecTco = Math.max(0, num(h.maintenance)) + hahaElecTco;
  const hahaTotalOpexTco = hahaLabor + hahaTotalLossTco + hahaMaintElecTco;
  const opexSavingsMo = oldTotalOpexTco - hahaTotalOpexTco;
  const tcoSummary = {
    old: {
      labor: oldLabor,
      laborHours: oldLaborHours,
      restockCost: oldRestockCost,
      cashCost: oldCashCost,
      tripCost: oldTripCost,
      repairCost: oldRepairCost,
      loss: oldLoss,
      lossPct: oldLossPct,
      jamLoss: oldJamLoss,
      staleLoss: oldStaleLoss,
      maint: oldMaintTco,
      elec: oldElecTco,
      maintElec: oldMaintElec,
      totalOpex: oldTotalOpexTco
    },
    haha: {
      labor: hahaLabor,
      laborHours: hahaLaborHours,
      restockCost: hahaRestockCost,
      tripCost: hahaTripCost,
      repairCost: hahaRepairCost,
      loss: hahaTotalLossTco,
      lossPct: hahaLossPct,
      shrinkage: hahaShrinkage,
      maint: Math.max(0, num(h.maintenance)),
      elec: hahaElecTco,
      maintElec: hahaMaintElecTco,
      standardFees: hahaStandardFees,
      processing: hahaProcessing,
      software: hahaSoftware,
      totalOpex: hahaTotalOpexTco
    },
    laborSavingsMo: oldLabor - hahaLabor,
    laborHoursSavedYr: Math.max(0, (oldLaborHours - hahaLaborHours) * 12),
    maintElecSavingsMo: oldMaintElec - hahaMaintElecTco,
    lossDeltaMo: hahaTotalLossTco - oldLoss,
    opexDeltaMo: hahaTotalOpexTco - oldTotalOpexTco,
    opexSavingsMo,
    annualOpexSavings: opexSavingsMo * 12,
    inputs: {
      routeWage,
      techWage,
      tripCost,
      oldVisits,
      oldRestockMin,
      oldCashMin,
      oldServiceCalls,
      oldRepairMin,
      oldJamRate: clamp(num(tcoCfg.oldJamRate), 0, 100),
      oldStaleRate: clamp(num(tcoCfg.oldStaleRate), 0, 100),
      oldCogsRate: clamp(num(b.cogsRate), 0, 100),
      hahaVisits,
      hahaRestockMin,
      hahaServiceCalls,
      hahaRepairMin,
      hahaShrinkRate: shrinkRate
    }
  };

  /* 6. Model Recommendation (Daily Orders + Frozen Machine Type) & Net Investment */
  // effectiveModelId / activeModel / recModel resolved above so Section D electricity stays synced.
  const recFrozen = !!tradType.isFrozen;
  const recLowVolume = recFrozen && basisDailyOrders < 15;

  const equipmentMsrp = activeModel.msrp;
  const finalPriceModelMatches = !p.invest.finalPriceModelId || p.invest.finalPriceModelId === effectiveModelId;
  const equipment = p.invest.finalPrice !== '' && p.invest.finalPrice !== null && p.invest.finalPrice !== undefined && finalPriceModelMatches
    ? Math.max(0, num(p.invest.finalPrice)) : equipmentMsrp;
  const freightAmount = p.invest.freightAmount === '' || p.invest.freightAmount === null || p.invest.freightAmount === undefined ? FREIGHT_FEE : Math.max(0, num(p.invest.freightAmount));
  const freight = p.invest.freight ? freightAmount : 0;
  const install = Math.max(0, num(p.invest.install));
  const removal = Math.max(0, num(p.invest.removal));
  const tradeIn = Math.max(0, num(p.invest.tradeIn));
  const investment = Math.max(0, equipment + freight + install + removal - tradeIn);

  const delta = hahaProfit - oldProfitCalc;
  const annualDelta = delta * 12;
  const cashPayback = delta > 0 ? investment / delta : Infinity;
  const standalonePayback = hahaProfit > 0 ? investment / hahaProfit : Infinity;

  /* 7. Financing (CRITICAL: docFee ONLY at signing, NEVER inside principal) */
  const f = p.invest.finance;
  const financed = !!f.enabled;
  // Only the machine price is finance-eligible by default. Freight,
  // installation, removal, and trade-in stay in the total project investment
  // but are not financed.
  const financeEligibleAmount = equipment;
  const down = financeEligibleAmount * clamp(num(f.downPct), 0, 100) / 100;
  const docFee = Math.max(0, num(f.docFee));
  const principal = Math.max(0, financeEligibleAmount - down);
  const nonFinancedRaw = investment - financeEligibleAmount;
  const nonFinancedProjectCosts = Math.max(0, nonFinancedRaw);
  // If trade-in pushes the project total below the machine price, keep
  // non-financed costs at zero and let the excess credit offset signing cash
  // (it never reduces the financed machine principal).
  const tradeInExcess = Math.max(0, -nonFinancedRaw);
  const finMonths = clamp(Math.round(num(f.term) || 12), 1, 60);
  const apr = Math.max(0, num(f.apr));
  const payment = amortize(principal, apr, finMonths);
  const cashDueAtSigning = financed
    ? Math.max(0, down + nonFinancedProjectCosts + docFee - tradeInExcess)
    : investment;
  const totalPaid = financed ? (cashDueAtSigning + payment * finMonths) : investment;
  const rawTotalInterest = financed ? Math.max(0, payment * finMonths - principal) : 0;
  const totalInterest = rawTotalInterest < 1e-9 ? 0 : rawTotalInterest;
  const financeTotalInvestment = financed ? investment + totalInterest + docFee : investment;
  const cashAfter = hahaProfit - payment;
  const vsOldCash = cashAfter - oldProfitCalc;
  // Finance investment paybacks use the full invested cost (net project cost +
  // total interest + doc fee), not down payment or after-payment cash flow.
  // Keep full precision; display formatting is handled by monthsFmt().
  const financeStandalonePayback = financed && profitComplete && hahaProfit > 0
    ? financeTotalInvestment / hahaProfit
    : Infinity;
  const financeIncrementalPayback = financed && profitComplete && delta > 0
    ? financeTotalInvestment / delta
    : Infinity;
  const payback = financed ? financeIncrementalPayback : cashPayback;
  const selfFunding = financed && payment > 0 && hahaProfit >= payment && delta > 0 && vsOldCash >= 0;
  const financingCost36 = financed ? interestPaidWithin(principal, apr, finMonths, 36) + docFee : 0;
  const threeYearNet = delta * 36 - investment - financingCost36;
  const roi3 = investment > 0 ? (threeYearNet / investment) * 100 : 0;

  /* 7b. 3-Year 3-Way Comparison (Keep Old vs. Buy New Equivalent Traditional vs. Upgrade to HAHA) */
  const newTradRefPrice = residualRef.newPrice;
  const newTradCustom = p.invest.newTradPrice !== '' && p.invest.newTradPrice !== null && p.invest.newTradPrice !== undefined;
  const newTradEquip = newTradCustom ? Math.max(0, num(p.invest.newTradPrice)) : newTradRefPrice;
  const newTradOutlay = Math.max(0, newTradEquip + freight + install + removal - tradeIn);
  const oldProfit36 = oldProfitCalc * 36;
  const hahaProfit36 = hahaProfit * 36;
  const haha3YrOutlay = investment + financingCost36;
  const keepNet3Yr = oldProfit36;
  const newTradNet3Yr = oldProfit36 - newTradOutlay;
  const hahaNet3Yr = hahaProfit36 - haha3YrOutlay;
  const threeWay = {
    newTradRefPrice,
    newTradEquip,
    keep: { outlay: 0, profit36: oldProfit36, net3Yr: keepNet3Yr },
    newTrad: { outlay: newTradOutlay, profit36: oldProfit36, net3Yr: newTradNet3Yr },
    haha: { outlay: haha3YrOutlay, profit36: hahaProfit36, net3Yr: hahaNet3Yr },
    advVsKeep: hahaNet3Yr - keepNet3Yr,
    advVsNewTrad: hahaNet3Yr - newTradNet3Yr,
    upfrontDiffVsNewTrad: newTradOutlay - investment
  };

  /* 8. Stress Test: realize 100% / 80% / 60% of projected growth above baseline. */
  const stress = [1, 0.8, 0.6].map(scale => {
    const sSales = oldSales + (hahaSales - oldSales) * scale;
    const sOrders = oldMonthlyOrders + (hahaMonthlyOrders - oldMonthlyOrders) * scale;
    const sProfit = sSales - (sSales * varRateSum) - fixedTotal - (sOrders * aiPerOrder);
    const sDelta = sProfit - oldProfitCalc;
    const sCashAfterPayment = sProfit - (financed ? payment : 0);
    const sCapital = financed ? financeTotalInvestment : investment;
    const sPayback = sDelta > 0 ? sCapital / sDelta : Infinity;
    return {
      scale,
      sales: sSales,
      profit: sProfit,
      delta: sDelta,
      payback: sPayback,
      cashAfterPayment: sCashAfterPayment
    };
  });

  /* 10. Business Viability Verdict (No internal A/B grade jargon) */
  const hasData = oldSales > 0 && oldMonthlyOrders > 0 && oldAov > 0 && profitComplete;
  // Required monthly sales for HAHA operating profit to cover the financing
  // payment. AI is charged per order, so convert it to a sales-rate using the
  // projected AOV. Site share is variable; fixed rent stays in fixedTotal.
  const aiCostRate = hahaAov > 0 ? aiPerOrder / hahaAov : 0;
  const contributionMargin = 1 - varRateSum - aiCostRate;
  const requiredMonthlySales = financed && hasData && hahaAov > 0 && contributionMargin > 0
    ? (payment + fixedTotal) / contributionMargin
    : null;
  const relGain = oldProfitCalc > 0 ? delta / oldProfitCalc : (delta >= 200 ? 1 : 0);
  const unusualBaseline = oldSales > 10000 || oldDailyOrders > 150;
  const extremeBaseline = oldSales > 20000 || oldDailyOrders > 300;
  const unusuallyFastPayback = hasData && delta > 0 && Number.isFinite(payback) && payback < 2;
  let verdict = 'defer'; // 'strong' | 'positive' | 'conditional' | 'defer'
  if (hasData && delta > 0) {
    if (isOutdoorWarn) verdict = 'defer';
    else if (extremeBaseline) verdict = 'conditional';
    else if (payback <= 24 && relGain >= 0.2 && (!financed || vsOldCash >= 0)) verdict = 'strong';
    else if (payback <= 36) verdict = 'positive';
    else if (payback <= 48) verdict = 'conditional';
  }
  const viable = verdict === 'strong' || verdict === 'positive';

  /* 11. Warnings */
  const warnings = [];
  if (!hasData) warnings.push({ level: 'info', code: 'noSales' });
  if (hasData && unusualBaseline) warnings.push({ level: 'warn', code: 'unusualBaseline' });
  if (unusuallyFastPayback) warnings.push({ level: 'warn', code: 'unusuallyFastPayback' });
  if (isOutdoorWarn) warnings.push({ level: 'warn', code: 'outdoorNotRecommended' });
  if (orderRaw > 150 || projectedAov > oldAov * 2) warnings.push({ level: 'warn', code: 'highGrowthAssumption' });
  if (hasData && delta > 0 && payback > 36) warnings.push({ level: 'warn', code: 'longPayback', vars: { months: payback.toFixed(1) } });
  if (recLowVolume && hasData) warnings.push({ level: 'warn', code: 'frozenLowVolume', vars: { orders: basisDailyOrders.toFixed(1) } });
  if (hasData && forecastModelId !== recModelId) warnings.push({ level: 'info', code: 'forecastCapacity', vars: { current: recModel.name, forecast: (MODELS.find(m => m.id === forecastModelId) || recModel).name, orders: forecastDailyOrders.toFixed(1) } });
  if (hasData && financed && cashAfter < 0) warnings.push({ level: 'warn', code: 'financeCashAfterNegative' });
  if (profitComplete && oldProfitCalc > oldSales && oldSales > 0) warnings.push({ level: 'warn', code: 'profitExceedsSales' });
  if (profitComplete && oldProfitCalc < 0) warnings.push({ level: 'warn', code: 'negativeOldProfit' });

  return {
    hasData,
    quadrantId,
    step1Complete,
    trad: {
      type: tradType,
      model: tradModel,
      model2: tradModel2,
      residualRef,
      fitStatus,
      isOutdoorWarn,
      baseUplift: baseUp,
      baseReason,
      baseOrderPct,
      baseAovPct,
      baseTotalPct
    },
    urgency: { complete: step1Complete, payAnswered, ageKnown, tier: fitStatus === 'high' ? 'strong' : (fitStatus === 'medium' ? 'model' : 'low') },
    hiddenRepairRisk,
    rationale,
    siteTerms,
    hahaTerms,
    old: { sales: oldSales, monthlyOrders: oldMonthlyOrders, dailyOrders: oldDailyOrders, aov: oldAov, siteFee: oldSiteFee, profit: oldProfit, profitComplete, cost: oldCost, margin: oldMargin, detail: oldDetail },
    growth: { orderRaw, orderPct, aovPct, projectedAov, aovGrowthPct, appliedPct, varietyRev, stockRev, paymentRev, basketRev, estimatedMonthlySalesIncrease: basketRev, totalRevenueGrowth, totalRevenueGrowthPct },
    haha: { sales: hahaSales, monthlyOrders: hahaMonthlyOrders, dailyOrders: hahaDailyOrders, aov: hahaAov, cogs: hahaCogs, shareCost: hahaShareCost, rent: hahaRent, siteFee: hahaSiteFee, processing: hahaProcessing, shrinkage: hahaShrinkage, fixed: hahaFixed, extraCostTotal, extraCosts, ai: hahaAi, software: hahaSoftware, standardFees: hahaStandardFees, otherCost: hahaOtherCost, cost: hahaCost, profit: hahaProfit, margin: hahaMargin, zeroGrowthProfit },
    tco: tcoSummary,
    invest: { recModelId, recModelName: recModel.name, recDailyOrders: basisDailyOrders, forecastDailyOrders, forecastModelId, recFrozen, recLowVolume, effectiveModelId, model: activeModel, recModel, equipment, equipmentMsrp, freight, freightAmount, install, removal, tradeIn, total: investment, delta, annualDelta, payback, cashPayback, standalonePayback, threeYearNet, roi3 },
    threeWay,
    finance: { enabled: financed, eligibleAmount: financeEligibleAmount, nonFinancedProjectCosts, tradeInExcess, down, docFee, principal, months: finMonths, apr, payment, cashDueAtSigning, initialCashOutlay: cashDueAtSigning, totalPaid, totalInterest, totalInvestment: financeTotalInvestment, amountFinanced: principal, financingCost36, cashAfter, vsOldCash, standalonePayback: financeStandalonePayback, incrementalPayback: financeIncrementalPayback, requiredMonthlySales, contributionMargin, aiCostRate, fixedMonthlyCosts: fixedTotal, selfFunding },
    stress,
    verdict,
    viable,
    warnings,
  };
}

function syncUpliftBase(p, force) {
  if (!p || !p.uplift) return false;

  const keys = ['variety', 'basket', 'stock', 'payment'];
  const typeId = normalizeMachineType(p.machine && p.machine.type);
  const base = getCalibratedGrowthBase(p.machine).pct;

  keys.forEach(k => {
    if (!p.uplift[k]) p.uplift[k] = { pct: base[k], custom: false };
  });

  const typeChanged = p.uplift._baseType !== typeId;
  const versionChanged = Number(p.uplift._matrixVersion) !== UPLIFT_MATRIX_VERSION;
  const refresh = !!force || !p.uplift.initialized || typeChanged || versionChanged;

  if (force || typeChanged) {
    keys.forEach(k => {
      p.uplift[k].custom = false;
    });
  }

  keys.forEach(k => {
    const item = p.uplift[k];
    if (!item.custom || force || typeChanged) {
      item.pct = round1(base[k]);
      item.custom = false;
    }
  });

  p.uplift._baseType = typeId;
  p.uplift._matrixVersion = UPLIFT_MATRIX_VERSION;
  p.uplift.initialized = true;
  return refresh;
}

function syncTcoBase(p, force) {
  if (!p) return false;
  const typeId = normalizeMachineType(p.machine && p.machine.type);
  const base = getTypeTcoBase(typeId);
  if (!p.tco || force || p.tco._baseType !== typeId) {
    p.tco = Object.assign({ _baseType: typeId, custom: false }, base);
    return true;
  }
  return false;
}

/* Step completion is based on the current data, not on a "visited" flag.
   Step 01 only requires Location Name (plus valid non-negative age if entered). */
function validateStep1(p) {
  if (!p) return { ok: false, missing: ['project'] };
  const missing = [];
  if (!String(p.meta.locationName || '').trim()) missing.push('locationName');
  const hasAge = p.machine.age !== '' && p.machine.age !== null && p.machine.age !== undefined;
  if (hasAge && (!isFinite(Number(p.machine.age)) || Number(p.machine.age) < 0)) missing.push('machineAge');
  return { ok: missing.length === 0, missing };
}

function validateStep2(p) {
  if (!p) return { ok: false, missing: ['project'] };
  const b = p.baseline;
  const f = p.invest.finance;
  const missing = [];

  if (!(num(b.monthlySales) > 0)) missing.push('monthlySales');
  // Monthly Orders and Actual AOV are linked through Monthly Sales; both must
  // have a usable value before the financial model is considered complete.
  if (!(num(b.monthlyOrders) > 0)) missing.push('monthlyOrders');
  if (!(num(b.actualAov) > 0)) missing.push('actualAov');
  if (!['actual', 'margin', 'detail'].includes(b.profitMode)) missing.push('profitMode');
  if (b.profitMode === 'actual' && (b.actualProfit === '' || b.actualProfit === null || b.actualProfit === undefined || !Number.isFinite(Number(b.actualProfit)))) missing.push('actualProfit');
  if (b.profitMode === 'margin' && !(Number.isFinite(Number(b.estMarginPct)) && num(b.estMarginPct) >= 0 && num(b.estMarginPct) <= 100)) missing.push('estMarginPct');
  if (b.profitMode === 'detail' && !compute(p).old.profitComplete) missing.push('detailInputs');

  if (!['share', 'rent', 'combo', 'none'].includes(p.site.deal)) missing.push('siteDeal');
  if ((p.site.deal === 'share' || p.site.deal === 'combo') && !(num(p.site.share) >= 0 && num(p.site.share) <= 100)) missing.push('siteShare');
  if ((p.site.deal === 'rent' || p.site.deal === 'combo') && !(num(p.site.rent) >= 0)) missing.push('siteRent');

  if (!MODELS.some(m => m.id === p.invest.modelId)) missing.push('model');

  if (f.enabled) {
    if (!(num(f.downPct) >= 0 && num(f.downPct) <= 100)) missing.push('downPct');
    if (!(num(f.term) >= 1 && num(f.term) <= 60)) missing.push('term');
    if (!(num(f.apr) >= 0)) missing.push('apr');
    if (!(num(f.docFee) >= 0)) missing.push('docFee');
  }

  return { ok: missing.length === 0, missing };
}

function canEnterStep(step, p) {
  if (!p) return false;
  if (step === 'step1' || step === 'dashboard' || step === 'projects') return true;
  const s1 = validateStep1(p);
  if (step === 'step2') return s1.ok;
  if (step === 'step3') return s1.ok && validateStep2(p).ok;
  return true;
}

function stepMissingText(step, p) {
  if (!p) return t('validate.project');
  if (step === 'step1') {
    const s1 = validateStep1(p);
    return s1.ok ? t('s1.footerReady') : t('validate.need', { items: s1.missing.map(k => t('validate.' + k)).join(' · ') });
  }
  if (step === 'step2') {
    const s1 = validateStep1(p);
    if (!s1.ok) return t('validate.step1First');
    const s2 = validateStep2(p);
    return s2.ok ? t('s2.footerReady') : t('validate.need', { items: s2.missing.map(k => t('validate.' + k)).join(' · ') });
  }
  return '';
}

function newCashAtMonth(m, i) {
  const f = m.finance;
  if (f.enabled) {
    const paidMonths = Math.min(i, f.months);
    return m.haha.profit * i - f.cashDueAtSigning - f.payment * paidMonths;
  }
  return m.haha.profit * i - m.invest.total;
}

function cumulativeSvg(m, w, h) {
  w = w || 680;
  h = h || 215;
  const months = 36;
  const oldEnd = m.old.profit * months;
  const newStart = newCashAtMonth(m, 0);
  const newEnd = newCashAtMonth(m, months);
  const vals = [0, oldEnd, newEnd, newStart];
  let max = Math.max.apply(null, vals);
  let min = Math.min.apply(null, vals);
  if (max === min) { max += 500; min -= 500; }
  const range = max - min;
  const rawStep = range / 5;
  const pow = Math.pow(10, Math.floor(Math.log10(rawStep || 1)));
  const step = ([1, 2, 2.5, 5, 10].find(c => range / (c * pow) <= 5) || 10) * pow;
  min = Math.floor(min / step) * step;
  max = Math.ceil(max / step) * step;
  const ticks = Math.max(1, Math.round((max - min) / step));

  const pad = { l: 58, r: 16, t: 16, b: 26 };
  const iw = w - pad.l - pad.r;
  const ih = h - pad.t - pad.b;
  const X = i => pad.l + (i / months) * iw;
  const Y = v => pad.t + ((max - v) / (max - min)) * ih;

  let grid = '';
  for (let k = 0; k <= ticks; k++) {
    const v = min + step * k;
    const y = Y(v);
    const lbl = Math.abs(v) >= 1000 ? (v < 0 ? '-$' : '$') + (Math.abs(v) / 1000).toFixed(1) + 'k' : money(v, 0);
    grid += `<line x1="${pad.l}" x2="${w - pad.r}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#e8e8e5" stroke-width="1"/>`;
    grid += `<text x="${pad.l - 6}" y="${(y + 3).toFixed(1)}" text-anchor="end" font-size="9" fill="#777">${lbl}</text>`;
  }
  if (min < 0 && max > 0) {
    grid += `<line x1="${pad.l}" x2="${w - pad.r}" y1="${Y(0).toFixed(1)}" y2="${Y(0).toFixed(1)}" stroke="#bcbcb8" stroke-width="1"/>`;
  }

  let xLbl = '';
  [0, 6, 12, 18, 24, 30, 36].forEach(i => {
    xLbl += `<text x="${X(i).toFixed(1)}" y="${h - 7}" text-anchor="middle" font-size="9" fill="#777">${i === 0 ? '0' : i + 'm'}</text>`;
  });

  let oldPath = '';
  let newPath = '';
  for (let i = 0; i <= months; i++) {
    oldPath += `${i === 0 ? 'M' : 'L'} ${X(i).toFixed(1)} ${Y(m.old.profit * i).toFixed(1)} `;
    newPath += `${i === 0 ? 'M' : 'L'} ${X(i).toFixed(1)} ${Y(newCashAtMonth(m, i)).toFixed(1)} `;
  }

  /* Cash-flow crossover, including down payment / monthly payments when financed. */
  let cashPayback = Infinity;
  if (newCashAtMonth(m, 0) >= 0) {
    cashPayback = 0;
  } else {
    let prevDiff = newCashAtMonth(m, 0);
    for (let i = 1; i <= months; i++) {
      const diff = newCashAtMonth(m, i) - m.old.profit * i;
      if (diff >= 0) {
        cashPayback = prevDiff < 0 ? (i - 1) + (-prevDiff) / (diff - prevDiff) : i;
        break;
      }
      prevDiff = diff;
    }
  }

  let marker = '';
  const pb = cashPayback;
  if (isFinite(pb) && pb > 0 && pb <= months) {
    const px = X(pb);
    const py = Y(m.old.profit * pb);
    marker = `<line x1="${px.toFixed(1)}" x2="${px.toFixed(1)}" y1="${pad.t}" y2="${h - pad.b}" stroke="#1e7e4e" stroke-width="1" stroke-dasharray="3 3"/>
      <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="4" fill="#1e7e4e"/>
      <text x="${Math.min(px + 7, w - 95).toFixed(1)}" y="${Math.max(py - 8, 24).toFixed(1)}" font-size="9.5" font-weight="800" fill="#1e7e4e">${esc(t('s2.cashPaybackShort') + ' ' + monthsFmt(pb))}</text>`;
  }

  return `<svg viewBox="0 0 ${w} ${h}" width="100%" style="display:block;height:auto">
    ${grid}
    <path d="${oldPath}" fill="none" stroke="#8f8f8b" stroke-width="1.8" stroke-dasharray="4 3"/>
    <path d="${newPath}" fill="none" stroke="#1e7e4e" stroke-width="2.4"/>
    ${marker}${xLbl}
  </svg>`;
}

function buildDecisionBullets(m) {
  const list = [];
  if (!m.hasData) {
    list.push(t('warn.noSales'));
    return list;
  }
  if (m.invest.delta > 0) {
    list.push(t('vReason.gain', {
      delta: signedMoney(m.invest.delta, 0),
      paybackLabel: t(m.finance.enabled ? 's2.kpiIncFinanced' : 's2.kpiInc'),
      inc: m.finance.enabled
        ? financePaybackText(m, m.finance.incrementalPayback)
        : paybackText(m, m.invest.payback)
    }));
    if (m.finance.enabled && m.finance.payment > 0) {
      list.push(t('vReason.fin', {
        profit: money(m.haha.profit, 0),
        pmt: money(m.finance.payment, 2),
        cash: money(m.finance.cashAfter, 0),
        vsOld: signedMoney(m.finance.vsOldCash, 0)
      }));
    } else {
      list.push(t('vReason.downside', { down: money(m.stress[2].profit, 0) }));
    }
  } else {
    list.push(t('vReason.neg'));
  }
  return list;
}

function buildConsultativeNextSteps(m) {
  if (m.verdict === 'strong') return [t('next.strong1'), t('next.strong2'), t('next.strong3')];
  if (m.verdict === 'positive') return [t('next.pos1'), t('next.pos2'), t('next.pos3')];
  if (m.verdict === 'conditional') return [t('next.cond1'), t('next.cond2'), t('next.cond3')];
  return [t('next.defer1'), t('next.defer2'), t('next.defer3')];
}
