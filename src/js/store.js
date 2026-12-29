/* =====================================================================
   HAHA Location Replacement Assessment 2.0
   ===================================================================== */
'use strict';

const _memStore = new Map();
const storageStatus = { available: true, lastError: '' };

function storageProbe() {
  try {
    const k = '__haha_storage_probe__';
    window.localStorage.setItem(k, '1');
    window.localStorage.removeItem(k);
    storageStatus.available = true;
    storageStatus.lastError = '';
  } catch (e) {
    storageStatus.available = false;
    storageStatus.lastError = e && e.message ? e.message : 'localStorage unavailable';
  }
}

const safeStorage = {
  get(key) {
    try {
      const val = window.localStorage.getItem(key);
      return val !== null ? val : (_memStore.has(key) ? _memStore.get(key) : null);
    } catch (e) {
      storageStatus.available = false;
      storageStatus.lastError = e && e.message ? e.message : 'localStorage read failed';
      return _memStore.has(key) ? _memStore.get(key) : null;
    }
  },
  set(key, val) {
    const s = String(val);
    _memStore.set(key, s);
    try {
      window.localStorage.setItem(key, s);
      if (window.localStorage.getItem(key) !== s) {
        throw new Error('localStorage write could not be verified');
      }
      storageStatus.available = true;
      storageStatus.lastError = '';
      return true;
    } catch (e) {
      storageStatus.available = false;
      storageStatus.lastError = e && e.message ? e.message : 'localStorage write failed';
      return false;
    }
  },
  remove(key) {
    _memStore.delete(key);
    try {
      window.localStorage.removeItem(key);
      return true;
    } catch (e) {
      storageStatus.available = false;
      storageStatus.lastError = e && e.message ? e.message : 'localStorage remove failed';
      return false;
    }
  }
};

storageProbe();

/* Merge legacy / imported projects with the current schema without losing
   values the user already entered. Returns null for unusable payloads. */
