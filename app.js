// ===== 압축·공유 (CompressionStream 네이티브, 폴백 base64) =====
const SHARE_SCHEMA_VERSION = 1;

async function encodeShareState(payload) {
  const json = JSON.stringify(payload);
  // CompressionStream 지원 시 gzip 압축
  if ('CompressionStream' in window) {
    const cs = new CompressionStream('gzip');
    const buf = await new Response(new Blob([json]).stream().pipeThrough(cs)).arrayBuffer();
    return 'gz.' + arrayBufferToBase64Url(buf);
  }
  // 폴백: 그냥 base64
  return 'b64.' + btoa(unescape(encodeURIComponent(json)));
}

async function decodeShareState(hashStr) {
  if (!hashStr) return null;
  try {
    if (hashStr.startsWith('gz.')) {
      if (!('DecompressionStream' in window)) return null;
      const buf = base64UrlToArrayBuffer(hashStr.slice(3));
      const ds = new DecompressionStream('gzip');
      const text = await new Response(new Blob([buf]).stream().pipeThrough(ds)).text();
      return JSON.parse(text);
    }
    if (hashStr.startsWith('b64.')) {
      const text = decodeURIComponent(escape(atob(hashStr.slice(4))));
      return JSON.parse(text);
    }
  } catch (_) { return null; }
  return null;
}

function arrayBufferToBase64Url(buf) {
  let bin = '';
  const bytes = new Uint8Array(buf);
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function base64UrlToArrayBuffer(b64u) {
  const b64 = b64u.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((b64u.length + 3) % 4);
  const bin = atob(b64);
  const buf = new ArrayBuffer(bin.length);
  const bytes = new Uint8Array(buf);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return buf;
}

// ===== 상태 관리 =====
const STORAGE_KEYS = {
  selected:   'hc_selected_v2',      // { [id]: SelectedMeta } — v1에서 마이그레이션
  drugs:      'hc_drugs_v1',         // Set<externalDrugId>
  checks:     'hc_daily_checks_v1',
  checkDate:  'hc_check_date_v1',
  settings:   'hc_settings_v1',      // { notifyExpiry, notifyMiss, notifyPermission, fontSize }
  notifiedAt: 'hc_notified_v1'       // { [eventKey]: 'YYYY-MM-DD' }
};

const FONT_SIZES = ['normal', 'large', 'xlarge']; // 기본 / 크게 / 매우 크게
const FONT_SIZE_LABEL = { normal: '기본', large: '크게', xlarge: '매우 크게' };

const state = {
  selected: {},        // { id: { id, expiryDate, openedDate, opened } }
  drugs: new Set(),    // 외부 약물 id
  checks: new Set(),
  settings: { notifyExpiry: true, notifyMiss: false, notifyPermission: 'default', fontSize: 'normal' },
  notifiedAt: {},
  // 사진 분석 임시 상태
  photo: { file: null, previewUrl: null, mode: 'ingredient', lastParsed: null }
};

function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}

function loadState() {
  // selected (v1 -> v2 마이그레이션)
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.selected);
    if (raw) {
      state.selected = JSON.parse(raw);
    } else {
      const v1 = localStorage.getItem('hc_selected_supps_v1');
      if (v1) {
        JSON.parse(v1).forEach(id => {
          state.selected[id] = { id, expiryDate: null, openedDate: null, opened: false };
        });
        persistSelected();
      }
    }
  } catch(_) { state.selected = {}; }

  // drugs
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.drugs);
    state.drugs = new Set(raw ? JSON.parse(raw) : []);
  } catch(_) { state.drugs = new Set(); }

  // 체크: 날짜 바뀌면 초기화
  const savedDate = localStorage.getItem(STORAGE_KEYS.checkDate);
  const today = todayStr();
  if (savedDate !== today) {
    localStorage.setItem(STORAGE_KEYS.checkDate, today);
    localStorage.setItem(STORAGE_KEYS.checks, '[]');
    state.checks = new Set();
  } else {
    try {
      state.checks = new Set(JSON.parse(localStorage.getItem(STORAGE_KEYS.checks) || '[]'));
    } catch(_) { state.checks = new Set(); }
  }

  // 설정
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.settings);
    if (raw) Object.assign(state.settings, JSON.parse(raw));
  } catch(_) {}
  if ('Notification' in window) {
    state.settings.notifyPermission = Notification.permission;
  }

  // 알림 기록
  try {
    state.notifiedAt = JSON.parse(localStorage.getItem(STORAGE_KEYS.notifiedAt) || '{}');
  } catch(_) { state.notifiedAt = {}; }
}

function persistSelected() {
  localStorage.setItem(STORAGE_KEYS.selected, JSON.stringify(state.selected));
}
function persistDrugs() {
  localStorage.setItem(STORAGE_KEYS.drugs, JSON.stringify([...state.drugs]));
}
function persistChecks() {
  localStorage.setItem(STORAGE_KEYS.checks, JSON.stringify([...state.checks]));
  localStorage.setItem(STORAGE_KEYS.checkDate, todayStr());
}
function persistSettings() {
  localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(state.settings));
}
function persistNotified() {
  localStorage.setItem(STORAGE_KEYS.notifiedAt, JSON.stringify(state.notifiedAt));
}

// ===== 헬퍼 =====
function suppById(id) { return SUPPLEMENTS.find(s => s.id === id); }
function drugById(id) { return EXTERNAL_DRUGS.find(d => d.id === id); }
function selectedSupps() {
  return Object.values(state.selected).map(m => ({ ...suppById(m.id), _meta: m })).filter(x => x.id);
}
function selectedDrugs() { return [...state.drugs].map(drugById).filter(Boolean); }
function checkKey(slotId, suppId) { return `${slotId}::${suppId}`; }
function daysBetween(fromStr, toStr) {
  const a = new Date(fromStr); const b = new Date(toStr);
  return Math.round((a - b) / 86400000);
}
function formatToday() {
  const d = new Date();
  const days = ['일','월','화','수','목','금','토'];
  return `${d.getMonth()+1}월 ${d.getDate()}일 (${days[d.getDay()]})`;
}

