/**
 * script.js — AI Symptom Checker  v2 (Enhanced)
 * Main application controller.
 * Depends on: symptoms.js, data/diseases.js, logic/analyzer.js, logic/history.js, logic/voice.js
 * FOR EDUCATIONAL PURPOSES ONLY. Not a medical device.
 */

'use strict';

// ─── STATE ───────────────────────────────────────────────────────────────────
let currentLang        = 'en';
let translations       = {};
let selectedSeverity   = {};   // { symptomKey: 'mild'|'moderate'|'severe' }
let voiceRecognition   = null;
let currentResults     = null; // last analysis results for history

// ─── BOOT ─────────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', async () => {
  await loadTranslations('en');
  applyTranslations();
  buildSymptomGrid();
  showScreen('home-screen');
  setupEventListeners();
  setupHistoryPanel();
  setupVoiceButton();
  setupDarkMode();
  setupAIAssistant();
  renderHistoryList();           // prefill history drawer on load
});

// ─── TRANSLATIONS ─────────────────────────────────────────────────────────────
async function loadTranslations(lang) {
  try {
    const res  = await fetch(`${lang}.json`);
    translations = await res.json();
    currentLang = lang;
    document.documentElement.lang = lang;
  } catch (e) {
    console.error('Failed to load translations:', e);
  }
}

/** Deep-key getter: supports "advice.flu.home" */
function getTranslation(key) {
  const parts = key.split('.');
  let cur = translations;
  for (const p of parts) {
    if (cur == null || typeof cur !== 'object') return null;
    cur = cur[p];
  }
  return typeof cur === 'string' ? cur : null;
}

function applyTranslations() {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key  = el.getAttribute('data-i18n');
    const text = getTranslation(key);
    if (!text) return;
    if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
      el.placeholder = text;
    } else if (el.tagName === 'OPTION') {
      el.textContent = text;
    } else {
      el.textContent = text;
    }
  });
  // Update lang toggle button text
  const lt = document.getElementById('lang-toggle');
  if (lt) lt.textContent = getTranslation('langToggle') || (currentLang === 'en' ? 'हिंदी' : 'English');
  // Re-render symptom labels (language-sensitive)
  buildSymptomGrid();
  updateSymptomCount();
}

