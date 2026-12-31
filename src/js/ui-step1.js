/* =====================================================================
   HAHA Location Replacement Assessment 2.0
   Step 01 · Location & Existing Traditional Machine Identification
   ===================================================================== */
'use strict';

function renderModelSpecCard(mod, lang, unitBadge) {
  if (!mod) return '';
  const imgSrc = getTraditionalModelImage(mod.id);
  const isAliasImg = !!TRAD_IMG_ALIAS[mod.id];
  return `
    <div class="model-spec-card">
      <div class="model-spec-head">
        <div>
          ${unitBadge ? `<span class="bank-unit-pill">${esc(unitBadge)}</span>` : ''}
          <strong>${esc(mod.brand + ' ' + mod.model)}</strong>
          <span class="model-spec-tag">${esc(locText(mod.struct, lang) + ' · ' + locText(mod.status, lang))}</span>
        </div>
        <span class="model-spec-ref">${esc(t('s1.modelRefSynced', { value: money(mod.usedPrice, 0) }))}</span>
      </div>
      <div class="model-spec-body">
        ${imgSrc ? `
          <div class="model-photo-col">
            <div class="model-photo-frame">
              <img src="${esc(imgSrc)}" alt="${esc(mod.brand + ' ' + mod.model)}" loading="lazy">
            </div>
            ${isAliasImg ? `<span class="model-photo-cap">${esc(t('s1.photoSeriesRef'))}</span>` : ''}
          </div>
        ` : ''}
        <div class="model-spec-content">
          <div class="model-spec-grid">
            <div class="model-spec-item"><span>${esc(t('s1.specCap'))}</span><strong>${esc(locText(mod.cap, lang))}</strong></div>
            <div class="model-spec-item"><span>${esc(t('s1.specUsed'))}</span><strong>${esc(locText(mod.usedRange, lang))}</strong></div>
            <div class="model-spec-item"><span>${esc(t('s1.specNew'))}</span><strong>${esc(locText(mod.newRange, lang))}</strong></div>
            <div class="model-spec-item"><span>${esc(t('s1.specMdb'))}</span><strong>${esc(locText(mod.mdb, lang))}</strong></div>
            <div class="model-spec-item"><span>${esc(t('s1.specWidth'))}</span><strong>${esc(mod.width)}</strong></div>
            <div class="model-spec-item"><span>${esc(t('s1.specPower'))}</span><strong>${esc(locText(mod.power, lang))}</strong></div>
            <div class="model-spec-item"><span>${esc(t('s1.specEnv'))}</span><strong>${esc(mod.outdoor ? t('s1.envOutdoor') : t('s1.envIndoor'))}</strong></div>
            <div class="model-spec-item"><span>${esc(t('s1.specResidual'))}</span><strong>${money(mod.usedPrice, 0)}</strong></div>
          </div>
          <div class="model-spec-insight"><strong>${esc(t('s1.modelInsightLbl'))}</strong> ${esc(locText(mod.note, lang))}</div>
        </div>
      </div>
    </div>
  `;
}

function renderBankSelectOptions(slot, selectedId, lang) {
  const groups = getBankModelGroups(slot);
  return groups.map(g => `
    <optgroup label="${esc(t(g.key))}">
      ${g.models.map(mod => `<option value="${mod.id}" ${selectedId === mod.id ? 'selected' : ''}>${esc(mod.brand + ' ' + mod.model + ' (' + locText(mod.status, lang) + ')')}</option>`).join('')}
    </optgroup>
  `).join('');
}