// ===== 유통기한 계산 =====
function effectiveExpiry(meta) {
  if (!meta) return null;
  const label = meta.expiryDate ? new Date(meta.expiryDate) : null;
  let opened = null;
  if (meta.opened && meta.openedDate) {
    const base = suppById(meta.id);
    const days = (base && OPENED_SHELF_LIFE[base.id]) || OPENED_SHELF_LIFE._default;
    const d = new Date(meta.openedDate); d.setDate(d.getDate() + days);
    opened = d;
  }
  if (label && opened) return label < opened ? label : opened;
  return label || opened;
}
function expiryLevel(meta) {
  const eff = effectiveExpiry(meta);
  if (!eff) return null;
  const today = new Date(todayStr());
  const days = Math.round((eff - today) / 86400000);
  for (const level of EXPIRY_LEVELS) {
    if (days <= level.daysMax) return { ...level, daysLeft: days, date: eff };
  }
  return null;
}

// ===== 상호작용 계산 (하드코딩 DB) =====
function computeInteractions() {
  const suppIds = Object.keys(state.selected);
  const drugIds = [...state.drugs];
  const allIds = new Set([...suppIds, ...drugIds]);
  const hits = [];
  INTERACTIONS.forEach(rule => {
    if (allIds.has(rule.a) && allIds.has(rule.b)) {
      const nameA = suppById(rule.a)?.name || drugById(rule.a)?.name || rule.a;
      const nameB = suppById(rule.b)?.name || drugById(rule.b)?.name || rule.b;
      hits.push({ ...rule, nameA, nameB });
    }
  });
  return hits;
}

// ===== 렌더: 오늘 루틴 =====
function renderRoutine() {
  const container = document.getElementById('routine-view');
  const supps = selectedSupps();

  const expiryBanner = renderExpiryBanner(supps);
  const interactionBanner = renderInteractionBanner();
  const warningsHTML = renderWarnings(supps);

  const bySlot = {};
  SLOTS.forEach(s => bySlot[s.id] = []);
  supps.forEach(s => { if (bySlot[s.slot]) bySlot[s.slot].push(s); });

  const slotsHTML = SLOTS.map(slot => {
    const list = bySlot[slot.id];
    const itemsHTML = list.length === 0
      ? `<div class="empty-slot">이 시간대에 배치된 영양제가 없어요</div>`
      : list.map(s => renderSuppItem(slot.id, s)).join('');
    return `
      <div class="slot-card">
        <div class="slot-head">
          <div class="label"><span class="dot"></span>${slot.label}</div>
          <div class="time-hint">${slot.timeHint}</div>
        </div>
        <div class="diet-tips">
          <div class="heading">권장 식단 포인트</div>
          <ul>${slot.dietTips.map(t => `<li>${t}</li>`).join('')}</ul>
        </div>
        <div class="supp-list">${itemsHTML}</div>
      </div>
    `;
  }).join('');

  container.innerHTML = `
    ${expiryBanner}
    ${interactionBanner}
    ${warningsHTML}
    ${slotsHTML}
  `;

  container.querySelectorAll('.supp-item').forEach(el => {
    el.addEventListener('click', (ev) => {
      if (ev.target.closest('.expiry-badge')) return;
      if (el.classList.contains('expired')) {
        alert('만료된 영양제입니다. 복용을 중단하고 교체를 권장합니다.');
        return;
      }
      const key = el.dataset.key;
      if (state.checks.has(key)) state.checks.delete(key);
      else state.checks.add(key);
      persistChecks();
      renderRoutine();
      renderProgress();
    });
  });
}

function renderSuppItem(slotId, s) {
  const key = checkKey(slotId, s.id);
  const done = state.checks.has(key);
  const lvl = expiryLevel(s._meta);
  const expired = lvl && lvl.id === 'expired';

  const tags = [];
  if (s.tags.includes('fat-soluble')) tags.push('<span class="tag fat">지용성</span>');
  if (s.tags.includes('caffeine'))    tags.push('<span class="tag caf">카페인</span>');
  if (s.tags.includes('herbal'))      tags.push('<span class="tag herb">한방/생약</span>');
  if (s.tags.includes('before-meal')) tags.push('<span class="tag before">식전</span>');
  if (s.tags.includes('sleep'))       tags.push('<span class="tag sleep">수면</span>');

  const expiryBadge = lvl && lvl.id !== 'fresh'
    ? `<span class="expiry-badge ${lvl.severity}">${lvl.label}${
        Number.isFinite(lvl.daysLeft) && lvl.daysLeft > 0 ? ` · D-${lvl.daysLeft}` :
        lvl.daysLeft === 0 ? '' : ` · ${Math.abs(lvl.daysLeft)}일 경과`
      }</span>` : '';

  return `
    <div class="supp-item ${done ? 'done' : ''} ${expired ? 'expired' : ''}" data-key="${key}">
      <div class="checkbox"></div>
      <div class="supp-body">
        <div class="name">${s.name}</div>
        <div class="meta">${s.category} · ${s.dose}</div>
        ${s.note ? `<div class="note">${s.note}</div>` : ''}
        <div class="tag-row">${tags.join('')}${expiryBadge}</div>
      </div>
    </div>
  `;
}

// ===== 배너: 유통기한 긴급 =====
function renderExpiryBanner(supps) {
  const urgent = supps
    .map(s => ({ s, lvl: expiryLevel(s._meta) }))
    .filter(x => x.lvl && ['expired','today','imminent'].includes(x.lvl.id));
  if (!urgent.length) return '';

  const sev = urgent.some(u => u.lvl.severity === 'danger') ? 'danger' : 'warn';
  const items = urgent.slice(0, 3).map(u =>
    `<li><b>${u.s.name}</b> — ${u.lvl.label}${
      u.lvl.daysLeft > 0 ? ` (D-${u.lvl.daysLeft})` :
      u.lvl.daysLeft === 0 ? '' : ` (${Math.abs(u.lvl.daysLeft)}일 경과)`
    }</li>`
  ).join('');
  const more = urgent.length > 3 ? `<li>외 ${urgent.length-3}건</li>` : '';

  return `
    <div class="urgent-banner ${sev}">
      <div class="urgent-icon">${sev === 'danger' ? '⚠️' : '⏰'}</div>
      <div class="urgent-body">
        <div class="urgent-title">유통기한 ${sev === 'danger' ? '초과·오늘 만료' : '임박'} ${urgent.length}건</div>
        <ul>${items}${more}</ul>
      </div>
    </div>
  `;
}