// ─── SCREEN ROUTING ───────────────────────────────────────────────────────────
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  const target = document.getElementById(id);
  if (target) {
    target.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

// ─── SYMPTOM GRID ─────────────────────────────────────────────────────────────
function buildSymptomGrid() {
  const grid = document.getElementById('symptom-grid');
  if (!grid) return;
  const searchVal  = (document.getElementById('symptom-search')?.value || '').toLowerCase();
  const activeCat  = document.querySelector('.cat-tab.active')?.dataset.cat || 'all';
  const prevChecked = getCheckedSymptoms();

  grid.innerHTML = '';

  SYMPTOMS_CATEGORIZED.forEach(({ key, category }) => {
    const label = getTranslation(`symptoms.${key}`) || key;
    const matchesSearch = !searchVal || label.toLowerCase().includes(searchVal) || key.toLowerCase().includes(searchVal);
    const matchesCat    = activeCat === 'all' || activeCat === category;

    const wrapper = document.createElement('div');
    wrapper.className = `symptom-item${matchesSearch && matchesCat ? ' visible' : ''}`;
    wrapper.dataset.category = category;
    wrapper.dataset.key = key;

    const id = `sym-${key}`;
    wrapper.innerHTML = `
      <input type="checkbox" class="symptom-checkbox" id="${id}" name="symptoms" value="${key}"
        aria-label="${label}" ${prevChecked.includes(key) ? 'checked' : ''} />
      <label class="symptom-label" for="${id}">
        <span class="symptom-check-icon">○</span>
        <span>${label}</span>
      </label>`;

    // Update icon on check
    const cb  = wrapper.querySelector('.symptom-checkbox');
    const ico = wrapper.querySelector('.symptom-check-icon');
    if (cb.checked) ico.textContent = '✓';
    cb.addEventListener('change', () => {
      ico.textContent = cb.checked ? '✓' : '○';
      updateSymptomCount();
      updateSymptomsDetailsVisibility();
      updateEmergencyAlert();
    });

    grid.appendChild(wrapper);
  });

  updateSymptomCount();
}

function getCheckedSymptoms() {
  return [...document.querySelectorAll('.symptom-checkbox:checked')].map(cb => cb.value);
}

function updateSymptomCount() {
  const count = getCheckedSymptoms().length;
  const el    = document.getElementById('symptom-count');
  if (!el) return;
  el.textContent = count > 0
    ? `${count} symptom${count !== 1 ? 's' : ''} selected`
    : '';
}

function updateSymptomsDetailsVisibility() {
  const sec = document.getElementById('symptom-details-section');
  if (sec) sec.style.display = getCheckedSymptoms().length > 0 ? 'block' : 'none';
}

// ─── CATEGORY FILTER ──────────────────────────────────────────────────────────
function setupCategoryTabs() {
  document.getElementById('category-tabs')?.addEventListener('click', e => {
    const tab = e.target.closest('.cat-tab');
    if (!tab) return;
    document.querySelectorAll('.cat-tab').forEach(t => {
      t.classList.remove('active');
      t.setAttribute('aria-selected', 'false');
    });
    tab.classList.add('active');
    tab.setAttribute('aria-selected', 'true');
    buildSymptomGrid();
  });
}

function setupSymptomSearch() {
  document.getElementById('symptom-search')?.addEventListener('input', () => buildSymptomGrid());
}

// ─── EMERGENCY ALERT ──────────────────────────────────────────────────────────
function updateEmergencyAlert() {
  const selected = getCheckedSymptoms();
  const hasEmergency = typeof checkEmergency === 'function' && checkEmergency(selected);
  const panel = document.getElementById('emergency-alert');
  if (!panel) return;
  if (hasEmergency) {
    panel.style.display = 'block';
    panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  } else {
    panel.style.display = 'none';
  }
}

// ─── DARK MODE ────────────────────────────────────────────────────────────────
function setupDarkMode() {
  const btn   = document.getElementById('dark-mode-btn');
  const saved = localStorage.getItem('theme') || 'light';
  applyTheme(saved);
  btn?.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    localStorage.setItem('theme', next);
  });
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  const btn = document.getElementById('dark-mode-btn');
  if (btn) {
    const label = btn.querySelector('[data-i18n]');
    if (label) label.textContent = theme === 'dark'
      ? (getTranslation('lightMode') || 'Light Mode')
      : (getTranslation('darkMode')  || 'Dark Mode');
    btn.firstChild.textContent = theme === 'dark' ? '☀️ ' : '🌙 ';
  }
}

// ─── VOICE INPUT ──────────────────────────────────────────────────────────────
function setupVoiceButton() {
  const btn = document.getElementById('voice-btn');
  if (!btn) return;
  if (typeof isVoiceSupported === 'function' && !isVoiceSupported()) {
    btn.style.display = 'none';
    return;
  }
  btn.addEventListener('click', () => {
    if (voiceRecognition) {
      voiceRecognition.stop();
      voiceRecognition = null;
      setVoiceBtnState(false);
      return;
    }
    setVoiceBtnState(true);
    voiceRecognition = startVoiceInput({
      lang: currentLang === 'hi' ? 'hi-IN' : 'en-US',
      onResult: transcript => {
        const searchInput = document.getElementById('symptom-search');
        if (searchInput) {
          searchInput.value = transcript;
          buildSymptomGrid();
          // Auto-check symptoms matching the transcript
          autoMatchVoiceSymptoms(transcript);
        }
        showToast(`🎙️ Heard: "${transcript}"`);
      },
      onEnd: () => {
        setVoiceBtnState(false);
        voiceRecognition = null;
      },
      onError: err => {
        setVoiceBtnState(false);
        voiceRecognition = null;
        const msg = err === 'not-allowed'
          ? getTranslation('voicePermissionDenied')
          : err === 'no-speech'
            ? getTranslation('voiceNoSpeech')
            : getTranslation('voiceError');
        showToast(msg || 'Voice error');
      }
    });
  });
}