function renderStep1(p) {
  const lang = app.lang === 'zh' ? 'zh' : 'en';
  const venues = [
    'office_breakroom', 'office', 'office_premium', 'factory', 'gym',
    'hospital', 'hotel', 'school', 'apartment', 'transit', 'construction', 'retail', 'outdoor'
  ];
  const pays = ['coin', 'bill', 'card', 'mobile'];
  const currentType = getTraditionalType(p.machine.type);
  const modelsForType = getModelsForType(currentType.id);
  const selectedModel = getTraditionalModel(p.machine.modelId);
  const selectedModel2 = currentType.isBank ? getTraditionalModel(p.machine.modelId2) : null;
  const residualRef = getResidualReference(p.machine);
  const hasSpecificModel = currentType.isBank ? !!(selectedModel || selectedModel2) : !!selectedModel;
  const typePhotos = hasSpecificModel ? [] : getTraditionalTypeImages(p.machine);
  const isOutdoorWarn = !!(currentType.isOutdoor || p.meta.venue === 'outdoor');
  const fitCls = isOutdoorWarn ? 'red' : (currentType.tier === 1 ? 'green' : 'amber');
  const noteKeys = ['s1.note0', 's1.note1', 's1.note2', 's1.note3'];
  const selectedNotes = Array.isArray(p.machine.notes) ? p.machine.notes : [];

  return `
    <div class="page-heading">
      <div>
        <div class="eyebrow">${esc(t('s1.eyebrow'))}</div>
        <h1>${esc(t('s1.title'))}</h1>
        <p>${esc(t('s1.lead'))}</p>
      </div>
    </div>
    <div class="two-column-layout">
      <div class="main-col">
        <!-- 01 · Location Details -->
        <div class="panel">
          <div class="panel-head">
            <div><h3>${esc(t('s1.c1'))}</h3><p>${esc(t('s1.c1d'))}</p></div>
            <span class="step-tag">01</span>
          </div>
          <div class="form-grid">
            <div class="field">
              <label>${esc(t('s1.locName'))}</label>
              <input type="text" data-bind="meta.locationName" data-kind="text" value="${esc(p.meta.locationName)}" placeholder="${esc(t('s1.locNamePh'))}">
            </div>
            <div class="field">
              <label>${esc(t('s1.venue'))}</label>
              <select data-bind="meta.venue" data-kind="text">
                ${venues.map(v => `<option value="${v}" ${p.meta.venue === v ? 'selected' : ''}>${esc(t('venue.' + v))}</option>`).join('')}
              </select>
            </div>
            <div class="field">
              <label>${esc(t('s1.city'))}</label>
              <input type="text" data-bind="meta.city" data-kind="text" value="${esc(p.meta.city)}">
            </div>
            <div class="field">
              <label>${esc(t('s1.state'))}</label>
              <input type="text" data-bind="meta.state" data-kind="text" value="${esc(p.meta.state)}">
            </div>
          </div>
        </div>

        <!-- 02 · Existing Traditional Machine (Cascading Dropdowns + Progressive Disclosure) -->
        <div class="panel">
          <div class="panel-head">
            <div><h3>${esc(t('s1.tradTitle'))}</h3><p>${esc(t('s1.tradDesc'))}</p></div>
            <span class="step-tag">02</span>
          </div>

          ${currentType.isBank ? `
            <div class="field" style="margin-bottom:12px">
              <label>${esc(t('s1.mType'))} *</label>
              <select data-bind="machine.type" data-kind="text">
                ${TRADITIONAL_TYPES.map(mt => `<option value="${mt.id}" ${currentType.id === mt.id ? 'selected' : ''}>${esc(mt.code + ' · ' + locText(mt.name, lang))}</option>`).join('')}
              </select>
            </div>
            <div class="form-grid">
              <div class="field">
                <label>${esc(t('s1.mModel1'))}</label>
                <select data-bind="machine.modelId" data-kind="text">
                  <option value="">${esc(t('s1.mModelSkip'))}</option>
                  ${renderBankSelectOptions(1, selectedModel ? selectedModel.id : '', lang)}
                </select>
              </div>
              <div class="field">
                <label>${esc(t('s1.mModel2'))}</label>
                <select data-bind="machine.modelId2" data-kind="text">
                  <option value="">${esc(t('s1.mModelSkip'))}</option>
                  ${renderBankSelectOptions(2, selectedModel2 ? selectedModel2.id : '', lang)}
                </select>
              </div>
            </div>
          ` : `
            <div class="form-grid">
              <div class="field">
                <label>${esc(t('s1.mType'))} *</label>
                <select data-bind="machine.type" data-kind="text">
                  ${TRADITIONAL_TYPES.map(mt => `<option value="${mt.id}" ${currentType.id === mt.id ? 'selected' : ''}>${esc(mt.code + ' · ' + locText(mt.name, lang))}</option>`).join('')}
                </select>
              </div>
              <div class="field">
                <label>${esc(t('s1.mModel'))}</label>
                <select data-bind="machine.modelId" data-kind="text">
                  <option value="">${esc(t('s1.mModelSkip'))}</option>
                  ${modelsForType.map(mod => `<option value="${mod.id}" ${selectedModel && selectedModel.id === mod.id ? 'selected' : ''}>${esc(mod.brand + ' ' + mod.model + ' (' + locText(mod.status, lang) + ')')}</option>`).join('')}
                </select>
              </div>
            </div>
          `}

          <div class="trad-fit-banner ${fitCls}">
            <div class="trad-fit-layout">
              ${typePhotos.length ? `
                <div class="trad-fit-photos${typePhotos.length > 1 ? ' dual' : ''}">
                  <div class="trad-fit-photo-row">
                    ${typePhotos.map(ph => `<div class="trad-fit-thumb"><img src="${esc(ph.src)}" alt="${esc(ph.label)}" loading="lazy"></div>`).join('<span class="trad-bank-plus">+</span>')}
                  </div>
                  ${typePhotos.every(ph => ph.isRep) ? `<span class="model-photo-cap">${esc(t('s1.photoRepRef'))}</span>` : ''}
                </div>
              ` : ''}
              <div class="trad-fit-info">
                <div class="trad-fit-top">
                  <strong>${esc(currentType.code + ' · ' + locText(currentType.name, lang))}</strong>
                  <span class="trad-tier-pill ${fitCls}">${esc(isOutdoorWarn ? t('s1.outdoorBadge') : locText(currentType.tierLabel, lang))}</span>
                </div>
                <p class="trad-fit-summary">${esc(locText(currentType.summary, lang))}</p>
                <div class="trad-fit-power"><strong>${esc(t('s1.powerNoteLbl'))}</strong> ${esc(locText(currentType.powerNote, lang))}</div>
              </div>
            </div>
          </div>

          ${currentType.isBank && (selectedModel || selectedModel2) ? `
            <div class="bank-combined-bar">
              <strong>${esc(t('s1.bankCombinedTitle'))}</strong>
              <span>${esc(t('s1.bankCombinedRef', { residual: money(residualRef.amount, 0), newPrice: money(residualRef.newPrice, 0) }))}</span>
            </div>
            ${renderModelSpecCard(selectedModel, lang, t('s1.bankUnit1'))}
            ${renderModelSpecCard(selectedModel2, lang, t('s1.bankUnit2'))}
          ` : renderModelSpecCard(selectedModel, lang, '')}
        </div>

        <!-- 03 · Current Machine Condition (Optional · Calibrates Step 02 B) -->
        <div class="panel">
          <div class="panel-head">
            <div><h3>${esc(t('s1.c2'))}</h3><p>${esc(t('s1.c2d'))}</p></div>
            <span class="step-tag">03</span>
          </div>
          <div class="form-grid-3" style="margin-bottom:14px">
            <div class="field">
              <label>${esc(t('s1.mAge'))}</label>
              <input type="number" min="0" step="1" data-bind="machine.age" value="${esc(p.machine.age)}">
              <span class="field-hint">${esc(t('s1.mAgeHint'))}</span>
            </div>
            <div class="field">
              <label>${esc(t('s1.mCond'))}</label>
              <div class="seg block" data-seg-group="machine.condition">
                ${['good', 'fair', 'poor'].map(x => `<button type="button" class="${p.machine.condition === x ? 'on' : ''}" data-set="machine.condition" data-value="${x}">${esc(t('cond.' + x))}</button>`).join('')}
              </div>
            </div>
            <div class="field">
              <label>${esc(t('s1.mMon'))}</label>
              <div class="seg block" data-seg-group="machine.monitoring">
                ${['yes', 'no'].map(x => `<button type="button" class="${p.machine.monitoring === x ? 'on' : ''}" data-set="machine.monitoring" data-value="${x}">${esc(t('common.' + x))}</button>`).join('')}
              </div>
            </div>
          </div>
          <div class="field">
            <label>${esc(t('s1.mPay'))}</label>
            <div class="chips" data-multi-group="machine.payments">
              ${pays.map(x => `<button type="button" class="chip ${(p.machine.payments || []).includes(x) ? 'on' : ''}" data-toggle="machine.payments" data-value="${x}">${esc(t('pay.' + x))}</button>`).join('')}
            </div>
            <span class="field-hint">${esc(t('s1.mPayHint'))}</span>
          </div>
        </div>

        <!-- 04 · Optional Site Context Notes (Expanded Checkboxes, Non-Blocking) -->
        <div class="panel opt-context-panel">
          <div class="panel-head" style="margin-bottom:12px">
            <div><h3>${esc(t('s1.optNotesTitle'))}</h3><p>${esc(t('s1.optNotesSub'))}</p></div>
            <span class="step-tag">04</span>
          </div>
          <div class="opt-notes-grid">
            ${noteKeys.map((k, idx) => {
              const checked = selectedNotes.includes(idx);
              return `
                <label class="opt-note-card ${checked ? 'on' : ''}">
                  <input type="checkbox" data-note-idx="${idx}" ${checked ? 'checked' : ''}>
                  <span>${esc(t(k))}</span>
                </label>
              `;
            }).join('')}
          </div>
        </div>

        <div class="step-footer" data-step-footer="step1">
          <div class="step-footer-copy">
            <strong>${esc(t('s1.footerTitle'))}</strong>
            <span data-step-hint="step1">${esc(stepMissingText('step1', p))}</span>
          </div>
          <button type="button" class="button button-dark" data-nav="step2" data-step-cta="step2" disabled>${esc(t('s1.railNext'))}</button>
        </div>
      </div>

      <!-- Sticky Right Column: Replacement Suitability & Preset Growth Preview -->
      <aside class="side-col">
        <div id="railHost"></div>
      </aside>
    </div>
  `;
}
