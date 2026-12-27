/**
 * 新興産業株式会社 部品管理アプリ バックエンドAPI (Google Apps Script)
 * 対象スプレッドシート: 「新興産業株式会社_部品管理デモ」
 *
 * 必須シート:
 *   1. 部品マスタ: 識別コード | 品名 | カテゴリ | 棚番号 | 現在庫数 | 発注点 | 保管区分 | 備考
 *   2. 棚番号ルール定義: 区分 | コード | 名称・内容 | 備考
 *   3. 入出庫ログ: 日時 | 識別コード | 品名 | 区分 | 数量 | 担当者 | 備考 | リクエストID
 */

const SHEET_NAMES = {
  PARTS: '部品マスタ',
  RULES: '棚番号ルール定義',
  LOGS: '入出庫ログ',
};

const API_TOKEN = ''; // 任意: 社内トークン認証を有効にする場合は文字列を設定

function doGet(e) {
  try {
    verifyToken_(e && e.parameter ? e.parameter.token : '');
    const action = (e && e.parameter && e.parameter.action) || 'sync';

    if (action === 'ping') {
      return jsonResponse_({ ok: true, message: 'pong', timestamp: formatNow_() });
    }

    return jsonResponse_(getAllData_());
  } catch (err) {
    return jsonResponse_({ ok: false, error: err.message || String(err) });
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const body = parseJsonBody_(e);
    verifyToken_(body.token || (e && e.parameter ? e.parameter.token : ''));

    const action = body.action || 'transaction';

    // 排他制御（最大10秒待機）
    lock.waitLock(10000);

    if (action === 'transaction') {
      return jsonResponse_(handleTransaction_(body));
    }
    if (action === 'batchTransaction') {
      return jsonResponse_(handleBatchTransaction_(body));
    }
    if (action === 'upsertPart') {
      return jsonResponse_(handleUpsertPart_(body));
    }

    return jsonResponse_({ ok: false, error: '未対応のactionです: ' + action });
  } catch (err) {
    return jsonResponse_({ ok: false, error: err.message || String(err) });
  } finally {
    try {
      lock.releaseLock();
    } catch (_) {
      // ignore
    }
  }
}

function getAllData_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const partsSheet = getRequiredSheet_(ss, SHEET_NAMES.PARTS);
  const rulesSheet = getRequiredSheet_(ss, SHEET_NAMES.RULES);
  const logsSheet = getRequiredSheet_(ss, SHEET_NAMES.LOGS);

  const parts = readObjects_(partsSheet).map(function (r) {
    return {
      code: String(r['識別コード'] || '').trim(),
      name: String(r['品名'] || '').trim(),
      category: String(r['カテゴリ'] || '').trim(),
      location: String(r['棚番号'] || '').trim(),
      stock: Number(r['現在庫数'] || 0),
      reorderPoint: Number(r['発注点'] || 0),
      storageType: String(r['保管区分'] || '').trim(),
      note: String(r['備考'] || '').trim(),
    };
  }).filter(function (p) { return p.code; });

  const rules = readObjects_(rulesSheet).map(function (r) {
    return {
      group: String(r['区分'] || '').trim(),
      code: String(r['コード'] || '').trim(),
      label: String(r['名称・内容'] || '').trim(),
      note: String(r['備考'] || '').trim(),
    };
  }).filter(function (r) { return r.code; });

  const logs = readObjects_(logsSheet).map(function (r) {
    return {
      datetime: formatCellDate_(r['日時']),
      code: String(r['識別コード'] || '').trim(),
      name: String(r['品名'] || '').trim(),
      type: String(r['区分'] || '').trim(),
      qty: Number(r['数量'] || 0),
      staff: String(r['担当者'] || '').trim(),
      note: String(r['備考'] || '').trim(),
      requestId: String(r['リクエストID'] || '').trim(),
    };
  }).filter(function (l) { return l.code; }).reverse().slice(0, 200);

  return {
    ok: true,
    syncedAt: formatNow_(),
    parts: parts,
    rules: rules,
    logs: logs,
  };
}