function setVoiceBtnState(listening) {
  const btn = document.getElementById('voice-btn');
  if (!btn) return;
  if (listening) {
    btn.classList.add('listening');
    btn.querySelector('[data-i18n]').textContent = getTranslation('voiceListening') || '🎙️ Listening...';
  } else {
    btn.classList.remove('listening');
    btn.querySelector('[data-i18n]').textContent = getTranslation('voiceBtn') || '🎙️ Speak';
  }
}

function autoMatchVoiceSymptoms(transcript) {
  const lower = transcript.toLowerCase();
  document.querySelectorAll('.symptom-checkbox').forEach(cb => {
    const label = getTranslation(`symptoms.${cb.value}`) || cb.value;
    if (lower.includes(label.toLowerCase()) || lower.includes(cb.value.toLowerCase())) {
      if (!cb.checked) {
        cb.checked = true;
        const ico = cb.parentElement?.querySelector('.symptom-check-icon');
        if (ico) ico.textContent = '✓';
      }
    }
  });
  updateSymptomCount();
  updateEmergencyAlert();
}

// ─── HISTORY PANEL ────────────────────────────────────────────────────────────
function setupHistoryPanel() {
  document.getElementById('history-btn')?.addEventListener('click', () => openHistoryPanel());
  document.getElementById('history-close-btn')?.addEventListener('click', () => closeHistoryPanel());
  document.getElementById('history-overlay')?.addEventListener('click', () => closeHistoryPanel());
  document.getElementById('history-clear-btn')?.addEventListener('click', () => {
    if (typeof clearHistory === 'function') clearHistory();
    renderHistoryList();
    showToast('History cleared');
  });
}

function openHistoryPanel() {
  document.getElementById('history-panel')?.classList.add('open');
  document.getElementById('history-overlay')?.classList.add('open');
  document.getElementById('history-panel')?.setAttribute('aria-hidden', 'false');
  renderHistoryList();
}

function closeHistoryPanel() {
  document.getElementById('history-panel')?.classList.remove('open');
  document.getElementById('history-overlay')?.classList.remove('open');
  document.getElementById('history-panel')?.setAttribute('aria-hidden', 'true');
}

function renderHistoryList() {
  const container = document.getElementById('history-list');
  if (!container || typeof getHistory !== 'function') return;
  const history = getHistory();
  if (!history.length) {
    container.innerHTML = `<p class="history-empty" data-i18n="historyEmpty">${getTranslation('historyEmpty') || 'No history yet.'}</p>`;
    return;
  }
  container.innerHTML = history.map((entry, idx) => {
    const date = formatHistoryDate(entry.timestamp);
    const syms = (entry.symptoms || []).slice(0, 3)
      .map(k => getTranslation(`symptoms.${k}`) || k).join(', ');
    const cond = (entry.conditions || []).slice(0, 2)
      .map(c => getTranslation(`conditions.${c.id}`) || c.id).join(', ');
    return `
      <div class="history-item" data-index="${idx}">
        <div class="history-item-date">🕐 ${date}</div>
        <div class="history-item-symptoms">🤒 ${syms}${entry.symptoms?.length > 3 ? ' +more' : ''}</div>
        ${cond ? `<div class="history-item-conditions">🔍 ${cond}</div>` : ''}
        <button class="btn-history-reopen" onclick="reopenHistoryEntry(${idx})">${getTranslation('historyReopen') || 'View'}</button>
      </div>`;
  }).join('');
}

