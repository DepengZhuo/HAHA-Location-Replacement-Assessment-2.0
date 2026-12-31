/* =====================================================================
   HAHA Location Replacement Assessment 2.0
   ===================================================================== */
'use strict';

function buildExecSummaryHtml(m) {
  const bold = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  if (!m.hasData) return esc(t('warn.noSales'));
  if (m.trad.isOutdoorWarn) {
    return bold(t('rep.execOutdoor', {
      model: 'HAHA ' + m.invest.model.name,
      totalInv: money(m.invest.total, 0)
    }));
  }
  if (m.invest.delta <= 0) {
    return bold(t('rep.execNegative', {
      model: 'HAHA ' + m.invest.model.name,
      totalInv: money(m.invest.total, 0),
      oldProfit: money(m.old.profit, 0),
      hahaProfit: money(m.haha.profit, 0),
      delta: signedMoney(m.invest.delta, 0)
    }));
  }
  const common = {
    model: 'HAHA ' + m.invest.model.name,
    totalInv: money(m.invest.total, 0),
    oldProfit: money(m.old.profit, 0),
    hahaProfit: money(m.haha.profit, 0),
    delta: signedMoney(m.invest.delta, 0),
    annualDelta: signedMoney(m.invest.annualDelta, 0),
    threeYrAdv: signedMoney(m.threeWay.advVsKeep, 0)
  };
  if (m.finance.enabled) {
    return bold(t('rep.execFinanced', Object.assign(common, {
      signing: money(m.finance.initialCashOutlay, 2),
      pmt: money(m.finance.payment, 2),
      months: m.finance.months,
      finTotal: money(m.finance.totalInvestment, 0),
      payback: financePaybackText(m, m.finance.incrementalPayback)
    })));
  }
  return bold(t('rep.execCash', Object.assign(common, {
    payback: paybackText(m, m.invest.payback)
  })));
}