function handleTransaction_(payload) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const partsSheet = getRequiredSheet_(ss, SHEET_NAMES.PARTS);
  const logsSheet = getRequiredSheet_(ss, SHEET_NAMES.LOGS);
  ensureRequestIdColumn_(logsSheet);

  const code = String(payload.code || '').trim().toUpperCase();
  const type = String(payload.type || '').trim();
  const qty = Number(payload.qty || 0);
  const staff = String(payload.staff || '担当者未設定').trim();
  const note = String(payload.note || '').trim();
  const requestId = String(payload.requestId || Utilities.getUuid()).trim();
  const datetime = String(payload.datetime || formatNow_()).trim();

  if (!code) return { ok: false, error: '識別コードが指定されていません。' };
  if (type !== '入庫' && type !== '出庫') {
    return { ok: false, error: '区分は「入庫」または「出庫」を指定してください。' };
  }
  if (!isFinite(qty) || qty <= 0) {
    return { ok: false, error: '数量は1以上の数値で指定してください。' };
  }

  // リクエストID重複チェック（二重送信防止）
  const existingLog = findLogByRequestId_(logsSheet, requestId);
  if (existingLog) {
    const partRow = findPartRow_(partsSheet, code);
    const currentStock = partRow ? Number(partsSheet.getRange(partRow, 5).getValue() || 0) : null;
    const reorderPoint = partRow ? Number(partsSheet.getRange(partRow, 6).getValue() || 0) : 0;
    return {
      ok: true,
      duplicate: true,
      requestId: requestId,
      code: code,
      currentStock: currentStock,
      reorderAlert: currentStock !== null && currentStock <= reorderPoint,
      message: 'すでに処理済みのリクエストです。',
    };
  }

  const rowIndex = findPartRow_(partsSheet, code);
  if (!rowIndex) {
    return { ok: false, code: 'NOT_FOUND', error: '未登録の識別コードです: ' + code };
  }

  const partValues = partsSheet.getRange(rowIndex, 1, 1, 8).getValues()[0];
  const partName = String(partValues[1] || '');
  const currentStock = Number(partValues[4] || 0);
  const reorderPoint = Number(partValues[5] || 0);

  const nextStock = type === '入庫' ? currentStock + qty : currentStock - qty;
  if (nextStock < 0) {
    return {
      ok: false,
      errorCode: 'NEGATIVE_STOCK',
      error: '出庫後の在庫がマイナスになります（現在庫: ' + currentStock + ' / 出庫数: ' + qty + '）。',
      currentStock: currentStock,
    };
  }

  // ログ追記（品名は部品マスタから自動参照）
  logsSheet.appendRow([datetime, code, partName, type, qty, staff, note, requestId]);

  // 在庫更新
  partsSheet.getRange(rowIndex, 5).setValue(nextStock);

  return {
    ok: true,
    duplicate: false,
    requestId: requestId,
    code: code,
    name: partName,
    type: type,
    qty: qty,
    currentStock: nextStock,
    reorderPoint: reorderPoint,
    reorderAlert: nextStock <= reorderPoint,
    datetime: datetime,
  };
}

function handleBatchTransaction_(payload) {
  const items = Array.isArray(payload.items) ? payload.items : [];
  if (!items.length) {
    return { ok: false, error: '一括登録する明細が空です。' };
  }
  const results = items.map(function (item) {
    return handleTransaction_(item);
  });
  return {
    ok: results.every(function (r) { return r.ok; }),
    results: results,
    syncedAt: formatNow_(),
  };
}

function handleUpsertPart_(payload) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const partsSheet = getRequiredSheet_(ss, SHEET_NAMES.PARTS);

  const part = payload.part || {};
  const code = String(part.code || '').trim().toUpperCase();
  const name = String(part.name || '').trim();
  const category = String(part.category || '').trim();
  const location = String(part.location || '').trim().toUpperCase();
  const stock = Number(part.stock || 0);
  const reorderPoint = Number(part.reorderPoint || 0);
  const storageType = String(part.storageType || '').trim();
  const note = String(part.note || '').trim();

  if (!code || !name || !category || !location) {
    return { ok: false, error: '識別コード・品名・カテゴリ・棚番号は必須です。' };
  }
  if (!/^SK-[A-E]\d{3}$/.test(code)) {
    return { ok: false, error: '識別コード形式が不正です（例: SK-A001）。' };
  }
  if (!/^[A-E]-(0[1-5])-[1-4]$/.test(location)) {
    return { ok: false, error: '棚番号形式が不正です（例: A-01-1）。' };
  }

  const existingRow = findPartRow_(partsSheet, code);
  const isCreate = Boolean(payload.isCreate);

  if (existingRow && isCreate) {
    return { ok: false, error: '識別コードが重複しています: ' + code };
  }

  const rowValues = [code, name, category, location, stock, reorderPoint, storageType, note];
  if (existingRow) {
    partsSheet.getRange(existingRow, 1, 1, 8).setValues([rowValues]);
  } else {
    partsSheet.appendRow(rowValues);
  }

  return {
    ok: true,
    updated: Boolean(existingRow),
    part: {
      code: code,
      name: name,
      category: category,
      location: location,
      stock: stock,
      reorderPoint: reorderPoint,
      storageType: storageType,
      note: note,
    },
  };
}