// ===== 배너: 상호작용 (하드코딩 DB) =====
function renderInteractionBanner() {
  const hits = computeInteractions();
  if (!hits.length) return '';
  const sev = hits.some(h => h.severity === 'danger') ? 'danger'
            : hits.some(h => h.severity === 'warn') ? 'warn' : 'info';
  const items = hits.slice(0, 5).map(h => `
    <li>
      <b>${h.nameA}</b> × <b>${h.nameB}</b>
      <span class="sev ${h.severity}">${h.severity}</span>
      <div class="reason">${h.reason}</div>
      <div class="advice">→ ${h.advice}</div>
    </li>
  `).join('');
  return `
    <div class="interaction-banner ${sev}">
      <div class="urgent-icon">🧪</div>
      <div class="urgent-body">
        <div class="urgent-title">상호작용·주의 ${hits.length}건</div>
        <ul>${items}</ul>
        <div class="disclaim-inline">※ 참고용. 처방약 복용 중이면 반드시 의사·약사와 상담.</div>
      </div>
    </div>
  `;
}

// ===== 기존 경고(중복·카페인) =====
function computeWarnings(supps) {
  const warnings = [];
  const familyCount = {};
  supps.forEach(s => (s.family || []).forEach(f => { familyCount[f] = (familyCount[f] || 0) + 1; }));
  const friendlyName = {
    'vit-d': '비타민 D', 'vit-b': '비타민 B', 'vit-c': '비타민 C',
    'blood-sugar': '혈당 관리', 'body-fat': '체지방', 'liver': '간 보호',
    'omega3': '오메가-3', 'lutein': '루테인', 'zinc': '아연', 'selenium': '셀렌',
    'magnesium': '마그네슘', 'coq10': '코엔자임Q10', 'ginseng': '인삼류',
    'caffeine': '카페인', 'probiotic': '유산균', 'collagen': '콜라겐',
    'antioxidant': '항산화', 'fiber': '식이섬유'
  };
  Object.entries(familyCount).forEach(([f, cnt]) => {
    if (cnt >= 2) warnings.push({
      type: 'warn', label: '성분 중복 가능',
      message: `동일 계열(${friendlyName[f] || f}) 성분이 ${cnt}개 선택되어 있어요. 라벨 상한량 합산 확인 필요.`
    });
  });

  const caffeineLate = supps.filter(s => s.tags.includes('caffeine') &&
    (s.slot === 'afternoon_snack' || s.slot === 'evening_after'));
  if (caffeineLate.length) warnings.push({
    type: 'warn', label: '카페인 늦은 시간 주의',
    message: `${caffeineLate.map(s=>s.name).join(', ')} 은(는) 카페인 함유. 수면에 영향 가능.`
  });

  const liverCount = supps.filter(s => s.tags.includes('liver')).length;
  if (liverCount >= 2) warnings.push({
    type: 'info', label: '간 대사 성분 다수',
    message: '간 대사·보호 성분이 여러 개 선택되어 있어요. 복용 중인 약과의 상호작용 전문가 확인.'
  });

  const herbalCount = supps.filter(s => s.tags.includes('herbal')).length;
  if (herbalCount >= 1) warnings.push({
    type: 'info', label: '한방/생약 원료 복용 팁',
    message: '한방·생약 원료는 식후 미지근한 물과 함께, 라벨의 1일 권장량 준수.'
  });
  return warnings;
}
function renderWarnings(supps) {
  const warnings = computeWarnings(supps);
  if (!warnings.length) return '';
  return `<div class="warnings">${
    warnings.map(w => `
      <div class="warning-card ${w.type}">
        <div class="icon">${w.type === 'warn' ? '⚠️' : 'ℹ️'}</div>
        <div class="text"><span class="label">${w.label}</span>${w.message}</div>
      </div>
    `).join('')
  }</div>`;
}

// ===== 진행률 =====
function renderProgress() {
  const supps = selectedSupps().filter(s => {
    const lvl = expiryLevel(s._meta);
    return !(lvl && lvl.id === 'expired');
  });
  const total = supps.length;
  const done = supps.filter(s => state.checks.has(checkKey(s.slot, s.id))).length;
  const pct = total === 0 ? 0 : Math.round((done / total) * 100);
  const circumference = 2 * Math.PI * 22;
  const offset = circumference * (1 - pct / 100);
  const fill = document.getElementById('progress-fill');
  fill.setAttribute('stroke-dasharray', circumference);
  fill.setAttribute('stroke-dashoffset', offset);
  document.getElementById('progress-label').textContent = `${pct}%`;
  document.getElementById('progress-sub').textContent =
    total === 0 ? '설정 탭에서 영양제를 선택해 주세요' : `오늘 ${done} / ${total} 복용 완료`;
}

