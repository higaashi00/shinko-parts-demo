(() => {
  'use strict';

  const STORAGE_KEY = 'shinko_parts_app_state_v1';
  const STAFF_LIST = ['佐藤', '田中', '鈴木', '高橋', '伊藤'];
  const ZONE_LABELS = {
    A: 'A: 締結・金具類',
    B: 'B: 軸受・駆動部品',
    C: 'C: 電装・センサー類',
    D: 'D: 樹脂・ゴム・シール類',
    E: 'E: 配管・空圧・油圧部品',
  };
  const ROW_STORAGE_MAP = {
    '1': '重量物・下段',
    '2': '標準',
    '3': '軽量',
    '4': '軽量小物・上段',
  };

  const DEFAULT_PARTS = [
    { code: 'SK-A001', name: '六角ボルト M6×20 (SUS)', category: 'A: 締結・金具類', location: 'A-01-1', stock: 120, reorderPoint: 50, storageType: '重量物・下段', note: 'SUS304 100本箱管理' },
    { code: 'SK-A002', name: '六角ナット M6 (SUS)', category: 'A: 締結・金具類', location: 'A-01-2', stock: 35, reorderPoint: 60, storageType: '標準', note: '六角ボルトM6とセット使用' },
    { code: 'SK-A003', name: '平ワッシャー M8 (ユニクロ)', category: 'A: 締結・金具類', location: 'A-02-4', stock: 240, reorderPoint: 100, storageType: '軽量小物・上段', note: '袋詰め保管' },
    { code: 'SK-A004', name: 'L字アングルブラケット 50mm', category: 'A: 締結・金具類', location: 'A-03-1', stock: 18, reorderPoint: 20, storageType: '重量物・下段', note: '板厚3.2mm スチール' },
    { code: 'SK-B001', name: '深溝玉軸受 6204ZZ', category: 'B: 軸受・駆動部品', location: 'B-01-1', stock: 8, reorderPoint: 10, storageType: '重量物・下段', note: 'モーター軸受標準品' },
    { code: 'SK-B002', name: 'Vベルト A-42', category: 'B: 軸受・駆動部品', location: 'B-02-2', stock: 14, reorderPoint: 6, storageType: '標準', note: '搬送ライン2予備' },
    { code: 'SK-B003', name: 'タイミングベルト S5M-600', category: 'B: 軸受・駆動部品', location: 'B-03-3', stock: 5, reorderPoint: 4, storageType: '軽量', note: '直動ユニット用' },
    { code: 'SK-B004', name: 'カップリング フレキシブル 14-14', category: 'B: 軸受・駆動部品', location: 'B-04-2', stock: 3, reorderPoint: 5, storageType: '標準', note: 'アルミボディ' },
    { code: 'SK-C001', name: '近接センサー M12 NPN', category: 'C: 電装・センサー類', location: 'C-01-3', stock: 11, reorderPoint: 5, storageType: '軽量', note: '直流3線式・検出距離4mm' },
    { code: 'SK-C002', name: '光電センサー 反射型', category: 'C: 電装・センサー類', location: 'C-01-4', stock: 2, reorderPoint: 4, storageType: '軽量小物・上段', note: 'アンプ内蔵' },
    { code: 'SK-C003', name: 'リレー 24VDC 4極', category: 'C: 電装・センサー類', location: 'C-02-4', stock: 22, reorderPoint: 10, storageType: '軽量小物・上段', note: 'ソケット別売' },
    { code: 'SK-C004', name: '端子台 6P 20A', category: 'C: 電装・センサー類', location: 'C-03-2', stock: 15, reorderPoint: 8, storageType: '標準', note: '制御盤予備' },
    { code: 'SK-D001', name: 'Oリング P-20 (NBR)', category: 'D: 樹脂・ゴム・シール類', location: 'D-01-4', stock: 85, reorderPoint: 40, storageType: '軽量小物・上段', note: '耐油ゴム・50個袋' },
    { code: 'SK-D002', name: 'Oリング G-50 (バイトン)', category: 'D: 樹脂・ゴム・シール類', location: 'D-01-3', stock: 12, reorderPoint: 15, storageType: '軽量', note: '高温仕様' },
    { code: 'SK-D003', name: '防振ゴム 30×30 M8', category: 'D: 樹脂・ゴム・シール類', location: 'D-02-2', stock: 26, reorderPoint: 12, storageType: '標準', note: '架台固定用' },
    { code: 'SK-D004', name: 'ウレタンチューブ φ6 (黒)', category: 'D: 樹脂・ゴム・シール類', location: 'D-03-1', stock: 45, reorderPoint: 20, storageType: '重量物・下段', note: 'm単位管理' },
    { code: 'SK-E001', name: 'ワンタッチ継手 ストレート φ6-R1/4', category: 'E: 配管・空圧・油圧部品', location: 'E-01-4', stock: 32, reorderPoint: 20, storageType: '軽量小物・上段', note: '空圧ライン共通' },
    { code: 'SK-E002', name: 'エアーシリンダ φ32-100', category: 'E: 配管・空圧・油圧部品', location: 'E-02-1', stock: 2, reorderPoint: 2, storageType: '重量物・下段', note: 'マグネット付' },
    { code: 'SK-E003', name: '電磁弁 5ポート 24VDC', category: 'E: 配管・空圧・油圧部品', location: 'E-03-2', stock: 4, reorderPoint: 3, storageType: '標準', note: 'ライン1・2共通' },
    { code: 'SK-E004', name: '圧力計 0〜1.0MPa G1/4', category: 'E: 配管・空圧・油圧部品', location: 'E-04-3', stock: 6, reorderPoint: 4, storageType: '軽量', note: 'グリセリン入り' },
  ];

  const DEFAULT_LOGS = [
    { datetime: '2026-12-26 16:30', code: 'SK-E001', name: 'ワンタッチ継手 ストレート φ6-R1/4', type: '入庫', qty: 15, staff: '佐藤', note: '発注分入荷', requestId: 'SEED-005' },
    { datetime: '2026-12-26 15:05', code: 'SK-C002', name: '光電センサー 反射型', type: '出庫', qty: 1, staff: '高橋', note: 'ライン1修理', requestId: 'SEED-004' },
    { datetime: '2026-12-26 13:20', code: 'SK-B001', name: '深溝玉軸受 6204ZZ', type: '出庫', qty: 2, staff: '鈴木', note: '装置交換用', requestId: 'SEED-003' },
    { datetime: '2026-12-26 10:40', code: 'SK-D001', name: 'Oリング P-20 (NBR)', type: '入庫', qty: 50, staff: '田中', note: '定期補充', requestId: 'SEED-002' },
    { datetime: '2026-12-26 09:15', code: 'SK-A001', name: '六角ボルト M6×20 (SUS)', type: '出庫', qty: 20, staff: '佐藤', note: 'ライン2保守用', requestId: 'SEED-001' },
  ];

  let state = loadState();
  let currentView = 'home';
  let viewHistory = [];
  let selectedCode = null;
  let txMode = 'single'; // 'single' | 'batch'
  let txType = '出庫';
  let batchType = '出庫';
  let batchItems = [];
  let editOriginalCode = null;
  let alertsTab = 'alerts';

  // Filters
  let filterZone = '';
  let filterStorage = '';
  let filterLowOnly = false;

  // Scanner state
  let scanMode = 'single'; // 'single' | 'batch'
  let mediaStream = null;
  let scanTimer = null;
  let torchOn = false;
  let lastScanCode = '';
  let lastScanTime = 0;

  // ---------- Helpers ----------
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.parts)) {
          return {
            parts: parsed.parts,
            logs: Array.isArray(parsed.logs) ? parsed.logs : [],
            queue: Array.isArray(parsed.queue) ? parsed.queue : [],
            processedIds: Array.isArray(parsed.processedIds) ? parsed.processedIds : [],
            staff: parsed.staff || '佐藤',
            gasUrl: parsed.gasUrl || '',
            apiToken: parsed.apiToken || '',
            syncedAt: parsed.syncedAt || nowStr(),
          };
        }
      }
    } catch (_) {
      // fallback to default
    }
    return {
      parts: structuredClone(DEFAULT_PARTS),
      logs: structuredClone(DEFAULT_LOGS),
      queue: [],
      processedIds: DEFAULT_LOGS.map((l) => l.requestId),
      staff: '佐藤',
      gasUrl: '',
      apiToken: '',
      syncedAt: nowStr(),
    };
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      // ignore quota errors
    }
  }

  function nowStr() {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  function uuid() {
    if (crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'REQ-' + Date.now() + '-' + Math.random().toString(16).slice(2, 8);
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');
  }

  function $(id) {
    return document.getElementById(id);
  }

  let toastTimer = null;
  function showToast(msg, duration = 2600) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), duration);
  }

  function feedbackScanSuccess() {
    if (navigator.vibrate) navigator.vibrate(70);
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 1100;
      gain.gain.value = 0.08;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      setTimeout(() => {
        osc.stop();
        ctx.close();
      }, 90);
    } catch (_) {
      // silent if blocked
    }
  }

  function findPart(code) {
    const norm = String(code || '').trim().toUpperCase();
    return state.parts.find((p) => p.code.toUpperCase() === norm) || null;
  }

  function getLowStockParts() {
    return state.parts
      .filter((p) => p.stock <= p.reorderPoint)
      .sort((a, b) => {
        const ra = (a.reorderPoint - a.stock) / Math.max(a.reorderPoint, 1);
        const rb = (b.reorderPoint - b.stock) / Math.max(b.reorderPoint, 1);
        return rb - ra;
      });
  }

  // ---------- Header & Navigation ----------
  const VIEW_TITLES = {
    home: '新興産業 部品管理',
    scan: 'カメラ読み取り',
    search: '部品検索・一覧',
    detail: '部品詳細',
    tx: '入出庫登録',
    edit: '部品登録・編集',
    alerts: 'アラート・入出庫履歴',
  };

  function navigate(view, opts = {}) {
    if (currentView === 'scan' && view !== 'scan') {
      stopCamera();
    }
    if (!opts.isBack && view !== currentView) {
      viewHistory.push(currentView);
    }
    currentView = view;

    document.querySelectorAll('.view').forEach((el) => el.classList.remove('active'));
    $(`view-${view}`).classList.add('active');

    $('header-title').textContent = VIEW_TITLES[view] || '部品管理';
    $('btn-back').classList.toggle('hidden', view === 'home');

    document.querySelectorAll('.nav-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.nav === view);
    });

    if (view === 'home') renderHome();
    if (view === 'scan') startCamera();
    if (view === 'search') renderSearch();
    if (view === 'detail') renderDetail();
    if (view === 'tx') renderTx();
    if (view === 'alerts') renderAlertsAndLogs();

    updateHeaderStatus();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function goBack() {
    const prev = viewHistory.pop() || 'home';
    navigate(prev, { isBack: true });
  }

  function updateHeaderStatus() {
    $('btn-staff-chip').textContent = `担当: ${state.staff}`;
    const pending = state.queue.length;
    const badge = $('sync-badge');
    const reviewCount = state.queue.filter((q) => q.status === 'review').length;

    if (reviewCount > 0) {
      badge.className = 'status-pill status-danger';
      badge.textContent = `要確認 ${reviewCount}件`;
    } else if (pending > 0) {
      badge.className = 'status-pill status-warn';
      badge.textContent = `未送信 ${pending}件`;
    } else {
      badge.className = 'status-pill status-ok';
      badge.textContent = navigator.onLine ? '同期済み' : 'オフライン';
    }

    $('mode-badge').textContent = state.gasUrl ? 'GAS連携' : 'デモモード';
  }

  // ---------- Render: Home ----------
  function renderHome() {
    const lows = getLowStockParts();
    const banner = $('home-alert-banner');
    banner.classList.toggle('hidden', lows.length === 0);
    $('home-alert-count').textContent = String(lows.length);

    const recent = state.logs.slice(0, 5);
    const wrap = $('home-recent-logs');
    if (!recent.length) {
      wrap.innerHTML = '<div class="helper-text">入出庫履歴はまだありません。</div>';
      return;
    }
    wrap.innerHTML = recent.map(renderLogCardHtml).join('');
  }

  function renderLogCardHtml(log) {
    const isIn = log.type === '入庫';
    return `
      <div class="log-card">
        <div class="card-top-row">
          <span class="type-badge ${isIn ? 'type-in' : 'type-out'}">${escapeHtml(log.type)} ${log.qty}</span>
          <span class="helper-text" style="margin:0">${escapeHtml(log.datetime)}</span>
        </div>
        <div class="part-name">${escapeHtml(log.name || log.code)}</div>
        <div class="card-bottom-row">
          <span>${escapeHtml(log.code)} / 担当: ${escapeHtml(log.staff)}</span>
          <span>${escapeHtml(log.note || '')}</span>
        </div>
      </div>
    `;
  }

  // ---------- Render: Search ----------
  function renderSearch() {
    const q = $('search-input').value.trim().toLowerCase();
    const list = state.parts.filter((p) => {
      if (filterZone && !p.category.startsWith(filterZone) && !p.location.startsWith(filterZone)) return false;
      if (filterStorage && p.storageType !== filterStorage) return false;
      if (filterLowOnly && p.stock > p.reorderPoint) return false;
      if (q) {
        const hay = `${p.code} ${p.name} ${p.category} ${p.location} ${p.note} ${p.storageType}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    $('search-count').textContent = `${list.length}件`;
    const wrap = $('search-results');
    if (!list.length) {
      wrap.innerHTML = '<div class="panel helper-text">該当する部品が見つかりません。</div>';
      return;
    }
    wrap.innerHTML = list.map(renderPartCardHtml).join('');
    wrap.querySelectorAll('.part-card').forEach((card) => {
      card.addEventListener('click', () => {
        selectedCode = card.dataset.code;
        navigate('detail');
      });
    });
  }

  function renderPartCardHtml(p) {
    const isLow = p.stock <= p.reorderPoint;
    return `
      <div class="part-card" data-code="${escapeHtml(p.code)}">
        <div class="card-top-row">
          <span class="code-tag">${escapeHtml(p.code)}</span>
          <span class="loc-badge">${escapeHtml(p.location)}</span>
        </div>
        <div class="part-name">${escapeHtml(p.name)}</div>
        <div class="card-bottom-row">
          <span>${escapeHtml(p.storageType)}</span>
          <span class="stock-badge ${isLow ? 'stock-low' : 'stock-ok'}">
            在庫 ${p.stock} / 発注点 ${p.reorderPoint}${isLow ? ' ・要発注' : ''}
          </span>
        </div>
      </div>
    `;
  }

  // ---------- Render: Detail ----------
  function renderDetail() {
    const p = findPart(selectedCode);
    if (!p) {
      navigate('search', { isBack: true });
      return;
    }
    const isLow = p.stock <= p.reorderPoint;
    const partLogs = state.logs.filter((l) => l.code === p.code).slice(0, 10);

    $('detail-content').innerHTML = `
      <div class="panel">
        <div class="card-top-row">
          <span class="code-tag">${escapeHtml(p.code)}</span>
          <button id="btn-detail-edit" class="text-link">マスタ編集</button>
        </div>
        <h2 style="margin:8px 0 4px;font-size:20px;">${escapeHtml(p.name)}</h2>
        <div class="helper-text">${escapeHtml(p.category)}</div>

        <div class="loc-hero-card">
          <div>
            <div class="helper-text" style="margin:0;">棚番号</div>
            <div class="loc-hero-num">${escapeHtml(p.location)}</div>
          </div>
          <div style="text-align:right;">
            <div class="helper-text" style="margin:0;">保管区分</div>
            <strong>${escapeHtml(p.storageType)}</strong>
          </div>
        </div>

        <div class="grid-2">
          <div class="panel" style="background:#f8fafc;box-shadow:none;border:1px solid var(--border);">
            <div class="helper-text" style="margin:0;">現在庫数</div>
            <div style="font-size:28px;font-weight:900;color:${isLow ? 'var(--danger)' : 'var(--text)'};">${p.stock}</div>
          </div>
          <div class="panel" style="background:#f8fafc;box-shadow:none;border:1px solid var(--border);">
            <div class="helper-text" style="margin:0;">発注点 / 状態</div>
            <div style="font-size:18px;font-weight:800;">${p.reorderPoint}</div>
            <span class="stock-badge ${isLow ? 'stock-low' : 'stock-ok'}">${isLow ? '要発注' : '正常'}</span>
          </div>
        </div>

        <div class="mt-12">
          <div class="helper-text" style="margin:0;">備考（材質・仕様等）</div>
          <div>${escapeHtml(p.note || 'なし')}</div>
        </div>
      </div>

      <div class="panel mt-12" style="margin-bottom:72px;">
        <div class="panel-header"><h2>この部品の入出庫履歴</h2></div>
        <div class="card-list">
          ${partLogs.length ? partLogs.map(renderLogCardHtml).join('') : '<div class="helper-text">履歴はありません。</div>'}
        </div>
      </div>
    `;

    $('btn-detail-edit').addEventListener('click', () => openEditForm(p));
  }

  // ---------- Render: Transaction ----------
  function openTxSingle(code, type, preset = {}) {
    selectedCode = code;
    txMode = 'single';
    txType = type || '出庫';
    navigate('tx');
    if (preset.qty) $('tx-qty').value = String(preset.qty);
    if (preset.note !== undefined) $('tx-note').value = preset.note;
    updateTxPreview();
  }

  function renderTx() {
    const isSingle = txMode === 'single';
    $('tx-single-panel').classList.toggle('hidden', !isSingle);
    $('tx-batch-panel').classList.toggle('hidden', isSingle);

    if (isSingle) {
      const p = findPart(selectedCode);
      if (!p) {
        navigate('search', { isBack: true });
        return;
      }
      $('tx-part-summary').innerHTML = `
        <div class="card-top-row">
          <span class="code-tag">${escapeHtml(p.code)}</span>
          <span class="loc-badge">${escapeHtml(p.location)}</span>
        </div>
        <div class="part-name mt-8">${escapeHtml(p.name)}</div>
        <div class="helper-text">現在庫数: <strong>${p.stock}</strong>（発注点: ${p.reorderPoint}）</div>
      `;
      $('tx-type-in').classList.toggle('active', txType === '入庫');
      $('tx-type-out').classList.toggle('active', txType === '出庫');
      $('tx-staff').value = state.staff;
      updateTxPreview();
    } else {
      $('batch-type-in').classList.toggle('active', batchType === '入庫');
      $('batch-type-out').classList.toggle('active', batchType === '出庫');
      $('batch-staff').value = state.staff;
      renderBatchList();
    }
  }

  function updateTxPreview() {
    const p = findPart(selectedCode);
    if (!p) return;
    const qty = Math.max(0, Number($('tx-qty').value || 0));
    const next = txType === '入庫' ? p.stock + qty : p.stock - qty;
    const negWarn = next < 0 ? '<div style="color:var(--danger);font-weight:700;margin-top:4px;">在庫がマイナスになります</div>' : '';
    const alertWarn = next >= 0 && next <= p.reorderPoint ? '<div style="color:var(--warn);font-weight:700;margin-top:4px;">更新後は発注点以下（要発注）になります</div>' : '';
    $('tx-preview').innerHTML = `
      送信前確認: <strong>${p.stock}</strong> → <strong style="font-size:18px;">${next}</strong>（${escapeHtml(txType)} ${qty}）
      ${negWarn}${alertWarn}
    `;
  }

  function renderBatchList() {
    const wrap = $('tx-batch-list');
    if (!batchItems.length) {
      wrap.innerHTML = '<div class="helper-text">連続スキャンした部品がここに並びます。</div>';
      return;
    }
    wrap.innerHTML = batchItems.map((item, idx) => {
      const p = findPart(item.code);
      return `
        <div class="part-card">
          <div class="card-top-row">
            <span class="code-tag">${escapeHtml(item.code)}</span>
            <button class="text-link" data-remove-idx="${idx}" style="color:var(--danger);">削除</button>
          </div>
          <div class="part-name">${escapeHtml(p ? p.name : item.code)}</div>
          <div class="row-gap mt-8">
            <button class="qty-step-btn" style="min-width:52px;min-height:52px;" data-bqty="${idx}:-1">-</button>
            <input class="input-field" style="text-align:center;font-weight:800;min-width:0;" type="number" min="1" value="${item.qty}" data-binput="${idx}" />
            <button class="qty-step-btn" style="min-width:52px;min-height:52px;" data-bqty="${idx}:1">+</button>
          </div>
        </div>
      `;
    }).join('');

    wrap.querySelectorAll('[data-remove-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        batchItems.splice(Number(btn.dataset.removeIdx), 1);
        updateBatchBadge();
        renderBatchList();
      });
    });
    wrap.querySelectorAll('[data-bqty]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [i, delta] = btn.dataset.bqty.split(':').map(Number);
        batchItems[i].qty = Math.max(1, batchItems[i].qty + delta);
        renderBatchList();
      });
    });
    wrap.querySelectorAll('[data-binput]').forEach((inp) => {
      inp.addEventListener('change', () => {
        batchItems[Number(inp.dataset.binput)].qty = Math.max(1, Number(inp.value || 1));
      });
    });
  }

  function updateBatchBadge() {
    $('scan-batch-count').textContent = String(batchItems.length);
    $('scan-batch-summary').classList.toggle('hidden', scanMode !== 'batch');
  }

  // ---------- Transaction Execution (Local + GAS + Offline Queue) ----------
  async function submitTransaction(tx) {
    const payload = {
      requestId: tx.requestId || uuid(),
      datetime: tx.datetime || nowStr(),
      code: String(tx.code || '').toUpperCase(),
      type: tx.type,
      qty: Number(tx.qty),
      staff: tx.staff || state.staff,
      note: tx.note || '',
    };

    if (!payload.qty || payload.qty <= 0) {
      showToast('数量は1以上で入力してください');
      return { ok: false };
    }

    if (state.gasUrl) {
      if (!navigator.onLine) {
        enqueueTx(payload, 'queued');
        applyTxLocally(payload, true);
        showToast('オフラインのため送信キューに保存しました');
        return { ok: true, queued: true };
      }
      try {
        const res = await fetch(state.gasUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({
            action: 'transaction',
            token: state.apiToken || '',
            ...payload,
          }),
        });
        const data = await res.json();
        if (!data.ok) {
          if (data.errorCode === 'NEGATIVE_STOCK') {
            showToast(data.error || '在庫マイナスエラーです', 3600);
            return { ok: false, errorCode: 'NEGATIVE_STOCK', error: data.error };
          }
          enqueueTx(payload, 'queued');
          showToast('通信エラーのため送信キューに保存しました');
          return { ok: true, queued: true };
        }
        const p = findPart(payload.code);
        if (p) p.stock = Number(data.currentStock);
        if (!state.processedIds.includes(payload.requestId)) {
          state.processedIds.push(payload.requestId);
          state.logs.unshift({
            ...payload,
            name: data.name || (p ? p.name : payload.code),
          });
        }
        saveState();
        updateHeaderStatus();
        if (data.reorderAlert) {
          showToast(`登録完了・${payload.code} は発注点以下です`, 3500);
        } else {
          showToast(`登録完了（現在庫: ${data.currentStock}）`);
        }
        return { ok: true, data };
      } catch (_) {
        enqueueTx(payload, 'queued');
        applyTxLocally(payload, true);
        showToast('送信失敗のためオフラインキューに保存しました');
        return { ok: true, queued: true };
      }
    }

    // Demo mode (local simulation with duplicate check & negative stock guard)
    const result = applyTxLocally(payload, false);
    if (!result.ok) {
      showToast(result.error, 3500);
      return result;
    }
    if (result.reorderAlert) {
      showToast(`登録完了・${payload.code} は発注点以下です`, 3500);
    } else {
      showToast(`登録完了（現在庫: ${result.currentStock}）`);
    }
    return result;
  }

  function applyTxLocally(payload, optimistic) {
    if (state.processedIds.includes(payload.requestId)) {
      return { ok: true, duplicate: true };
    }
    const p = findPart(payload.code);
    if (!p) return { ok: false, error: '未登録の識別コードです' };

    const next = payload.type === '入庫' ? p.stock + payload.qty : p.stock - payload.qty;
    if (next < 0) {
      if (!optimistic) {
        return { ok: false, errorCode: 'NEGATIVE_STOCK', error: `出庫後の在庫がマイナスになります（現在庫: ${p.stock}）` };
      }
      return { ok: true, queued: true };
    }
    p.stock = next;
    state.processedIds.push(payload.requestId);
    state.logs.unshift({
      datetime: payload.datetime,
      code: payload.code,
      name: p.name,
      type: payload.type,
      qty: payload.qty,
      staff: payload.staff,
      note: optimistic ? `${payload.note}（未同期）`.trim() : payload.note,
      requestId: payload.requestId,
    });
    saveState();
    updateHeaderStatus();
    return { ok: true, currentStock: next, reorderAlert: next <= p.reorderPoint };
  }

  function enqueueTx(payload, status = 'queued', reason = '') {
    if (state.queue.some((q) => q.requestId === payload.requestId)) return;
    state.queue.push({ ...payload, status, reason });
    saveState();
    updateHeaderStatus();
  }

  async function retryQueue() {
    if (!state.gasUrl || !navigator.onLine || !state.queue.length) {
      renderQueueList();
      return;
    }
    const remaining = [];
    for (const item of state.queue) {
      if (item.status === 'review') {
        remaining.push(item);
        continue;
      }
      try {
        const res = await fetch(state.gasUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({
            action: 'transaction',
            token: state.apiToken || '',
            ...item,
          }),
        });
        const data = await res.json();
        if (!data.ok && data.errorCode === 'NEGATIVE_STOCK') {
          remaining.push({ ...item, status: 'review', reason: data.error });
        } else if (!data.ok) {
          remaining.push(item);
        } else {
          const p = findPart(item.code);
          if (p) p.stock = Number(data.currentStock);
        }
      } catch (_) {
        remaining.push(item);
      }
    }
    state.queue = remaining;
    saveState();
    updateHeaderStatus();
    renderQueueList();
    showToast(remaining.length ? `残り ${remaining.length}件 が保留中です` : '未送信キューをすべて同期しました');
  }

  async function syncFromGas() {
    if (!state.gasUrl) {
      updateHeaderStatus();
      return;
    }
    try {
      const url = `${state.gasUrl}?action=sync${state.apiToken ? `&token=${encodeURIComponent(state.apiToken)}` : ''}`;
      const res = await fetch(url);
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || '同期エラー');
      state.parts = data.parts || state.parts;
      state.logs = data.logs || state.logs;
      state.syncedAt = data.syncedAt || nowStr();
      saveState();
      updateHeaderStatus();
      if (currentView === 'home') renderHome();
      if (currentView === 'search') renderSearch();
      showToast('スプレッドシートと同期しました');
    } catch (err) {
      showToast(`同期できませんでした: ${err.message}`);
    }
  }

  // ---------- Part Create / Edit ----------
  function openEditForm(part = null, prefillCode = '') {
    editOriginalCode = part ? part.code : null;
    $('edit-form-title').textContent = part ? `部品マスタ編集（${part.code}）` : '新規部品登録';
    $('edit-code').value = part ? part.code : prefillCode;
    $('edit-code').disabled = Boolean(part);
    $('btn-auto-code').classList.toggle('hidden', Boolean(part));
    $('edit-name').value = part ? part.name : '';
    const zone = part ? part.category.slice(0, 1) : 'A';
    $('edit-zone').value = ZONE_LABELS[zone] ? zone : 'A';
    const [lz, lc, lr] = (part ? part.location : 'A-01-1').split('-');
    $('edit-loc-zone').value = lz || 'A';
    $('edit-loc-col').value = lc || '01';
    $('edit-loc-row').value = lr || '1';
    $('edit-stock').value = String(part ? part.stock : 0);
    $('edit-reorder').value = String(part ? part.reorderPoint : 10);
    $('edit-storage').value = part ? part.storageType : ROW_STORAGE_MAP[$('edit-loc-row').value];
    $('edit-note').value = part ? part.note : '';
    $('edit-error').classList.add('hidden');
    updateLocPreview();
    navigate('edit');
  }

  function updateLocPreview() {
    const loc = `${$('edit-loc-zone').value}-${$('edit-loc-col').value}-${$('edit-loc-row').value}`;
    $('edit-loc-preview').textContent = loc;
  }

  function suggestNextCode(zone) {
    const max = state.parts
      .filter((p) => p.code.startsWith(`SK-${zone}`))
      .reduce((m, p) => Math.max(m, Number(p.code.slice(4)) || 0), 0);
    return `SK-${zone}${String(max + 1).padStart(3, '0')}`;
  }

  // ---------- Render: Alerts & Logs ----------
  function renderAlertsAndLogs() {
    $('tab-alerts').classList.toggle('active', alertsTab === 'alerts');
    $('tab-logs').classList.toggle('active', alertsTab === 'logs');
    $('panel-alerts').classList.toggle('hidden', alertsTab !== 'alerts');
    $('panel-logs').classList.toggle('hidden', alertsTab !== 'logs');

    const lows = getLowStockParts();
    $('alerts-list').innerHTML = lows.length
      ? lows.map(renderPartCardHtml).join('')
      : '<div class="panel helper-text">発注点以下の部品はありません。</div>';
    $('alerts-list').querySelectorAll('.part-card').forEach((card) => {
      card.addEventListener('click', () => {
        selectedCode = card.dataset.code;
        navigate('detail');
      });
    });

    const fCode = $('log-filter-code').value.trim().toUpperCase();
    const fType = $('log-filter-type').value;
    const fDate = $('log-filter-date').value;
    const fStaff = $('log-filter-staff').value;

    const logs = state.logs.filter((l) => {
      if (fCode && !l.code.toUpperCase().includes(fCode)) return false;
      if (fType && l.type !== fType) return false;
      if (fDate && !String(l.datetime).startsWith(fDate)) return false;
      if (fStaff && l.staff !== fStaff) return false;
      return true;
    });
    $('logs-list').innerHTML = logs.length
      ? logs.map(renderLogCardHtml).join('')
      : '<div class="panel helper-text">条件に一致する履歴がありません。</div>';
  }

  // ---------- Camera Scanner ----------
  async function startCamera() {
    updateBatchBadge();
    $('scan-status-text').textContent = 'カメラを起動しています...';
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      $('scan-status-text').textContent = 'このブラウザではカメラを利用できません（手入力または疑似スキャンをご利用ください）';
      return;
    }
    try {
      mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });
      const video = $('scan-video');
      video.srcObject = mediaStream;
      await video.play();
      $('scan-status-text').textContent = 'QRコードまたはバーコードを枠内に合わせてください';

      if ('BarcodeDetector' in window) {
        const detector = new window.BarcodeDetector({
          formats: ['qr_code', 'code_128', 'ean_13', 'code_39'],
        });
        clearInterval(scanTimer);
        scanTimer = setInterval(async () => {
          try {
            const codes = await detector.detect(video);
            if (codes && codes.length) {
              handleScannedValue(codes[0].rawValue);
            }
          } catch (_) {
            // ignore frame errors
          }
        }, 250);
      } else {
        $('scan-status-text').textContent = '手入力または下のテストボタンで読み取り確認できます（BarcodeDetector未対応環境）';
      }
    } catch (_) {
      $('scan-status-text').textContent = 'カメラ権限が許可されていません（手入力または疑似スキャンをご利用ください）';
    }
  }

  function stopCamera() {
    clearInterval(scanTimer);
    scanTimer = null;
    if (mediaStream) {
      mediaStream.getTracks().forEach((t) => t.stop());
      mediaStream = null;
    }
    torchOn = false;
  }

  async function toggleTorch() {
    if (!mediaStream) {
      showToast('カメラ起動中にライトを切り替えできます');
      return;
    }
    const track = mediaStream.getVideoTracks()[0];
    if (!track || !track.getCapabilities || !track.getCapabilities().torch) {
      showToast('この端末のカメラはライト制御に非対応です');
      return;
    }
    torchOn = !torchOn;
    await track.applyConstraints({ advanced: [{ torch: torchOn }] });
    showToast(torchOn ? 'ライト ON' : 'ライト OFF');
  }

  function handleScannedValue(raw) {
    const code = String(raw || '').trim().toUpperCase();
    if (!code) return;

    const now = Date.now();
    if (code === lastScanCode && now - lastScanTime < 1500) return; // 1.5sクールダウン
    lastScanCode = code;
    lastScanTime = now;

    feedbackScanSuccess();

    // 棚ラベルスキャン判定 (例: A-01-1)
    if (/^[A-E]-(0[1-5])-[1-4]$/.test(code)) {
      const shelfParts = state.parts.filter((p) => p.location === code);
      openDialog(`棚ラベル ${code} の部品一覧`, shelfParts.length
        ? `<div class="card-list">${shelfParts.map(renderPartCardHtml).join('')}</div>`
        : '<div class="helper-text">この棚に登録されている部品はありません。</div>');
      $('dialog-body').querySelectorAll('.part-card').forEach((card) => {
        card.addEventListener('click', () => {
          closeDialog();
          selectedCode = card.dataset.code;
          navigate('detail');
        });
      });
      return;
    }

    const part = findPart(code);
    if (!part) {
      openDialog('未登録のコードです', `
        <p style="margin-top:0;">読み取ったコード: <strong class="code-tag">${escapeHtml(code)}</strong></p>
        <div class="card-list">
          <button id="dlg-unreg-new" class="btn-primary">新規部品登録へ進む</button>
          <button id="dlg-unreg-rescan" class="btn-outline">再スキャン</button>
          <button id="dlg-unreg-manual" class="btn-outline">手入力</button>
        </div>
      `);
      $('dlg-unreg-new').addEventListener('click', () => {
        closeDialog();
        openEditForm(null, code);
      });
      $('dlg-unreg-rescan').addEventListener('click', closeDialog);
      $('dlg-unreg-manual').addEventListener('click', () => {
        closeDialog();
        openManualInputDialog();
      });
      return;
    }

    if (scanMode === 'batch') {
      const existing = batchItems.find((i) => i.code === part.code);
      if (existing) existing.qty += 1;
      else batchItems.push({ code: part.code, qty: 1 });
      updateBatchBadge();
      showToast(`追加: ${part.code}（${part.name}）`);
    } else {
      selectedCode = part.code;
      navigate('detail');
    }
  }

  // ---------- Voice Input & Normalization ----------
  function kanaDigitsToAscii(str) {
    return str
      .replace(/えー/gi, 'A')
      .replace(/びー/gi, 'B')
      .replace(/しー/gi, 'C')
      .replace(/でぃー/gi, 'D')
      .replace(/いー/gi, 'E')
      .replace(/ぜろ|まる/g, '0')
      .replace(/いち/g, '1')
      .replace(/に/g, '2')
      .replace(/さん/g, '3')
      .replace(/よん|し/g, '4')
      .replace(/ご/g, '5')
      .replace(/ろく/g, '6')
      .replace(/なな|しち/g, '7')
      .replace(/はち/g, '8')
      .replace(/きゅう|く/g, '9');
  }

  function normalizeVoiceText(text) {
    let s = String(text || '');
    s = s
      .replace(/えすけー\s*(えー|びー|しー|でぃー|いー|[A-E])\s*((?:ぜろ|まる|いち|に|さん|よん|し|ご|ろく|なな|しち|はち|きゅう|く|\d){1,3})/gi,
        (_, z, digits) => `SK-${kanaDigitsToAscii(z)}${kanaDigitsToAscii(digits)}`)
      .replace(/えすけー/gi, 'SK-')
      .replace(/SK\s*-\s*/gi, 'SK-')
      .replace(/エム\s*ろく/gi, 'M6')
      .replace(/エム\s*はち/gi, 'M8')
      .replace(/エム\s*(\d+)/gi, 'M$1')
      .replace(/ピー\s*にじゅう/gi, 'P-20')
      .replace(/ピー\s*(\d+)/gi, 'P-$1');

    s = s.replace(/SK-([A-E])\s*(\d)\s*(\d)\s*(\d)/gi, (_, z, d1, d2, d3) => `SK-${z.toUpperCase()}${d1}${d2}${d3}`);
    return s.trim();
  }

  function parseVoiceCommand(rawText) {
    const normalized = normalizeVoiceText(rawText);
    const codeMatch = normalized.match(/SK-[A-E]\d{3}/i);
    const isIn = /入庫|にゅうこ|追加|補充/.test(normalized);
    const isOut = /出庫|しゅっこ|使用|持ち出し|払出/.test(normalized);

    // 識別コード・型番(P-20/M6等)を除いた文字列から数量を抽出
    const textWithoutCode = normalized
      .replace(/SK-[A-E]\d{3}/gi, '')
      .replace(/[A-Z]-\d+/gi, '')
      .replace(/M\d+/gi, '');
    const qtyWithUnit = textWithoutCode.match(/(\d+)\s*(個|本|枚|台|つ|袋|m|メートル)/);
    const qtyFallback = textWithoutCode.match(/(\d+)/);
    const qty = qtyWithUnit ? Number(qtyWithUnit[1]) : (qtyFallback ? Number(qtyFallback[1]) : 1);

    let matchedPart = codeMatch ? findPart(codeMatch[0].toUpperCase()) : null;
    if (!matchedPart) {
      matchedPart = state.parts.find((p) =>
        normalized.toLowerCase().includes(p.name.split(' ')[0].toLowerCase()) ||
        (normalized.includes('M6') && p.name.includes('M6')) ||
        (normalized.includes('P-20') && p.name.includes('P-20'))
      ) || null;
    }

    let note = '';
    const commaMatch = normalized.match(/[、,]\s*(.+)$/);
    if (commaMatch) {
      note = commaMatch[1].trim();
    } else {
      const noteMatch = normalized.match(/(?:、|,|\s)([^、,\s]*(?:保守用?|交換用?|修理用?|補充|入荷|ライン\d*))/);
      if (noteMatch) note = noteMatch[1].trim();
    }

    return {
      raw: rawText,
      normalized,
      part: matchedPart,
      type: isIn ? '入庫' : (isOut ? '出庫' : null),
      qty,
      note,
    };
  }

  function startVoiceModal(target = 'smart') {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    openDialog('音声入力', `
      <p id="voice-status" class="helper-text" style="margin-top:0;">${SpeechRec ? 'マイクを起動しています…話してください' : 'このブラウザは音声認識に非対応のため、テキスト入力でテストできます'}</p>
      <input id="voice-text-input" class="input-field" type="text" placeholder="例: SK-A001を20個 出庫、ライン2保守用" />
      <div class="chip-row mt-8">
        <button class="chip" data-voice-sample="SK-A001を20個 出庫、ライン2保守用">サンプル: 出庫</button>
        <button class="chip" data-voice-sample="えすけーえーぜろぜろいち">サンプル: 正規化</button>
        <button class="chip" data-voice-sample="Oリング ピーにじゅうを50個 入庫">サンプル: Oリング</button>
      </div>
      <div id="voice-parsed-preview" class="tx-preview mt-12 hidden"></div>
      <div class="row-gap mt-12">
        <button id="btn-voice-retry" class="btn-outline">聞き直し</button>
        <button id="btn-voice-apply" class="btn-primary flex-1">確認して反映</button>
      </div>
    `);

    const updatePreview = () => {
      const txt = $('voice-text-input').value.trim();
      if (!txt) {
        $('voice-parsed-preview').classList.add('hidden');
        return;
      }
      const parsed = parseVoiceCommand(txt);
      $('voice-parsed-preview').classList.remove('hidden');
      $('voice-parsed-preview').innerHTML = `
        <div><strong>正規化結果:</strong> ${escapeHtml(parsed.normalized)}</div>
        <div><strong>部品:</strong> ${parsed.part ? `${escapeHtml(parsed.part.code)} ${escapeHtml(parsed.part.name)}` : '未特定（検索へ反映）'}</div>
        ${parsed.type ? `<div><strong>操作:</strong> ${escapeHtml(parsed.type)} / 数量: ${parsed.qty} / 備考: ${escapeHtml(parsed.note || 'なし')}</div>` : ''}
      `;
    };

    $('voice-text-input').addEventListener('input', updatePreview);
    $('dialog-body').querySelectorAll('[data-voice-sample]').forEach((btn) => {
      btn.addEventListener('click', () => {
        $('voice-text-input').value = btn.dataset.voiceSample;
        updatePreview();
      });
    });

    const listen = () => {
      if (!SpeechRec) return;
      const rec = new SpeechRec();
      rec.lang = 'ja-JP';
      rec.interimResults = false;
      $('voice-status').textContent = '聞き取り中…お話しください';
      rec.onresult = (ev) => {
        $('voice-text-input').value = ev.results[0][0].transcript;
        $('voice-status').textContent = '認識完了！内容を確認して「確認して反映」をタップしてください';
        updatePreview();
      };
      rec.onerror = () => {
        $('voice-status').textContent = '聞き取れませんでした。もう一度話すか、手入力してください';
      };
      try { rec.start(); } catch (_) {}
    };

    $('btn-voice-retry').addEventListener('click', listen);
    $('btn-voice-apply').addEventListener('click', () => {
      const txt = $('voice-text-input').value.trim();
      if (!txt) return;
      const parsed = parseVoiceCommand(txt);
      closeDialog();

      if (target === 'note') {
        $('tx-note').value = parsed.normalized;
        return;
      }
      if (target === 'search') {
        $('search-input').value = parsed.part ? parsed.part.code : parsed.normalized;
        navigate('search');
        renderSearch();
        return;
      }
      if (parsed.part && parsed.type) {
        openTxSingle(parsed.part.code, parsed.type, { qty: parsed.qty, note: parsed.note });
        showToast('音声内容をフォームに反映しました。内容を確認し「登録確定」を押してください');
      } else if (parsed.part) {
        selectedCode = parsed.part.code;
        navigate('detail');
      } else {
        $('search-input').value = parsed.normalized;
        navigate('search');
      }
    });

    if (SpeechRec) listen();
  }

  // ---------- Dialog & Modals ----------
  function openDialog(title, html) {
    $('dialog-title').textContent = title;
    $('dialog-body').innerHTML = html;
    $('modal-dialog').classList.remove('hidden');
  }

  function closeDialog() {
    $('modal-dialog').classList.add('hidden');
  }

  function openManualInputDialog() {
    openDialog('識別コード・棚番号の手入力', `
      <input id="manual-code-input" class="input-field" type="text" placeholder="例: SK-A001 または A-01-1" autocomplete="off" />
      <button id="btn-manual-submit" class="btn-primary btn-block mt-12">読み取る</button>
    `);
    $('manual-code-input').focus();
    $('btn-manual-submit').addEventListener('click', () => {
      const v = $('manual-code-input').value.trim();
      closeDialog();
      handleScannedValue(v);
    });
  }

  function renderQueueList() {
    $('queue-count-text').textContent = String(state.queue.length);
    const wrap = $('queue-list');
    if (!state.queue.length) {
      wrap.innerHTML = '<div class="helper-text">未送信データはありません。</div>';
      return;
    }
    wrap.innerHTML = state.queue.map((q) => `
      <div class="queue-item">
        <strong>${escapeHtml(q.code)}</strong> ${escapeHtml(q.type)} ${q.qty}
        <span class="status-pill ${q.status === 'review' ? 'status-danger' : 'status-warn'}">${q.status === 'review' ? '要確認' : '送信待ち'}</span>
        ${q.reason ? `<div class="helper-text" style="color:var(--danger);">${escapeHtml(q.reason)}</div>` : ''}
      </div>
    `).join('');
  }

  function populateStaffSelects() {
    const html = STAFF_LIST.map((s) => `<option value="${s}">${s}</option>`).join('');
    ['tx-staff', 'batch-staff', 'setting-staff'].forEach((id) => {
      $(id).innerHTML = html;
      $(id).value = state.staff;
    });
    $('log-filter-staff').innerHTML = `<option value="">担当者: すべて</option>${html}`;
  }

  // ---------- Event Bindings ----------
  function bindEvents() {
    $('btn-back').addEventListener('click', goBack);
    $('btn-staff-chip').addEventListener('click', () => {
      $('setting-gas-url').value = state.gasUrl;
      $('setting-token').value = state.apiToken;
      $('setting-staff').value = state.staff;
      renderQueueList();
      $('modal-settings').classList.remove('hidden');
    });
    $('btn-open-settings').addEventListener('click', () => {
      $('setting-gas-url').value = state.gasUrl;
      $('setting-token').value = state.apiToken;
      $('setting-staff').value = state.staff;
      renderQueueList();
      $('modal-settings').classList.remove('hidden');
    });
    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => $(btn.dataset.closeModal).classList.add('hidden'));
    });

    document.querySelectorAll('[data-nav]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.dataset.tab) alertsTab = btn.dataset.tab;
        navigate(btn.dataset.nav);
      });
    });

    $('home-alert-banner').addEventListener('click', () => {
      alertsTab = 'alerts';
      navigate('alerts');
    });
    $('btn-home-voice').addEventListener('click', () => startVoiceModal('smart'));
    $('btn-home-new-part').addEventListener('click', () => openEditForm(null));

    // Scan controls
    $('btn-scan-close').addEventListener('click', goBack);
    $('btn-scan-torch').addEventListener('click', toggleTorch);
    $('btn-scan-manual').addEventListener('click', openManualInputDialog);
    $('btn-scan-voice').addEventListener('click', () => startVoiceModal('smart'));
    $('btn-mode-single').addEventListener('click', () => {
      scanMode = 'single';
      $('btn-mode-single').classList.add('active');
      $('btn-mode-batch').classList.remove('active');
      updateBatchBadge();
    });
    $('btn-mode-batch').addEventListener('click', () => {
      scanMode = 'batch';
      $('btn-mode-batch').classList.add('active');
      $('btn-mode-single').classList.remove('active');
      updateBatchBadge();
    });
    $('btn-open-batch-tx').addEventListener('click', () => {
      txMode = 'batch';
      navigate('tx');
    });
    document.querySelectorAll('[data-sim-scan]').forEach((btn) => {
      btn.addEventListener('click', () => handleScannedValue(btn.dataset.simScan));
    });

    // Search
    $('search-input').addEventListener('input', renderSearch);
    $('btn-search-voice').addEventListener('click', () => startVoiceModal('search'));
    $('btn-search-scan').addEventListener('click', () => navigate('scan'));
    $('btn-search-clear').addEventListener('click', () => {
      $('search-input').value = '';
      filterZone = '';
      filterStorage = '';
      filterLowOnly = false;
      document.querySelectorAll('#zone-filters .filter-chip').forEach((c) => c.classList.toggle('active', c.dataset.zone === ''));
      document.querySelectorAll('#storage-filters .filter-chip').forEach((c) => c.classList.toggle('active', c.dataset.storage === ''));
      $('btn-filter-low-stock').classList.remove('active');
      renderSearch();
    });
    document.querySelectorAll('#zone-filters .filter-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        filterZone = chip.dataset.zone;
        document.querySelectorAll('#zone-filters .filter-chip').forEach((c) => c.classList.remove('active'));
        chip.classList.add('active');
        renderSearch();
      });
    });
    document.querySelectorAll('#storage-filters [data-storage]').forEach((chip) => {
      chip.addEventListener('click', () => {
        filterStorage = chip.dataset.storage;
        document.querySelectorAll('#storage-filters [data-storage]').forEach((c) => c.classList.remove('active'));
        chip.classList.add('active');
        renderSearch();
      });
    });
    $('btn-filter-low-stock').addEventListener('click', () => {
      filterLowOnly = !filterLowOnly;
      $('btn-filter-low-stock').classList.toggle('active', filterLowOnly);
      renderSearch();
    });

    // Detail actions
    $('btn-detail-in').addEventListener('click', () => openTxSingle(selectedCode, '入庫'));
    $('btn-detail-out').addEventListener('click', () => openTxSingle(selectedCode, '出庫'));

    // Single TX
    $('tx-type-in').addEventListener('click', () => { txType = '入庫'; renderTx(); });
    $('tx-type-out').addEventListener('click', () => { txType = '出庫'; renderTx(); });
    $('tx-qty').addEventListener('input', updateTxPreview);
    $('btn-qty-minus').addEventListener('click', () => {
      $('tx-qty').value = String(Math.max(1, Number($('tx-qty').value || 1) - 1));
      updateTxPreview();
    });
    $('btn-qty-plus').addEventListener('click', () => {
      $('tx-qty').value = String(Math.max(1, Number($('tx-qty').value || 0) + 1));
      updateTxPreview();
    });
    document.querySelectorAll('[data-qty-add]').forEach((btn) => {
      btn.addEventListener('click', () => {
        $('tx-qty').value = String(Math.max(0, Number($('tx-qty').value || 0)) + Number(btn.dataset.qtyAdd));
        updateTxPreview();
      });
    });
    document.querySelectorAll('[data-note-preset]').forEach((btn) => {
      btn.addEventListener('click', () => { $('tx-note').value = btn.dataset.notePreset; });
    });
    $('btn-tx-voice').addEventListener('click', () => startVoiceModal('note'));
    $('btn-tx-submit').addEventListener('click', async () => {
      state.staff = $('tx-staff').value;
      const res = await submitTransaction({
        code: selectedCode,
        type: txType,
        qty: Number($('tx-qty').value || 0),
        staff: state.staff,
        note: $('tx-note').value.trim(),
      });
      if (res.ok) {
        $('tx-qty').value = '1';
        $('tx-note').value = '';
        navigate('detail', { isBack: true });
      }
    });

    // Batch TX
    $('batch-type-in').addEventListener('click', () => { batchType = '入庫'; renderTx(); });
    $('batch-type-out').addEventListener('click', () => { batchType = '出庫'; renderTx(); });
    $('btn-batch-clear').addEventListener('click', () => {
      batchItems = [];
      updateBatchBadge();
      renderBatchList();
    });
    $('btn-batch-submit').addEventListener('click', async () => {
      if (!batchItems.length) return;
      state.staff = $('batch-staff').value;
      const note = $('batch-note').value.trim();
      for (const item of batchItems) {
        await submitTransaction({
          code: item.code,
          type: batchType,
          qty: item.qty,
          staff: state.staff,
          note,
        });
      }
      batchItems = [];
      updateBatchBadge();
      navigate('home', { isBack: true });
    });

    // Edit Form
    $('btn-auto-code').addEventListener('click', () => {
      $('edit-code').value = suggestNextCode($('edit-zone').value);
    });
    $('edit-zone').addEventListener('change', () => {
      $('edit-loc-zone').value = $('edit-zone').value;
      updateLocPreview();
    });
    ['edit-loc-zone', 'edit-loc-col', 'edit-loc-row'].forEach((id) => {
      $(id).addEventListener('change', () => {
        if (id === 'edit-loc-row') {
          $('edit-storage').value = ROW_STORAGE_MAP[$('edit-loc-row').value] || '標準';
        }
        updateLocPreview();
      });
    });
    $('part-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const errEl = $('edit-error');
      errEl.classList.add('hidden');

      const code = $('edit-code').value.trim().toUpperCase();
      const name = $('edit-name').value.trim();
      const zone = $('edit-zone').value;
      const location = `${$('edit-loc-zone').value}-${$('edit-loc-col').value}-${$('edit-loc-row').value}`;
      const stock = Math.max(0, Number($('edit-stock').value || 0));
      const reorderPoint = Math.max(0, Number($('edit-reorder').value || 0));
      const storageType = $('edit-storage').value;
      const note = $('edit-note').value.trim();

      if (!/^SK-[A-E]\d{3}$/.test(code)) {
        errEl.textContent = '識別コードは SK-A001 の形式で入力してください。';
        errEl.classList.remove('hidden');
        return;
      }
      if (!editOriginalCode && findPart(code)) {
        errEl.textContent = `識別コード ${code} はすでに登録されています。`;
        errEl.classList.remove('hidden');
        return;
      }
      const partObj = {
        code,
        name,
        category: ZONE_LABELS[zone],
        location,
        stock,
        reorderPoint,
        storageType,
        note,
      };

      if (state.gasUrl && navigator.onLine) {
        try {
          const res = await fetch(state.gasUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify({
              action: 'upsertPart',
              token: state.apiToken || '',
              isCreate: !editOriginalCode,
              part: partObj,
            }),
          });
          const data = await res.json();
          if (!data.ok) throw new Error(data.error || '保存エラー');
        } catch (err) {
          errEl.textContent = err.message;
          errEl.classList.remove('hidden');
          return;
        }
      }

      const idx = state.parts.findIndex((p) => p.code === code);
      if (idx >= 0) state.parts[idx] = partObj;
      else state.parts.push(partObj);
      saveState();
      selectedCode = code;
      showToast(editOriginalCode ? '部品マスタを更新しました' : '新規部品を登録しました');
      navigate('detail', { isBack: true });
    });

    // Alerts & Logs Tabs
    $('tab-alerts').addEventListener('click', () => { alertsTab = 'alerts'; renderAlertsAndLogs(); });
    $('tab-logs').addEventListener('click', () => { alertsTab = 'logs'; renderAlertsAndLogs(); });
    ['log-filter-code', 'log-filter-type', 'log-filter-date', 'log-filter-staff'].forEach((id) => {
      $(id).addEventListener('input', renderAlertsAndLogs);
      $(id).addEventListener('change', renderAlertsAndLogs);
    });

    // Settings
    $('btn-save-settings').addEventListener('click', async () => {
      state.staff = $('setting-staff').value;
      state.gasUrl = $('setting-gas-url').value.trim();
      state.apiToken = $('setting-token').value.trim();
      saveState();
      $('modal-settings').classList.add('hidden');
      updateHeaderStatus();
      if (state.gasUrl) await syncFromGas();
      else showToast('設定を保存しました（デモモード）');
    });
    $('btn-retry-queue').addEventListener('click', retryQueue);
    $('btn-reset-demo').addEventListener('click', () => {
      localStorage.removeItem(STORAGE_KEY);
      state = loadState();
      saveState();
      $('modal-settings').classList.add('hidden');
      populateStaffSelects();
      navigate('home', { isBack: true });
      showToast('デモデータを初期状態に戻しました');
    });

    window.addEventListener('online', () => {
      updateHeaderStatus();
      retryQueue();
    });
    window.addEventListener('offline', updateHeaderStatus);
  }

  // ---------- Init ----------
  function init() {
    populateStaffSelects();
    bindEvents();
    renderHome();
    updateHeaderStatus();
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
    if (state.gasUrl && navigator.onLine) {
      syncFromGas();
    }
  }

  init();
})();
