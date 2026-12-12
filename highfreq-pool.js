(function (global) {
  'use strict';

  var PREFS_KEY = 'hf_prefs';
  var REVIEW_KEY = 'hf_review_v1';
  var EXCLUDED_KEY = 'hf_excluded_v1';
  var SETTINGS_KEY = 'hf_settings_v1';
  var DAILY_KEY = 'hf_daily_v1';
  var SESSION_KEY = 'hf_session_v1';
  var ACTIVITY_DIRTY_KEY = 'learning_activity_dirty_v1';
  var DAY_MS = 86400000;

  var TIER_LABELS = {
    1: { code: 'T1', name: '核弹高频', cls: 'hf-tier-1' },
    2: { code: 'T2', name: '高复现核心', cls: 'hf-tier-2' },
    3: { code: 'T3', name: '中高频必刷', cls: 'hf-tier-3' },
    4: { code: 'T4', name: '稳定复现', cls: 'hf-tier-4' }
  };

  var state = {
    started: false,
    done: false,
    practiceOnly: false,
    pool: [],
    items: [],
    idx: 0,
    shown: false,
    initialSense: null,
    undo: null,
    stats: null,
    hardReinforcement: [],
    completionId: '',
    trashQuery: '',
    lastDeleted: null,
    toastTimer: null
  };

  var wordMapCache = null;
  var enrichIndexCache = null;

  function safeJson(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  }

  function safeSet(key, value) {
    try {
      localStorage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value));
      return true;
    } catch (e) {
      return false;
    }
  }

  function safeRemove(key) {
    try {
      localStorage.removeItem(key);
      return true;
    } catch (e) {
      return false;
    }
  }

  function cloneVal(v) {
    try { return JSON.parse(JSON.stringify(v)); } catch (e) { return v; }
  }

  function touchDirty() {
    safeSet(ACTIVITY_DIRTY_KEY, String(Date.now()));
  }

  function localDayKey(ts) {
    var d = new Date(ts || Date.now());
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function esc(str) {
    if (typeof global.escapeHTML === 'function') return global.escapeHTML(str);
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getAllWords() {
    return Array.isArray(global.HIGHFREQ_VOCAB_DATA) ? global.HIGHFREQ_VOCAB_DATA : [];
  }

  function getWordMap() {
    if (wordMapCache) return wordMapCache;
    var map = Object.create(null);
    getAllWords().forEach(function (item) {
      if (item && item.en) map[item.en.toLowerCase()] = item;
    });
    wordMapCache = map;
    return map;
  }

  function buildEnrichIndex() {
    if (enrichIndexCache && enrichIndexCache.hasHb === !!(Array.isArray(global.HONGBAOSHU) && global.HONGBAOSHU.length)) {
      return enrichIndexCache;
    }
    var vocabMap = Object.create(null);
    if (Array.isArray(global.VOCAB)) {
      for (var i = 0; i < global.VOCAB.length; i++) {
        var vw = global.VOCAB[i];
        if (vw && vw.en) {
          var vk = String(vw.en).toLowerCase().trim();
          if (!vocabMap[vk]) vocabMap[vk] = vw;
        }
      }
    }
    var hbMap = Object.create(null);
    var hasHb = false;
    if (Array.isArray(global.HONGBAOSHU) && global.HONGBAOSHU.length) {
      hasHb = true;
      for (var j = 0; j < global.HONGBAOSHU.length; j++) {
        var hw = global.HONGBAOSHU[j];
        if (hw && hw.en) {
          var hk = String(hw.en).toLowerCase().trim();
          if (!hbMap[hk]) hbMap[hk] = hw;
        }
      }
    }
    enrichIndexCache = { vocabMap: vocabMap, hbMap: hbMap, hasHb: hasHb };
    return enrichIndexCache;
  }

  function enrichWord(base) {
    if (!base) return base;
    var idx = buildEnrichIndex();
    var k = String(base.en || '').toLowerCase().trim();
    var v = idx.vocabMap[k];
    var h = idx.hbMap[k];
    var merged = Object.assign({}, base);
    // Keep PDF's core exam meaning as primary cn
    merged.cn = base.cn;
    if (v) {
      if (v.cn_note) merged.cn_note = v.cn_note;
      if (v.ex) merged.ex = v.ex;
      if (v.ex_cn) merged.ex_cn = v.ex_cn;
      if (v.examples && Array.isArray(v.examples)) merged.examples = v.examples;
      if (v.phonetic && !merged.phonetic) merged.phonetic = v.phonetic;
      if (v.cn && v.cn !== base.cn) merged.vocabCn = v.cn;
    }
    if (h) {
      if (!merged.phonetic && h.phonetic) merged.phonetic = h.phonetic;
      if (!merged.cn_note && h.cn_note) merged.cn_note = h.cn_note;
      if (!merged.ex && h.ex) merged.ex = h.ex;
      if (!merged.ex_cn && h.ex_cn) merged.ex_cn = h.ex_cn;
      if (!merged.examples && Array.isArray(h.examples)) merged.examples = h.examples;
      if (!merged.roots && h.roots) merged.roots = h.roots;
      if (!merged.synonyms && h.synonyms) merged.synonyms = h.synonyms;
      if (h.cn && h.cn !== base.cn) merged.hbCn = h.cn;
    }
    return merged;
  }

  function loadPrefs() { return safeJson(PREFS_KEY, {}); }
  function savePrefs(p) {
    if (p && Object.keys(p).length) safeSet(PREFS_KEY, p);
    else safeRemove(PREFS_KEY);
    touchDirty();
  }

  function loadReviewMeta() { return safeJson(REVIEW_KEY, {}); }
  function saveReviewMeta(m) {
    if (m && Object.keys(m).length) safeSet(REVIEW_KEY, m);
    else safeRemove(REVIEW_KEY);
    touchDirty();
  }

  function loadExcluded() { return safeJson(EXCLUDED_KEY, {}); }
  function saveExcluded(e) {
    if (e && Object.keys(e).length) safeSet(EXCLUDED_KEY, e);
    else safeRemove(EXCLUDED_KEY);
    touchDirty();
  }

  function loadSettings() {
    var s = safeJson(SETTINGS_KEY, {});
    var filter = typeof s.filter === 'string' ? s.filter : 'all';
    var limit = Number(s.limit) || 30;
    if (limit < 10) limit = 10;
    if (limit > 560) limit = 560;
    return { filter: filter, limit: limit };
  }

  function saveSettings(partial) {
    var cur = loadSettings();
    var next = Object.assign(cur, partial || {});
    safeSet(SETTINGS_KEY, next);
    touchDirty();
    return next;
  }

  function loadDaily() {
    var raw = safeJson(DAILY_KEY, {});
    return {
      days: (raw && raw.days && typeof raw.days === 'object') ? raw.days : {},
      rated: (raw && raw.rated && typeof raw.rated === 'object') ? raw.rated : {}
    };
  }

  function saveDaily(d) {
    safeSet(DAILY_KEY, d);
    touchDirty();
  }

  function getTodayStats() {
    var d = loadDaily();
    var key = localDayKey();
    var row = d.days[key] || {};
    return {
      completed: Number(row.completed) || 0,
      familiar: Number(row.familiar) || 0,
      hard: Number(row.hard) || 0,
      sessions: Number(row.sessions) || 0
    };
  }

  function isRatedToday(en) {
    var d = loadDaily();
    var key = localDayKey();
    return !!(d.rated[key] && d.rated[key][en]);
  }

  function markRatedToday(en, delta) {
    var d = loadDaily();
    var key = localDayKey();
    if (!d.rated[key]) d.rated[key] = {};
    if (delta > 0) d.rated[key][en] = 1;
    else delete d.rated[key][en];
    saveDaily(d);
  }

  function recordCompletion() {
    if (state.practiceOnly || !state.stats || state.completionId === state.stats.id) return;
    var d = loadDaily();
    var key = localDayKey();
    if (!d.days[key]) d.days[key] = { completed: 0, familiar: 0, hard: 0, sessions: 0 };
    var uniqueCount = state.items.filter(function (it) { return it && !it.isRepeat && !it.isSpacer; }).length;
    d.days[key].completed = (Number(d.days[key].completed) || 0) + uniqueCount;
    d.days[key].familiar = (Number(d.days[key].familiar) || 0) + (Number(state.stats.familiar) || 0);
    d.days[key].hard = (Number(d.days[key].hard) || 0) + (Number(state.stats.hard) || 0);
    d.days[key].sessions = (Number(d.days[key].sessions) || 0) + 1;
    state.completionId = state.stats.id;
    saveDaily(d);
  }

  function removeCompletion() {
    if (!state.completionId || state.practiceOnly || !state.stats) return;
    var d = loadDaily();
    var key = localDayKey();
    if (d.days[key]) {
      var uniqueCount = state.items.filter(function (it) { return it && !it.isRepeat && !it.isSpacer; }).length;
      d.days[key].completed = Math.max(0, (Number(d.days[key].completed) || 0) - uniqueCount);
      d.days[key].familiar = Math.max(0, (Number(d.days[key].familiar) || 0) - (Number(state.stats.familiar) || 0));
      d.days[key].hard = Math.max(0, (Number(d.days[key].hard) || 0) - (Number(state.stats.hard) || 0));
      d.days[key].sessions = Math.max(0, (Number(d.days[key].sessions) || 0) - 1);
      saveDaily(d);
    }
    state.completionId = '';
  }

  // ==================== SRS ENGINE (mirrors ReviewCore) ====================
  function normalizeRating(v) {
    if (typeof global.ReviewCore !== 'undefined' && global.ReviewCore.normalizeRating) {
      return global.ReviewCore.normalizeRating(v);
    }
    if (v === true) return 'familiar';
    if (v === false) return 'forget';
    var s = String(v || '').toLowerCase().trim();
    if (s === 'familiar' || s === 'forget' || s === 'uncertain' || s === 'mastered') return s;
    if (s === 'hard') return 'forget';
    if (s === 'easy') return 'mastered';
    return 'forget';
  }

  function effectiveDueAt(entry) {
    if (!entry) return 0;
    var nextDue = Number(entry.nextDueAt) || 0;
    var hardDue = Number(entry.hardDueAt) || 0;
    if (nextDue && hardDue) return Math.min(nextDue, hardDue);
    return nextDue || hardDue || 0;
  }

  function applySrsRating(en, ratingOrFamiliar) {
    var rating = normalizeRating(ratingOrFamiliar);
    var isFamiliar = (rating === 'familiar' || rating === 'mastered');
    var prefs = loadPrefs();
    var hadPref = Object.prototype.hasOwnProperty.call(prefs, en);
    var oldPref = hadPref ? prefs[en] : null;
    prefs[en] = rating === 'mastered' ? 'mastered' : (isFamiliar ? 'familiar' : 'hard');
    savePrefs(prefs);

    var meta = loadReviewMeta();
    var hadReview = Object.prototype.hasOwnProperty.call(meta, en);
    var oldReview = hadReview ? cloneVal(meta[en]) : null;
    var old = oldReview || {};

    var now = Date.now();
    var next = {
      streak: Number(old.streak) || 0,
      lapses: Number(old.lapses) || 0,
      intervalDays: Number(old.intervalDays) || 0,
      hardHits: Number(old.hardHits) || 0,
      lastRating: rating
    };

    if (rating === 'familiar') {
      next.streak++;
      var intervals = [1, 3, 7, 14, 30, 60, 120];
      var baseInterval = next.streak <= intervals.length
        ? intervals[next.streak - 1]
        : Math.round((Number(old.intervalDays) || 60) * 1.8);
      if (baseInterval >= 7) {
        var jitterRatio = 0.85 + Math.random() * 0.3;
        next.intervalDays = Math.max(5, Math.round(baseInterval * jitterRatio));
      } else {
        next.intervalDays = baseInterval;
      }
      next.hardDueAt = 0;
      next.hardHits = 0;
    } else if (rating === 'mastered') {
      next.streak = Math.max(next.streak, 7) + 2;
      next.intervalDays = 36500;
      next.hardDueAt = 0;
      next.hardHits = 0;
    } else if (rating === 'uncertain') {
      next.streak = Math.max(0, Math.floor(next.streak * 0.5));
      next.hardHits++;
      var prevInterval = old.lastRating === 'mastered' ? 14 : Math.min(30, Number(old.intervalDays) || 2);
      next.intervalDays = Math.max(1, Math.round(prevInterval * 0.5));
      next.hardDueAt = now + next.intervalDays * DAY_MS;
    } else {
      next.streak = 0;
      next.lapses++;
      next.hardHits++;
      next.intervalDays = 1;
      next.hardDueAt = now + next.intervalDays * DAY_MS;
    }
    next.lastReviewAt = now;
    next.nextDueAt = now + next.intervalDays * DAY_MS;

    if (rating === 'familiar' && typeof global.ReviewCore !== 'undefined' && global.ReviewCore.isSprintMode && global.ReviewCore.isSprintMode()) {
      var daysLeft = global.ReviewCore.getExamDaysLeft ? global.ReviewCore.getExamDaysLeft(now) : 0;
      if (daysLeft > 4) {
        var capAt = now + (daysLeft - 3) * DAY_MS;
        if (next.nextDueAt > capAt) {
          next.nextDueAt = Math.max(now + DAY_MS, capAt);
          next.intervalDays = Math.max(1, Math.round((next.nextDueAt - now) / DAY_MS));
          next.examCapped = true;
        }
      }
    }

    meta[en] = next;
    saveReviewMeta(meta);

    return {
      en: en,
      hadPref: hadPref,
      oldPref: oldPref,
      hadReview: hadReview,
      oldReview: oldReview,
      rating: rating,
      next: next
    };
  }

  function undoSrsRating(snap) {
    if (!snap || !snap.en) return;
    var prefs = loadPrefs();
    if (snap.hadPref) prefs[snap.en] = snap.oldPref;
    else delete prefs[snap.en];
    savePrefs(prefs);

    var meta = loadReviewMeta();
    if (snap.hadReview && snap.oldReview) meta[snap.en] = snap.oldReview;
    else delete meta[snap.en];
    saveReviewMeta(meta);
  }

  // ==================== DELETE / RESTORE (TRASH) ====================
  function excludeWord(wordObj, reason) {
    if (!wordObj || !wordObj.en) return null;
    var en = wordObj.en;
    var excluded = loadExcluded();
    if (excluded[en]) return excluded[en];

    var prefs = loadPrefs();
    var hadPref = Object.prototype.hasOwnProperty.call(prefs, en);
    var oldPref = hadPref ? prefs[en] : null;
    if (hadPref) {
      delete prefs[en];
      savePrefs(prefs);
    }

    var meta = loadReviewMeta();
    var hadReview = Object.prototype.hasOwnProperty.call(meta, en);
    var oldReview = hadReview ? cloneVal(meta[en]) : null;
    if (hadReview) {
      delete meta[en];
      saveReviewMeta(meta);
    }

    var record = {
      en: en,
      cn: wordObj.cn || '',
      tier: wordObj.tier || 4,
      tierRank: wordObj.tierRank || 0,
      rank: wordObj.rank || 0,
      passages: wordObj.passages || 0,
      count: wordObj.count || 0,
      years: wordObj.years || 0,
      archivedAt: Date.now(),
      reason: reason || 'manual',
      hadPref: hadPref,
      oldPref: oldPref,
      hadReview: hadReview,
      oldReview: oldReview
    };
    excluded[en] = record;
    saveExcluded(excluded);
    return record;
  }

  function restoreWord(en) {
    if (!en) return false;
    var excluded = loadExcluded();
    var rec = excluded[en];
    if (!rec) return false;

    if (rec.hadPref) {
      var prefs = loadPrefs();
      prefs[en] = rec.oldPref;
      savePrefs(prefs);
    }
    if (rec.hadReview && rec.oldReview) {
      var meta = loadReviewMeta();
      meta[en] = cloneVal(rec.oldReview);
      saveReviewMeta(meta);
    }
    delete excluded[en];
    saveExcluded(excluded);
    return true;
  }

  function restoreAllWords() {
    var excluded = loadExcluded();
    var keys = Object.keys(excluded);
    if (!keys.length) return 0;
    var prefs = loadPrefs();
    var meta = loadReviewMeta();
    keys.forEach(function (en) {
      var rec = excluded[en];
      if (!rec) return;
      if (rec.hadPref) prefs[en] = rec.oldPref;
      if (rec.hadReview && rec.oldReview) meta[en] = cloneVal(rec.oldReview);
    });
    savePrefs(prefs);
    saveReviewMeta(meta);
    saveExcluded({});
    return keys.length;
  }

  // ==================== SESSION PERSISTENCE ====================
  function saveSession() {
    if (!state.started || state.done || !state.items.length) {
      clearSession();
      return;
    }
    var payload = {
      day: localDayKey(),
      idx: state.idx,
      practiceOnly: !!state.practiceOnly,
      stats: state.stats,
      filter: loadSettings().filter,
      items: state.items.map(function (it) {
        return {
          en: it.en,
          kind: it.kind || 'fresh',
          dueAt: it.dueAt || 0,
          lapses: it.lapses || 0,
          isRepeat: !!it.isRepeat,
          repeatType: it.repeatType || '',
          repeatStage: it.repeatStage || 0,
          repeatCount: it.repeatCount || 0,
          leechFinalTry: !!it.leechFinalTry,
          isSpacer: !!it.isSpacer,
          spacerTargetEn: it.spacerTargetEn || '',
          hasRated: !!it.hasRated
        };
      }),
      hardReinforcement: state.hardReinforcement.map(function (it) { return it.en; }),
      savedAt: Date.now()
    };
    safeSet(SESSION_KEY, payload);
  }

  function clearSession() {
    safeRemove(SESSION_KEY);
  }

  function restoreSession() {
    var saved = safeJson(SESSION_KEY, null);
    if (!saved || !Array.isArray(saved.items) || !saved.items.length) return false;
    var excluded = loadExcluded();
    var map = getWordMap();
    var restored = [];
    saved.items.forEach(function (row) {
      if (!row || !row.en || excluded[row.en]) return;
      var base = map[row.en.toLowerCase()];
      if (!base) return;
      restored.push(Object.assign({}, row, {
        source: 'highfreq',
        item: enrichWord(base)
      }));
    });
    if (!restored.length) {
      clearSession();
      return false;
    }
    state.items = restored;
    state.idx = Math.min(Math.max(0, Number(saved.idx) || 0), restored.length - 1);
    state.practiceOnly = !!saved.practiceOnly;
    state.stats = saved.stats || { id: Date.now().toString(36), target: restored.length, familiar: 0, hard: 0, due: 0, startedAt: Date.now() };
    state.hardReinforcement = [];
    if (Array.isArray(saved.hardReinforcement)) {
      saved.hardReinforcement.forEach(function (en) {
        if (!excluded[en] && map[en.toLowerCase()]) {
          state.hardReinforcement.push({ en: en, source: 'highfreq', kind: 'hard', item: enrichWord(map[en.toLowerCase()]) });
        }
      });
    }
    state.started = true;
    state.done = false;
    state.shown = false;
    state.initialSense = null;
    state.undo = null;
    return true;
  }

  // ==================== POOL BUILDING & STATS ====================
  function matchesFilter(w, filter) {
    if (!w) return false;
    if (!filter || filter === 'all') return true;
    if (filter === 't1') return w.tier === 1;
    if (filter === 't2') return w.tier === 2;
    if (filter === 't3') return w.tier === 3;
    if (filter === 't4') return w.tier === 4;
    if (filter === 'key_forget') return Array.isArray(w.tags) && w.tags.indexOf('重点忘记') !== -1;
    if (filter === 'trick') return Array.isArray(w.tags) && w.tags.indexOf('熟词僻义') !== -1;
    return true;
  }

  function getSummaryCounts() {
    var all = getAllWords();
    var excluded = loadExcluded();
    var meta = loadReviewMeta();
    var prefs = loadPrefs();
    var now = Date.now();
    var total = all.length;
    var removed = 0;
    var active = 0;
    var mastered = 0;
    var due = 0;
    var hard = 0;
    var fresh = 0;
    var filterCounts = { all: 0, t1: 0, t2: 0, t3: 0, t4: 0, key_forget: 0, trick: 0 };

    all.forEach(function (w) {
      if (excluded[w.en]) {
        removed++;
        return;
      }
      active++;
      filterCounts.all++;
      filterCounts['t' + w.tier]++;
      if (Array.isArray(w.tags)) {
        if (w.tags.indexOf('重点忘记') !== -1) filterCounts.key_forget++;
        if (w.tags.indexOf('熟词僻义') !== -1) filterCounts.trick++;
      }
      var m = meta[w.en];
      var p = prefs[w.en];
      if (p === 'mastered' || (m && m.lastRating === 'mastered')) {
        mastered++;
      } else if (!m) {
        fresh++;
      } else {
        var dAt = effectiveDueAt(m);
        if (dAt && dAt <= now) due++;
        else if (p === 'hard' || m.lastRating === 'forget' || m.lastRating === 'uncertain') hard++;
      }
    });

    return {
      total: total,
      active: active,
      removed: removed,
      mastered: mastered,
      due: due,
      hard: hard,
      fresh: fresh,
      filterCounts: filterCounts
    };
  }

  function buildPool(filter, includeRatedToday) {
    var all = getAllWords();
    var excluded = loadExcluded();
    var meta = loadReviewMeta();
    var prefs = loadPrefs();
    var now = Date.now();
    var dueList = [];
    var hardList = [];
    var freshList = [];

    all.forEach(function (w) {
      if (excluded[w.en]) return;
      if (!matchesFilter(w, filter)) return;
      var m = meta[w.en];
      var p = prefs[w.en];
      if (p === 'mastered' || (m && m.lastRating === 'mastered')) return;
      if (!includeRatedToday && isRatedToday(w.en)) return;

      var enriched = enrichWord(w);
      if (!m) {
        freshList.push({
          en: w.en,
          source: 'highfreq',
          kind: 'fresh',
          dueAt: 0,
          lapses: 0,
          rank: w.rank,
          item: enriched
        });
      } else {
        var dAt = effectiveDueAt(m);
        if (dAt && dAt <= now) {
          dueList.push({
            en: w.en,
            source: 'highfreq',
            kind: 'due',
            dueAt: dAt,
            lapses: Number(m.lapses) || 0,
            rank: w.rank,
            item: enriched
          });
        } else if (p === 'hard' || m.lastRating === 'forget' || m.lastRating === 'uncertain') {
          hardList.push({
            en: w.en,
            source: 'highfreq',
            kind: 'hard',
            dueAt: dAt,
            lapses: Number(m.lapses) || 0,
            rank: w.rank,
            item: enriched
          });
        }
      }
    });

    // Strict PDF rank order within each priority bucket:
    // Due first (most overdue / highest frequency), then hard, then fresh in strict T1->T4 order
    dueList.sort(function (a, b) {
      if (a.rank !== b.rank) return a.rank - b.rank;
      return (a.dueAt || 0) - (b.dueAt || 0);
    });
    hardList.sort(function (a, b) { return a.rank - b.rank; });
    freshList.sort(function (a, b) { return a.rank - b.rank; });

    return dueList.concat(hardList, freshList);
  }

  // ==================== TOAST (5s UNDO ON DELETE) ====================
  function clearToast() {
    if (state.toastTimer) {
      clearTimeout(state.toastTimer);
      state.toastTimer = null;
    }
    var el = document.getElementById('hfDeleteToast');
    if (el) el.classList.remove('show');
  }

  function showDeleteToast(en) {
    clearToast();
    var el = document.getElementById('hfDeleteToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'hfDeleteToast';
      el.className = 'hf-undo-toast';
      document.body.appendChild(el);
    }
    el.innerHTML =
      '<span class="hf-undo-toast-text">' +
        '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>' +
        '<span>已移出「<strong>' + esc(en) + '</strong>」</span>' +
      '</span>' +
      '<button type="button" class="hf-undo-toast-btn" onclick="HighFreqPool.undoLastDelete()">撤销</button>';
    void el.offsetWidth;
    el.classList.add('show');
    state.toastTimer = setTimeout(function () {
      el.classList.remove('show');
      state.toastTimer = null;
    }, 5000);
  }

  function showFeedback(text) {
    if (typeof global.showScheduleFeedback === 'function') {
      global.showScheduleFeedback(text, 'review');
    }
  }

  function formatRatingHint(rating, next) {
    if (rating === 'mastered') return '已熟知 · 永久斩词';
    if (rating === 'forget') return '已记为不熟 · 组内重现 + 明天复习';
    if (rating === 'uncertain') return '模糊 · 组内回马枪 + ' + (next && next.intervalDays ? next.intervalDays : 1) + ' 天后复习';
    return '认识 · ' + (next && next.intervalDays ? next.intervalDays : 1) + ' 天后复习';
  }

  // ==================== SVG ICONS ====================
  var ICONS = {
    trash: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>',
    restore: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/></svg>',
    speaker: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>',
    undo: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5v0a5.5 5.5 0 0 1-5.5 5.5H11"/></svg>'
  };

  function renderRateBar(isShown) {
    var flowMode = typeof global.getReciteFlowMode === 'function' ? global.getReciteFlowMode() : 'two_stage';
    if (flowMode === 'direct_4tier') isShown = true;
    if (!isShown) {
      return '<div class="recite-rate-actions recite-rate-phase1" id="hfRateActions">' +
        '<button class="recite-rate-btn recite-rate-forget" onclick="HighFreqPool.showCard(&quot;unfamiliar&quot;)" title="快捷键 1">' +
          '<svg class="rate-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>' +
          '<span class="rate-name">不认识</span>' +
          '<span class="rate-hint">看释义学</span>' +
        '</button>' +
        '<button class="recite-rate-btn recite-reveal-trigger" onclick="HighFreqPool.showCard(&quot;familiar&quot;)" title="快捷键 空格">' +
          '<svg class="rate-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.06 12.35a1 1 0 0 1 0-.7C3.45 8.1 7.11 5.5 12 5.5s8.55 2.6 9.94 6.15a1 1 0 0 1 0 .7C20.55 15.9 16.89 18.5 12 18.5s-8.55-2.6-9.94-6.15Z"/><circle cx="12" cy="12" r="3"/></svg>' +
          '<span class="rate-name">认识</span>' +
          '<span class="rate-hint">翻面核对</span>' +
        '</button>' +
      '</div>';
    }
    if (state.initialSense === 'unfamiliar') {
      return '<div class="recite-rate-actions recite-rate-unfamiliar" id="hfRateActions">' +
        '<button class="recite-rate-btn recite-rate-forget recite-rate-affirm" onclick="HighFreqPool.rate(&quot;forget&quot;)" title="快捷键 1 / 空格">' +
          '<svg class="rate-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/><path d="M5 12h10"/></svg>' +
          '<span class="rate-name">记住了 · 下一词</span>' +
          '<span class="rate-hint">本轮重现</span>' +
        '</button>' +
        '<button class="recite-rate-btn recite-rate-uncertain" onclick="HighFreqPool.rate(&quot;uncertain&quot;)" title="快捷键 2">' +
          '<svg class="rate-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>' +
          '<span class="rate-name">模糊</span>' +
          '<span class="rate-hint">有点印象</span>' +
        '</button>' +
        '<button class="recite-rate-btn recite-rate-familiar" onclick="HighFreqPool.rate(&quot;familiar&quot;)" title="快捷键 3">' +
          '<svg class="rate-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="16 9 10.5 14.5 8 12"/></svg>' +
          '<span class="rate-name">其实认识</span>' +
          '<span class="rate-hint">看懂释义</span>' +
        '</button>' +
      '</div>';
    }
    return '<div class="recite-rate-actions recite-rate-4tier" id="hfRateActions">' +
      '<button class="recite-rate-btn recite-rate-forget" onclick="HighFreqPool.rate(&quot;forget&quot;)" title="快捷键 1">' +
        '<svg class="rate-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>' +
        '<span class="rate-name">记错了</span>' +
        '<span class="rate-hint">本轮重现</span>' +
      '</button>' +
      '<button class="recite-rate-btn recite-rate-uncertain" onclick="HighFreqPool.rate(&quot;uncertain&quot;)" title="快捷键 2">' +
        '<svg class="rate-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>' +
        '<span class="rate-name">模糊</span>' +
        '<span class="rate-hint">巩固重现</span>' +
      '</button>' +
      '<button class="recite-rate-btn recite-rate-familiar" onclick="HighFreqPool.rate(&quot;familiar&quot;)" title="快捷键 3">' +
        '<svg class="rate-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="16 9 10.5 14.5 8 12"/></svg>' +
        '<span class="rate-name">认识</span>' +
        '<span class="rate-hint">顺利通过</span>' +
      '</button>' +
      '<button class="recite-rate-btn recite-rate-mastered" onclick="HighFreqPool.rate(&quot;mastered&quot;)" title="快捷键 4">' +
        '<svg class="rate-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="7 12 12 17 22 7"/><polyline points="2 12 7 17"/></svg>' +
        '<span class="rate-name">熟知</span>' +
        '<span class="rate-hint">永久斩词</span>' +
      '</button>' +
    '</div>';
  }

  function updateTrashBadges() {
    var count = Object.keys(loadExcluded()).length;
    var navBadge = document.getElementById('hfNavTrashCount');
    if (navBadge) navBadge.textContent = String(count);
    updateHomeEntryStats();
  }

  function updateHomeEntryStats() {
    var s = getSummaryCounts();
    var homeMeta = document.getElementById('statHighFreqMeta');
    if (homeMeta) {
      var doneCount = s.mastered + s.removed;
      homeMeta.textContent = s.active + ' 词在池 · ' + s.mastered + ' 熟知' + (s.removed ? (' · ' + s.removed + ' 已移出') : '');
      var bar = document.getElementById('homeHighFreqBar');
      if (bar) {
        var pct = s.total ? Math.min(100, Math.round((doneCount / s.total) * 100)) : 0;
        bar.style.width = pct + '%';
      }
    }
    var libMeta = document.getElementById('libraryHighFreqMeta');
    if (libMeta) {
      libMeta.textContent = s.active + ' 词在池 · 12 年真题按考频降序 · 主动回忆四档筛查';
    }
  }

  // ==================== RENDER MAIN VIEW ====================
  function render() {
    var c = document.getElementById('highFreqContainer');
    if (!c) return;
    updateTrashBadges();

    if (!state.started) {
      renderSetup(c);
      return;
    }
    if (!state.items.length) {
      c.innerHTML = '<div class="recite-setup"><div class="review-empty">当前筛选下没有可背诵的单词。</div><button class="task-button" onclick="HighFreqPool.backToSetup()">返回筛选设置</button></div>';
      return;
    }
    if (state.done) {
      renderDone(c);
      return;
    }
    renderCard(c);
  }

  function renderSetup(c) {
    var settings = loadSettings();
    var summary = getSummaryCounts();
    state.pool = buildPool(settings.filter, false);

    var filters = [
      { id: 'all', label: '全部梯队', count: summary.filterCounts.all },
      { id: 't1', label: 'T1 核弹', count: summary.filterCounts.t1 },
      { id: 't2', label: 'T2 高复现', count: summary.filterCounts.t2 },
      { id: 't3', label: 'T3 中高频', count: summary.filterCounts.t3 },
      { id: 't4', label: 'T4 稳定', count: summary.filterCounts.t4 },
      { id: 'key_forget', label: '重点忘记', count: summary.filterCounts.key_forget, accent: 'danger' },
      { id: 'trick', label: '熟词僻义', count: summary.filterCounts.trick, accent: 'warn' }
    ];

    var filterHtml = '<div class="hf-filter-grid">' + filters.map(function (f) {
      var active = settings.filter === f.id ? ' active' : '';
      var accent = f.accent ? (' is-' + f.accent) : '';
      return '<button type="button" class="hf-filter-chip' + active + accent + '" onclick="HighFreqPool.chooseFilter(&quot;' + f.id + '&quot;)">' +
        '<span>' + f.label + '</span>' +
        '<em>' + f.count + '</em>' +
      '</button>';
    }).join('') + '</div>';

    var poolDue = 0, poolHard = 0, poolFresh = 0;
    state.pool.forEach(function (it) {
      if (it.kind === 'due') poolDue++;
      else if (it.kind === 'hard') poolHard++;
      else poolFresh++;
    });

    var statsHtml = '<div class="debt-breakdown-grid">' +
      '<div class="debt-stat-box"><span class="debt-stat-num fresh">' + poolFresh + '</span><span class="debt-stat-lbl">待筛新词</span></div>' +
      '<div class="debt-stat-box"><span class="debt-stat-num overdue">' + poolDue + '</span><span class="debt-stat-lbl">到期复习</span></div>' +
      '<div class="debt-stat-box"><span class="debt-stat-num hard">' + poolHard + '</span><span class="debt-stat-lbl">不熟巩固</span></div>' +
      '<div class="debt-stat-box"><span class="debt-stat-num" style="color:var(--ok,#15803d)">' + summary.mastered + '</span><span class="debt-stat-lbl">已熟知</span></div>' +
    '</div>';

    var selected = settings.limit;
    var choices = [20, 30, 50, 60, 80, 100];
    var isCustom = choices.indexOf(selected) < 0;
    var limitButtons = choices.map(function (n) {
      return '<button type="button" class="recite-limit' + (selected === n ? ' active' : '') + '" onclick="HighFreqPool.chooseLimit(' + n + ')">' + n + '</button>';
    }).join('');

    var planned = Math.min(selected, state.pool.length);
    var actionHtml = '';
    if (state.pool.length > 0) {
      actionHtml =
        '<div class="recite-limit-grid">' + limitButtons + '</div>' +
        '<div class="recite-custom-row">' +
          '<span class="recite-custom-label">自定义词量：</span>' +
          '<input type="number" id="hfCustomLimitInput" class="recite-custom-input" min="10" max="560" step="5" value="' + selected + '" onkeydown="if(event.key===&quot;Enter&quot;)HighFreqPool.applyCustomLimit(this.value)">' +
          '<button type="button" class="recite-custom-btn" onclick="HighFreqPool.applyCustomLimit(document.getElementById(&quot;hfCustomLimitInput&quot;).value)">设定</button>' +
          (isCustom ? '<span class="recite-custom-tag">当前: ' + selected + ' 词</span>' : '') +
        '</div>' +
        '<div class="recite-availability">当前筛选今日待筛 ' + state.pool.length + ' 词 · 严格按考频降序推进 · 误删可随时从回收站恢复</div>' +
        '<button type="button" class="task-button" onclick="HighFreqPool.start()">开始筛查 ' + planned + ' 词</button>';
    } else {
      var anyActive = buildPool(settings.filter, true);
      actionHtml =
        '<div class="review-empty" style="margin:12px 0;">当前筛选下今日待筛已清零。' +
        (anyActive.length ? '<br>还有 ' + anyActive.length + ' 个未熟知词今日已评过，可加练一轮。' : '') + '</div>' +
        (anyActive.length ? '<button type="button" class="task-button" onclick="HighFreqPool.startPracticeAll()">加练本筛选（不推进间隔）</button>' : '');
    }

    var trashBarHtml =
      '<div class="hf-trash-entry-bar">' +
        '<button type="button" class="hf-trash-entry-btn" onclick="HighFreqPool.openTrash()">' +
          '<span class="hf-trash-entry-left">' + ICONS.trash + '<span>回收站 · 已移出队列</span></span>' +
          '<span class="hf-trash-entry-count">' + summary.removed + ' 词 ›</span>' +
        '</button>' +
      '</div>';

    c.innerHTML = '<div class="recite-setup">' +
      '<div class="recite-setup-header">' +
        '<h2>真题高频 560 词 · 独立筛查池</h2>' +
        '<div class="debt-badge debt-badge-healthy"><span>在池 ' + summary.active + ' / ' + summary.total + '</span></div>' +
      '</div>' +
      '<p>2014–2025 考研英语一 84 单元按「篇数 → 次数 → 年份」降序分级。点击卡片删除键即可秒移出队列，误删可随时撤回或从回收站恢复。</p>' +
      filterHtml +
      statsHtml +
      actionHtml +
      trashBarHtml +
    '</div>';
  }

  function renderDone(c) {
    var day = getTodayStats();
    var title = state.practiceOnly ? '高频加练完成' : '本轮真题高频筛查完成';
    var uniqueCount = state.items.filter(function (it) { return it && !it.isRepeat && !it.isSpacer; }).length;
    var repeatNote = state.practiceOnly
      ? '本轮为加练轮，未再次推进复习间隔。'
      : '同一天已评分词默认不再进入新任务，下次按间隔自动到期。';
    c.innerHTML =
      '<div class="recite-summary">' +
        '<h2>' + title + '</h2>' +
        '<div class="recite-summary-sub">本次 ' + uniqueCount + ' 词 · 今日累计 ' + day.completed + ' 词</div>' +
        '<div class="recite-summary-grid">' +
          '<div class="recite-summary-stat"><div class="recite-summary-num">' + (state.stats ? state.stats.familiar : 0) + '</div><div class="recite-summary-label">本次认识/熟知</div></div>' +
          '<div class="recite-summary-stat"><div class="recite-summary-num">' + (state.stats ? state.stats.hard : 0) + '</div><div class="recite-summary-label">本次不熟/模糊</div></div>' +
          '<div class="recite-summary-stat"><div class="recite-summary-num">' + (state.stats ? state.stats.due : 0) + '</div><div class="recite-summary-label">其中到期词</div></div>' +
          '<div class="recite-summary-stat"><div class="recite-summary-num">' + Object.keys(loadExcluded()).length + '</div><div class="recite-summary-label">已移出回收站</div></div>' +
        '</div>' +
        '<div class="daily-review-note">今日累计：熟悉 ' + day.familiar + ' · 不熟 ' + day.hard + ' · 完成 ' + day.sessions + ' 轮<br>' + repeatNote + '</div>' +
        (!state.practiceOnly && state.hardReinforcement.length
          ? '<button type="button" class="task-button" onclick="HighFreqPool.startHardReinforcement()">再过一遍本轮不熟词（' + state.hardReinforcement.length + ' 词）</button>'
          : '') +
        '<button type="button" class="task-button" onclick="HighFreqPool.startRepeat()" style="margin-top:10px;">再背本轮（练习）</button>' +
        '<div class="vocab-card-controls">' +
          '<button type="button" class="vc-btn" aria-label="上一步" onclick="HighFreqPool.undoLast()"' + (state.undo ? '' : ' disabled') + '>' + ICONS.undo + '</button>' +
          '<button type="button" class="vc-btn vc-btn-main" onclick="HighFreqPool.backToSetup()">继续下一轮</button>' +
        '</div>' +
      '</div>';
  }

  function renderCard(c) {
    if (state.idx < 0 || state.idx >= state.items.length) state.idx = 0;
    var flowMode = typeof global.getReciteFlowMode === 'function' ? global.getReciteFlowMode() : 'two_stage';
    var isEffectiveShown = (flowMode === 'direct_4tier') ? true : state.shown;
    var entry = state.items[state.idx];
    var w = entry.item;
    var hidden = isEffectiveShown ? '' : ' recite-hidden';
    var tierInfo = TIER_LABELS[w.tier] || TIER_LABELS[4];

    var isLeech = !!(entry.isRepeat && (entry.repeatCount || 0) >= 4 && !entry.leechFinalTry);
    var isSpacer = !!entry.isSpacer;
    if (isLeech || isSpacer) {
      isEffectiveShown = true;
      hidden = '';
    }

    var tag = '真题高频';
    if (state.practiceOnly) tag = '高频加练';
    else if (isSpacer) tag = '回溯巩固';
    else if (isLeech) tag = '认知熔断';
    else if (entry.isRepeat) tag = '重现攻克';
    else if (entry.kind === 'fresh') tag = '首次筛查';
    else if (entry.kind === 'due') tag = '到期复习';
    else if (entry.kind === 'hard') tag = '不熟强化';

    var extraMetaTag = '';
    if (isSpacer) {
      extraMetaTag = '<span class="vc-tag-spacer">间隔缓冲垫片</span>';
    } else if (isLeech) {
      extraMetaTag = '<span class="vc-tag-lapses">连续受挫 ' + (entry.repeatCount || 4) + ' 次</span>';
    } else if (entry.isRepeat) {
      var stageNote = entry.repeatType === 'forget'
        ? (entry.repeatStage === 2 ? ' · 终极巩固' : ' · 短期重现')
        : ' · 模糊回马枪';
      extraMetaTag = '<span class="vc-tag-repeat">组内重现第 ' + (entry.repeatCount || 1) + ' 次' + stageNote + '</span>';
    } else if (entry.lapses) {
      extraMetaTag = '<span class="vc-tag-lapses">遗忘 ' + entry.lapses + ' 次</span>';
    }

    var pdfTagsHtml = '';
    if (!isSpacer && Array.isArray(w.tags) && w.tags.length) {
      pdfTagsHtml = w.tags.map(function (t) {
        var cls = 'hf-pill-default';
        if (t === '重点忘记') cls = 'hf-pill-danger';
        else if (t === '熟词僻义') cls = 'hf-pill-warn';
        else if (t === '生词本') cls = 'hf-pill-blue';
        else if (t === '灰词选留') cls = 'hf-pill-green';
        return '<span class="hf-meta-pill ' + cls + '">' + esc(t) + '</span>';
      }).join('');
    }

    var freqPillHtml = !isSpacer
      ? '<span class="hf-freq-pill">' + w.passages + '篇 / ' + w.count + '次 / ' + w.years + '年</span>'
      : '';

    var leechBannerHtml = isLeech
      ? '<div class="vc-leech-banner"><div class="vc-leech-hdr">' +
          '<div class="vc-leech-title-wrap"><div class="vc-leech-title">认知熔断 · 攻关保护</div>' +
          '<div class="vc-leech-subtitle">本轮已连续受挫 ' + (entry.repeatCount || 4) + ' 次，已展开完整解析，建议移入重点攻关池或放队尾最后检验。</div></div>' +
        '</div></div>'
      : '';

    var spacerHintHtml = isSpacer
      ? '<div class="vc-spacer-hint"><span>为重现词建立记忆间隔 · 快速过牌</span></div>'
      : '';

    var customRateBarHtml = '';
    if (isSpacer) {
      customRateBarHtml = '<div class="recite-rate-actions" id="hfRateActions">' +
        '<button type="button" class="vc-spacer-pass-btn" onclick="HighFreqPool.passSpacer()" title="快捷键 空格 / 回车 / 1-4">' +
          '<span>快速过牌 · 确认掌握 (空格/回车)</span>' +
        '</button></div>';
    } else if (isLeech) {
      customRateBarHtml = '<div class="vc-leech-actions" id="hfRateActions">' +
        '<button type="button" class="vc-leech-btn vc-leech-defer" onclick="HighFreqPool.leechAction(&quot;defer&quot;)" title="快捷键 1"><span>熔断放行 · 移入重点攻关池</span></button>' +
        '<button type="button" class="vc-leech-btn vc-leech-retry" onclick="HighFreqPool.leechAction(&quot;retry&quot;)" title="快捷键 2 / 空格"><span>消化完毕 · 队尾最后检验</span></button>' +
      '</div>';
    } else {
      customRateBarHtml = renderRateBar(isEffectiveShown);
    }

    var detailHtml = typeof global.cardDetailMarkup === 'function' ? global.cardDetailMarkup(w, hidden) : '';
    var netHtml = typeof global.WordNetwork !== 'undefined' && global.WordNetwork.renderNetworkHtml
      ? global.WordNetwork.renderNetworkHtml(w.en, isEffectiveShown, w.cn)
      : '';
    var exHtml = typeof global.cardExamplesMarkup === 'function' ? global.cardExamplesMarkup(w, hidden) : '';
    var focusBtn = typeof global.FocusCore !== 'undefined' && global.FocusCore.buttonHTML
      ? global.FocusCore.buttonHTML(w.en, w.cn, 'highfreq', '真题高频560', { compact: true })
      : '';
    var copyBtn = typeof global.StudyCopy !== 'undefined' && global.StudyCopy.buttonHTML
      ? global.StudyCopy.buttonHTML(w.en, w.cn, 'vc-btn')
      : '';
    var revealIcon = typeof global.cardUtilityIcon === 'function' ? global.cardUtilityIcon('reveal') : '显';
    var prevIcon = typeof global.cardUtilityIcon === 'function' ? global.cardUtilityIcon('previous') : ICONS.undo;

    var coreCnHtml = '<div class="hf-core-meaning-box' + hidden + '">' +
      '<div class="hf-core-meaning-label">考场核心释义 · #' + w.rank + ' (' + tierInfo.code + '-' + w.tierRank + ')</div>' +
      '<div class="vc-cn" id="hfCardCn">' + esc(w.cn) + '</div>' +
    '</div>' +
    (w.hbCn ? '<div class="hf-extra-cn-box' + hidden + '"><span class="hf-extra-cn-label">红宝书补充</span><div class="hf-extra-cn-text">' + esc(w.hbCn) + '</div></div>' : '');

    var phoneticHtml = w.phonetic ? '<div class="vc-phonetic hf-phonetic">' + esc(w.phonetic) + '</div>' : '';

    c.innerHTML =
      '<div class="vocab-card-shell">' +
        '<div class="vocab-card-progress">' + (state.idx + 1) + ' / ' + state.items.length + ' · ' + tag + '</div>' +
        '<div class="vocab-card-stage">' +
          '<div class="vocab-card vocab-card-long' + (isEffectiveShown ? ' revealed' : '') + (isSpacer ? ' vc-spacer-card' : '') + '" id="hfReciteCard" onclick="HighFreqPool.onCardClick(event)">' +
            leechBannerHtml +
            '<div class="vc-top-meta">' +
              '<span class="hf-tier-badge ' + tierInfo.cls + '">' + (isSpacer ? '回溯巩固' : (tierInfo.code + ' ' + tierInfo.name)) + '</span>' +
              freqPillHtml +
              pdfTagsHtml +
              extraMetaTag +
            '</div>' +
            '<div class="vc-word-row">' +
              '<div><div class="vc-word">' + esc(w.en) + '</div>' + phoneticHtml + '</div>' +
              '<button class="vc-pronounce-btn" type="button" aria-label="朗读" onclick="event.stopPropagation();playCardWordAudio(&quot;' + esc(w.en) + '&quot;)">' + ICONS.speaker + '</button>' +
            '</div>' +
            spacerHintHtml +
            '<div class="vc-phase1-prompt' + (isEffectiveShown ? ' hidden' : '') + '">' +
              '<div class="vc-prompt-box">' +
                '<svg class="vc-prompt-icon" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="7 13 12 18 17 13"/><polyline points="7 6 12 11 17 6"/></svg>' +
                '<span class="vc-prompt-text">点击展开考场释义与例句</span>' +
                '<span class="vc-prompt-sub">按空格键翻转 · 按 Delete 移出队列</span>' +
              '</div>' +
            '</div>' +
            '<div class="vc-phase2-content' + hidden + '" id="hfPhase2">' +
              coreCnHtml +
              detailHtml +
              netHtml +
              exHtml +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="vocab-card-controls card-utility-bar">' +
          '<button type="button" class="archive-review-action hf-delete-btn" aria-label="从队列删除" title="从队列删除（误删可撤回）" onclick="HighFreqPool.deleteCurrent()">' + ICONS.trash + '</button>' +
          focusBtn +
          '<button type="button" class="vc-btn vc-btn-main" aria-label="显示释义" title="显示释义" onclick="HighFreqPool.showCard()">' + revealIcon + '</button>' +
          '<button type="button" class="vc-btn" aria-label="撤销上一步" title="撤销上一步" onclick="HighFreqPool.undoLast()"' + (state.undo ? '' : ' disabled') + '>' + prevIcon + '</button>' +
          copyBtn +
        '</div>' +
        customRateBarHtml +
        '<div class="vc-hint">' +
          '<button type="button" class="home-link" onclick="HighFreqPool.toggleFlowMode()">' +
            (flowMode === 'direct_4tier' ? '常驻四档 (点击切自省)' : '两阶段自省 (点击切常驻)') +
          '</button> · ' +
          '<button type="button" class="home-link" onclick="HighFreqPool.resetSession()">重选梯队/词量</button>' +
        '</div>' +
      '</div>';

    if (typeof global.guardWordNetworkChips === 'function') global.guardWordNetworkChips(c);
    bindSwipe();
  }

  function bindSwipe() {
    var card = document.getElementById('hfReciteCard');
    if (!card || typeof global.WordsMotion === 'undefined' || typeof global.WordsMotion.bindCardSwipe !== 'function') return;
    global.WordsMotion.bindCardSwipe(card, {
      edgeReserve: 22,
      touchAction: 'none',
      onReveal: function (x) {
        var fm = typeof global.getReciteFlowMode === 'function' ? global.getReciteFlowMode() : 'two_stage';
        if (!state.shown && fm !== 'direct_4tier') {
          showCard((x && x > 0) ? 'unfamiliar' : 'familiar');
        }
      },
      onLeft: function () {
        rate('familiar');
      },
      onRight: function () {
        var fm = typeof global.getReciteFlowMode === 'function' ? global.getReciteFlowMode() : 'two_stage';
        if (!state.shown && fm !== 'direct_4tier') {
          showCard('unfamiliar');
        } else {
          rate('forget');
        }
      }
    });
  }

  // ==================== RENDER TRASH VIEW ====================
  function renderTrash() {
    var c = document.getElementById('highFreqTrashContainer');
    if (!c) return;
    updateTrashBadges();
    var excluded = loadExcluded();
    var q = String(state.trashQuery || '').trim().toLowerCase();
    var list = Object.keys(excluded).map(function (k) { return excluded[k]; });
    list.sort(function (a, b) { return (b.archivedAt || 0) - (a.archivedAt || 0); });

    var filtered = q ? list.filter(function (item) {
      return (item.en && item.en.toLowerCase().indexOf(q) !== -1) ||
             (item.cn && item.cn.toLowerCase().indexOf(q) !== -1);
    }) : list;

    var headerHtml =
      '<div class="hf-trash-toolbar">' +
        '<input type="search" class="hf-trash-search" id="hfTrashSearchInput" value="' + esc(state.trashQuery) + '" placeholder="搜索已移出的单词或释义…" oninput="HighFreqPool.onTrashSearch(this.value)">' +
        (list.length ? '<button type="button" class="hf-trash-restore-all" onclick="HighFreqPool.restoreAll()">全部恢复 (' + list.length + ')</button>' : '') +
      '</div>';

    if (!list.length) {
      c.innerHTML = headerHtml + '<div class="archive-empty">回收站为空。筛查时点击删除的词会暂存在这里，随时可恢复。</div>';
      return;
    }
    if (!filtered.length) {
      c.innerHTML = headerHtml + '<div class="archive-empty">没有匹配「' + esc(state.trashQuery) + '」的已移出单词。</div>';
      return;
    }

    var rowsHtml = filtered.map(function (item) {
      var tierInfo = TIER_LABELS[item.tier] || TIER_LABELS[4];
      var d = item.archivedAt ? new Date(item.archivedAt) : null;
      var dateStr = d ? ((d.getMonth() + 1) + '/' + d.getDate() + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0')) : '';
      return '<div class="hf-trash-row">' +
        '<div class="hf-trash-main">' +
          '<div class="hf-trash-word-line">' +
            '<span class="hf-tier-badge ' + tierInfo.cls + '">' + tierInfo.code + '</span>' +
            '<strong class="hf-trash-en">' + esc(item.en) + '</strong>' +
            (dateStr ? '<span class="hf-trash-date">' + dateStr + '</span>' : '') +
          '</div>' +
          '<div class="hf-trash-cn">' + esc(item.cn || '') + '</div>' +
        '</div>' +
        '<button type="button" class="hf-trash-restore-btn" onclick="HighFreqPool.restoreFromTrash(&quot;' + esc(item.en) + '&quot;)">' +
          ICONS.restore + '<span>恢复</span>' +
        '</button>' +
      '</div>';
    }).join('');

    c.innerHTML = headerHtml + '<div class="hf-trash-list">' + rowsHtml + '</div>';
  }

  // ==================== ACTIONS ====================
  function open() {
    if (typeof global.stopAll === 'function') global.stopAll();
    if (typeof global.showView === 'function') global.showView('highfreq', { skipHomeStats: true });
    var c = document.getElementById('highFreqContainer');
    if (c) c.innerHTML = '<div class="review-empty">正在加载真题高频 560 词…</div>';

    function startUi() {
      state.started = false;
      state.done = false;
      state.items = [];
      state.idx = 0;
      state.shown = false;
      state.initialSense = null;
      state.undo = null;
      restoreSession();
      render();
    }

    if (!global.HONGBAOSHU && typeof global.loadHB === 'function') {
      global.loadHB(function () { startUi(); });
    } else {
      startUi();
    }
  }

  function openTrash() {
    if (typeof global.stopAll === 'function') global.stopAll();
    if (typeof global.showView === 'function') global.showView('highfreq-trash', { skipHomeStats: true });
    renderTrash();
  }

  function backFromTrash() {
    if (state.done && !state.items.length) {
      state.started = false;
      state.done = false;
    }
    if (typeof global.appBackTo === 'function') {
      global.appBackTo('highfreq');
    } else if (typeof global.showView === 'function') {
      global.showView('highfreq', { skipHomeStats: true });
      render();
    }
  }

  function chooseFilter(filter) {
    saveSettings({ filter: filter });
    if (typeof global.haptic === 'function') global.haptic(8);
    render();
  }

  function chooseLimit(limit) {
    saveSettings({ limit: limit });
    if (typeof global.haptic === 'function') global.haptic(8);
    render();
  }

  function applyCustomLimit(val) {
    var n = Math.floor(Number(val));
    if (Number.isFinite(n) && n >= 10 && n <= 560) {
      chooseLimit(n);
    } else {
      alert('请输入 10 到 560 之间的单词数量');
    }
  }

  function start() {
    var settings = loadSettings();
    state.pool = buildPool(settings.filter, false);
    if (!state.pool.length) {
      render();
      return;
    }
    var count = Math.min(settings.limit, state.pool.length);
    state.items = state.pool.slice(0, count);
    state.idx = 0;
    state.shown = false;
    state.initialSense = null;
    state.undo = null;
    state.done = false;
    state.started = true;
    state.practiceOnly = false;
    state.completionId = '';
    state.hardReinforcement = [];
    var due = 0;
    state.items.forEach(function (it) { if (it.kind === 'due') due++; });
    state.stats = { id: Date.now().toString(36), target: count, familiar: 0, hard: 0, due: due, startedAt: Date.now() };
    saveSession();
    render();
  }

  function startPracticeAll() {
    var settings = loadSettings();
    var all = buildPool(settings.filter, true);
    if (!all.length) return;
    var count = Math.min(settings.limit, all.length);
    state.items = all.slice(0, count);
    state.idx = 0;
    state.shown = false;
    state.initialSense = null;
    state.undo = null;
    state.done = false;
    state.started = true;
    state.practiceOnly = true;
    state.completionId = '';
    state.hardReinforcement = [];
    state.stats = { id: Date.now().toString(36), target: count, familiar: 0, hard: 0, due: 0, startedAt: Date.now(), practiceOnly: true };
    saveSession();
    render();
  }

  function startRepeat() {
    var base = state.items.filter(function (it) { return it && !it.isRepeat && !it.isSpacer; });
    if (!base.length) return;
    state.items = base;
    state.idx = 0;
    state.shown = false;
    state.initialSense = null;
    state.undo = null;
    state.done = false;
    state.started = true;
    state.practiceOnly = true;
    state.completionId = '';
    state.stats = { id: Date.now().toString(36), target: base.length, familiar: 0, hard: 0, due: 0, startedAt: Date.now(), practiceOnly: true };
    saveSession();
    render();
  }

  function startHardReinforcement() {
    if (!state.hardReinforcement.length) return;
    var excluded = loadExcluded();
    var list = state.hardReinforcement.filter(function (it) { return it && !excluded[it.en]; });
    if (!list.length) return;
    state.items = list.slice();
    state.idx = 0;
    state.shown = false;
    state.initialSense = null;
    state.undo = null;
    state.done = false;
    state.started = true;
    state.practiceOnly = true;
    state.completionId = '';
    state.stats = { id: Date.now().toString(36), target: list.length, familiar: 0, hard: 0, due: 0, startedAt: Date.now(), practiceOnly: true };
    saveSession();
    render();
  }

  function backToSetup() {
    clearSession();
    state.started = false;
    state.done = false;
    state.items = [];
    state.idx = 0;
    state.shown = false;
    state.initialSense = null;
    state.undo = null;
    render();
  }

  function resetSession() {
    if (!confirm('重新选择梯队或词量？本轮已评分与已移出的记录都会保留。')) return;
    backToSetup();
  }

  function showCard(initialSense) {
    if (state.shown) return;
    state.shown = true;
    state.initialSense = initialSense || 'familiar';
    if (typeof global.haptic === 'function') global.haptic(8);
    var card = document.getElementById('hfReciteCard');
    if (card) {
      card.classList.add('revealed');
      card.querySelectorAll('.recite-hidden').forEach(function (el) { el.classList.remove('recite-hidden'); });
      var p1 = card.querySelector('.vc-phase1-prompt');
      if (p1) p1.classList.add('hidden');
      var p2 = card.querySelector('.vc-phase2-content');
      if (p2) p2.classList.remove('recite-hidden');
    }
    var rateContainer = document.getElementById('hfRateActions');
    if (rateContainer) {
      rateContainer.outerHTML = renderRateBar(true);
    }
  }

  function onCardClick(event) {
    if (!event || !event.target) return;
    if (event.target.closest('button, a, input, select, textarea, .vc-example-pager, .archive-review-action')) return;
    if (!state.shown) showCard('familiar');
  }

  function insertRepeat(reEntry, step) {
    if (typeof global.insertReciteRepeatWord === 'function') {
      return global.insertReciteRepeatWord(state.items, state.idx, reEntry, step);
    }
    var idx = (step === 'end' || !step || step < 0) ? state.items.length : Math.min(state.items.length, state.idx + step);
    state.items.splice(idx, 0, reEntry);
    return { targetIdx: idx, insertedIndices: [idx] };
  }

  function advanceQueue() {
    if (state.idx < state.items.length - 1) {
      state.idx++;
      saveSession();
    } else {
      state.done = true;
      recordCompletion();
      clearSession();
    }
    state.shown = false;
    state.initialSense = null;
    render();
  }

  function passSpacer() {
    var entry = state.items[state.idx];
    if (!entry) return;
    state.undo = { idx: state.idx, entry: entry, isSpacer: true, stats: Object.assign({}, state.stats) };
    if (typeof global.haptic === 'function') global.haptic(10);
    advanceQueue();
  }

  function leechAction(action) {
    var entry = state.items[state.idx];
    if (!entry) return;
    var w = entry.item || entry;
    var insertedIndices = [];
    var wasInFocus = false;

    if (action === 'defer') {
      if (typeof global.FocusCore !== 'undefined') {
        if (global.FocusCore.isSelected) wasInFocus = !!global.FocusCore.isSelected(w.en);
        if (global.FocusCore.add) global.FocusCore.add(w.en, w.cn || '', 'highfreq', '真题高频 · 认知熔断');
      }
      showFeedback('已加入重点攻关词池');
    } else if (action === 'retry') {
      var reEntry = Object.assign({}, entry, {
        isRepeat: true, repeatType: 'forget', repeatStage: 2,
        repeatCount: entry.repeatCount, leechFinalTry: true
      });
      var res = insertRepeat(reEntry, 'end');
      insertedIndices = (res && res.insertedIndices) ? res.insertedIndices : [];
      showFeedback('已推入队尾，稍后最后检验');
    }

    state.undo = {
      idx: state.idx, entry: entry, isLeechAction: true, action: action,
      wasInFocus: wasInFocus, insertedIndices: insertedIndices
    };
    if (typeof global.haptic === 'function') global.haptic(18);
    advanceQueue();
  }

  function rate(ratingOrFamiliar) {
    var entry = state.items[state.idx];
    if (!entry) return;
    if (entry.isSpacer) { passSpacer(); return; }
    if (entry.isRepeat && (entry.repeatCount || 0) >= 4 && !entry.leechFinalTry) {
      if (ratingOrFamiliar === 'familiar' || ratingOrFamiliar === 'mastered' || ratingOrFamiliar === true) {
        leechAction('retry');
      } else {
        leechAction('defer');
      }
      return;
    }

    var rating = normalizeRating(ratingOrFamiliar);
    var isFamiliar = (rating === 'familiar' || rating === 'mastered');
    var srsSnap = null;

    if (!state.practiceOnly && !entry.isRepeat) {
      srsSnap = applySrsRating(entry.en, rating);
      markRatedToday(entry.en, 1);
      showFeedback(formatRatingHint(rating, srsSnap.next));
    } else {
      showFeedback(isFamiliar ? '巩固通过' : '将再次重现');
    }

    var insertedIndices = [];
    if (!entry.isRepeat) {
      if (rating === 'forget') {
        var r1 = insertRepeat(Object.assign({}, entry, { isRepeat: true, repeatType: 'forget', repeatStage: 1, repeatCount: 1, hasRated: true }), 3);
        insertedIndices = (r1 && r1.insertedIndices) ? r1.insertedIndices : [];
        if (!state.practiceOnly) state.hardReinforcement.push(entry);
      } else if (rating === 'uncertain') {
        var r2 = insertRepeat(Object.assign({}, entry, { isRepeat: true, repeatType: 'uncertain', repeatStage: 1, repeatCount: 1, hasRated: true }), 5);
        insertedIndices = (r2 && r2.insertedIndices) ? r2.insertedIndices : [];
        if (!state.practiceOnly) state.hardReinforcement.push(entry);
      }
    } else {
      if (entry.repeatType === 'forget') {
        if (entry.repeatStage === 1) {
          var step = isFamiliar ? 'end' : 3;
          var nextStage = isFamiliar ? 2 : 1;
          var r3 = insertRepeat(Object.assign({}, entry, { isRepeat: true, repeatType: 'forget', repeatStage: nextStage, repeatCount: (entry.repeatCount || 1) + 1, hasRated: true }), step);
          insertedIndices = (r3 && r3.insertedIndices) ? r3.insertedIndices : [];
        } else if (!isFamiliar) {
          var r4 = insertRepeat(Object.assign({}, entry, { isRepeat: true, repeatType: 'forget', repeatStage: 1, repeatCount: (entry.repeatCount || 2) + 1, hasRated: true }), 3);
          insertedIndices = (r4 && r4.insertedIndices) ? r4.insertedIndices : [];
        }
      } else if (!isFamiliar) {
        var nextType = (rating === 'forget') ? 'forget' : 'uncertain';
        var r5 = insertRepeat(Object.assign({}, entry, { isRepeat: true, repeatType: nextType, repeatStage: 1, repeatCount: (entry.repeatCount || 1) + 1, hasRated: true }), nextType === 'forget' ? 3 : 5);
        insertedIndices = (r5 && r5.insertedIndices) ? r5.insertedIndices : [];
      }
    }

    state.undo = {
      idx: state.idx,
      entry: entry,
      srsSnap: srsSnap,
      familiar: isFamiliar,
      rating: rating,
      practiceOnly: state.practiceOnly,
      insertedIndices: insertedIndices,
      stats: Object.assign({}, state.stats)
    };

    if (!state.stats) state.stats = { id: Date.now().toString(36), familiar: 0, hard: 0, due: 0, target: state.items.length };
    if (!entry.isRepeat && !entry.isSpacer) {
      if (isFamiliar) state.stats.familiar++;
      else state.stats.hard++;
    }

    if (typeof global.haptic === 'function') global.haptic(18);
    advanceQueue();
  }

  function undoLast() {
    var u = state.undo;
    if (!u) return;
    if (u.isDelete) {
      undoLastDelete();
      return;
    }
    removeCompletion();
    if (u.isSpacer) {
      state.idx = u.idx;
      state.done = false;
      state.shown = false;
      state.initialSense = null;
      state.undo = null;
      saveSession();
      render();
      return;
    }
    if (u.isLeechAction) {
      if (u.action === 'defer' && !u.wasInFocus && typeof global.FocusCore !== 'undefined' && global.FocusCore.remove) {
        global.FocusCore.remove(u.entry.en);
      }
      if (u.insertedIndices && u.insertedIndices.length) {
        u.insertedIndices.slice().sort(function (a, b) { return b - a; }).forEach(function (i) {
          if (i < state.items.length) state.items.splice(i, 1);
        });
      }
      state.idx = u.idx;
      state.done = false;
      state.shown = false;
      state.initialSense = null;
      state.undo = null;
      saveSession();
      render();
      return;
    }
    if (u.insertedIndices && u.insertedIndices.length) {
      u.insertedIndices.slice().sort(function (a, b) { return b - a; }).forEach(function (i) {
        if (i < state.items.length) state.items.splice(i, 1);
      });
    }
    if (u.srsSnap) {
      undoSrsRating(u.srsSnap);
      markRatedToday(u.entry.en, -1);
    }
    if (u.stats) state.stats = Object.assign({}, u.stats);
    state.idx = u.idx;
    state.done = false;
    state.shown = false;
    state.initialSense = null;
    state.undo = null;
    saveSession();
    if (typeof global.haptic === 'function') global.haptic(12);
    render();
  }

  function deleteCurrent() {
    var entry = state.items[state.idx];
    if (!entry) return;
    var w = entry.item || entry;
    var en = entry.en || w.en;
    excludeWord(w, 'manual');

    // Remove all occurrences of this word from current queue (including repeats)
    var removedSnapshots = [];
    for (var i = state.items.length - 1; i >= 0; i--) {
      if (state.items[i] && state.items[i].en === en) {
        removedSnapshots.push({ index: i, entry: state.items[i] });
        state.items.splice(i, 1);
      }
    }
    // Count how many removed items were strictly before current idx
    var beforeCount = 0;
    removedSnapshots.forEach(function (s) { if (s.index < state.idx) beforeCount++; });
    var prevIdx = state.idx;
    state.idx = Math.max(0, state.idx - beforeCount);
    if (state.idx >= state.items.length) {
      if (state.items.length === 0) {
        state.done = true;
        clearSession();
      } else {
        state.idx = state.items.length - 1;
      }
    }

    state.lastDeleted = {
      en: en,
      prevIdx: prevIdx,
      removedSnapshots: removedSnapshots
    };
    state.undo = { isDelete: true, en: en };
    state.shown = false;
    state.initialSense = null;
    if (!state.done) saveSession();
    if (typeof global.haptic === 'function') global.haptic(14);
    showDeleteToast(en);
    render();
  }

  function undoLastDelete() {
    var del = state.lastDeleted;
    if (!del || !del.en) return;
    clearToast();
    if (!restoreWord(del.en)) return;

    // Re-insert removed snapshots in ascending original index order
    var sorted = del.removedSnapshots.slice().sort(function (a, b) { return a.index - b.index; });
    sorted.forEach(function (snap) {
      var pos = Math.min(Math.max(0, snap.index), state.items.length);
      state.items.splice(pos, 0, snap.entry);
    });
    state.idx = Math.min(Math.max(0, del.prevIdx), Math.max(0, state.items.length - 1));
    state.done = false;
    state.shown = false;
    state.initialSense = null;
    state.lastDeleted = null;
    if (state.undo && state.undo.isDelete) state.undo = null;
    saveSession();
    showFeedback('已撤销删除，恢复至队列');
    render();
  }

  function onTrashSearch(val) {
    state.trashQuery = String(val || '');
    renderTrash();
    var inp = document.getElementById('hfTrashSearchInput');
    if (inp) {
      inp.focus();
      try { inp.setSelectionRange(inp.value.length, inp.value.length); } catch (e) {}
    }
  }

  function restoreFromTrash(en) {
    if (!restoreWord(en)) return;
    showFeedback('已恢复「' + en + '」回真题高频池');
    renderTrash();
  }

  function restoreAll() {
    var n = Object.keys(loadExcluded()).length;
    if (!n) return;
    if (!confirm('确认将回收站里的全部 ' + n + ' 个单词恢复回真题高频池吗？')) return;
    restoreAllWords();
    showFeedback('已全部恢复 ' + n + ' 词');
    renderTrash();
  }

  function toggleFlowMode() {
    if (typeof global.toggleReciteFlowMode === 'function') {
      global.toggleReciteFlowMode();
    }
    render();
  }

  function onSyncApplied() {
    var hasRemoteSession = !!safeJson(SESSION_KEY, null);
    if (hasRemoteSession) {
      var prevIdx = state.idx;
      var prevLen = state.items.length;
      var prevStarted = state.started;
      if (restoreSession()) {
        if (!prevStarted || state.idx !== prevIdx || state.items.length !== prevLen) {
          showFeedback('已同步另一端进度 · 续接第 ' + (state.idx + 1) + ' / ' + state.items.length + ' 词');
        }
      }
    } else if (state.started && !state.done) {
      state.started = false;
      state.done = false;
      state.items = [];
      state.idx = 0;
      state.shown = false;
      state.initialSense = null;
      state.undo = null;
      showFeedback('另一端已完成本轮 · 已同步最新进度');
    }
    updateHomeEntryStats();
    var view = document.getElementById('view-highfreq');
    if (view && view.style.display !== 'none') render();
    var trashView = document.getElementById('view-highfreq-trash');
    if (trashView && trashView.style.display !== 'none') renderTrash();
  }

  function handleKeydown(event) {
    var view = document.getElementById('view-highfreq');
    if (!view || view.style.display === 'none' || !state.started || state.done) return false;
    if (event.repeat) return true;

    var entry = state.items[state.idx];
    if (!entry) return false;
    var flowMode = typeof global.getReciteFlowMode === 'function' ? global.getReciteFlowMode() : 'two_stage';
    var isShown = (flowMode === 'direct_4tier') ? true : state.shown;
    var isSpacer = !!entry.isSpacer;
    var isLeech = !!(entry.isRepeat && (entry.repeatCount || 0) >= 4 && !entry.leechFinalTry);

    if (event.key === 'Delete' || event.key === 'Backspace') {
      event.preventDefault();
      deleteCurrent();
      return true;
    }
    if (event.key === 'z' || event.key === 'Z') {
      event.preventDefault();
      undoLast();
      return true;
    }
    if (event.key === 'r' || event.key === 'R') {
      event.preventDefault();
      if (typeof global.playCardWordAudio === 'function') global.playCardWordAudio(entry.en);
      return true;
    }
    if (isSpacer) {
      if (event.code === 'Space' || event.key === 'Enter' || event.key === '1' || event.key === '2' || event.key === '3' || event.key === '4') {
        event.preventDefault();
        passSpacer();
        return true;
      }
      return false;
    }
    if (isLeech) {
      if (event.key === '1') { event.preventDefault(); leechAction('defer'); return true; }
      if (event.key === '2' || event.code === 'Space' || event.key === 'Enter') { event.preventDefault(); leechAction('retry'); return true; }
      return false;
    }
    if (event.code === 'Space' || event.key === 'Enter') {
      event.preventDefault();
      if (!isShown) showCard('familiar');
      else if (state.initialSense === 'unfamiliar') rate('forget');
      else rate('familiar');
      return true;
    }
    if (event.key === '1') {
      event.preventDefault();
      if (!isShown) showCard('unfamiliar');
      else rate('forget');
      return true;
    }
    if (event.key === '2') {
      event.preventDefault();
      if (!isShown) showCard('familiar');
      else rate('uncertain');
      return true;
    }
    if (event.key === '3') {
      event.preventDefault();
      if (isShown) rate('familiar');
      return true;
    }
    if (event.key === '4') {
      event.preventDefault();
      if (isShown && state.initialSense !== 'unfamiliar') rate('mastered');
      return true;
    }
    return false;
  }

  global.HighFreqPool = {
    open: open,
    openTrash: openTrash,
    backFromTrash: backFromTrash,
    chooseFilter: chooseFilter,
    chooseLimit: chooseLimit,
    applyCustomLimit: applyCustomLimit,
    start: start,
    startPracticeAll: startPracticeAll,
    startRepeat: startRepeat,
    startHardReinforcement: startHardReinforcement,
    backToSetup: backToSetup,
    resetSession: resetSession,
    showCard: showCard,
    onCardClick: onCardClick,
    rate: rate,
    passSpacer: passSpacer,
    leechAction: leechAction,
    undoLast: undoLast,
    deleteCurrent: deleteCurrent,
    undoLastDelete: undoLastDelete,
    onTrashSearch: onTrashSearch,
    restoreFromTrash: restoreFromTrash,
    restoreAll: restoreAll,
    toggleFlowMode: toggleFlowMode,
    onSyncApplied: onSyncApplied,
    handleKeydown: handleKeydown,
    render: render,
    renderTrash: renderTrash,
    updateHomeEntryStats: updateHomeEntryStats,
    getSummaryCounts: getSummaryCounts
  };
})(typeof window !== 'undefined' ? window : globalThis);