// ===== 렌더: 설정 (영양제 + 외부 약물) =====
function renderSettings() {
  const container = document.getElementById('settings-view');

  const presetsHTML = PRESETS.map(p => `
    <button class="preset-card" data-preset="${p.id}">
      <div class="pname">${p.name}</div>
      <div class="pdesc">${p.description}</div>
    </button>
  `).join('');

  const byCat = {};
  SUPPLEMENTS.forEach(s => { (byCat[s.category] ||= []).push(s); });
  const pickerHTML = Object.entries(byCat).map(([cat, list]) => `
    <div class="category-group">
      <div class="cg-title">${cat}</div>
      <div class="supp-picker">
        ${list.map(s => renderPickerRow(s)).join('')}
      </div>
    </div>
  `).join('');

  const drugsHTML = `
    <div class="category-group">
      <div class="cg-title">복용 중인 약 (상호작용 체크 대상)</div>
      <div class="supp-picker">
        ${EXTERNAL_DRUGS.map(d => `
          <div class="picker-row drug ${state.drugs.has(d.id) ? 'on' : ''}" data-drug="${d.id}">
            <div class="pinfo">
              <div class="pname">${d.name}</div>
              <div class="pcat">선택 시 영양제와의 상호작용 자동 체크</div>
            </div>
            <div class="toggle"></div>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  const notifHTML = renderNotificationSettings();

  container.innerHTML = `
    <div class="section-title">사진으로 성분 분석</div>
    <button class="btn btn-primary photo-launch">📷 영양제·약 사진 분석하기</button>

    <div class="section-title">공유 · 백업</div>
    <div class="actions-row">
      <button class="btn btn-secondary" id="btn-share-link">🔗 공유 링크 생성</button>
      <button class="btn btn-secondary" id="btn-backup-json">💾 JSON 백업</button>
    </div>
    <input type="file" id="in-restore" accept="application/json" style="display:none" />
    <button class="btn btn-secondary" id="btn-restore-json" style="width:100%;margin-top:6px">📥 백업 파일 복원</button>

    <div class="section-title">프리셋 루틴</div>
    <div class="preset-grid">${presetsHTML}</div>

    <div class="actions-row">
      <button class="btn btn-secondary" id="btn-clear-all">전체 해제</button>
    </div>

    <div class="section-title">영양제 선택</div>
    ${pickerHTML}

    ${drugsHTML}

    <div class="section-title">알림 설정</div>
    ${notifHTML}
  `;

  container.querySelector('.photo-launch').addEventListener('click', openPhotoModal);
  container.querySelector('#btn-share-link').addEventListener('click', openShareModal);
  container.querySelector('#btn-backup-json').addEventListener('click', downloadBackup);
  container.querySelector('#btn-restore-json').addEventListener('click', () => {
    container.querySelector('#in-restore').click();
  });
  container.querySelector('#in-restore').addEventListener('change', restoreFromFile);

  container.querySelectorAll('[data-preset]').forEach(btn => {
    btn.addEventListener('click', () => {
      const preset = PRESETS.find(p => p.id === btn.dataset.preset);
      preset?.supplementIds.forEach(id => {
        if (!state.selected[id]) state.selected[id] = { id, expiryDate: null, openedDate: null, opened: false };
      });
      persistSelected();
      renderAll();
    });
  });

  container.querySelectorAll('[data-supp]').forEach(row => {
    row.addEventListener('click', (ev) => {
      if (ev.target.closest('.expiry-btn')) return;
      const id = row.dataset.supp;
      if (state.selected[id]) delete state.selected[id];
      else state.selected[id] = { id, expiryDate: null, openedDate: null, opened: false };
      persistSelected();
      renderAll();
    });
  });

  container.querySelectorAll('.expiry-btn').forEach(btn => {
    btn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      openExpiryModal(btn.dataset.supp);
    });
  });

  container.querySelectorAll('[data-drug]').forEach(row => {
    row.addEventListener('click', () => {
      const id = row.dataset.drug;
      if (state.drugs.has(id)) state.drugs.delete(id);
      else state.drugs.add(id);
      persistDrugs();
      renderAll();
    });
  });

  document.getElementById('btn-clear-all').addEventListener('click', () => {
    if (!confirm('선택한 영양제를 모두 해제할까요? (복용 중인 약 목록은 유지)')) return;
    state.selected = {};
    persistSelected();
    renderAll();
  });

  // 알림 설정 바인딩
  document.getElementById('chk-notify-expiry')?.addEventListener('change', (e) => {
    state.settings.notifyExpiry = e.target.checked; persistSettings();
  });
  document.getElementById('chk-notify-miss')?.addEventListener('change', (e) => {
    state.settings.notifyMiss = e.target.checked; persistSettings();
  });
  document.getElementById('btn-notify-permission')?.addEventListener('click', requestNotifyPermission);
}

function renderPickerRow(s) {
  const meta = state.selected[s.id];
  const on = !!meta;
  const lvl = meta ? expiryLevel(meta) : null;
  const expiryLabel = meta
    ? (meta.expiryDate
        ? `유통기한 ${meta.expiryDate}${lvl && lvl.id !== 'fresh' ? ` · ${lvl.label}` : ''}`
        : '유통기한 미설정')
    : null;
  return `
    <div class="picker-row ${on ? 'on' : ''}" data-supp="${s.id}">
      <div class="pinfo">
        <div class="pname">${s.name}</div>
        <div class="pcat">${s.dose} · ${SLOTS.find(sl => sl.id === s.slot)?.label || ''}</div>
        ${on ? `<button class="expiry-btn ${lvl?.severity || ''}" data-supp="${s.id}">
          📅 ${expiryLabel}
        </button>` : ''}
      </div>
      <div class="toggle"></div>
    </div>
  `;
}

function renderNotificationSettings() {
  const perm = state.settings.notifyPermission;
  const permLabel = perm === 'granted' ? '✓ 허용됨'
                  : perm === 'denied'  ? '✕ 차단됨 (브라우저 설정에서 변경)'
                  : '미설정';
  return `
    <div class="info-block" style="margin-bottom:12px">
      <label style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
        <span>유통기한 임박·만료 알림</span>
        <input type="checkbox" id="chk-notify-expiry" ${state.settings.notifyExpiry ? 'checked' : ''} />
      </label>
      <label style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
        <span>복용 누락 알림 (옵션)</span>
        <input type="checkbox" id="chk-notify-miss" ${state.settings.notifyMiss ? 'checked' : ''} />
      </label>
      <div style="font-size:12px;color:var(--text-mute);margin-bottom:8px">
        브라우저 알림 권한: <b>${permLabel}</b>
      </div>
      ${perm !== 'granted' && perm !== 'denied' ? `
        <button class="btn btn-secondary" id="btn-notify-permission">🔔 브라우저 알림 허용</button>
      ` : ''}
      <div style="font-size:11px;color:var(--text-mute);margin-top:8px;line-height:1.5">
        ※ 서버 없는 구조라 백그라운드 푸시는 불가. 앱을 열 때마다 확인 후 알림을 띄웁니다.
      </div>
    </div>
  `;
}

async function requestNotifyPermission() {
  if (!('Notification' in window)) { alert('이 브라우저는 알림을 지원하지 않습니다.'); return; }
  const p = await Notification.requestPermission();
  state.settings.notifyPermission = p;
  persistSettings();
  renderSettings();
}