function formatHistoryDate(isoString) {
  if (!isoString) return '—';
  try {
    return new Date(isoString).toLocaleString(currentLang === 'hi' ? 'hi-IN' : 'en-IN', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  } catch { return isoString; }
}

function reopenHistoryEntry(idx) {
  const history = typeof getHistory === 'function' ? getHistory() : [];
  const entry   = history[idx];
  if (!entry) return;
  closeHistoryPanel();
  // Show results directly
  showResultsFromEntry(entry);
}

function showResultsFromEntry(entry) {
  if (!entry) return;
  currentResults = entry;
  document.getElementById('result-age').textContent    = entry.age || '—';
  document.getElementById('result-gender').textContent = entry.gender || '—';
  renderSymptomTags(entry.symptoms || [], {});
  renderConditions(entry.conditions || []);
  renderAdvice(entry.conditions || []);
  renderMedicines(entry.conditions || []);
  renderRiskCard(entry.conditions || []);
  showScreen('results-screen');
}

// ─── ANALYSIS FLOW ────────────────────────────────────────────────────────────
async function performAnalysis() {
  const age    = parseInt(document.getElementById('age-input')?.value, 10);
  const gender = document.querySelector('input[name="gender"]:checked')?.value;
  const symptoms = getCheckedSymptoms();
  const duration = document.getElementById('symptom-duration')?.value || '';

  // Validate
  if (!age || age < 1 || age > 120) { showToast(getTranslation('errorAge') || 'Invalid age'); return; }
  if (!gender)   { showToast(getTranslation('errorGender') || 'Select gender'); return; }
  if (!symptoms.length) { showToast(getTranslation('errorSymptoms') || 'Select symptoms'); return; }

  showLoading(true);
  await animateProgress();

  // Use enhanced analyzer if available, fallback to legacy
  let conditions;
  if (typeof analyzeWithSeverity === 'function') {
    conditions = analyzeWithSeverity(symptoms, selectedSeverity, age, gender, duration);
  } else {
    conditions = analyzeSymptoms(symptoms, age, gender);
  }

  showLoading(false);

  // Populate results
  document.getElementById('result-age').textContent    = age;
  document.getElementById('result-gender').textContent = gender;

  // Vital signs
  showVitalSigns();

  renderSymptomTags(symptoms, selectedSeverity);
  renderConditions(conditions);
  renderAdvice(conditions);
  renderMedicines(conditions);
  renderRiskCard(conditions);

  // Duration display
  const durEl = document.getElementById('symptom-duration-display');
  if (durEl && duration) {
    durEl.textContent = `Duration: ${getTranslation('duration_' + duration) || duration}`;
  }

  // Save to history
  if (typeof saveCheckToHistory === 'function') {
    saveCheckToHistory({ symptoms, conditions, age, gender, duration });
  }
  currentResults = { symptoms, conditions, age, gender, duration };

  showScreen('results-screen');
  setTimeout(() => document.getElementById('results-screen')?.scrollIntoView({ behavior: 'smooth' }), 100);
}

function showVitalSigns() {
  const temp  = document.getElementById('temperature-input')?.value;
  const bp    = document.getElementById('blood-pressure-input')?.value;
  const pulse = document.getElementById('pulse-input')?.value;
  const wrap  = document.getElementById('vital-signs-result');
  if (!wrap) return;
  if (temp || bp || pulse) {
    wrap.style.display = '';
    if (temp)  document.getElementById('temp-result').innerHTML  = `<span class="info-label">Temp:</span><span class="info-value">${temp}°C</span>`;
    if (bp)    document.getElementById('bp-result').innerHTML    = `<span class="info-label">BP:</span><span class="info-value">${bp} mmHg</span>`;
    if (pulse) document.getElementById('pulse-result').innerHTML = `<span class="info-label">Pulse:</span><span class="info-value">${pulse} bpm</span>`;
  } else {
    wrap.style.display = 'none';
  }
}

// ─── PROGRESS ANIMATION ───────────────────────────────────────────────────────
async function animateProgress() {
  const steps = document.querySelectorAll('.progress-step');
  const bar   = document.getElementById('progress-bar-fill');
  const total = steps.length;
  for (let i = 0; i < total; i++) {
    steps.forEach((s, j) => {
      s.classList.toggle('active', j === i);
      s.classList.toggle('done',   j < i);
    });
    if (bar) bar.style.width = `${((i + 1) / total) * 100}%`;
    await delay(450);
  }
  if (bar) bar.style.width = '100%';
  await delay(200);
}

// ─── RENDER HELPERS ───────────────────────────────────────────────────────────
function renderSymptomTags(symptoms, severityMap) {
  const container = document.getElementById('symptom-tags');
  if (!container) return;
  container.innerHTML = symptoms.map(k => {
    const label = getTranslation(`symptoms.${k}`) || k;
    const sev   = severityMap[k];
    const sevBadge = sev ? `<span class="severity-badge-${sev}">${getTranslation(sev) || sev}</span>` : '';
    return `<span class="symptom-tag">${label}${sevBadge}</span>`;
  }).join('');
}

function renderConditions(conditions) {
  const container = document.getElementById('conditions-list');
  if (!container) return;
  if (!conditions.length) {
    container.innerHTML = '<p style="color:var(--text-muted);font-size:.85rem;">No matching conditions found.</p>';
    return;
  }
  container.innerHTML = conditions.map((c, i) => {
    const name  = getTranslation(`conditions.${c.id}`) || c.id;
    const sev   = c.severity || 'low';
    const pct   = Math.min(c.confidence, 92);
    const sevLabel = getTranslation(sev) || sev;
    return `
      <div class="condition-card sev-${sev}" style="animation-delay:${i * 0.06}s">
        <div class="condition-main">
          <div class="condition-name">${i === 0 ? '🏆 ' : ''}${name}</div>
          <div class="confidence-wrap">
            <span class="confidence-pct">${pct}%</span>
            <span class="confidence-label">${getTranslation('confidence') || 'Confidence'}</span>
          </div>
        </div>
        <div class="confidence-bar-track">
          <div class="confidence-bar-fill" style="width:${pct}%"></div>
        </div>
        <div class="condition-meta">
          <span class="sev-badge ${sev}">${sevLabel}</span>
          <button class="btn-learn-more" onclick="openDiseaseModal('${c.id}')">${getTranslation('learnMore') || 'Learn More'}</button>
        </div>
      </div>`;
  }).join('');
}

function renderAdvice(conditions) {
  const top     = conditions[0] || {};
  const advKey  = top.adviceKey || 'default';
  const getText = (sub) => getTranslation(`advice.${advKey}.${sub}`) || getTranslation(`advice.default.${sub}`) || '—';
  const setEl   = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  setEl('home-care-text',  getText('home'));
  setEl('doctor-text',     getText('doctor'));
  setEl('emergency-text',  getText('emergency'));
}

function renderMedicines(conditions) {
  const container = document.getElementById('medicines-list');
  if (!container) return;
  const seen = new Set();
  const meds = [];
  conditions.forEach(c => (c.medicines || []).forEach(m => {
    if (!seen.has(m)) { seen.add(m); meds.push(m); }
  }));
  if (!meds.length) { container.innerHTML = '<span style="color:var(--text-muted);font-size:.8rem;">—</span>'; return; }
  container.innerHTML = meds.slice(0, 10).map(m => {
    const label = getTranslation(`medicines.${m}`) || m;
    return `<span class="medicine-tag">${label}</span>`;
  }).join('');
}

function renderRiskCard(conditions) {
  const card  = document.getElementById('risk-level-card');
  const icon  = document.getElementById('risk-icon');
  const value = document.getElementById('risk-value');
  if (!card || !icon || !value) return;
  const tier = typeof getSmartAdviceTier === 'function' ? getSmartAdviceTier(conditions) : (conditions[0]?.severity || 'low');
  const map  = { low: { cls:'risk-low', ico:'🟢', key:'riskLow' }, medium:{ cls:'risk-medium', ico:'🟡', key:'riskMedium' }, high:{ cls:'risk-high', ico:'🔴', key:'riskHigh' } };
  const meta = map[tier] || map.low;
  card.className = `risk-level-card reveal ${meta.cls}`;
  icon.textContent  = meta.ico;
  value.textContent = getTranslation(meta.key) || tier;
}

// ─── DISEASE INFO MODAL ───────────────────────────────────────────────────────
function openDiseaseModal(conditionId) {
  const overlay = document.getElementById('disease-modal-overlay');
  if (!overlay) return;
  // Pull icon from DISEASE_INFO if available
  const info = (typeof getDiseaseInfo === 'function') ? getDiseaseInfo(conditionId) : { icon: '🏥' };
  const iconEl = document.getElementById('modal-icon');
  if (iconEl) iconEl.textContent = info.icon || '🏥';
  document.getElementById('modal-title').textContent       = getTranslation(`conditions.${conditionId}`) || conditionId;
  document.getElementById('modal-description').textContent = getTranslation(`diseaseDesc.${conditionId}`) || getTranslation('diseaseDesc.default') || '';
  document.getElementById('modal-causes').textContent      = getTranslation(`diseaseCauses.${conditionId}`) || getTranslation('diseaseCauses.default') || '';
  document.getElementById('modal-homecare').textContent    = getTranslation(`diseaseHomeCare.${conditionId}`) || getTranslation('diseaseHomeCare.default') || '';
  document.getElementById('modal-doctor').textContent      = getTranslation(`diseaseDoctor.${conditionId}`) || getTranslation('diseaseDoctor.default') || '';
  overlay.style.display = 'flex';
  document.body.style.overflow = 'hidden';
}

function closeDiseaseModal() {
  const overlay = document.getElementById('disease-modal-overlay');
  if (overlay) overlay.style.display = 'none';
  document.body.style.overflow = '';
}

// ─── LOADING ──────────────────────────────────────────────────────────────────
function showLoading(show) {
  const el = document.getElementById('loading-overlay');
  if (!el) return;
  el.classList.toggle('active', show);
  if (show) {
    document.querySelectorAll('.progress-step').forEach(s => { s.classList.remove('active', 'done'); });
    const bar = document.getElementById('progress-bar-fill');
    if (bar) bar.style.width = '0%';
  }
}

// ─── FORM RESET ───────────────────────────────────────────────────────────────
function resetForm() {
  document.getElementById('age-input')   && (document.getElementById('age-input').value = '');
  document.getElementById('describe-input') && (document.getElementById('describe-input').value = '');
  document.getElementById('medical-history-input') && (document.getElementById('medical-history-input').value = '');
  document.getElementById('medications-input') && (document.getElementById('medications-input').value = '');
  document.getElementById('temperature-input') && (document.getElementById('temperature-input').value = '');
  document.getElementById('blood-pressure-input') && (document.getElementById('blood-pressure-input').value = '');
  document.getElementById('pulse-input') && (document.getElementById('pulse-input').value = '');
  document.getElementById('symptom-search') && (document.getElementById('symptom-search').value = '');
  document.getElementById('symptom-duration') && (document.getElementById('symptom-duration').value = '');
  document.getElementById('symptom-frequency') && (document.getElementById('symptom-frequency').value = '');
  document.querySelectorAll('input[name="gender"]').forEach(r => r.checked = false);
  document.querySelectorAll('.symptom-checkbox').forEach(cb => {
    cb.checked = false;
    const ico = cb.parentElement?.querySelector('.symptom-check-icon');
    if (ico) ico.textContent = '○';
  });
  selectedSeverity = {};
  updateSymptomCount();
  updateSymptomsDetailsVisibility();
  updateEmergencyAlert();
  // Reset category tabs
  document.querySelectorAll('.cat-tab').forEach(t => { t.classList.remove('active'); t.setAttribute('aria-selected','false'); });
  document.querySelector('.cat-tab[data-cat="all"]')?.classList.add('active');
  showToast('Form reset ✓');
}

// ─── DOWNLOAD RESULTS ─────────────────────────────────────────────────────────
function downloadResults() {
  if (!currentResults) return;
  const { symptoms, conditions, age, gender } = currentResults;
  const symLabels  = (symptoms || []).map(k => getTranslation(`symptoms.${k}`) || k);
  const condLabels = (conditions || []).map(c => `${getTranslation(`conditions.${c.id}`) || c.id} (${c.confidence}%)`);
  const top        = conditions?.[0] || {};
  const advKey     = top.adviceKey || 'default';
  const lines = [
    '='.repeat(50),
    'AI SYMPTOM CHECKER — EDUCATIONAL REPORT',
    '='.repeat(50),
    '',
    `Date:    ${new Date().toLocaleString()}`,
    `Age:     ${age}`,
    `Gender:  ${gender}`,
    '',
    'SYMPTOMS REPORTED:',
    symLabels.map(s => `  • ${s}`).join('\n'),
    '',
    'POSSIBLE CONDITIONS:',
    condLabels.map(c => `  • ${c}`).join('\n'),
    '',
    'HOME CARE:',
    `  ${getTranslation(`advice.${advKey}.home`) || getTranslation('advice.default.home') || ''}`,
    '',
    'DOCTOR VISIT:',
    `  ${getTranslation(`advice.${advKey}.doctor`) || getTranslation('advice.default.doctor') || ''}`,
    '',
    'EMERGENCY SIGNS:',
    `  ${getTranslation(`advice.${advKey}.emergency`) || getTranslation('advice.default.emergency') || ''}`,
    '',
    '='.repeat(50),
    'DISCLAIMER: This report is for EDUCATIONAL PURPOSES ONLY.',
    'It does NOT constitute medical advice or diagnosis.',
    'Please consult a qualified healthcare professional.',
    '='.repeat(50),
  ];
  const blob = new Blob([lines.join('\n')], { type: 'text/plain' });
  const a    = document.createElement('a');
  a.href     = URL.createObjectURL(blob);
  a.download = `symptom-check-${Date.now()}.txt`;
  a.click();
  URL.revokeObjectURL(a.href);
}

// ─── TOAST ────────────────────────────────────────────────────────────────────
function showToast(message, duration = 3000) {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), duration);
}

