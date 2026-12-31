/* =====================================================================
   HAHA Location Replacement Assessment 2.0
   ===================================================================== */
'use strict';

function syncOutputs() {
  const p = getActiveProject();
  if (!p) return;
  const m = compute(p);

  const topName = $('[data-out="topProjName"]');
  if (topName) topName.textContent = p.meta.locationName || t('top.untitled');

  /* STEP 01 RAIL */
  if (app.view === 'step1') {
    const rail = $('#railHost');
    if (rail) {
      const lang = app.lang === 'zh' ? 'zh' : 'en';
      const tr = m.trad;
      const fitCls = tr.fitStatus === 'high' ? 'strong' : (tr.fitStatus === 'medium' ? 'conditional' : 'defer');
      const fitLbl = tr.isOutdoorWarn ? t('s1.outdoorBadge') : locText(tr.type.tierLabel, lang);
      const modelLabel = tr.type.isBank
        ? ([tr.model && (tr.model.brand + ' ' + tr.model.model), tr.model2 && (tr.model2.brand + ' ' + tr.model2.model)].filter(Boolean).join(' + ') || t('s1.railNoModel'))
        : (tr.model ? (tr.model.brand + ' ' + tr.model.model) : t('s1.railNoModel'));
      const calNotes = [];
      if (tr.baseReason.stock === 'hasMon') calNotes.push(t('s1.railCalMon'));
      if (tr.baseReason.payment === 'hasMobile') calNotes.push(t('s1.railCalMobile'));
      else if (tr.baseReason.payment === 'hasCard') calNotes.push(t('s1.railCalCard'));
      rail.innerHTML = `
        <div class="rail-panel">
          <div class="rail-label">${esc(t('s1.railTitle'))}</div>
          <div style="margin:6px 0 10px"><span class="status-badge ${fitCls}">${esc(fitLbl)}</span></div>
          <div class="rail-trad-name">${esc(tr.type.code + ' · ' + locText(tr.type.name, lang))}</div>
          <div class="rail-trad-model">${esc(modelLabel)}</div>
          <div class="rail-div"></div>
          <div class="rail-label" style="margin-bottom:4px">${esc(t('s1.railGrowthPreview'))}</div>
          <div class="rail-big ${tr.baseTotalPct > 0 ? 'pos' : ''}">${tr.isOutdoorWarn ? '—' : '+' + nf(tr.baseTotalPct, 1) + '%'}</div>
          <div class="rail-row"><span>${esc(t('s1.railOrderPreset'))}</span><strong>+${nf(tr.baseOrderPct, 1)}%</strong></div>
          <div class="rail-row"><span>${esc(t('s1.railAovPreset'))}</span><strong>+${nf(tr.baseAovPct, 1)}%</strong></div>
          ${calNotes.length ? `<div class="rail-cal-note">${esc(calNotes.join(' · '))}</div>` : ''}
          <div class="rail-div"></div>
          <div class="rail-row"><span>${esc(t('s1.specResidual'))}</span><strong>${money(tr.residualRef.amount, 0)}</strong></div>
          <div class="rail-row"><span>${esc(t('s1.railNewBench'))}</span><strong>${money(tr.residualRef.newPrice, 0)}</strong></div>
          <div class="rail-note">${esc(t('s1.railSyncHint'))}</div>
        </div>
      `;
    }
    syncStepGates(p);
    renderStorageWarning();
    return;
  }

  /* STEP 02 LIVE OUTPUTS */
  if (app.view === 'step2') {
    const lang = app.lang === 'zh' ? 'zh' : 'en';
    const tr = m.trad;
    const upSrcLabel = k => {
      if (p.uplift[k] && p.uplift[k].custom) return t('s2.upSrcCustom');
      const reason = tr.baseReason && tr.baseReason[k];
      const pctVal = nf(tr.baseUplift[k], 1).replace(/\.0$/, '');
      if (reason === 'hasMobile') return t('s2.upSrcHasMobile', { pct: pctVal });
      if (reason === 'hasCard') return t('s2.upSrcHasCard', { pct: pctVal });
      if (reason === 'hasMon') return t('s2.upSrcHasMon', { pct: pctVal });
      return t('s2.upSrcPreset', { code: tr.type.code, pct: pctVal });
    };
    const out = {
      upliftSourceNote: t('s2.secBdType', { code: tr.type.code, name: locText(tr.type.name, lang) }),
      upSrcVariety: upSrcLabel('variety'),
      upSrcBasket:  upSrcLabel('basket'),
      upSrcStock:   upSrcLabel('stock'),
      upSrcPayment: upSrcLabel('payment'),
      tradeInRefHint: t('s2.tradeInRef', { amount: money(tr.residualRef.amount, 0), label: tr.residualRef.label }),
      dDaily: m.old.monthlyOrders > 0 ? nf(m.old.dailyOrders, 1) + t('common.perDay') : '—',
      dProfit: m.old.profitComplete ? money(m.old.profit, 0) + t('common.perMonth') : t('s2.profitIncomplete'),
      dMargin: m.old.margin !== null ? pct(m.old.margin, 1) : '—',
      basketActualAov: m.old.aov > 0 ? money(m.old.aov, 2) : '—',
      hahaPreviewName: 'HAHA ' + m.invest.model.name,
      hahaPreviewTag: t('tag.' + m.invest.model.tag),
      hahaPreviewSpec: locText(m.invest.model.spec, lang),
      hahaPreviewMsrp: money(m.invest.model.msrp, 0),
      hahaPreviewNetInv: money(m.invest.total, 0),
      modelReason: m.invest.recFrozen
        ? (m.invest.recLowVolume
          ? t('s2.recFrozenLow', { orders: nf(m.invest.recDailyOrders, 1) })
          : t('s2.recFrozen'))
        : t('s2.recReason', {
          orders: nf(m.invest.recDailyOrders, 1),
          venue: t('venue.' + p.meta.venue),
          model: m.invest.recModelName
        }),
      oldSiteFee: money(m.old.siteFee, 2) + t('common.perMonth'),
      hahaFixedSubtotal: m.hasData ? money(m.haha.standardFees, 0) + t('common.perMonth') : '—',
      hahaVarSubtotal: m.hasData ? money(m.haha.cogs + m.haha.otherCost, 0) + t('common.perMonth') : '—',
      tcoPresetNote: t('s2.tcoPresetNote', { code: tr.type.code, name: locText(tr.type.name, lang) }),
      siteFormulaCur: t('s2.formulaCur', {
        sales: money(m.old.sales, 0),
        share: nf(m.siteTerms.share, 1),
        rent: money(m.siteTerms.rent, 0),
        total: money(m.old.siteFee, 2)
      }),
      siteFormulaNew: t('s2.formulaNew', {
        sales: money(m.haha.sales, 0),
        share: nf(m.hahaTerms.share, 1),
        rent: money(m.hahaTerms.rent, 0),
        total: money(m.haha.siteFee, 2)
      }),
      upRevVariety: '+' + money(m.growth.varietyRev, 0) + t('common.perMonth'),
      upRevBasket:  '+' + money(m.growth.basketRev, 0) + t('common.perMonth'),
      upRevStock:   '+' + money(m.growth.stockRev, 0) + t('common.perMonth'),
      upRevPayment: '+' + money(m.growth.paymentRev, 0) + t('common.perMonth'),
      projSales: m.hasData ? money(m.haha.sales, 2) + t('common.perMonth') : '—',
      totalSalesGrowth: m.hasData ? (m.growth.totalRevenueGrowthPct > 0 ? '+' : '') + nf(m.growth.totalRevenueGrowthPct, 2) + '%' : '—',
      projDaily: m.hasData ? nf(m.haha.dailyOrders, 1) + t('common.perDay') : '—',
      cashSigning: money(m.finance.cashDueAtSigning, 2),
      cashPurchase: m.hasData ? money(m.invest.total, 0) : '—',
      financeTotalInvestment: m.hasData ? money(m.finance.totalInvestment, 0) : '—',
      amountFinanced: m.hasData ? money(m.finance.amountFinanced, 2) : '—',
      totalInterest: m.hasData ? money(m.finance.totalInterest, 2) : '—',
      cashStandalonePayback: paybackText(m, m.invest.standalonePayback),
      cashIncrementalPayback: paybackText(m, m.invest.payback),
      finPayment: money(m.finance.payment, 2) + t('common.perMonth'),
      projectedNetProfit: m.hasData ? money(m.haha.profit, 0) + t('common.perMonth') : '—',
      finCashAfter: m.hasData ? money(m.finance.cashAfter, 0) + t('common.perMonth') : '—',
      requiredSalesFinancing: m.finance.enabled && m.finance.requiredMonthlySales !== null
        ? money(m.finance.requiredMonthlySales, 0) + t('common.perMonth')
        : t('common.na'),
      finStandalonePayback: financePaybackText(m, m.finance.standalonePayback),
      finIncrementalPayback: financePaybackText(m, m.finance.incrementalPayback),

      kpiGain: m.hasData ? signedMoney(m.invest.delta, 0) : '—',
      kpiInc: m.finance.enabled
        ? financePaybackText(m, m.finance.incrementalPayback)
        : paybackText(m, m.invest.payback),
      kpiStandalone: m.finance.enabled
        ? financePaybackText(m, m.finance.standalonePayback)
        : paybackText(m, m.invest.standalonePayback),
      threeWaySummary: m.hasData
        ? t('s2.threeWaySummary', {
          vsKeep: signedMoney(m.threeWay.advVsKeep, 0),
          vsNew: signedMoney(m.threeWay.advVsNewTrad, 0)
        })
        : ''
    };

    $$('[data-out]').forEach(el => {
      const k = el.dataset.out;
      if (out[k] !== undefined) el.textContent = out[k];
    });

    // Keep the two linked baseline inputs visually in sync without stealing
    // focus from the field the user is currently editing.
    const ordersInput = $('[data-bind="baseline.monthlyOrders"]');
    if (ordersInput && document.activeElement !== ordersInput) {
      ordersInput.value = m.old.monthlyOrders > 0 ? Math.round(m.old.monthlyOrders) : '';
    }
    const aovInput = $('[data-bind="baseline.actualAov"]');
    if (aovInput && document.activeElement !== aovInput) {
      aovInput.value = m.old.aov > 0 ? round2(m.old.aov) : '';
    }
    const finalPriceInput = $('[data-bind="invest.finalPrice"]');
    if (finalPriceInput && document.activeElement !== finalPriceInput) finalPriceInput.value = m.invest.equipment;
    const freightInput = $('[data-bind="invest.freightAmount"]');
    if (freightInput && document.activeElement !== freightInput) freightInput.value = m.invest.freightAmount;
    const hahaElecInput = $('[data-bind="tco.hahaElec"]');
    if (hahaElecInput && document.activeElement !== hahaElecInput) hahaElecInput.value = m.tco.haha.elec;
    const newTradInput = $('[data-bind="invest.newTradPrice"]');
    if (newTradInput && document.activeElement !== newTradInput) newTradInput.value = m.threeWay.newTradEquip;
    const applyTradeBtn = $('[data-action="applyTradeInRef"]');
    if (applyTradeBtn) applyTradeBtn.classList.toggle('hidden', !(tr.residualRef && tr.residualRef.amount > 0));

    /* Mutually exclusive visibility flags */
    const flags = {
      pmActual: p.baseline.profitMode === 'actual',
      pmMargin: p.baseline.profitMode === 'margin',
      pmDetail: p.baseline.profitMode === 'detail',
      dealHasTerms: p.site.deal !== 'none',
      dealHasShare: p.site.deal === 'share' || p.site.deal === 'combo',
      dealHasRent: p.site.deal === 'rent' || p.site.deal === 'combo',
      overrideDeal: !!p.site.overrideDeal,
      finEnabled: !!p.invest.finance.enabled,
      finDisabled: !p.invest.finance.enabled,
      modelIsRec: m.invest.effectiveModelId === m.invest.recModelId,
      unusualBaselineWarn: m.old.sales > 10000 || m.old.dailyOrders > 150,
      fastPaybackWarn: m.hasData && m.invest.delta > 0 && Number.isFinite(m.invest.payback) && m.invest.payback < 2
    };
    $$('[data-show]').forEach(el => {
      const k = el.dataset.show;
      if (flags[k] !== undefined) el.classList.toggle('hidden', !flags[k]);
    });

    /* Update model active & recommended badges + HAHA preview photo (zero flicker) */
    const previewImg = $('[data-haha-preview-img]');
    if (previewImg && previewImg.dataset.modelId !== m.invest.model.id) {
      previewImg.src = m.invest.model.img;
      previewImg.alt = 'HAHA ' + m.invest.model.name;
      previewImg.dataset.modelId = m.invest.model.id;
    }
    $$('[data-model-card]').forEach(btn => {
      const id = btn.dataset.modelCard;
      btn.classList.toggle('on', id === m.invest.effectiveModelId);
      const rec = btn.querySelector(`[data-rec-badge="${id}"]`);
      if (rec) rec.classList.toggle('hidden', id !== m.invest.recModelId);
    });

    /* Section C: HAHA Monthly P&L Cost Summary */
    const costHost = $('[data-out-html="costBreakdown"]');
    if (costHost) {
      const fixedPill = `<span class="tco-inline-pill fixed">${esc(t('s2.tcoPillFixed'))}</span>`;
      const varPill = `<span class="tco-inline-pill var">${esc(t('s2.tcoPillVar'))}</span>`;
      const rows = [
        [esc(t('s2.costProjectedSales')), m.haha.sales, true],
        [esc(t('s2.costProduct')) + ' ' + varPill, m.haha.cogs, false],
        [esc(t('s2.costLocation')), m.haha.siteFee, false],
        [esc(t('s2.costProcessing')) + ' ' + fixedPill, m.haha.processing, false],
        [esc(t('s2.costSoftware')) + ' ' + fixedPill, m.haha.software, false],
        [esc(t('s2.costOther')) + ' ' + varPill, m.haha.otherCost, false]
      ];
      costHost.innerHTML = `<table class="table cost-breakdown-table"><tbody>${rows.map(([labelHtml, value, isRev]) => `<tr><td>${labelHtml}</td><td class="r">${isRev ? (m.hasData ? money(value, 2) : '—') : (m.hasData ? '−' + money(value, 0) : '—')}</td></tr>`).join('')}<tr class="total"><td>${esc(t('s2.costTotal'))}</td><td class="r">${m.hasData ? money(m.haha.cost, 0) : '—'}</td></tr><tr class="primary"><td>${esc(t('s2.costNetProfit'))}</td><td class="r ${m.haha.profit >= 0 ? 'pos' : 'neg'}">${m.hasData ? money(m.haha.profit, 0) : '—'}</td></tr></tbody></table>`;
    }

    /* Section D: Independent Field Operational TCO Comparison — Plan A (3 buckets) */
    const tco = m.tco;
    const tcoKpiHost = $('[data-out-html="tcoHighlights"]');
    if (tcoKpiHost) {
      const totalSav = tco.opexSavingsMo;
      const annualSav = tco.annualOpexSavings;
      const laborSav = tco.laborSavingsMo;
      const maintElecSav = tco.maintElecSavingsMo;
      tcoKpiHost.innerHTML = `
        <div class="tco-kpi-card dark">
          <span>${esc(t('s2.tcoKpiTotalSave'))}</span>
          <strong class="${m.hasData ? (totalSav >= 0 ? 'pos' : 'neg') : ''}">${m.hasData ? signedMoney(totalSav, 0) + esc(t('common.perMonth')) : '—'}</strong>
          <small>${m.hasData ? esc(t('s2.tcoKpiAnnualSub', { yr: money(Math.max(0, annualSav), 0) })) : '—'}</small>
        </div>
        <div class="tco-kpi-card">
          <span>${esc(t('s2.tcoKpiLabor'))}</span>
          <strong class="${laborSav >= 0 ? 'pos' : 'neg'}">${signedMoney(laborSav, 0)}${esc(t('common.perMonth'))}</strong>
          <small>${esc(t('s2.tcoKpiLaborSub', { hrs: nf(tco.laborHoursSavedYr, 0) }))}</small>
        </div>
        <div class="tco-kpi-card">
          <span>${esc(t('s2.tcoKpiMaintElec'))}</span>
          <strong class="${maintElecSav >= 0 ? 'pos' : 'neg'}">${signedMoney(maintElecSav, 0)}${esc(t('common.perMonth'))}</strong>
          <small>${esc(t('s2.tcoKpiPair', { old: money(tco.old.maintElec, 0), haha: money(tco.haha.maintElec, 0) }))}</small>
        </div>
      `;
    }

    const tcoTblHost = $('[data-out-html="tcoCompareTable"]');
    if (tcoTblHost) {
      const deltaCell = d => {
        const cls = d < -0.5 ? 'pos' : (d > 0.5 ? 'neg' : '');
        return `<td class="r ${cls}">${signedMoney(d, 0)}</td>`;
      };
      const inp = tco.inputs;
      const laborDelta = tco.haha.labor - tco.old.labor;
      const lossDelta = tco.haha.loss - tco.old.loss;
      const meDelta = tco.haha.maintElec - tco.old.maintElec;

      const f1Old = t(tco.old.cashCost > 0.01 ? 's2.tcoPlain1OldCash' : 's2.tcoPlain1OldNoCash', {
        hrs: nf(tco.old.laborHours, 1),
        restock: money(tco.old.restockCost, 0),
        visits: nf(inp.oldVisits, 0),
        cash: money(tco.old.cashCost, 0),
        trip: money(tco.old.tripCost, 0),
        repair: money(tco.old.repairCost, 0)
      });
      const f1Haha = t('s2.tcoPlain1Haha', {
        hrs: nf(tco.haha.laborHours, 1),
        restock: money(tco.haha.restockCost, 0),
        visits: nf(inp.hahaVisits, 0),
        trip: money(tco.haha.tripCost, 0),
        repair: money(tco.haha.repairCost, 0)
      });
      const baseSalesStr = m.hasData ? money(m.old.sales, 0) : '—';
      const f2Old = t('s2.tcoPlain2Old', {
        sales: baseSalesStr,
        jamAmt: m.hasData ? money(tco.old.jamLoss, 0) : '—',
        jamPct: nf(inp.oldJamRate, 1),
        staleAmt: m.hasData ? money(tco.old.staleLoss, 0) : '—',
        stalePct: nf(inp.oldStaleRate, 1)
      });
      const f2Haha = t('s2.tcoPlain2Haha', {
        sales: baseSalesStr,
        shrinkAmt: m.hasData ? money(tco.haha.loss, 0) : '—',
        shrinkPct: nf(inp.hahaShrinkRate, 1)
      });
      const f3Old = t('s2.tcoPlain3Old', { maint: money(tco.old.maint, 0), elec: money(tco.old.elec, 0) });
      const f3Haha = t('s2.tcoPlain3Haha', { maint: money(tco.haha.maint, 0), elec: money(tco.haha.elec, 0) });

      tcoTblHost.innerHTML = `
        <table class="table tco-table">
          <thead>
            <tr>
              <th>${esc(t('s2.tcoColItem'))}</th>
              <th class="r">${esc(t('s2.tcoColOld'))}</th>
              <th class="r">${esc(t('s2.tcoColHaha'))}</th>
              <th class="r">${esc(t('s2.tcoColDiff'))}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <strong>${esc(t('s2.tcoRowLabor'))}</strong>
                <div class="tco-fml-list">
                  <div class="tco-fml-line">${esc(f1Old)}</div>
                  <div class="tco-fml-line">${esc(f1Haha)}</div>
                </div>
              </td>
              <td class="r">${money(tco.old.labor, 0)}</td>
              <td class="r">${money(tco.haha.labor, 0)}</td>
              ${deltaCell(laborDelta)}
            </tr>
            <tr>
              <td>
                <strong>${esc(t('s2.tcoRowLoss'))}</strong>
                <div class="tco-fml-list">
                  <div class="tco-fml-line">${esc(f2Old)}</div>
                  <div class="tco-fml-line">${esc(f2Haha)}</div>
                </div>
              </td>
              <td class="r">${m.hasData ? `${money(tco.old.loss, 0)} <span class="tco-pct">(${nf(tco.old.lossPct, 1)}%)</span>` : '—'}</td>
              <td class="r">${m.hasData ? `${money(tco.haha.loss, 0)} <span class="tco-pct">(${nf(tco.haha.lossPct, 1)}%)</span>` : '—'}</td>
              ${m.hasData ? deltaCell(lossDelta) : '<td class="r">—</td>'}
            </tr>
            <tr>
              <td>
                <strong>${esc(t('s2.tcoRowMaintElec'))}</strong>
                <div class="tco-fml-list">
                  <div class="tco-fml-line">${esc(f3Old)}</div>
                  <div class="tco-fml-line">${esc(f3Haha)}</div>
                </div>
              </td>
              <td class="r">${money(tco.old.maintElec, 0)}</td>
              <td class="r">${money(tco.haha.maintElec, 0)}</td>
              ${deltaCell(meDelta)}
            </tr>
            <tr class="total">
              <td>${esc(t('s2.tcoRowTotal'))}</td>
              <td class="r">${m.hasData ? money(tco.old.totalOpex, 0) : '—'}</td>
              <td class="r">${m.hasData ? money(tco.haha.totalOpex, 0) : '—'}</td>
              ${m.hasData ? deltaCell(tco.opexDeltaMo) : '<td class="r">—</td>'}
            </tr>
          </tbody>
        </table>
      `;
    }

    /* Comparison table */
    const cmpHost = $('[data-out-html="cmpTable"]');
    if (cmpHost) {
      cmpHost.innerHTML = `
        <table class="table">
          <thead><tr><th>${esc(t('s2.metric'))}</th><th class="r">${esc(t('s2.cur'))}</th><th class="r">${esc(t('s2.haha'))}</th><th class="r">${esc(t('s2.chg'))}</th></tr></thead>
          <tbody>
            <tr><td>${esc(t('s2.rSales'))}</td><td class="r">${m.hasData ? money(m.old.sales, 0) : '—'}</td><td class="r">${m.hasData ? money(m.haha.sales, 0) : '—'}</td><td class="r ${m.growth.totalRevenueGrowth >= 0 ? 'pos' : 'neg'}">${m.hasData ? signedMoney(m.growth.totalRevenueGrowth, 0) : '—'}</td></tr>
            <tr><td>${esc(t('s2.rOrders'))}</td><td class="r">${m.hasData ? nf(m.old.monthlyOrders, 0) : '—'}</td><td class="r">${m.hasData ? nf(m.haha.monthlyOrders, 0) : '—'}</td><td class="r">${m.hasData ? '+' + nf(m.haha.monthlyOrders - m.old.monthlyOrders, 0) : '—'}</td></tr>
            <tr><td>${esc(t('s2.rAov'))}</td><td class="r">${m.hasData ? money(m.old.aov, 2) : '—'}</td><td class="r">${m.hasData ? money(m.haha.aov, 2) : '—'}</td><td class="r">${m.hasData ? signedMoney(m.haha.aov - m.old.aov, 2) : '—'}</td></tr>
            <tr class="total"><td>${esc(t('s2.rCost'))}</td><td class="r">${m.hasData ? money(m.old.cost, 0) : '—'}</td><td class="r">${m.hasData ? money(m.haha.cost, 0) : '—'}</td><td class="r">${m.hasData ? signedMoney(m.haha.cost - m.old.cost, 0) : '—'}</td></tr>
            <tr class="primary"><td>${esc(t('s2.rProfit'))}</td><td class="r">${m.hasData ? money(m.old.profit, 0) : '—'}</td><td class="r">${m.hasData ? money(m.haha.profit, 0) : '—'}</td><td class="r ${m.invest.delta >= 0 ? 'pos' : 'neg'}">${m.hasData ? signedMoney(m.invest.delta, 0) : '—'}</td></tr>
            <tr><td>${esc(t('s2.rMargin'))}</td><td class="r">${m.hasData ? pct(m.old.margin, 1) : '—'}</td><td class="r">${m.hasData ? pct(m.haha.margin, 1) : '—'}</td><td class="r">${m.hasData ? (m.haha.margin - m.old.margin >= 0 ? '+' : '') + nf(m.haha.margin - m.old.margin, 1) + ' ' + esc(t('s2.pts')) : '—'}</td></tr>
          </tbody>
        </table>
      `;
    }

    /* 3-Year 3-Way Comparison table (Keep Old vs. Buy New Traditional vs. Upgrade to HAHA) */
    const twHost = $('[data-out-html="threeWayTable"]');
    if (twHost) {
      const tw = m.threeWay;
      twHost.innerHTML = `
        <table class="table three-way-table">
          <thead>
            <tr>
              <th>${esc(t('s2.twMetric'))}</th>
              <th class="r">${esc(t('s2.twKeep'))}</th>
              <th class="r">${esc(t('s2.twNewTrad'))}</th>
              <th class="r">${esc(t('s2.twHaha'))}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>${esc(t('s2.twOutlay'))}</td>
              <td class="r">${money(tw.keep.outlay, 0)}</td>
              <td class="r">${money(tw.newTrad.outlay, 0)}</td>
              <td class="r">${money(tw.haha.outlay, 0)}</td>
            </tr>
            <tr>
              <td>${esc(t('s2.twProfit36'))}</td>
              <td class="r">${m.hasData ? money(tw.keep.profit36, 0) : '—'}</td>
              <td class="r">${m.hasData ? money(tw.newTrad.profit36, 0) : '—'}</td>
              <td class="r">${m.hasData ? money(tw.haha.profit36, 0) : '—'}</td>
            </tr>
            <tr class="primary">
              <td>${esc(t('s2.twNet3Yr'))}</td>
              <td class="r">${m.hasData ? money(tw.keep.net3Yr, 0) : '—'}</td>
              <td class="r">${m.hasData ? money(tw.newTrad.net3Yr, 0) : '—'}</td>
              <td class="r ${m.hasData && tw.haha.net3Yr >= tw.keep.net3Yr ? 'pos' : ''}">${m.hasData ? money(tw.haha.net3Yr, 0) : '—'}</td>
            </tr>
          </tbody>
        </table>
      `;
    }

    /* Stress test table */
    const stHost = $('[data-out-html="stressTable"]');
    if (stHost) {
      const stressProfitHeader = m.finance.enabled ? t('s2.cashAfter') : t('rep.profit');
      stHost.innerHTML = `
        <table class="table">
          <thead><tr><th>${esc(t('rep.stress'))}</th><th class="r">${esc(stressProfitHeader)}</th><th class="r">${esc(t('rep.payback'))}</th></tr></thead>
          <tbody>
            ${m.stress.map(st => `
              <tr>
                <td>${nf(st.scale * 100, 0)}%</td>
                <td class="r">${m.hasData ? money(m.finance.enabled ? st.cashAfterPayment : st.profit, 0) : '—'}</td>
                <td class="r">${m.hasData && Number.isFinite(st.payback) ? esc(monthsFmt(st.payback)) : (m.hasData ? esc(t('s2.paybackUnavailable')) : '—')}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;
    }

    /* Decision Verdict Box */
    const vHost = $('[data-out-html="verdictBox"]');
    if (vHost) {
      const bullets = buildDecisionBullets(m);
      const nexts = buildConsultativeNextSteps(m);
      vHost.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap">
          <span class="status-badge ${m.verdict}">${esc(t('verdict.' + m.verdict))}</span>
          <strong style="font-size:13.5px;color:#ddd">${esc(m.invest.model.name)} · ${money(m.invest.total, 0)}</strong>
        </div>
        <ul>${bullets.map(r => `<li>${esc(r)}</li>`).join('')}</ul>
        <ol style="margin-top:10px;border-top:1px solid rgba(255,255,255,.14);padding-top:10px">${nexts.map(n => `<li>${esc(n)}</li>`).join('')}</ol>
      `;
    }

    /* Warnings (unusualBaseline & unusuallyFastPayback are shown inline in Sections A, D, and F) */
    const wHost = $('[data-out-html="warningsHost"]');
    if (wHost) {
      const bottomWarnings = m.warnings.filter(w => w.code !== 'unusualBaseline' && w.code !== 'unusuallyFastPayback');
      wHost.innerHTML = bottomWarnings.map(w => `
        <div class="warn-item ${w.level === 'info' ? 'info' : ''}">
          <strong>${w.level === 'info' ? 'i' : '!'}</strong>
          <span>${esc(t('warn.' + w.code, w.vars))}</span>
        </div>
      `).join('');
    }

    /* Right Sticky Snapshot Rail */
    const rail = $('#railHost');
    if (rail) {
      rail.innerHTML = `
        <div class="rail-panel">
          <div class="rail-label">${esc(t('r2.title'))}</div>
          <div style="margin-bottom:10px"><span class="status-badge ${m.verdict}">${esc(t('verdict.' + m.verdict))}</span></div>
          <div class="rail-label" style="margin-top:12px;margin-bottom:2px">${esc(t('r2.gain'))}</div>
          <div class="rail-big ${m.hasData && m.invest.delta > 0 ? 'pos' : m.hasData && m.invest.delta < 0 ? 'neg' : ''}">${m.hasData ? signedMoney(m.invest.delta, 0) + esc(t('common.perMonth')) : '—'}</div>
          <div class="rail-div"></div>
          <div class="rail-row"><span>${esc(t('r2.currentProfit'))}</span><strong>${m.hasData ? money(m.old.profit, 0) : '—'}</strong></div>
          <div class="rail-row"><span>${esc(t('r2.projectedProfit'))}</span><strong>${m.hasData ? money(m.haha.profit, 0) : '—'}</strong></div>
          <div class="rail-row"><span>${esc(t(m.finance.enabled ? 's2.kpiIncFinanced' : 's2.kpiInc'))}</span><strong>${esc(m.finance.enabled ? financePaybackText(m, m.finance.incrementalPayback) : paybackText(m, m.invest.payback))}</strong></div>
          <div class="rail-div"></div>
          <div class="rail-row"><span>${esc(t('r2.fieldTcoSave'))}</span><strong class="${m.hasData && m.tco.opexSavingsMo >= 0 ? 'pos' : ''}">${m.hasData ? signedMoney(m.tco.opexSavingsMo, 0) + esc(t('common.perMonth')) : '—'}</strong></div>
          <div class="rail-row"><span>${esc(t('r2.laborFreed'))}</span><strong>${esc(t('r2.laborFreedVal', { hrs: nf(m.tco.laborHoursSavedYr, 0) }))}</strong></div>
          <div class="rail-note">${esc(t(m.finance.enabled ? 's2.paybackExplainFinanced' : 's2.paybackExplain'))}</div>
        </div>
      `;
    }
    syncStepGates(p);
    renderStorageWarning();
  }
}

function syncStepGates(p) {
  if (!p) return;
  const s1 = validateStep1(p);
  const s2 = validateStep2(p);
  const ready = { step2: s1.ok, step3: s1.ok && s2.ok };

  $$('[data-step-cta]').forEach(btn => {
    const step = btn.dataset.stepCta;
    const ok = !!ready[step];
    btn.disabled = !ok;
    btn.setAttribute('aria-disabled', String(!ok));
    btn.title = ok ? '' : (step === 'step3' ? stepMissingText('step2', p) : stepMissingText('step1', p));
  });
  $$('[data-step-hint]').forEach(el => {
    const step = el.dataset.stepHint;
    el.textContent = stepMissingText(step, p);
  });

  $$('.nav-item[data-nav="step2"]').forEach(btn => {
    btn.disabled = !s1.ok;
    btn.title = s1.ok ? '' : t('validate.step1First');
  });
  $$('.nav-item[data-nav="step3"]').forEach(btn => {
    const ok = s1.ok && s2.ok;
    btn.disabled = !ok;
    btn.title = ok ? '' : (s1.ok ? t('validate.step2First') : t('validate.step1First'));
  });
}