// ===== 유통기한 입력 모달 =====
function openExpiryModal(suppId) {
  const base = suppById(suppId);
  const meta = state.selected[suppId];
  if (!base || !meta) return;

  const openedDays = OPENED_SHELF_LIFE[base.id] || OPENED_SHELF_LIFE._default;

  const html = `
    <div class="modal-backdrop" id="modal-backdrop">
      <div class="modal">
        <div class="modal-head">
          <div class="modal-title">${base.name} — 유통기한</div>
          <button class="modal-close" aria-label="닫기">×</button>
        </div>
        <div class="modal-body">
          <label class="form-row">
            <span>라벨 표기 유통기한</span>
            <input type="date" id="in-expiry" value="${meta.expiryDate || ''}" />
          </label>
          <label class="form-row">
            <span>개봉 여부</span>
            <input type="checkbox" id="in-opened" ${meta.opened ? 'checked' : ''} />
          </label>
          <label class="form-row" id="row-opened-date" style="${meta.opened ? '' : 'display:none'}">
            <span>개봉일</span>
            <input type="date" id="in-opened-date" value="${meta.openedDate || ''}" />
          </label>
          <div class="hint">
            개봉 후 권장 소비기한 <b>${openedDays}일</b>. 라벨 유통기한보다 짧으면 그쪽이 적용됩니다.
          </div>
        </div>
        <div class="modal-foot">
          <button class="btn btn-secondary" id="btn-expiry-clear">초기화</button>
          <button class="btn btn-primary" id="btn-expiry-save">저장</button>
        </div>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML('beforeend', html);

  const close = () => document.getElementById('modal-backdrop')?.remove();
  document.querySelector('.modal-close').addEventListener('click', close);
  document.getElementById('modal-backdrop').addEventListener('click', (e) => {
    if (e.target.id === 'modal-backdrop') close();
  });
  document.getElementById('in-opened').addEventListener('change', (e) => {
    document.getElementById('row-opened-date').style.display = e.target.checked ? '' : 'none';
  });
  document.getElementById('btn-expiry-clear').addEventListener('click', () => {
    state.selected[suppId] = { id: suppId, expiryDate: null, openedDate: null, opened: false };
    persistSelected(); close(); renderAll();
  });
  document.getElementById('btn-expiry-save').addEventListener('click', () => {
    const exp = document.getElementById('in-expiry').value || null;
    const opened = document.getElementById('in-opened').checked;
    const od = document.getElementById('in-opened-date').value || null;
    state.selected[suppId] = { id: suppId, expiryDate: exp, opened, openedDate: opened ? od : null };
    persistSelected(); close(); renderAll();
  });
}

// ===== 사진 분석 (BYOK L1) =====
function openPhotoModal() {
  const current = Object.keys(state.selected).map(id => suppById(id)?.name).filter(Boolean)
    .concat([...state.drugs].map(id => drugById(id)?.name).filter(Boolean));

  const html = `
    <div class="modal-backdrop" id="modal-backdrop">
      <div class="modal large">
        <div class="modal-head">
          <div class="modal-title">사진으로 성분 분석 (BYOK)</div>
          <button class="modal-close" aria-label="닫기">×</button>
        </div>
        <div class="modal-body">
          <div class="step-title">1. 라벨 사진 선택</div>
          <input type="file" id="in-photo" accept="image/*" capture="environment" />
          <div id="photo-preview" class="photo-preview"></div>

          <div class="step-title">2. 분석 모드</div>
          <div class="mode-row">
            <label><input type="radio" name="mode" value="ingredient" checked /> 💊 성분 분석 (영양제·약 라벨)</label>
            <label><input type="radio" name="mode" value="interaction" /> 🧪 상호작용 체크 (현재 루틴과 비교)</label>
            <label><input type="radio" name="mode" value="temptation" /> 🍪 유혹 체크 (지금 먹고 싶은 음식)</label>
          </div>
          <div id="food-name-row" style="display:none;margin-top:8px">
            <label class="hint" for="in-food-name">음식 이름 (알면 입력 — 공공 영양 DB 참조에 사용, 선택)</label>
            <input type="text" id="in-food-name" placeholder="예: 오레오 / 신라면 / 스타벅스 라테" />
          </div>
          <div id="product-name-row" style="margin-top:8px">
            <label class="hint" for="in-product-name">제품명/성분 (알면 입력 — 공공 건강기능식품 DB 참조에 사용, 선택)</label>
            <input type="text" id="in-product-name" placeholder="예: 오메가3 1000 / 비타민 D3 2000 / 센트룸" />
          </div>

          <div class="step-title">3. AI 열기</div>
          <div class="hint" style="margin-bottom:8px">
            버튼을 누르면 프롬프트가 복사되고 AI 사이트가 새 탭으로 열립니다.
            새 탭에서 사진을 첨부하고 복사된 프롬프트를 붙여넣어 질문하세요.
          </div>
          <div class="actions-row">
            <button class="btn btn-primary" id="btn-open-gemini">🤖 Gemini로 열기</button>
            <button class="btn btn-secondary" id="btn-open-chatgpt">💬 ChatGPT로 열기</button>
          </div>

          <div class="step-title">4. AI 답변 붙여넣기</div>
          <textarea id="in-ai-response" rows="7" placeholder='AI가 응답한 JSON 전체를 붙여넣기 하세요'></textarea>
          <button class="btn btn-primary" id="btn-parse-response">결과 파싱</button>

          <div id="parse-result"></div>
        </div>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML('beforeend', html);

  state.photo = { file: null, previewUrl: null, mode: 'ingredient', lastParsed: null };
  const close = () => {
    if (state.photo.previewUrl) URL.revokeObjectURL(state.photo.previewUrl);
    state.photo = { file: null, previewUrl: null, mode: 'ingredient', lastParsed: null };
    document.getElementById('modal-backdrop')?.remove();
  };
  document.querySelector('.modal-close').addEventListener('click', close);
  document.getElementById('modal-backdrop').addEventListener('click', (e) => {
    if (e.target.id === 'modal-backdrop') close();
  });

  document.getElementById('in-photo').addEventListener('change', (e) => {
    const f = e.target.files[0]; if (!f) return;
    if (state.photo.previewUrl) URL.revokeObjectURL(state.photo.previewUrl);
    state.photo.file = f;
    state.photo.previewUrl = URL.createObjectURL(f);
    document.getElementById('photo-preview').innerHTML =
      `<img src="${state.photo.previewUrl}" alt="미리보기" />`;
  });
  const foodNameRow = document.getElementById('food-name-row');
  const productNameRow = document.getElementById('product-name-row');
  document.querySelectorAll('input[name=mode]').forEach(r => {
    r.addEventListener('change', (e) => {
      state.photo.mode = e.target.value;
      foodNameRow.style.display    = (e.target.value === 'temptation') ? 'block' : 'none';
      productNameRow.style.display = (e.target.value === 'ingredient') ? 'block' : 'none';
    });
  });

  const buildPrompt = () => {
    if (state.photo.mode === 'interaction') {
      return PROMPT_TEMPLATES.interaction(current.length ? current : ['(없음)']);
    }
    if (state.photo.mode === 'temptation') {
      const ctx = current.length
        ? `현재 복용 중: ${current.join(', ')}. 다이어트·건강 관리 중.`
        : '다이어트·건강 관리 중';
      const foodName = document.getElementById('in-food-name')?.value || '';
      const matches = (typeof findSimilarFoods === 'function') ? findSimilarFoods(foodName, 5) : [];
      const dbSnippet = (typeof foodDbSnippet === 'function') ? foodDbSnippet(matches) : '';
      return PROMPT_TEMPLATES.temptation(ctx, dbSnippet);
    }
    // ingredient 모드 — 영양제 DB RAG
    const productName = document.getElementById('in-product-name')?.value || '';
    const sMatches = (typeof findSimilarSupplements === 'function') ? findSimilarSupplements(productName, 5) : [];
    const sSnippet = (typeof supplementDbSnippet === 'function') ? supplementDbSnippet(sMatches) : '';
    return PROMPT_TEMPLATES.ingredient(sSnippet);
  };

  const copyAndOpen = async (url) => {
    const prompt = buildPrompt();
    try { await navigator.clipboard.writeText(prompt); } catch(_) {}
    alert('프롬프트가 복사되었습니다. 새 탭에서 사진 첨부 후 붙여넣기 하세요.');
    window.open(url, '_blank', 'noopener');
  };
  document.getElementById('btn-open-gemini').addEventListener('click', () => copyAndOpen('https://gemini.google.com/app'));
  document.getElementById('btn-open-chatgpt').addEventListener('click', () => copyAndOpen('https://chatgpt.com/'));

  document.getElementById('btn-parse-response').addEventListener('click', () => {
    const raw = document.getElementById('in-ai-response').value.trim();
    if (!raw) { alert('답변을 붙여넣어 주세요.'); return; }
    const parsed = tryParseJson(raw);
    const resultEl = document.getElementById('parse-result');
    if (!parsed) {
      resultEl.innerHTML = `<div class="warning-card warn"><div class="icon">⚠️</div><div class="text">
        <span class="label">파싱 실패</span>JSON 블록만 복사해서 다시 시도해 주세요.</div></div>`;
      return;
    }
    state.photo.lastParsed = parsed;
    resultEl.innerHTML = renderParsedResult(parsed);
    resultEl.querySelectorAll('[data-add-supp]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.addSupp;
        const expiry = btn.dataset.expiry || null;
        if (!state.selected[id]) state.selected[id] = { id, expiryDate: expiry, openedDate: null, opened: false };
        else if (expiry && !state.selected[id].expiryDate) state.selected[id].expiryDate = expiry;
        persistSelected(); renderAll();
        btn.textContent = '✓ 추가됨'; btn.disabled = true;
      });
    });
  });
}