// ─── UTILITIES ────────────────────────────────────────────────────────────────
const delay = ms => new Promise(res => setTimeout(res, ms));

// ─── AI ASSISTANT ─────────────────────────────────────────────────────────────
function setupAIAssistant() {
  const toggle  = document.getElementById('ai-chat-toggle');
  const window_ = document.getElementById('ai-chat-window');
  const close   = document.getElementById('ai-chat-close');
  const send    = document.getElementById('ai-chat-send');
  const input   = document.getElementById('ai-chat-input');
  const qrBtns  = document.querySelectorAll('.quick-reply-btn');

  toggle?.addEventListener('click', () => {
    const isOpen = window_?.classList.contains('open');
    window_?.classList.toggle('open', !isOpen);
    window_.setAttribute('aria-hidden', isOpen ? 'true' : 'false');
    toggle.setAttribute('aria-expanded', isOpen ? 'false' : 'true');
  });
  close?.addEventListener('click', () => {
    window_?.classList.remove('open');
    toggle?.setAttribute('aria-expanded','false');
  });
  send?.addEventListener('click', sendChat);
  input?.addEventListener('keydown', e => { if (e.key === 'Enter') sendChat(); });
  qrBtns.forEach(btn => btn.addEventListener('click', () => {
    const q = btn.dataset.question;
    addChatMessage(btn.textContent, 'user-msg');
    setTimeout(() => addChatMessage(getAIResponse(q), ''), 600);
  }));
}