function normalizeProject(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  if (!raw.meta || typeof raw.meta !== 'object') return null;

  const base = createBlankProject(typeof raw.meta.locationName === 'string' ? raw.meta.locationName : '');
  const p = Object.assign({}, base, raw);

  p.id = (typeof raw.id === 'string' && raw.id) ? raw.id : base.id;
  p.updatedAt = raw.updatedAt || new Date().toISOString();
  p.schemaVersion = 4;

  p.meta = Object.assign({}, base.meta, raw.meta);
  p.meta.locationName = typeof p.meta.locationName === 'string' ? p.meta.locationName : '';
  p.meta.venue = typeof p.meta.venue === 'string' && p.meta.venue ? p.meta.venue : base.meta.venue;
  p.meta.city = typeof p.meta.city === 'string' ? p.meta.city : '';
  p.meta.state = typeof p.meta.state === 'string' ? p.meta.state : '';
  p.meta.date = typeof p.meta.date === 'string' && p.meta.date ? p.meta.date : todayStr();

  p.machine = Object.assign({}, base.machine, raw.machine);
  p.machine.type = normalizeMachineType(p.machine.type);
  const mtNorm = getTraditionalType(p.machine.type);
  if (mtNorm.isBank) {
    if (p.machine.modelId === 'M52') {
      p.machine.modelId = 'M20';
      p.machine.modelId2 = 'M01';
    } else {
      const m1 = getTraditionalModel(p.machine.modelId);
      const m2 = getTraditionalModel(p.machine.modelId2);
      p.machine.modelId = m1 ? m1.id : '';
      p.machine.modelId2 = m2 ? m2.id : '';
    }
  } else {
    const matchedModel = getTraditionalModel(p.machine.modelId);
    p.machine.modelId = (matchedModel && matchedModel.type === p.machine.type) ? matchedModel.id : '';
    p.machine.modelId2 = '';
  }
  p.machine.age = (p.machine.age === null || p.machine.age === undefined) ? '' : p.machine.age;
  p.machine.condition = ['good', 'fair', 'poor', ''].includes(p.machine.condition) ? p.machine.condition : base.machine.condition;
  p.machine.monitoring = ['yes', 'no', ''].includes(p.machine.monitoring) ? p.machine.monitoring : base.machine.monitoring;
  p.machine.payments = Array.isArray(p.machine.payments)
    ? p.machine.payments.filter(x => ['coin', 'bill', 'card', 'mobile'].includes(x))
    : base.machine.payments.slice();
  p.machine.notes = Array.isArray(p.machine.notes)
    ? p.machine.notes.filter(x => Number.isInteger(x) && x >= 0 && x < 4)
    : [];

  p.baseline = Object.assign({}, base.baseline, raw.baseline);
  const rawBaseline = raw.baseline || {};
  // Legacy estimate-mode metadata is retained for backup compatibility only.
  p.baseline.estimatedAov = rawBaseline.estimatedAov !== undefined
    ? Math.max(0.01, num(p.baseline.estimatedAov) || 2)
    : 2;
  p.baseline.ordersEstimated = false;

  // Monthly Sales is the fixed anchor. Normalize Monthly Orders and Actual AOV
  // so imported projects keep their last-edited field and derive the other one.
  const sales = Math.max(0, num(p.baseline.monthlySales));
  let orders = Math.max(0, num(p.baseline.monthlyOrders));
  let aov = Math.max(0, num(p.baseline.actualAov));
  let aovSource = ['aov', 'orders'].includes(rawBaseline.aovSource)
    ? rawBaseline.aovSource
    : (Math.max(0, num(rawBaseline.actualAov)) > 0 ? 'aov' : (Math.max(0, num(rawBaseline.monthlyOrders)) > 0 ? 'orders' : 'aov'));
  if (sales > 0) {
    if (aovSource === 'orders' && orders > 0) {
      orders = Math.round(orders);
      aov = sales / orders;
    } else if (aov > 0) {
      orders = Math.round(sales / aov);
      if (orders > 0) aov = sales / orders;
    } else if (orders > 0) {
      orders = Math.round(orders);
      aov = sales / orders;
      aovSource = 'orders';
    } else {
      aov = 1.57;
      orders = Math.round(sales / aov);
      if (orders > 0) aov = sales / orders;
      aovSource = 'aov';
    }
  } else {
    orders = Math.round(orders);
    if (!(aov > 0)) aov = 1.57;
  }
  p.baseline.monthlyOrders = orders > 0 ? orders : '';
  p.baseline.actualAov = aov > 0 ? aov : 1.57;
  p.baseline.aovSource = aovSource;
  if (!['actual', 'margin', 'detail'].includes(p.baseline.profitMode)) p.baseline.profitMode = 'actual';
  p.baseline.maintenance = p.baseline.maintenance === '' || p.baseline.maintenance === null || p.baseline.maintenance === undefined
    ? '' : Math.max(0, num(p.baseline.maintenance));
  p.site = Object.assign({}, base.site, raw.site);
  if (!['share', 'rent', 'combo', 'none'].includes(p.site.deal)) p.site.deal = base.site.deal;
  p.uplift = Object.assign({}, base.uplift, raw.uplift);
  delete p.uplift.basketAov;
  delete p.uplift.basketAovCustom;
  const calBase = getCalibratedGrowthBase(p.machine).pct;
  const needsMatrixUpgrade = Number(raw.uplift && raw.uplift._matrixVersion) < UPLIFT_MATRIX_VERSION || !raw.uplift || !raw.uplift._baseType;
  ['variety', 'basket', 'stock', 'payment'].forEach(k => {
    const rawItem = raw.uplift && raw.uplift[k];
    if (needsMatrixUpgrade && !(rawItem && rawItem.custom)) {
      p.uplift[k] = { pct: calBase[k], custom: false };
    } else {
      p.uplift[k] = {
        pct: rawItem && rawItem.pct !== undefined ? Math.max(0, num(rawItem.pct)) : calBase[k],
        custom: !!(rawItem && rawItem.custom)
      };
    }
  });
  p.uplift._baseType = p.machine.type;
  p.uplift._matrixVersion = UPLIFT_MATRIX_VERSION;
  p.uplift.initialized = true;
  p.haha = Object.assign({}, base.haha, raw.haha);
  p.haha.extraCosts = Array.isArray(p.haha.extraCosts) ? p.haha.extraCosts.map(item => ({
    name: String(item && item.name || ''),
    amount: Math.max(0, num(item && item.amount))
  })) : [];
  const tcoBase = getTypeTcoBase(p.machine.type);
  p.tco = Object.assign({ _baseType: p.machine.type, custom: false }, tcoBase, raw.tco);
  p.tco._baseType = p.tco._baseType || p.machine.type;
  if (!raw.tco || raw.tco.hahaElecCustom === undefined) {
    // Refresh legacy unedited $30 default to auto-match HAHA model electricity
    p.tco.hahaElecCustom = !!(raw.tco && raw.tco.custom && raw.tco.hahaElec !== 30);
  }
  p.invest = Object.assign({}, base.invest, raw.invest);
  p.invest.finalPrice = p.invest.finalPrice === '' || p.invest.finalPrice === null || p.invest.finalPrice === undefined ? '' : Math.max(0, num(p.invest.finalPrice));
  p.invest.finalPriceModelId = p.invest.finalPriceModelId || '';
  p.invest.newTradPrice = p.invest.newTradPrice === '' || p.invest.newTradPrice === null || p.invest.newTradPrice === undefined ? '' : Math.max(0, num(p.invest.newTradPrice));
  p.invest.freightAmount = p.invest.freightAmount === '' || p.invest.freightAmount === null || p.invest.freightAmount === undefined ? FREIGHT_FEE : Math.max(0, num(p.invest.freightAmount));
  p.invest.finance = Object.assign({}, base.invest.finance, raw.invest && raw.invest.finance);
  if (!MODELS.some(m => m.id === p.invest.modelId)) p.invest.modelId = base.invest.modelId;
  return p;
}