function tryParseJson(raw) {
  try { return JSON.parse(raw); } catch(_) {}
  const m = raw.match(/\{[\s\S]*\}/);
  if (m) { try { return JSON.parse(m[0]); } catch(_) {} }
  return null;
}

function renderParsedResult(parsed) {
  // 유혹 체크 모드
  if (parsed.verdict && parsed.one_liner) {
    const v = parsed.verdict;
    const emoji = parsed.verdict_emoji || (v==='go'?'🟢':v==='caution'?'🟡':'🔴');
    const verdictLabel = v==='go' ? '안심하고 드세요' : v==='caution' ? '적당히 드세요' : '오늘은 참아볼까요?';
    const n = parsed.nutrition_guess || {};
    const alts = (parsed.alternatives || []).map(a => `<li>${a}</li>`).join('');
    return `
      <div class="verdict-wrap verdict-${v}">
        <div class="verdict-emoji">${emoji}</div>
        <div class="verdict-label">${verdictLabel}</div>
        <div class="verdict-food">${parsed.food_name || '음식'}</div>
        <div class="verdict-oneliner">"${parsed.one_liner}"</div>
        ${parsed.fun_fact ? `<div class="verdict-fact">💡 ${parsed.fun_fact}</div>` : ''}

        <div class="verdict-nutrition">
          ${n.kcal != null ? `<div class="nutr-item"><div class="nutr-val">${n.kcal}</div><div class="nutr-lbl">kcal</div></div>` : ''}
          ${n.sugar_g != null ? `<div class="nutr-item"><div class="nutr-val">${n.sugar_g}g</div><div class="nutr-lbl">당</div></div>` : ''}
          ${n.sodium_mg != null ? `<div class="nutr-item"><div class="nutr-val">${n.sodium_mg}mg</div><div class="nutr-lbl">나트륨</div></div>` : ''}
        </div>
        ${n.note ? `<div class="verdict-note">${n.note}</div>` : ''}

        ${parsed.if_you_eat ? `
          <div class="verdict-section">
            <div class="verdict-section-title">😏 먹으면 어떻게 될까요</div>
            <div class="verdict-section-body">${parsed.if_you_eat}</div>
          </div>` : ''}

        ${parsed.portion_advice ? `
          <div class="verdict-section">
            <div class="verdict-section-title">👉 적정량</div>
            <div class="verdict-section-body"><b>${parsed.portion_advice}</b></div>
          </div>` : ''}

        ${alts ? `
          <div class="verdict-section">
            <div class="verdict-section-title">🥗 대안 추천</div>
            <ul class="verdict-alts">${alts}</ul>
          </div>` : ''}

        <div class="disclaim-inline">※ 재미·참고용. 영양 정보는 추정치이며 실제 라벨을 확인하세요.</div>
      </div>
    `;
  }

  // 성분 분석 모드
  if (parsed.products && Array.isArray(parsed.products)) {
    const prods = parsed.products.map(p => {
      const ings = (p.ingredients || []).map(i =>
        `<li>${i.name} <span class="ing-amt">${i.amount || ''}</span> <span class="conf ${i.confidence}">${i.confidence}</span></li>`
      ).join('');
      const matchedId = fuzzyMatchSupplementId(p);
      const addBtn = matchedId
        ? `<button class="btn btn-primary" data-add-supp="${matchedId}" ${p.expiry_date_detected ? `data-expiry="${p.expiry_date_detected}"`:''}>내 루틴에 추가</button>`
        : `<div class="hint">카탈로그에 없는 성분입니다. 설정에서 수동 선택해 주세요.</div>`;
      return `
        <div class="parsed-card">
          <div class="parsed-name">${p.name || '이름 없음'}</div>
          <div class="parsed-cat">${p.category || '불명'}</div>
          <ul class="parsed-ings">${ings}</ul>
          ${p.recommended_dose ? `<div class="parsed-dose">권장: ${p.recommended_dose}</div>` : ''}
          ${p.expiry_date_detected ? `<div class="parsed-exp">📅 유통기한: ${p.expiry_date_detected}</div>` : ''}
          ${p.warnings_from_label?.length ? `<div class="parsed-warn">라벨 주의: ${p.warnings_from_label.join(', ')}</div>` : ''}
          ${addBtn}
        </div>
      `;
    }).join('');
    return `
      <div class="parsed-wrap">
        <div class="parsed-title">분석 결과</div>
        ${prods}
        <div class="disclaim-inline">※ AI 결과는 참고용. 정확한 정보는 제품 라벨과 약사 확인.</div>
      </div>
    `;
  }
  // 상호작용 모드
  if (parsed.interactions) {
    const items = (parsed.interactions || []).map(i => `
      <li>
        <b>${i.a}</b> × <b>${i.b}</b> <span class="sev ${i.severity}">${i.severity}</span>
        <div class="reason">${i.reason || ''}</div>
        <div class="advice">→ ${i.advice || ''}</div>
      </li>
    `).join('');
    return `
      <div class="parsed-wrap">
        <div class="parsed-title">상호작용 분석</div>
        <div>전체 위험도: <b>${parsed.overall_risk || '불명'}</b></div>
        <ul>${items || '<li>알려진 상호작용 없음</li>'}</ul>
        ${parsed.notes ? `<div class="parsed-dose">${parsed.notes}</div>` : ''}
        <div class="disclaim-inline">※ 참고용. 처방약 복용 중이면 반드시 전문가 상담.</div>
      </div>
    `;
  }
  return `<div class="hint">응답 형식을 인식하지 못했습니다.</div>`;
}