/**
 * 初期セットアップ用関数（GASエディタから1回実行）
 * 3シートとサンプルデータを自動生成します。
 */
function initializeDemoSheets() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  const partsData = [
    ['識別コード', '品名', 'カテゴリ', '棚番号', '現在庫数', '発注点', '保管区分', '備考'],
    ['SK-A001', '六角ボルト M6×20 (SUS)', 'A: 締結・金具類', 'A-01-1', 120, 50, '重量物・下段', 'SUS304 100本箱管理'],
    ['SK-A002', '六角ナット M6 (SUS)', 'A: 締結・金具類', 'A-01-2', 35, 60, '標準', '六角ボルトM6とセット使用'],
    ['SK-A003', '平ワッシャー M8 (ユニクロ)', 'A: 締結・金具類', 'A-02-4', 240, 100, '軽量小物・上段', '袋詰め保管'],
    ['SK-A004', 'L字アングルブラケット 50mm', 'A: 締結・金具類', 'A-03-1', 18, 20, '重量物・下段', '板厚3.2mm スチール'],
    ['SK-B001', '深溝玉軸受 6204ZZ', 'B: 軸受・駆動部品', 'B-01-1', 8, 10, '重量物・下段', 'モーター軸受標準品'],
    ['SK-B002', 'Vベルト A-42', 'B: 軸受・駆動部品', 'B-02-2', 14, 6, '標準', '搬送ライン2予備'],
    ['SK-B003', 'タイミングベルト S5M-600', 'B: 軸受・駆動部品', 'B-03-3', 5, 4, '軽量', '直動ユニット用'],
    ['SK-B004', 'カップリング フレキシブル 14-14', 'B: 軸受・駆動部品', 'B-04-2', 3, 5, '標準', 'アルミボディ'],
    ['SK-C001', '近接センサー M12 NPN', 'C: 電装・センサー類', 'C-01-3', 11, 5, '軽量', '直流3線式・検出距離4mm'],
    ['SK-C002', '光電センサー 反射型', 'C: 電装・センサー類', 'C-01-4', 2, 4, '軽量小物・上段', 'アンプ内蔵'],
    ['SK-C003', 'リレー 24VDC 4極', 'C: 電装・センサー類', 'C-02-4', 22, 10, '軽量小物・上段', 'ソケット別売'],
    ['SK-C004', '端子台 6P 20A', 'C: 電装・センサー類', 'C-03-2', 15, 8, '標準', '制御盤予備'],
    ['SK-D001', 'Oリング P-20 (NBR)', 'D: 樹脂・ゴム・シール類', 'D-01-4', 85, 40, '軽量小物・上段', '耐油ゴム・50個袋'],
    ['SK-D002', 'Oリング G-50 (バイトン)', 'D: 樹脂・ゴム・シール類', 'D-01-3', 12, 15, '軽量', '高温仕様'],
    ['SK-D003', '防振ゴム 30×30 M8', 'D: 樹脂・ゴム・シール類', 'D-02-2', 26, 12, '標準', '架台固定用'],
    ['SK-D004', 'ウレタンチューブ φ6 (黒)', 'D: 樹脂・ゴム・シール類', 'D-03-1', 45, 20, '重量物・下段', 'm単位管理'],
    ['SK-E001', 'ワンタッチ継手 ストレート φ6-R1/4', 'E: 配管・空圧・油圧部品', 'E-01-4', 32, 20, '軽量小物・上段', '空圧ライン共通'],
    ['SK-E002', 'エアーシリンダ φ32-100', 'E: 配管・空圧・油圧部品', 'E-02-1', 2, 2, '重量物・下段', 'マグネット付'],
    ['SK-E003', '電磁弁 5ポート 24VDC', 'E: 配管・空圧・油圧部品', 'E-03-2', 4, 3, '標準', 'ライン1・2共通'],
    ['SK-E004', '圧力計 0〜1.0MPa G1/4', 'E: 配管・空圧・油圧部品', 'E-04-3', 6, 4, '軽量', 'グリセリン入り'],
  ];

  const rulesData = [
    ['区分', 'コード', '名称・内容', '備考'],
    ['ゾーン', 'A', '締結・金具類', 'ボルト・ナット・ブラケット'],
    ['ゾーン', 'B', '軸受・駆動部品', 'ベアリング・ベルト・継手'],
    ['ゾーン', 'C', '電装・センサー類', 'センサー・リレー・端子台'],
    ['ゾーン', 'D', '樹脂・ゴム・シール類', 'Oリング・防振ゴム・チューブ'],
    ['ゾーン', 'E', '配管・空圧・油圧部品', '継手・シリンダ・電磁弁'],
    ['列番号', '01〜05', '通路から奥へ向かう棚の列番号', '2桁ゼロ埋め'],
    ['段数', '1', '重量物・下段', '腰より低い位置'],
    ['段数', '2', '標準', '最も取り出しやすい高さ'],
    ['段数', '3', '軽量', '目線付近'],
    ['段数', '4', '軽量小物・上段', '落下注意・プラケース管理'],
  ];

  const logsData = [
    ['日時', '識別コード', '品名', '区分', '数量', '担当者', '備考', 'リクエストID'],
    ['2026-12-26 09:15', 'SK-A001', '六角ボルト M6×20 (SUS)', '出庫', 20, '佐藤', 'ライン2保守用', 'SEED-001'],
    ['2026-12-26 10:40', 'SK-D001', 'Oリング P-20 (NBR)', '入庫', 50, '田中', '定期補充', 'SEED-002'],
    ['2026-12-26 13:20', 'SK-B001', '深溝玉軸受 6204ZZ', '出庫', 2, '鈴木', '装置交換用', 'SEED-003'],
    ['2026-12-26 15:05', 'SK-C002', '光電センサー 反射型', '出庫', 1, '高橋', 'ライン1修理', 'SEED-004'],
    ['2026-12-26 16:30', 'SK-E001', 'ワンタッチ継手 ストレート φ6-R1/4', '入庫', 15, '佐藤', '発注分入荷', 'SEED-005'],
  ];

  resetOrCreateSheet_(ss, SHEET_NAMES.PARTS, partsData);
  resetOrCreateSheet_(ss, SHEET_NAMES.RULES, rulesData);
  resetOrCreateSheet_(ss, SHEET_NAMES.LOGS, logsData);
}