function loadSavedProjects() {
  try {
    const raw = safeStorage.get(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed.map(normalizeProject).filter(Boolean);
    if (parsed && Array.isArray(parsed.projects)) return parsed.projects.map(normalizeProject).filter(Boolean);
    if (parsed && parsed.project) return [normalizeProject(parsed.project)].filter(Boolean);
  } catch (e) {
    storageStatus.available = false;
    storageStatus.lastError = e && e.message ? e.message : 'saved project data could not be read';
  }
  return [];
}

const app = {
  lang: safeStorage.get(LANG_KEY) || 'en',
  view: 'dashboard', // 'dashboard' | 'projects' | 'step1' | 'step2' | 'step3'
  projects: loadSavedProjects(),
  activeId: safeStorage.get(ACTIVE_KEY) || null,
  search: '',
  openPanels: {},
  lastBackupAt: (typeof LAST_BACKUP_KEY !== 'undefined' ? safeStorage.get(LAST_BACKUP_KEY) : '') || '',
  storageError: !storageStatus.available
};

function recordBackupTimestamp() {
  const now = new Date().toISOString();
  app.lastBackupAt = now;
  if (typeof LAST_BACKUP_KEY !== 'undefined') safeStorage.set(LAST_BACKUP_KEY, now);
}

function formatBackupTime(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (!isFinite(d.getTime())) return '';
  const pad = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function saveState() {
  const projectsOk = safeStorage.set(STORAGE_KEY, JSON.stringify(app.projects));
  const activeOk = app.activeId ? safeStorage.set(ACTIVE_KEY, app.activeId) : safeStorage.remove(ACTIVE_KEY);
  const langOk = safeStorage.set(LANG_KEY, app.lang);
  app.storageError = !projectsOk || !activeOk || !langOk || !storageStatus.available;
  if (typeof renderStorageWarning === 'function') renderStorageWarning();
  return !app.storageError;
}

function getActiveProject() {
  return app.projects.find(p => p.id === app.activeId) || null;
}

function backupProjectPayload(p) {
  return {
    schemaVersion: 4,
    appVersion: '2.0',
    exportedAt: new Date().toISOString(),
    project: p
  };
}

function exportAllPayload() {
  return {
    schemaVersion: 4,
    appVersion: '2.0',
    exportedAt: new Date().toISOString(),
    projects: app.projects
  };
}

function safeFilePart(value) {
  return String(value || 'project')
    .replace(/[\\/:*?"<>|]+/g, '-')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 60) || 'project';
}

function backupProjectFile(p) {
  if (!p) return false;
  const name = 'HAHA-' + safeFilePart(p.meta.locationName) + '-' + todayStr() + '.json';
  const ok = downloadFile(name, JSON.stringify(backupProjectPayload(p), null, 2), 'application/json');
  if (ok) recordBackupTimestamp();
  return ok;
}

function exportAllFile() {
  const name = 'HAHA-All-Projects-' + todayStr() + '.json';
  const ok = downloadFile(name, JSON.stringify(exportAllPayload(), null, 2), 'application/json');
  if (ok) recordBackupTimestamp();
  return ok;
}

function parseImportPayload(text) {
  const data = JSON.parse(text);
  let items = null;
  if (Array.isArray(data)) items = data;
  else if (data && Array.isArray(data.projects)) items = data.projects;
  else if (data && data.project) items = [data.project];
  else if (data && data.meta) items = [data];

  if (!items) return { items: [], skipped: 0, invalid: true };

  const valid = [];
  let skipped = 0;
  items.forEach(raw => {
    const p = normalizeProject(raw);
    if (p) valid.push(p); else skipped++;
  });
  return { items: valid, skipped, invalid: false };
}

function importProjects(items) {
  let added = 0;
  (items || []).forEach(p => {
    if (!p) return;
    p.id = 'p_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
    p.updatedAt = p.updatedAt || new Date().toISOString();
    app.projects.unshift(p);
    added++;
  });
  return added;
}