function fuzzyMatchSupplementId(product) {
  const name = (product.name || '').toLowerCase();
  const ings = (product.ingredients || []).map(i => (i.name || '').toLowerCase()).join(' ');
  const hay = name + ' ' + ings;
  const dict = [
    ['omega3', ['오메가','omega','epa','dha']],
    ['vitd_drops', ['비타민 d 드롭','vitamin d drop','d 드롭']],
    ['vitd_cap', ['비타민 d','vitamin d']],
    ['lutein', ['루테인','lutein']],
    ['milkthistle', ['밀크씨슬','실리마린','milk thistle','silymarin']],
    ['magnesium', ['마그네슘','magnesium']],
    ['zinc', ['아연','zinc']],
    ['selenium', ['셀렌','셀레늄','selenium']],
    ['vitc', ['비타민 c','vitamin c']],
    ['vitb', ['비타민 b','vitamin b','b 컴플렉스','b-complex']],
    ['coq10', ['코엔자임','coq10','유비퀴논']],
    ['probiotic', ['프로바이오틱스','유산균','probiotic','락토바실러스']],
    ['collagen', ['콜라겐','collagen']],
    ['redginseng', ['홍삼','ginseng','panax']],
    ['greentea', ['녹차','카테킨','green tea','catechin']],
    ['carnitine', ['카르니틴','carnitine']],
    ['garcinia', ['가르시니아','garcinia','hca']],
    ['ala', ['알파리포산','alpha lipoic','ala']],
    ['banaba', ['바나바']],
    ['inulin', ['이눌린','inulin','돼지감자']],
    ['udca', ['udca','우르소데옥시콜산']]
  ];
  for (const [id, keys] of dict) {
    if (keys.some(k => hay.includes(k))) return id;
  }
  return null;
}

// ===== 알림 체크 (앱 열 때) =====
function runNotificationChecks() {
  if (!state.settings.notifyExpiry) return;
  const today = todayStr();
  const perm = ('Notification' in window) ? Notification.permission : 'denied';

  selectedSupps().forEach(s => {
    const lvl = expiryLevel(s._meta);
    if (!lvl) return;
    const stages = { 'imminent': 'D-7', 'today': 'D-day', 'expired': 'expired' };
    if (!stages[lvl.id]) return;
    const eventKey = `expiry:${s.id}:${stages[lvl.id]}`;
    if (state.notifiedAt[eventKey] === today) return;

    state.notifiedAt[eventKey] = today;
    persistNotified();

    if (perm === 'granted') {
      try {
        new Notification(`${s.name} — ${lvl.label}`, {
          body: lvl.msg + ' · 복용 전 확인하세요.',
          tag: eventKey, requireInteraction: lvl.severity === 'danger'
        });
      } catch(_) {}
    }
  });
}

// ===== 탭 전환 =====
function switchTab(tabId) {
  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.dataset.tab === tabId));
  document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === `${tabId}-view`));
  window.scrollTo(0, 0);
}

// ===== 전체 재렌더 =====
function renderAll() {
  renderRoutine();
  renderSettings();
  renderProgress();
}

// ===== 공유 링크 (DB-Zero: URL hash 압축) =====
function buildSharePayload(mode = 'view') {
  const payload = {
    v: SHARE_SCHEMA_VERSION,
    mode,                                // 'view' | 'edit'
    selected: Object.values(state.selected).map(m => ({
      id: m.id,
      e: m.expiryDate || null,
      o: m.opened ? 1 : 0,
      od: m.openedDate || null
    })),
    drugs: [...state.drugs]
  };
  return payload;
}

async function generateShareLink(mode = 'view') {
  const payload = buildSharePayload(mode);
  const hash = await encodeShareState(payload);
  const base = location.origin + location.pathname;
  return base + '#data=' + hash;
}