function reportDocumentHtml(p, m) {
  const locName = p.meta.locationName || t('top.untitled');
  const cityState = [p.meta.city, p.meta.state].filter(Boolean).join(', ');
  const f = p.invest.finance;
  const nextSteps = buildConsultativeNextSteps(m);
  const modelMismatch = m.hasData && m.invest.model.id !== m.invest.recModelId;
  const requiredSalesText = m.finance.enabled && m.finance.requiredMonthlySales !== null
    ? money(m.finance.requiredMonthlySales, 0) + t('rep.perMonth')
    : t('common.na');

  const lang = app.lang === 'zh' ? 'zh' : 'en';
  const tr = m.trad;
  const oldPhotos = getTraditionalTypeImages(p.machine);
  const oldEquipTitle = tr.type.isBank
    ? ([tr.model && (tr.model.brand + ' ' + tr.model.model), tr.model2 && (tr.model2.brand + ' ' + tr.model2.model)].filter(Boolean).join(' + ') || (tr.type.code + ' · ' + locText(tr.type.name, lang)))
    : (tr.model ? (tr.model.brand + ' ' + tr.model.model) : (tr.type.code + ' · ' + locText(tr.type.name, lang)));

  const upRows = [
    { k: 'variety', label: t('s2.up1t'), rev: m.growth.varietyRev },
    { k: 'basket',  label: t('s2.up2t'), rev: m.growth.estimatedMonthlySalesIncrease },
    { k: 'stock',   label: t('s2.up3t'), rev: m.growth.stockRev },
    { k: 'payment', label: t('s2.up4t'), rev: m.growth.paymentRev }
  ].map(r => {
    const u = p.uplift[r.k];
    const reason = tr.baseReason && tr.baseReason[r.k];
    const pctVal = nf(tr.baseUplift[r.k], 1).replace(/\.0$/, '');
    let source;
    if (u && u.custom) source = t('s2.upSrcCustom');
    else if (reason === 'hasMobile') source = t('s2.upSrcHasMobile', { pct: pctVal });
    else if (reason === 'hasCard') source = t('s2.upSrcHasCard', { pct: pctVal });
    else if (reason === 'hasMon') source = t('s2.upSrcHasMon', { pct: pctVal });
    else source = t('s2.upSrcPreset', { code: tr.type.code, pct: pctVal });
    const assumption = `${nf(m.growth.appliedPct[r.k], 1)}%`;
    const impact = !m.hasData ? '—' : `${r.rev > 0 ? '+' : ''}${money(r.rev, 0)}`;
    return `<tr>
      <td><div class="rep-cell-main">${esc(r.label)}</div><span class="rep-sub-tag">${esc(source)}</span></td>
      <td class="r">${assumption}</td>
      <td class="r">${impact}</td>
    </tr>`;
  }).join('');

  const tcoDiffCls = v => (!m.hasData ? '' : (v < -0.5 ? ' rep-pos' : (v > 0.5 ? ' rep-neg' : '')));
  const profitDeltaCls = !m.hasData ? '' : (m.invest.delta > 0 ? ' rep-pos' : (m.invest.delta < 0 ? ' rep-neg' : ''));
  const hasDiscount = Math.abs(m.invest.equipment - m.invest.equipmentMsrp) >= 0.01;

  // Section 04 — only display non-zero project cost rows so operators aren't reading $0 lines
  const investRows = [
    `<tr>
      <td><div class="rep-cell-main">${esc(t('rep.equipPriceRow'))} · ${esc(m.invest.model.name)}</div>${hasDiscount ? `<span class="rep-sub-tag">${esc(t('rep.msrpTag', { msrp: money(m.invest.equipmentMsrp, 0) }))}</span>` : ''}</td>
      <td class="r">${money(m.invest.equipment, 0)}</td>
    </tr>`
  ];
  if (m.invest.freight > 0) {
    investRows.push(`<tr><td>${esc(t('rep.freight'))}</td><td class="r">${money(m.invest.freight, 0)}</td></tr>`);
  }
  if (m.invest.install > 0) {
    investRows.push(`<tr><td>${esc(t('rep.install'))}</td><td class="r">${money(m.invest.install, 0)}</td></tr>`);
  }
  if (m.invest.removal > 0) {
    investRows.push(`<tr><td>${esc(t('rep.removal'))}</td><td class="r">${money(m.invest.removal, 0)}</td></tr>`);
  }
  if (m.invest.tradeIn > 0) {
    investRows.push(`<tr><td>${esc(t('rep.tradeIn'))}</td><td class="r rep-pos">−${money(m.invest.tradeIn, 0)}</td></tr>`);
  }

  let signingSub = t('rep.signingDownOnly');
  if (m.finance.tradeInExcess > 0) {
    signingSub = t('rep.signingExcessNote');
  } else if (m.finance.nonFinancedProjectCosts > 0 && m.finance.docFee > 0) {
    signingSub = t('rep.signingIncl', { nonFin: money(m.finance.nonFinancedProjectCosts, 0), doc: money(m.finance.docFee, 0) });
  } else if (m.finance.nonFinancedProjectCosts > 0) {
    signingSub = t('rep.signingInclNonFin', { nonFin: money(m.finance.nonFinancedProjectCosts, 0) });
  } else if (m.finance.docFee > 0) {
    signingSub = t('rep.signingInclDoc', { doc: money(m.finance.docFee, 0) });
  }

  const downPctText = nf(clamp(num(f.downPct), 0, 100), 1).replace(/\.0$/, '');
  const finRows = f.enabled ? [
    `<tr><td>${esc(t('rep.downPaymentPct', { pct: downPctText }))}</td><td class="r">${money(m.finance.down, 2)}</td></tr>`,
    `<tr><td>${esc(t('s2.amountFinanced'))}</td><td class="r">${money(m.finance.amountFinanced, 2)}</td></tr>`,
    `<tr class="rep-emphasis">
      <td><div class="rep-cell-main">${esc(t('s2.cashSigning'))}</div><span class="rep-sub-tag">${esc(signingSub)}</span></td>
      <td class="r">${money(m.finance.initialCashOutlay, 2)}</td>
    </tr>`,
    `<tr><td>${esc(t('s2.monthlyPmt'))}</td><td class="r">${money(m.finance.payment, 2)}</td></tr>`,
    `<tr><td>${esc(t('s2.cashAfter'))}</td><td class="r${m.hasData && m.finance.cashAfter < 0 ? ' rep-neg' : ''}">${m.hasData ? money(m.finance.cashAfter, 0) + t('rep.perMonth') : '—'}</td></tr>`,
    (m.finance.totalInterest > 0 || m.finance.apr > 0)
      ? `<tr><td>${esc(t('s2.totalInterest'))}</td><td class="r">${money(m.finance.totalInterest, 2)}</td></tr>` : '',
    m.finance.docFee > 0
      ? `<tr><td>${esc(t('rep.docFee'))}</td><td class="r">${money(m.finance.docFee, 2)}</td></tr>` : '',
    `<tr class="total"><td>${esc(t('s2.financeTotalInvestment'))}</td><td class="r">${money(m.finance.totalInvestment, 2)}</td></tr>`
  ].filter(Boolean).join('') : '';

  const hasRealWarn = m.warnings.some(w => w.level !== 'info');
  const notesTitleKey = hasRealWarn ? 'rep.validationNotes' : 'rep.planningNote';
  const notesHtml = m.warnings.length ? `
    <div class="rep-notes-panel ${hasRealWarn ? 'is-warn' : 'is-info'}">
      <div class="rep-notes-head">
        <span class="rep-notes-icon" aria-hidden="true">${hasRealWarn ? '!' : 'i'}</span>
        <span class="rep-notes-title">${esc(t(notesTitleKey))}</span>
      </div>
      ${m.warnings.length === 1
        ? `<p class="rep-notes-single">${esc(t('warn.' + m.warnings[0].code, m.warnings[0].vars))}</p>`
        : `<ul class="rep-notes-list">${m.warnings.map(w => `<li>${esc(t('warn.' + w.code, w.vars))}</li>`).join('')}</ul>`}
    </div>
  ` : '';

  return `
    <div class="proposal-paper">
      <div class="rep-header">
        <div class="rep-logo">HAHA VENDING</div>
        <div class="rep-doc-type">${esc(t('s3.docType'))}</div>
      </div>
      <h1 class="rep-title">${esc(locName)}</h1>
      <div class="rep-meta-bar">
        <div><span>${esc(t('s1.venue'))}:</span><strong>${esc(t('venue.' + p.meta.venue))}${cityState ? ' · ' + esc(cityState) : ''}</strong></div>
        <div><span>${esc(t('rep.date'))}:</span><strong>${esc(p.meta.date)}</strong></div>
        <div><span>${esc(t('rep.selectedModel'))}:</span><strong>${esc(m.invest.model.name)} (${esc(t('tag.' + m.invest.model.tag))})</strong></div>
      </div>
      ${modelMismatch ? `<div class="rep-note">${esc(t('rep.modelMismatch', { selected: m.invest.model.name, recommended: m.invest.recModel.name, orders: nf(m.invest.recDailyOrders, 1) }))}</div>` : ''}

      <!-- 01 · Executive Summary -->
      <div class="rep-sec" style="margin-top:0">
        <div class="rep-sec-head">
          <h3>${esc(t('s3.exec'))}</h3>
          <span class="rep-status-tag ${m.verdict}">${esc(t('verdict.' + m.verdict))}</span>
        </div>
        <div class="rep-exec-summary ${m.verdict}">
          <div class="rep-exec-head">
            <span class="rep-exec-dot ${m.verdict}" aria-hidden="true"></span>
            <span class="rep-exec-label">${esc(t('rep.execLabel'))}</span>
          </div>
          <p class="rep-exec-text">${buildExecSummaryHtml(m)}</p>
        </div>
        <div class="rep-stat-row">
          <div class="rep-stat"><span>${esc(t('s2.kpiGain'))}</span><strong>${m.hasData ? signedMoney(m.invest.delta, 0) + t('rep.perMonth') : '—'}</strong></div>
          <div class="rep-stat"><span>${esc(t(m.finance.enabled ? 's2.kpiStandaloneFinanced' : 's2.kpiStandalone'))}</span><strong>${esc(m.finance.enabled ? financePaybackText(m, m.finance.standalonePayback) : paybackText(m, m.invest.standalonePayback))}</strong></div>
          <div class="rep-stat"><span>${esc(t(m.finance.enabled ? 's2.kpiIncFinanced' : 's2.kpiInc'))}</span><strong>${esc(m.finance.enabled ? financePaybackText(m, m.finance.incrementalPayback) : paybackText(m, m.invest.payback))}</strong></div>
        </div>
        ${m.finance.enabled ? `<div class="rep-fin-subline"><span>${esc(t('s2.requiredSalesFinancing'))}:</span><strong>${esc(requiredSalesText)}</strong></div>` : ''}
        ${notesHtml}
      </div>

      <!-- 02 · Site & Existing Equipment Overview -->
      <div class="rep-sec">
        <h3>${esc(t('s3.sec1'))}</h3>
        <div class="rep-vs-strip">
          <div class="rep-vs-side old">
            <div class="rep-vs-photos${oldPhotos.length > 1 ? ' dual' : ''}">
              ${oldPhotos.map(ph => `<div class="rep-vs-img"><img src="${esc(ph.src)}" alt="${esc(ph.label)}"></div>`).join('')}
            </div>
            <div class="rep-vs-meta">
              <span class="rep-vs-kicker">${esc(t('rep.vsBefore'))}</span>
              <strong>${esc(oldEquipTitle)}</strong>
              <small>${esc(tr.type.code + ' · ' + locText(tr.type.name, lang))}</small>
            </div>
          </div>
          <div class="rep-vs-mid">
            <span class="rep-vs-arrow">${esc(t('rep.vsArrow'))} →</span>
          </div>
          <div class="rep-vs-side new">
            <div class="rep-vs-photos">
              <div class="rep-vs-img"><img src="${esc(m.invest.model.img)}" alt="HAHA ${esc(m.invest.model.name)}"></div>
            </div>
            <div class="rep-vs-meta">
              <span class="rep-vs-kicker">${esc(t('rep.vsAfter'))}</span>
              <strong>HAHA ${esc(m.invest.model.name)}</strong>
              <small>${esc(t('tag.' + m.invest.model.tag))} · ${money(m.invest.equipment, 0)}</small>
            </div>
          </div>
        </div>
        <div class="rep-equip-card">
          <div class="rep-equip-head">
            <div>
              <div class="rep-equip-type">${esc(tr.type.code + ' · ' + locText(tr.type.name, lang))}</div>
              ${tr.model || tr.model2 ? `<div class="rep-equip-model">${esc(
                tr.type.isBank
                  ? [
                      tr.model ? (t('s1.bankUnit1') + ': ' + tr.model.brand + ' ' + tr.model.model) : '',
                      tr.model2 ? (t('s1.bankUnit2') + ': ' + tr.model2.brand + ' ' + tr.model2.model) : ''
                    ].filter(Boolean).join(' · ')
                  : (tr.model.brand + ' ' + tr.model.model + ' (' + locText(tr.model.status, lang) + ')')
              )}</div>` : ''}
            </div>
            <span class="rep-status-tag ${tr.fitStatus === 'high' ? 'strong' : (tr.fitStatus === 'medium' ? 'conditional' : 'defer')}">${esc(tr.isOutdoorWarn ? t('s1.outdoorBadge') : locText(tr.type.tierLabel, lang))}</span>
          </div>
          <div class="rep-equip-grid">
            <div class="rep-equip-cell">
              <span>${esc(t('s1.mAge'))} / ${esc(t('s1.mCond'))}</span>
              <strong>${p.machine.age !== '' ? esc(p.machine.age + ' ' + t('rep.years')) : '—'} · ${p.machine.condition ? esc(t('cond.' + p.machine.condition)) : '—'}</strong>
            </div>
            <div class="rep-equip-cell">
              <span>${esc(t('s1.mMon'))}</span>
              <strong>${p.machine.monitoring ? esc(t('common.' + p.machine.monitoring)) : '—'}</strong>
            </div>
            <div class="rep-equip-cell">
              <span>${esc(t('s1.mPay'))}</span>
              <strong>${Array.isArray(p.machine.payments) && p.machine.payments.length ? esc(p.machine.payments.map(x => t('pay.' + x)).join(', ')) : '—'}</strong>
            </div>
            <div class="rep-equip-cell">
              <span>${esc(t('s1.specResidual'))}</span>
              <strong>${money(tr.residualRef.amount, 0)}</strong>
            </div>
          </div>
        </div>
        ${(m.rationale.length || (Array.isArray(p.machine.notes) && p.machine.notes.length)) ? `
          <div class="rep-drivers-box">
            <div class="rep-drivers-title">${esc(t('rep.siteDriversTitle'))}</div>
            <ul class="rep-drivers-list">
              ${m.rationale.map(r => `<li>${esc(t('why.' + r.code, r.vars))}</li>`).join('')}
              ${(Array.isArray(p.machine.notes) ? p.machine.notes : []).map(idx => `<li>${esc(t('s1.note' + idx))}</li>`).join('')}
            </ul>
          </div>
        ` : ''}
        <div class="rep-deploy-bar"><strong>${esc(t('s1.powerNoteLbl'))}</strong> ${esc(tr.model ? locText(tr.model.note, lang) : locText(tr.type.powerNote, lang))}</div>
      </div>

      <!-- 03 · Financial & Operational Comparison -->
      <div class="rep-sec">
        <h3>${esc(t('s3.sec2'))}</h3>

        <!-- 3.1 Core Before vs After P&L (put first for instant clarity) -->
        <section class="rep-pair-card rep-full-card">
          <div class="rep-pair-head">
            <h4 class="rep-pair-title">${esc(t('rep.currentVsEstimated'))}</h4>
            <span class="rep-pair-pill">${m.hasData ? signedMoney(m.invest.delta, 0) + t('rep.perMonth') : '—'}</span>
          </div>
          <div class="rep-table-scroll"><table class="table rep-table rep-card-table">
            <thead><tr><th>${esc(t('s2.metric'))}</th><th class="r">${esc(t('s2.cur'))}</th><th class="r">${esc(t('s2.haha'))}</th><th class="r">${esc(t('s2.chg'))}</th></tr></thead>
            <tbody>
              <tr><td>${esc(t('s2.rOrders'))}</td><td class="r">${m.hasData ? nf(m.old.monthlyOrders, 0) : '—'}</td><td class="r">${m.hasData ? nf(m.haha.monthlyOrders, 0) : '—'}</td><td class="r">${m.hasData ? `+${nf(m.haha.monthlyOrders - m.old.monthlyOrders, 0)}` : '—'}</td></tr>
              <tr><td>${esc(t('s2.rAov'))}</td><td class="r">${m.hasData ? money(m.old.aov, 2) : '—'}</td><td class="r">${m.hasData ? money(m.haha.aov, 2) : '—'}</td><td class="r">${m.hasData ? signedMoney(m.haha.aov - m.old.aov, 2) : '—'}</td></tr>
              <tr><td>${esc(t('s2.rSales'))}</td><td class="r">${m.hasData ? money(m.old.sales, 0) : '—'}</td><td class="r">${m.hasData ? money(m.haha.sales, 0) : '—'}</td><td class="r">${m.hasData ? signedMoney(m.growth.totalRevenueGrowth, 0) : '—'}</td></tr>
              <tr><td>${esc(t('s2.rCost'))}</td><td class="r">${m.hasData ? money(m.old.cost, 0) : '—'}</td><td class="r">${m.hasData ? money(m.haha.cost, 0) : '—'}</td><td class="r">${m.hasData ? signedMoney(m.haha.cost - m.old.cost, 0) : '—'}</td></tr>
              <tr class="rep-emphasis"><td>${esc(t('s2.rProfit'))}</td><td class="r">${m.hasData ? money(m.old.profit, 0) : '—'}</td><td class="r">${m.hasData ? money(m.haha.profit, 0) : '—'}</td><td class="r${profitDeltaCls}">${m.hasData ? signedMoney(m.invest.delta, 0) : '—'}</td></tr>
              <tr><td>${esc(t('s2.rMargin'))}</td><td class="r">${m.hasData ? pct(m.old.margin, 1) : '—'}</td><td class="r">${m.hasData ? pct(m.haha.margin, 1) : '—'}</td><td class="r">${m.hasData ? (m.haha.margin - m.old.margin >= 0 ? '+' : '') + nf(m.haha.margin - m.old.margin, 1) + ' ' + esc(t('s2.pts')) : '—'}</td></tr>
            </tbody>
          </table></div>
        </section>

        <!-- 3.2 Side-by-side: Growth Drivers | HAHA Cost Breakdown -->
        <div class="rep-pair-grid">
          <section class="rep-pair-card">
            <div class="rep-pair-head">
              <h4 class="rep-pair-title">${esc(t('rep.growthDriversTitle'))}</h4>
              <span class="rep-pair-pill">${m.hasData ? '+' + nf(m.growth.totalRevenueGrowthPct, 2) + '%' : '—'}</span>
            </div>
            <table class="table rep-table rep-compact-table rep-card-table">
              <thead><tr><th>${esc(t('rep.growthDriver'))}</th><th class="r">${esc(t('rep.growthPctCol'))}</th><th class="r">${esc(t('rep.monthlyIncShort'))}</th></tr></thead>
              <tbody>
                ${upRows}
                <tr class="total">
                  <td>${esc(t('s2.totalSalesGrowth'))}</td>
                  <td class="r">${m.hasData ? nf(m.growth.totalRevenueGrowthPct, 2) + '%' : '—'}</td>
                  <td class="r rep-pos">${m.hasData ? (m.growth.totalRevenueGrowth > 0 ? '+' : '') + money(m.growth.totalRevenueGrowth, 0) : '—'}</td>
                </tr>
              </tbody>
            </table>
            <div class="rep-pair-foot">
              ${esc(t('rep.growthFoot', { old: m.hasData ? money(m.old.sales, 0) : '—', haha: m.hasData ? money(m.haha.sales, 0) : '—' }))}
            </div>
          </section>

          <section class="rep-pair-card">
            <div class="rep-pair-head">
              <h4 class="rep-pair-title">${esc(t('rep.costCardTitle'))}</h4>
              <span class="rep-pair-pill">${m.hasData ? esc(t('rep.marginPill', { margin: pct(m.haha.margin, 1) })) : '—'}</span>
            </div>
            <table class="table rep-table rep-compact-table rep-card-table">
              <thead><tr><th>${esc(t('rep.costItem'))}</th><th class="r">${esc(t('rep.monthlyAmount'))}</th></tr></thead>
              <tbody>
                <tr>
                  <td><div class="rep-cell-main">${esc(t('rep.costItemProduct'))}</div><span class="rep-sub-tag">${esc(t('rep.costBasisCogsShort'))}</span></td>
                  <td class="r">${m.hasData ? '−' + money(m.haha.cogs, 0) : '—'}</td>
                </tr>
                <tr>
                  <td><div class="rep-cell-main">${esc(t('rep.costItemLocation'))}</div><span class="rep-sub-tag">${esc(t('rep.costBasisSiteShort'))}</span></td>
                  <td class="r">${m.hasData ? '−' + money(m.haha.siteFee, 0) : '—'}</td>
                </tr>
                <tr>
                  <td><div class="rep-cell-main">${esc(t('rep.costItemFixed5'))}</div><span class="rep-sub-tag">${esc(t('rep.costBasisFixed5'))}</span></td>
                  <td class="r">${m.hasData ? '−' + money(m.haha.standardFees, 0) : '—'}</td>
                </tr>
                <tr>
                  <td><div class="rep-cell-main">${esc(t('rep.costItemVarEst'))}</div><span class="rep-sub-tag">${esc(t('rep.costBasisVarEst'))}</span></td>
                  <td class="r">${m.hasData ? '−' + money(m.haha.otherCost, 0) : '—'}</td>
                </tr>
                <tr class="total">
                  <td>${esc(t('rep.costItemTotal'))}</td>
                  <td class="r">${m.hasData ? money(m.haha.cost, 0) : '—'}</td>
                </tr>
              </tbody>
            </table>
            <div class="rep-pair-foot strong">
              <span>${esc(t('rep.costItemProfit'))}</span>
              <strong>${m.hasData ? money(m.haha.profit, 0) + t('rep.perMonth') : '—'}</strong>
            </div>
          </section>
        </div>

        <!-- 3.3 Independent Field Operational TCO Reference -->
        <section class="rep-pair-card rep-full-card">
          <div class="rep-pair-head">
            <h4 class="rep-pair-title">${esc(t('rep.tcoTitle'))}</h4>
            <span class="rep-pair-pill">${m.hasData ? '~' + money(Math.max(0, m.tco.annualOpexSavings), 0) + t('rep.perYear') : '—'}</span>
          </div>
          <div class="rep-table-scroll"><table class="table rep-table rep-card-table">
            <thead>
              <tr>
                <th>${esc(t('s2.tcoColItem'))}</th>
                <th class="r">${esc(t('s2.tcoColOld'))}</th>
                <th class="r">${esc(t('s2.tcoColHaha'))}</th>
                <th class="r">${esc(t('s2.tcoColDiff'))}</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>${esc(t('s2.tcoRowLabor'))} (${nf(m.tco.old.laborHours, 1)}h → ${nf(m.tco.haha.laborHours, 1)}h)</td><td class="r">${money(m.tco.old.labor, 0)}</td><td class="r">${money(m.tco.haha.labor, 0)}</td><td class="r${tcoDiffCls(m.tco.haha.labor - m.tco.old.labor)}">${signedMoney(m.tco.haha.labor - m.tco.old.labor, 0)}</td></tr>
              <tr><td>${esc(t('s2.tcoRowLoss'))}</td><td class="r">${m.hasData ? `${money(m.tco.old.loss, 0)} (${nf(m.tco.old.lossPct, 1)}%)` : '—'}</td><td class="r">${m.hasData ? `${money(m.tco.haha.loss, 0)} (${nf(m.tco.haha.lossPct, 1)}%)` : '—'}</td><td class="r${tcoDiffCls(m.tco.lossDeltaMo)}">${m.hasData ? signedMoney(m.tco.lossDeltaMo, 0) : '—'}</td></tr>
              <tr><td>${esc(t('s2.tcoRowMaintElec'))}</td><td class="r">${money(m.tco.old.maintElec, 0)}</td><td class="r">${money(m.tco.haha.maintElec, 0)}</td><td class="r${tcoDiffCls(m.tco.haha.maintElec - m.tco.old.maintElec)}">${signedMoney(m.tco.haha.maintElec - m.tco.old.maintElec, 0)}</td></tr>
              <tr class="total rep-emphasis"><td>${esc(t('s2.tcoRowTotal'))}</td><td class="r">${m.hasData ? money(m.tco.old.totalOpex, 0) : '—'}</td><td class="r">${m.hasData ? money(m.tco.haha.totalOpex, 0) : '—'}</td><td class="r${tcoDiffCls(m.tco.opexDeltaMo)}">${m.hasData ? signedMoney(m.tco.opexDeltaMo, 0) : '—'}</td></tr>
            </tbody>
          </table></div>
          <div class="rep-pair-foot">${esc(t('rep.tcoSubRef', { yr: money(Math.max(0, m.tco.annualOpexSavings), 0), hrs: nf(m.tco.laborHoursSavedYr, 0) }))}</div>
        </section>

        <!-- 3.4 Side-by-side: 3-Year Total Value Bars | Growth Realization Scenarios -->
        <div class="rep-pair-grid wide-left">
          <section class="rep-pair-card">
            <div class="rep-pair-head">
              <h4 class="rep-pair-title">${esc(t('rep.threeWayShortTitle'))}</h4>
              <span class="rep-pair-pill">${esc(t('rep.newTradPill', { price: money(m.threeWay.newTradEquip, 0) }))}</span>
            </div>
            <div class="rep-bars-sub">
              <span>${esc(t('rep.barColMetric'))}</span>
              <span>${esc(t('rep.barColNet'))}</span>
            </div>
            ${(() => {
              const tw = m.threeWay;
              const items = [
                { key: 'haha',    label: t('s2.twHaha'),    net: tw.haha.net3Yr,    profit: tw.haha.profit36,    outlay: tw.haha.outlay,    tag: m.hasData ? t('rep.barVsOld', { delta: signedMoney(tw.advVsKeep, 0) }) : '' },
                { key: 'keep',    label: t('s2.twKeep'),    net: tw.keep.net3Yr,    profit: tw.keep.profit36,    outlay: tw.keep.outlay,    tag: t('rep.barBaseTag') },
                { key: 'newtrad', label: t('s2.twNewTrad'), net: tw.newTrad.net3Yr, profit: tw.newTrad.profit36, outlay: tw.newTrad.outlay, tag: m.hasData ? t('rep.barVsOld', { delta: signedMoney(tw.newTrad.net3Yr - tw.keep.net3Yr, 0) }) : '' }
              ];
              const maxPos = Math.max(0, ...items.map(it => it.net));
              const hahaLeads = m.hasData && tw.haha.net3Yr > tw.keep.net3Yr && tw.haha.net3Yr > tw.newTrad.net3Yr;
              return `<div class="rep-bar-list">${items.map(it => {
                const pctW = !m.hasData ? 0 : (it.net > 0 && maxPos > 0 ? Math.max(6, Math.round((it.net / maxPos) * 100)) : 0);
                const valCls = !m.hasData ? '' : (it.net < 0 ? ' rep-neg' : (it.key === 'haha' && hahaLeads ? ' rep-pos' : ''));
                const fillCls = it.key === 'haha' ? (hahaLeads ? 'haha' : 'keep') : it.key;
                return `
                  <div class="rep-bar-item ${it.key === 'haha' ? 'is-haha' : ''}">
                    <div class="rep-bar-top">
                      <span class="rep-bar-name">${esc(it.label)}</span>
                      <span class="rep-bar-right">
                        ${it.tag ? `<span class="rep-bar-tag">${esc(it.tag)}</span>` : ''}
                        <strong class="rep-bar-val${valCls}">${m.hasData ? money(it.net, 0) : '—'}</strong>
                      </span>
                    </div>
                    <div class="rep-bar-track"><div class="rep-bar-fill ${fillCls}" style="width:${pctW}%"></div></div>
                    <div class="rep-bar-meta">${esc(t('rep.barMeta', { profit: m.hasData ? money(it.profit, 0) : '—', outlay: money(it.outlay, 0) }))}</div>
                  </div>
                `;
              }).join('')}</div>`;
            })()}
            <div class="rep-pair-foot${m.hasData && m.threeWay.advVsKeep > 0 ? ' adv' : ''}">
              ${m.hasData ? esc(t('s2.threeWaySummary', { vsKeep: signedMoney(m.threeWay.advVsKeep, 0), vsNew: signedMoney(m.threeWay.advVsNewTrad, 0) })) : '—'}
            </div>
          </section>

          <section class="rep-pair-card growth-scenario">
            <div class="rep-pair-head">
              <h4 class="rep-pair-title">${esc(t('rep.stressShortTitle'))}</h4>
              <span class="rep-pair-pill">100 / 80 / 60%</span>
            </div>
            <table class="table rep-table rep-compact-table rep-card-table rep-stress-table">
              <thead><tr><th>${esc(t('rep.stressColScen'))}</th><th class="r">${esc(t(f.enabled ? 'rep.stressColCash' : 'rep.stressColProfit'))}</th><th class="r">${esc(t('rep.stressColPayback'))}</th></tr></thead>
              <tbody>
                ${m.stress.map(st => `<tr${st.scale === 1 ? ' class="rep-base-row"' : ''}><td>${nf(st.scale * 100, 0)}%</td><td class="r">${m.hasData ? money(f.enabled ? st.cashAfterPayment : st.profit, 0) : '—'}</td><td class="r">${m.hasData && Number.isFinite(st.payback) ? esc(monthsFmt(st.payback)) : (m.hasData ? esc(t('s2.paybackUnavailable')) : '—')}</td></tr>`).join('')}
              </tbody>
            </table>
            <div class="rep-pair-foot">${esc(t('rep.stressFoot'))}</div>
          </section>
        </div>
      </div>

      <!-- 04 · Investment & Financing Summary -->
      <div class="rep-sec">
        <h3>${esc(t('s3.sec3'))}</h3>
        ${f.enabled ? `
          <div class="rep-pair-grid">
            <div class="rep-fin-card">
              <div class="rep-fin-card-head">
                <strong>${esc(t('rep.finCardInvest'))}</strong>
              </div>
              <table class="table rep-table rep-fin-table">
                <tbody>
                  ${investRows.join('')}
                  <tr class="total"><td>${esc(t('s2.totalProjectCost'))}</td><td class="r">${money(m.invest.total, 0)}</td></tr>
                </tbody>
              </table>
              <div class="rep-fin-card-foot">
                <span>${esc(t('s2.financeEligibleAmount'))}: <strong>${money(m.finance.eligibleAmount, 0)}</strong></span>
                ${m.finance.nonFinancedProjectCosts > 0 ? `<span> · ${esc(t('s2.nonFinancedProjectCosts'))}: <strong>${money(m.finance.nonFinancedProjectCosts, 0)}</strong></span>` : ''}
              </div>
            </div>

            <div class="rep-fin-card">
              <div class="rep-fin-card-head">
                <strong>${esc(t('rep.finCardCashFlow'))}</strong>
                <span class="rep-fin-pill">${m.finance.months} ${esc(t('common.months'))} · ${nf(m.finance.apr, 2)}% APR</span>
              </div>
              <table class="table rep-table rep-fin-table">
                <tbody>${finRows}</tbody>
              </table>
            </div>
          </div>
        ` : `
          <div class="rep-fin-card">
            <div class="rep-fin-card-head">
              <strong>${esc(t('rep.finCardCashOnly'))}</strong>
            </div>
            <table class="table rep-table rep-fin-table">
              <tbody>
                ${investRows.join('')}
                <tr class="total"><td>${esc(t('s2.cashPurchase'))}</td><td class="r">${money(m.invest.total, 0)}</td></tr>
              </tbody>
            </table>
            <div class="rep-fin-card-foot">
              <span>${esc(t('rep.standalonePayback'))}: <strong>${esc(paybackText(m, m.invest.standalonePayback))}</strong></span>
              <span> · ${esc(t('rep.incrementalPayback'))}: <strong>${esc(paybackText(m, m.invest.payback))}</strong></span>
            </div>
          </div>
        `}
      </div>

      <!-- 05 · Next Steps & Assessment Notes -->
      <div class="rep-sec">
        <h3>${esc(t('s3.sec4'))}</h3>
        <ol class="rep-list">
          ${nextSteps.map(n => `<li>${esc(n)}</li>`).join('')}
        </ol>
        <div class="rep-deploy-bar">${esc(t('s3.deployNote'))}</div>
        <div class="rep-footnote-box">
          <div>${esc(t('s3.method'))}</div>
          <div style="margin-top:4px">${esc(t('s3.disclaimer'))}</div>
        </div>
      </div>

      <div class="rep-foot-bar">
        <span>HAHA Vending · ${esc(t('s3.docType'))}</span>
        <span>${esc(locName)} · ${esc(p.meta.date)}</span>
      </div>
    </div>
  `;
}

function renderStep3(p, m) {
  return `
    <div class="report-toolbar no-print">
      <button type="button" class="button button-outline" data-nav="step2">${esc(t('s3.back'))}</button>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button type="button" class="button button-dark" data-action="printReport">${esc(t('s3.print'))}</button>
        <button type="button" class="button button-outline" data-action="downloadReport">${esc(t('s3.download'))}</button>
      </div>
    </div>
    ${reportDocumentHtml(p, m)}
  `;
}