// ---------- Helpers ----------

function resetOrCreateSheet_(ss, name, rows) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
  } else {
    sheet.clear();
  }
  sheet.getRange(1, 1, rows.length, rows[0].length).setValues(rows);
  sheet.setFrozenRows(1);
}

function getRequiredSheet_(ss, name) {
  const sheet = ss.getSheetByName(name);
  if (!sheet) throw new Error('シート「' + name + '」が見つかりません。initializeDemoSheets() を実行してください。');
  return sheet;
}

function ensureRequestIdColumn_(logsSheet) {
  const header = logsSheet.getRange(1, 1, 1, 8).getValues()[0];
  if (!header[7]) {
    logsSheet.getRange(1, 8).setValue('リクエストID');
  }
}

function readObjects_(sheet) {
  const values = sheet.getDataRange().getValues();
  if (values.length < 2) return [];
  const headers = values[0];
  return values.slice(1).map(function (row) {
    const obj = {};
    headers.forEach(function (h, i) { obj[h] = row[i]; });
    return obj;
  });
}

function findPartRow_(partsSheet, code) {
  const lastRow = partsSheet.getLastRow();
  if (lastRow < 2) return 0;
  const codes = partsSheet.getRange(2, 1, lastRow - 1, 1).getValues();
  for (let i = 0; i < codes.length; i++) {
    if (String(codes[i][0] || '').trim().toUpperCase() === code) {
      return i + 2;
    }
  }
  return 0;
}

function findLogByRequestId_(logsSheet, requestId) {
  const lastRow = logsSheet.getLastRow();
  if (lastRow < 2 || !requestId) return false;
  const ids = logsSheet.getRange(2, 8, lastRow - 1, 1).getValues();
  for (let i = 0; i < ids.length; i++) {
    if (String(ids[i][0] || '').trim() === requestId) return true;
  }
  return false;
}

function parseJsonBody_(e) {
  if (!e || !e.postData || !e.postData.contents) return {};
  return JSON.parse(e.postData.contents);
}

function verifyToken_(token) {
  if (API_TOKEN && String(token || '') !== API_TOKEN) {
    throw new Error('認証トークンが無効です。');
  }
}

function jsonResponse_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function formatNow_() {
  return Utilities.formatDate(new Date(), 'Asia/Tokyo', 'yyyy-MM-dd HH:mm');
}

function formatCellDate_(val) {
  if (val instanceof Date) {
    return Utilities.formatDate(val, 'Asia/Tokyo', 'yyyy-MM-dd HH:mm');
  }
  return String(val || '').trim();
}