function sendChat() {
  const input = document.getElementById('ai-chat-input');
  const text  = input?.value.trim();
  if (!text) return;
  addChatMessage(text, 'user-msg');
  input.value = '';
  const typingEl = addChatMessage(getTranslation('aiTyping') || 'Typing...', 'ai-typing');
  setTimeout(() => {
    typingEl.remove();
    addChatMessage(getAIResponse(text), '');
  }, 700);
}

function addChatMessage(text, cls) {
  const messages = document.getElementById('ai-chat-messages');
  if (!messages) return;
  const div = document.createElement('div');
  div.className = `ai-message ${cls}`;
  div.textContent = text;
  messages.appendChild(div);
  messages.scrollTop = messages.scrollHeight;
  return div;
}

function getAIResponse(input) {
  const q = input.toLowerCase();
  if (q.includes('symptom') || q === 'symptom')  return getTranslation('aiSymptomInfo') || '';
  if (q.includes('condition'))                    return getTranslation('aiConditionInfo') || '';
  if (q.includes('medicine') || q.includes('drug')) return getTranslation('aiMedicineInfo') || '';
  if (q.includes('guide') || q.includes('how'))  return getTranslation('aiGuideInfo') || '';
  if (q.includes('fever'))   return 'Fever is often a sign of infection. Common causes include flu, COVID, dengue, or typhoid. Use paracetamol for relief and see a doctor if it exceeds 39°C or lasts more than 3 days.';
  if (q.includes('cough'))   return 'Cough can be from cold, flu, COVID, allergies, or pneumonia. Honey-lemon tea, steam inhalation, and OTC cough syrup can help. See a doctor if it persists over 2 weeks.';
  if (q.includes('headache'))return 'Headaches can be from stress, dehydration, migraine, or infections. Rest in a dark room, drink water, and take paracetamol. Seek care if it is sudden and severe.';
  return getTranslation('aiError') || 'Ask about symptoms, conditions, or medicines.';
}