async function openShareModal() {
  const html = `
    <div class="modal-backdrop" id="modal-backdrop">
      <div class="modal">
        <div class="modal-head">
          <div class="modal-title">공유 링크 생성</div>
          <button class="modal-close" aria-label="닫기">×</button>
        </div>
        <div class="modal-body">
          <div class="hint">서버 저장 없이, 링크 자체에 내 루틴이 담깁니다. 받은 사람이 링크를 열면 바로 복원돼요.</div>
          <div class="step-title">공유 모드</div>
          <div class="mode-row">
            <label><input type="radio" name="share-mode" value="view" checked /> 👁 열람 전용 (받은 사람은 보기만)</label>
            <label><input type="radio" name="share-mode" value="edit" /> ✏️ 편집 가능 (내 다른 기기에서 열기)</label>
          </div>
          <div class="step-title">링크</div>
          <textarea id="share-link" rows="4" readonly placeholder="링크 생성 중..."></textarea>
          <div id="share-info" class="hint"></div>
          <div class="actions-row">
            <button class="btn btn-secondary" id="btn-share-regen">모드 변경 적용</button>
            <button class="btn btn-primary" id="btn-share-copy">링크 복사</button>
          </div>
          <div class="hint" style="margin-top:10px">
            ※ 질환명·약물명이 포함될 수 있어요. 민감한 정보라면 신뢰하는 사람에게만 공유하세요.
          </div>
        </div>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML('beforeend', html);
  const close = () => document.getElementById('modal-backdrop')?.remove();
  document.querySelector('.modal-close').addEventListener('click', close);
  document.getElementById('modal-backdrop').addEventListener('click', (e) => {
    if (e.target.id === 'modal-backdrop') close();
  });

  const regen = async () => {
    const mode = document.querySelector('input[name=share-mode]:checked').value;
    const link = await generateShareLink(mode);
    const ta = document.getElementById('share-link');
    ta.value = link;
    const info = document.getElementById('share-info');
    const kb = (link.length / 1024).toFixed(1);
    info.textContent = `길이 ${link.length}자 (${kb} KB). ` +
      (link.length < 2000 ? '✓ 모든 플랫폼 호환'
       : link.length < 4000 ? '⚠ 일부 메신저에서 잘릴 수 있음. 아래 "링크 복사" 후 메모로 전송 권장.'
       : '⚠ 너무 긺. 영양제 수를 줄이거나, 백업(JSON) 사용 권장.');
  };
  await regen();
  document.getElementById('btn-share-regen').addEventListener('click', regen);
  document.getElementById('btn-share-copy').addEventListener('click', async () => {
    const link = document.getElementById('share-link').value;
    try { await navigator.clipboard.writeText(link); alert('링크가 복사되었습니다.'); }
    catch(_) {
      document.getElementById('share-link').select();
      alert('복사 실패. 직접 선택해서 복사해 주세요.');
    }
  });
}

function downloadBackup() {
  const payload = {
    v: SHARE_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    selected: Object.values(state.selected),
    drugs: [...state.drugs],
    settings: state.settings
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `pilly-backup-${todayStr()}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function restoreFromFile(ev) {
  const f = ev.target.files[0]; if (!f) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(reader.result);
      if (!confirm(`백업 파일 — 영양제 ${data.selected?.length || 0}개, 약 ${data.drugs?.length || 0}개\n내 기존 데이터를 덮어쓸까요?`)) return;
      state.selected = {};
      (data.selected || []).forEach(s => {
        if (!s.id) return;
        state.selected[s.id] = {
          id: s.id,
          expiryDate: s.expiryDate || null,
          opened: !!s.opened,
          openedDate: s.openedDate || null
        };
      });
      state.drugs = new Set(data.drugs || []);
      if (data.settings) Object.assign(state.settings, data.settings);
      persistSelected(); persistDrugs(); persistSettings();
      renderAll();
      alert('복원 완료.');
    } catch(_) { alert('파일을 읽을 수 없습니다.'); }
    ev.target.value = '';
  };
  reader.readAsText(f);
}

async function handleIncomingShareLink() {
  const hash = location.hash;
  if (!hash.startsWith('#data=')) return;
  const encoded = hash.slice('#data='.length);
  const payload = await decodeShareState(encoded);
  if (!payload || !payload.v) {
    alert('공유 링크를 읽을 수 없습니다. 링크가 손상되었거나 구버전일 수 있어요.');
    history.replaceState(null, '', location.pathname);
    return;
  }

  const hasExisting = Object.keys(state.selected).length > 0 || state.drugs.size > 0;
  const mode = payload.mode === 'edit' ? '편집 가능' : '열람 전용';
  const summary = `영양제 ${payload.selected?.length || 0}개 · 약 ${payload.drugs?.length || 0}개 (${mode})`;

  let choice;
  if (!hasExisting) {
    choice = confirm(`공유 링크를 받았어요.\n${summary}\n\n내 기기에 저장할까요?`) ? 'replace' : 'cancel';
  } else {
    const msg = `공유 링크 수신 — ${summary}\n\n내 기기엔 이미 데이터가 있어요.\n\n[확인] 받은 내용으로 덮어쓰기 (내 기존 데이터는 사라져요)\n[취소] 무시하고 내 기존 데이터 유지`;
    choice = confirm(msg) ? 'replace' : 'cancel';
  }

  if (choice === 'replace') {
    state.selected = {};
    (payload.selected || []).forEach(s => {
      state.selected[s.id] = {
        id: s.id, expiryDate: s.e || null,
        opened: !!s.o, openedDate: s.od || null
      };
    });
    state.drugs = new Set(payload.drugs || []);
    persistSelected(); persistDrugs();
    renderAll();
    alert('공유 링크의 루틴이 적용되었습니다.');
  }
  history.replaceState(null, '', location.pathname);
}

// ===== 초기화 =====
function init() {
  loadState();
  document.getElementById('today-date').textContent = formatToday();

  renderAll();
  runNotificationChecks();
  handleIncomingShareLink();

  document.querySelectorAll('.tab').forEach(t => {
    t.addEventListener('click', () => switchTab(t.dataset.tab));
  });
  document.getElementById('btn-reset-checks').addEventListener('click', () => {
    if (!confirm('오늘 체크를 모두 초기화할까요?')) return;
    state.checks.clear(); persistChecks(); renderRoutine(); renderProgress();
  });

  applyFontSize();
  document.getElementById('btn-font-toggle').addEventListener('click', cycleFontSize);
}

function applyFontSize() {
  document.documentElement.dataset.fontSize = state.settings.fontSize || 'normal';
}
function cycleFontSize() {
  const cur = state.settings.fontSize || 'normal';
  const next = FONT_SIZES[(FONT_SIZES.indexOf(cur) + 1) % FONT_SIZES.length];
  state.settings.fontSize = next;
  persistSettings();
  applyFontSize();
  // 가벼운 피드백
  const btn = document.getElementById('btn-font-toggle');
  btn.setAttribute('title', `글씨 크기: ${FONT_SIZE_LABEL[next]}`);
}

document.addEventListener('DOMContentLoaded', init);