// ─── EVENT LISTENERS ──────────────────────────────────────────────────────────
function setupEventListeners() {
  // Navigation
  document.getElementById('start-btn')?.addEventListener('click',     () => showScreen('form-screen'));
  document.getElementById('check-btn')?.addEventListener('click',     performAnalysis);
  document.getElementById('reset-btn')?.addEventListener('click',     resetForm);
  document.getElementById('again-btn')?.addEventListener('click',     () => { showScreen('form-screen'); });
  document.getElementById('back-home-btn')?.addEventListener('click', () => showScreen('home-screen'));
  document.getElementById('download-btn')?.addEventListener('click',  downloadResults);

  // Language toggle
  document.getElementById('lang-toggle')?.addEventListener('click', async () => {
    const next = currentLang === 'en' ? 'hi' : 'en';
    await loadTranslations(next);
    applyTranslations();
    renderHistoryList();
  });

  // Category + search
  setupCategoryTabs();
  setupSymptomSearch();

  // Disease modal close
  document.getElementById('modal-close-btn')?.addEventListener('click', closeDiseaseModal);
  document.getElementById('disease-modal-overlay')?.addEventListener('click', e => {
    if (e.target === e.currentTarget) closeDiseaseModal();
  });

  // Keyboard ESC closes modals
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      closeDiseaseModal();
      closeHistoryPanel();
    }
  });

  // Offline / online
  window.addEventListener('offline', () => showToast('⚠️ You are offline. App still works!'));
  window.addEventListener('online',  () => showToast('✅ Back online'));
}
