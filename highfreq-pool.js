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
    fastKeptPending: false,
    undo: null,
    stats: null,
    hardReinforcement: [],
    completionId: '',
    trashQuery: '',
    cramTab: 'hard_pool',
    cramMaskCn: true,
    cramRevealed: {},
    showCustomLimit: false,
    lastAutoPlayedKey: '',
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
    var limit = Number(s.limit) || 50;
    if (limit < 10) limit = 10;
    if (limit > 560) limit = 560;
    var studyMode = (s.studyMode === 'fast_screen') ? 'fast_screen' : 'four_tier';
    var autoAudio = !!s.autoAudio;
    return { filter: filter, limit: limit, studyMode: studyMode, autoAudio: autoAudio };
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

  // ==================== SRS ENGINE (Final-Sprint 7-Day Compressed) ====================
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

  function isHardWord(en, prefs, meta) {
    var p = prefs[en];
    var m = meta[en];
    if (p === 'mastered' || (m && m.lastRating === 'mastered')) return false;
    if (p === 'hard') return true;
    if (m && (m.lastRating === 'forget' || m.lastRating === 'uncertain')) return true;
    return false;
  }

  function applySrsRating(en, ratingOrFamiliar) {
    var rating = normalizeRating(ratingOrFamiliar);
    var isFamiliar = (rating === 'familiar' || rating === 'mastered');
    var prefs = loadPrefs();
    var hadPref = Object.prototype.hasOwnProperty.call(prefs, en);
    var oldPref = hadPref ? prefs[en] : null;
    var wasHard = oldPref === 'hard';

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

    var graduatedFromHard = false;
    if (rating === 'familiar') {
      next.streak++;
      // Final-sprint compressed intervals: 1 -> 2 -> 3 -> 3 -> 4 days (never skips past exam)
      var intervals = [1, 2, 3, 3, 4];
      next.intervalDays = intervals[Math.min(next.streak - 1, intervals.length - 1)];
      if (wasHard && next.streak < 2) {
        // Require 2 consecutive familiar ratings to graduate out of the Hard Drill pool
        prefs[en] = 'hard';
        next.hardDueAt = now + DAY_MS;
      } else {
        prefs[en] = 'familiar';
        next.hardDueAt = 0;
        next.hardHits = 0;
        if (wasHard) graduatedFromHard = true;
      }
    } else if (rating === 'mastered') {
      next.streak = Math.max(next.streak, 7) + 2;
      next.intervalDays = 36500;
      next.hardDueAt = 0;
      next.hardHits = 0;
      prefs[en] = 'mastered';
      if (wasHard) graduatedFromHard = true;
    } else if (rating === 'uncertain') {
      next.streak = 0;
      next.hardHits++;
      next.intervalDays = 1;
      next.hardDueAt = now + DAY_MS;
      prefs[en] = 'hard';
    } else {
      next.streak = 0;
      next.lapses++;
      next.hardHits++;
      next.intervalDays = 1;
      next.hardDueAt = now + DAY_MS;
      prefs[en] = 'hard';
    }

    next.lastReviewAt = now;
    next.nextDueAt = now + next.intervalDays * DAY_MS;

    savePrefs(prefs);
    meta[en] = next;
    saveReviewMeta(meta);

    return {
      en: en,
      hadPref: hadPref,
      oldPref: oldPref,
      hadReview: hadReview,
      oldReview: oldReview,
      rating: rating,
      next: next,
      wasHard: wasHard,
      graduatedFromHard: graduatedFromHard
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
    var settings = loadSettings();
    var payload = {
      day: localDayKey(),
      idx: state.idx,
      practiceOnly: !!state.practiceOnly,
      stats: state.stats,
      filter: settings.filter,
      studyMode: settings.studyMode,
      items: state.items.map(function (it) {
        return {
          en: it.en,
          kind: it.kind || 'fresh',
          dueAt: it.dueAt || 0,
          lapses: it.lapses || 0,
          hardHits: it.hardHits || 0,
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
    state.fastKeptPending = false;
    state.undo = null;
    return true;
  }

  // ==================== POOL BUILDING & STATS ====================
  function matchesFilter(w, filter, prefs, meta) {
    if (!w) return false;
    if (!filter || filter === 'all') return true;
    if (filter === 'hard_pool') return isHardWord(w.en, prefs, meta);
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
    var reviewing = 0;
    var fresh = 0;
    var filterCounts = { all: 0, hard_pool: 0, t1: 0, t2: 0, t3: 0, t4: 0, key_forget: 0, trick: 0 };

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
      } else if (isHardWord(w.en, prefs, meta)) {
        hard++;
        filterCounts.hard_pool++;
      } else if (!m) {
        fresh++;
      } else {
        reviewing++;
        var dAt = effectiveDueAt(m);
        if (dAt && dAt <= now) due++;
      }
    });

    return {
      total: total,
      active: active,
      removed: removed,
      mastered: mastered,
      cleared: mastered + removed,
      due: due,
      hard: hard,
      reviewing: reviewing,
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
    // Hard Drill pool is ALWAYS unlimited reroll (never blocked by isRatedToday)
    var skipTodayGuard = !!includeRatedToday || filter === 'hard_pool';

    all.forEach(function (w) {
      if (excluded[w.en]) return;
      if (!matchesFilter(w, filter, prefs, meta)) return;
      var m = meta[w.en];
      var p = prefs[w.en];
      if (p === 'mastered' || (m && m.lastRating === 'mastered')) return;
      if (!skipTodayGuard && isRatedToday(w.en)) return;

      var enriched = enrichWord(w);
      if (isHardWord(w.en, prefs, meta)) {
        hardList.push({
          en: w.en,
          source: 'highfreq',
          kind: 'hard',
          dueAt: m ? effectiveDueAt(m) : 0,
          lapses: m ? (Number(m.lapses) || 0) : 0,
          hardHits: m ? (Number(m.hardHits) || 0) : 1,
          streak: m ? (Number(m.streak) || 0) : 0,
          rank: w.rank,
          item: enriched
        });
      } else if (!m) {
        freshList.push({
          en: w.en,
          source: 'highfreq',
          kind: 'fresh',
          dueAt: 0,
          lapses: 0,
          hardHits: 0,
          streak: 0,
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
            hardHits: Number(m.hardHits) || 0,
            streak: Number(m.streak) || 0,
            rank: w.rank,
            item: enriched
          });
        }
      }
    });

    if (filter === 'hard_pool') {
      // Most stubborn words first, then highest exam frequency
      hardList.sort(function (a, b) {
        var scoreA = a.lapses * 2 + a.hardHits;
        var scoreB = b.lapses * 2 + b.hardHits;
        if (scoreB !== scoreA) return scoreB - scoreA;
        return a.rank - b.rank;
      });
      return hardList;
    }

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
        '<span>已秒删移出「<strong>' + esc(en) + '</strong>」</span>' +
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

  function formatRatingHint(rating, snap) {
    var next = snap && snap.next;
    if (rating === 'mastered') return '已熟知 · 永久斩词';
    if (rating === 'forget') return '已留入「留住攻坚」· 本轮重现 + 随时可滚刷';
    if (rating === 'uncertain') return '模糊 · 已留入「留住攻坚」+ 回马枪';
    if (snap && snap.wasHard) {
      if (snap.graduatedFromHard) {
        var rem = getSummaryCounts().hard;
        return '攻坚出列！剩余硬骨头 ' + (rem + 1) + ' → ' + rem + ' 词';
      }
      return '认识 1/2 · 再稳固 1 次即可出攻坚池';
    }
    return '认识 · ' + (next && next.intervalDays ? next.intervalDays : 1) + ' 天后复测（考前压缩）';
  }

  // Trick-meaning highlight & example word highlight helpers
  var TRICK_SENSE_HINTS = {
    issue: ['发行', '颁布', '发布/引发'],
    seek: ['谋求', '试图'],
    measure: ['衡量指标', '措施'],
    control: ['对照组（实验）'],
    policy: ['保险单'],
    address: ['处理', '应对', '向…发表演说'],
    check: ['遏制', '控制'],
    particular: ['挑剔的', '细节'],
    scale: ['缩减（scale back）'],
    novel: ['新颖的（形容词常考）'],
    prospect: ['前景', '可能性'],
    inspire: ['启发'],
    obscure: ['晦涩的', '无名的', '掩盖'],
    argument: ['论点', '论据'],
    context: ['语境', '背景'],
    assume: ['承担', '呈现'],
    contain: ['控制', '抑制'],
    compromise: ['损害（熟词僻义）'],
    spot: ['发现（动词）'],
    embarrass: ['使窘迫', '使陷入困境'],
    odd: ['奇数的', '临时的'],
    yield: ['产生（收益/结果）', '屈服', '产量'],
    bottle: ['抑制（bottle up）'],
    crack: ['破解', '严厉打击（crack down）']
  };

  function formatCoreMeaningHtml(w) {
    var raw = String((w && w.cn) || '');
    var isTrick = Array.isArray(w && w.tags) && w.tags.indexOf('熟词僻义') !== -1;
    var safe = esc(raw);
    if (!isTrick) return safe;
    var hints = TRICK_SENSE_HINTS[String(w.en || '').toLowerCase()] || [];
    var parts = raw.split('；');
    return parts.map(function (seg) {
      var trimmed = seg.trim();
      var hit = hints.some(function (h) { return trimmed.indexOf(h) !== -1; }) || trimmed.indexOf('熟词僻义') !== -1 || trimmed.indexOf('常考') !== -1;
      return hit ? ('<span class="hf-trick-hl">' + esc(trimmed) + '</span>') : esc(trimmed);
    }).join('；');
  }

  function highlightTargetInHtml(html, word) {
    if (!html || !word) return html;
    var clean = String(word).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (!clean || clean.length < 2) return html;
    var stem = clean.length >= 4 && /e$/i.test(clean) ? clean.slice(0, -1) + 'e?' : clean;
    var re = new RegExp('\\b(' + stem + '(?:s|es|ed|ing|d|er|est|ly)?)\\b', 'gi');
    return html.split(/(<[^>]+>)/g).map(function (chunk) {
      if (!chunk || chunk.charAt(0) === '<') return chunk;
      return chunk.replace(re, '<mark class="hf-ex-hl">$1</mark>');
    }).join('');
  }

  // ==================== SVG ICONS ====================
  var ICONS = {
    trash: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>',
    restore: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/></svg>',
    speaker: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>',
    speakerSm: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>',
    undo: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5v0a5.5 5.5 0 0 1-5.5 5.5H11"/></svg>',
    bolt: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
    list: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>',
    alert: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
    check: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>',
    eye: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.06 12.35a1 1 0 0 1 0-.7C3.45 8.1 7.11 5.5 12 5.5s8.55 2.6 9.94 6.15a1 1 0 0 1 0 .7C20.55 15.9 16.89 18.5 12 18.5s-8.55-2.6-9.94-6.15Z"/><circle cx="12" cy="12" r="3"/></svg>',
    speakerOff: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>',
    speakerOn: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>'
  };

  function renderRateBar(isShown, studyMode) {
    if (studyMode === 'fast_screen') {
      if (state.fastKeptPending) {
        return '<div class="recite-rate-actions hf-fast-rate-bar" id="hfRateActions">' +
          '<button type="button" class="recite-rate-btn recite-rate-affirm" style="grid-column:1 / -1;" onclick="HighFreqPool.confirmFastKeepNext()" title="快捷键 空格 / 回车 / 1">' +
            '<svg class="rate-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/><path d="M5 12h10"/></svg>' +
            '<span class="rate-name">已留入攻坚池 · 下一词</span>' +
            '<span class="rate-hint">空格/回车继续</span>' +
          '</button>' +
        '</div>';
      }
      return '<div class="recite-rate-actions hf-fast-rate-bar" id="hfRateActions">' +
        '<button type="button" class="recite-rate-btn recite-rate-forget hf-fast-btn" onclick="HighFreqPool.fastKeep()" title="快捷键 1 / 右滑">' +
          '<svg class="rate-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>' +
          '<span class="rate-name">不熟 · 留住多背</span>' +
          '<span class="rate-hint">' + (isShown ? '留入攻坚池' : '看释义并留住') + '</span>' +
        '</button>' +
        '<button type="button" class="recite-rate-btn recite-rate-familiar hf-fast-btn" onclick="HighFreqPool.deleteCurrent()" title="快捷键 2 / Delete / 左滑">' +
          ICONS.check +
          '<span class="rate-name">认识 · 秒删移出</span>' +
          '<span class="rate-hint">进回收站可撤销</span>' +
        '</button>' +
      '</div>';
    }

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
          '<span class="rate-name">留入攻坚 · 下一词</span>' +
          '<span class="rate-hint">本轮重现</span>' +
        '</button>' +
        '<button class="recite-rate-btn recite-rate-uncertain" onclick="HighFreqPool.rate(&quot;uncertain&quot;)" title="快捷键 2">' +
          '<svg class="rate-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>' +
          '<span class="rate-name">模糊</span>' +
          '<span class="rate-hint">留住巩固</span>' +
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
        '<span class="rate-hint">留入攻坚</span>' +
      '</button>' +
      '<button class="recite-rate-btn recite-rate-uncertain" onclick="HighFreqPool.rate(&quot;uncertain&quot;)" title="快捷键 2">' +
        '<svg class="rate-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>' +
        '<span class="rate-name">模糊</span>' +
        '<span class="rate-hint">巩固重现</span>' +
      '</button>' +
      '<button class="recite-rate-btn recite-rate-familiar" onclick="HighFreqPool.rate(&quot;familiar&quot;)" title="快捷键 3">' +
        '<svg class="rate-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="16 9 10.5 14.5 8 12"/></svg>' +
        '<span class="rate-name">认识</span>' +
        '<span class="rate-hint">1-3天复测</span>' +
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
    updateNavControls();
    updateHomeEntryStats();
  }

  function updateNavControls() {
    var settings = loadSettings();
    var modeBtn = document.getElementById('hfNavModeBtn');
    if (modeBtn) {
      if (state.started && !state.done) {
        modeBtn.style.display = 'inline-flex';
        modeBtn.innerHTML = (settings.studyMode === 'fast_screen' ? '<span>快筛</span>' : '<span>精背</span>') + '<span class="hf-nav-swap">⇄</span>';
        modeBtn.classList.toggle('is-fast', settings.studyMode === 'fast_screen');
      } else {
        modeBtn.style.display = 'none';
      }
    }
    var audioBtn = document.getElementById('hfNavAudioBtn');
    if (audioBtn) {
      audioBtn.innerHTML = settings.autoAudio ? ICONS.speakerOn : ICONS.speakerOff;
      audioBtn.classList.toggle('active', settings.autoAudio);
      audioBtn.setAttribute('title', settings.autoAudio ? '自动朗读：已开启（点此关闭）' : '自动朗读：已关闭（点此开启）');
      audioBtn.setAttribute('aria-label', settings.autoAudio ? '关闭自动朗读' : '开启自动朗读');
    }
  }

  function maybeAutoPlayCurrent(entry) {
    if (!entry || !entry.en || entry.isSpacer) return;
    if (!loadSettings().autoAudio) return;
    var key = state.idx + ':' + entry.en;
    if (state.lastAutoPlayedKey === key) return;
    state.lastAutoPlayedKey = key;
    if (typeof global.playCardWordAudio === 'function') {
      setTimeout(function () {
        if (state.started && !state.done && state.items[state.idx] && state.items[state.idx].en === entry.en) {
          global.playCardWordAudio(entry.en);
        }
      }, 120);
    }
  }

  function updateHomeEntryStats() {
    var s = getSummaryCounts();
    var homeMeta = document.getElementById('statHighFreqMeta');
    if (homeMeta) {
      homeMeta.textContent = '已斩 ' + s.cleared + '/' + s.total + ' · 攻坚 ' + s.hard + ' 词 · 待筛 ' + s.fresh + ' 词';
      var bar = document.getElementById('homeHighFreqBar');
      if (bar) {
        var pct = s.total ? Math.min(100, Math.round((s.cleared / s.total) * 100)) : 0;
        bar.style.width = pct + '%';
      }
    }
    var libMeta = document.getElementById('libraryHighFreqMeta');
    if (libMeta) {
      libMeta.textContent = '已斩 ' + s.cleared + ' · 留住攻坚 ' + s.hard + ' · 待筛 ' + s.fresh + ' · 极速快筛/四档精背';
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

  function renderBattleBar(summary) {
    var t = Math.max(1, summary.total);
    var pCleared = (summary.cleared / t) * 100;
    var pHard = (summary.hard / t) * 100;
    var pReview = (summary.reviewing / t) * 100;
    var pFresh = Math.max(0, 100 - pCleared - pHard - pReview);
    return '<div class="hf-battle-card">' +
      '<div class="hf-battle-head">' +
        '<span>560 词考前过筛战况</span>' +
        '<strong>已清空 ' + Math.round(pCleared) + '%</strong>' +
      '</div>' +
      '<div class="hf-battle-bar" role="img" aria-label="已清空、留住攻坚与待首筛比例">' +
        '<i class="is-cleared" style="width:' + pCleared.toFixed(1) + '%"></i>' +
        '<i class="is-review" style="width:' + pReview.toFixed(1) + '%"></i>' +
        '<i class="is-hard" style="width:' + pHard.toFixed(1) + '%"></i>' +
        '<i class="is-fresh" style="width:' + pFresh.toFixed(1) + '%"></i>' +
      '</div>' +
      '<div class="hf-battle-legend">' +
        '<span><b class="dot-cleared"></b>已斩/移出 ' + summary.cleared + '</span>' +
        '<span><b class="dot-hard"></b>留住攻坚 ' + summary.hard + '</span>' +
        (summary.reviewing ? '<span><b class="dot-review"></b>复测中 ' + summary.reviewing + '</span>' : '') +
        '<span><b class="dot-fresh"></b>待首筛 ' + summary.fresh + '</span>' +
      '</div>' +
    '</div>';
  }

  function renderSetup(c) {
    var settings = loadSettings();
    var summary = getSummaryCounts();
    state.pool = buildPool(settings.filter, false);

    var modeHtml = '<div class="hf-mode-seg" role="tablist" aria-label="背诵模式">' +
      '<button type="button" class="hf-mode-seg-btn' + (settings.studyMode === 'fast_screen' ? ' active' : '') + '" onclick="HighFreqPool.chooseStudyMode(&quot;fast_screen&quot;)">' +
        ICONS.bolt + '<span>极速快筛</span><em>1下过词</em>' +
      '</button>' +
      '<button type="button" class="hf-mode-seg-btn' + (settings.studyMode === 'four_tier' ? ' active' : '') + '" onclick="HighFreqPool.chooseStudyMode(&quot;four_tier&quot;)">' +
        '<span>四档精背</span><em>重现巩固</em>' +
      '</button>' +
    '</div>';

    var filters = [
      { id: 'hard_pool', label: '留住攻坚', count: summary.filterCounts.hard_pool, accent: 'hard' },
      { id: 'all', label: '全部梯队', count: summary.filterCounts.all },
      { id: 't1', label: 'T1 核弹', count: summary.filterCounts.t1 },
      { id: 't2', label: 'T2 高复现', count: summary.filterCounts.t2 },
      { id: 't3', label: 'T3 中高频', count: summary.filterCounts.t3 },
      { id: 't4', label: 'T4 稳定', count: summary.filterCounts.t4 },
      { id: 'key_forget', label: '重点忘记', count: summary.filterCounts.key_forget, accent: 'danger' },
      { id: 'trick', label: '熟词僻义', count: summary.filterCounts.trick, accent: 'warn' }
    ];

    var filterHtml = '<div class="hf-filter-grid hf-filter-compact">' + filters.map(function (f) {
      var active = settings.filter === f.id ? ' active' : '';
      var accent = f.accent ? (' is-' + f.accent) : '';
      return '<button type="button" class="hf-filter-chip' + active + accent + '" onclick="HighFreqPool.chooseFilter(&quot;' + f.id + '&quot;)">' +
        '<span>' + f.label + '</span>' +
        '<em>' + f.count + '</em>' +
      '</button>';
    }).join('') + '</div>';

    var selected = settings.limit;
    var choices = [20, 50, 100, 560];
    var isCustom = choices.indexOf(selected) < 0;
    var limitButtons = choices.map(function (n) {
      var label = n === 560 ? '全部' : String(n);
      return '<button type="button" class="recite-limit' + (selected === n ? ' active' : '') + '" onclick="HighFreqPool.chooseLimit(' + n + ')">' + label + '</button>';
    }).join('') +
      '<button type="button" class="recite-limit' + ((isCustom || state.showCustomLimit) ? ' active' : '') + '" onclick="HighFreqPool.toggleCustomLimit()">' + (isCustom ? (selected + '词') : '自定义') + '</button>';

    var customRowHtml = (state.showCustomLimit || isCustom)
      ? '<div class="recite-custom-row" style="margin-top:8px;">' +
          '<span class="recite-custom-label">自定义：</span>' +
          '<input type="number" id="hfCustomLimitInput" class="recite-custom-input" min="10" max="560" step="5" value="' + selected + '" onkeydown="if(event.key===&quot;Enter&quot;)HighFreqPool.applyCustomLimit(this.value)">' +
          '<button type="button" class="recite-custom-btn" onclick="HighFreqPool.applyCustomLimit(document.getElementById(&quot;hfCustomLimitInput&quot;).value)">设定</button>' +
        '</div>'
      : '';

    var planned = Math.min(selected, state.pool.length);
    var actionHtml = '';
    if (state.pool.length > 0) {
      var availNote = settings.filter === 'hard_pool'
        ? '留住攻坚 ' + state.pool.length + ' 词 · 当天无限滚刷（连认 2 次出列）'
        : '待刷 ' + state.pool.length + ' 词 · ' + (settings.studyMode === 'fast_screen' ? '认识秒删 · 不熟留住 · 僻义防误杀' : '考前压缩排程 1→2→3 天');
      var ctaLabel = settings.studyMode === 'fast_screen'
        ? ('开始极速快筛 ' + planned + ' 词')
        : (settings.filter === 'hard_pool' ? ('开始死磕攻坚 ' + planned + ' 词') : ('开始四档精背 ' + planned + ' 词'));
      actionHtml =
        '<div class="recite-limit-grid hf-limit-grid-5">' + limitButtons + '</div>' +
        customRowHtml +
        '<div class="recite-availability hf-avail-compact">' + availNote + '</div>' +
        '<button type="button" class="task-button" onclick="HighFreqPool.start()">' + ctaLabel + '</button>';
    } else {
      var anyActive = buildPool(settings.filter, true);
      var emptyMsg = settings.filter === 'hard_pool'
        ? '当前还没有留住的攻坚词！可以先用「极速快筛」把 560 词过一遍，不熟的会自动归集到这里。'
        : ('当前筛选下今日待刷已清零。' + (anyActive.length ? '<br>还有 ' + anyActive.length + ' 个未斩词今日已评过，可加练一轮。' : ''));
      actionHtml =
        '<div class="review-empty" style="margin:10px 0;">' + emptyMsg + '</div>' +
        (anyActive.length ? '<button type="button" class="task-button" onclick="HighFreqPool.startPracticeAll()">加练本筛选（不推进间隔）</button>' : '');
    }

    var bottomToolsHtml =
      '<div class="hf-bottom-tools">' +
        '<button type="button" class="hf-trash-entry-btn hf-cram-entry-btn" onclick="HighFreqPool.openCram()">' +
          '<span class="hf-trash-entry-left">' + ICONS.list + '<span>硬骨头速览表</span></span>' +
          '<span class="hf-cram-entry-count">' + summary.hard + ' 词 ›</span>' +
        '</button>' +
        '<button type="button" class="hf-trash-entry-btn" onclick="HighFreqPool.openTrash()">' +
          '<span class="hf-trash-entry-left">' + ICONS.trash + '<span>回收站</span></span>' +
          '<span class="hf-trash-entry-count">' + summary.removed + ' 词 ›</span>' +
        '</button>' +
      '</div>';

    c.innerHTML = '<div class="recite-setup hf-setup-compact">' +
      renderBattleBar(summary) +
      modeHtml +
      filterHtml +
      actionHtml +
      bottomToolsHtml +
    '</div>';
  }

  function renderDone(c) {
    var day = getTodayStats();
    var summary = getSummaryCounts();
    var title = state.practiceOnly ? '高频加练完成' : '本轮真题高频已完成';
    var uniqueCount = state.items.filter(function (it) { return it && !it.isRepeat && !it.isSpacer; }).length;
    c.innerHTML =
      '<div class="recite-summary">' +
        '<h2>' + title + '</h2>' +
        '<div class="recite-summary-sub">本轮 ' + uniqueCount + ' 词 · 今日累计 ' + day.completed + ' 词</div>' +
        renderBattleBar(summary) +
        '<div class="recite-summary-grid">' +
          '<div class="recite-summary-stat"><div class="recite-summary-num">' + (state.stats ? state.stats.familiar : 0) + '</div><div class="recite-summary-label">本次认识/熟知</div></div>' +
          '<div class="recite-summary-stat"><div class="recite-summary-num">' + (state.stats ? state.stats.hard : 0) + '</div><div class="recite-summary-label">本次留住攻坚</div></div>' +
          '<div class="recite-summary-stat"><div class="recite-summary-num">' + summary.hard + '</div><div class="recite-summary-label">当前攻坚总数</div></div>' +
          '<div class="recite-summary-stat"><div class="recite-summary-num">' + summary.removed + '</div><div class="recite-summary-label">已移出回收站</div></div>' +
        '</div>' +
        (summary.hard > 0
          ? '<button type="button" class="task-button" onclick="HighFreqPool.startHardDrillNow()">立即滚刷「留住攻坚」（' + summary.hard + ' 词）</button>'
          : '') +
        (!state.practiceOnly && state.hardReinforcement.length
          ? '<button type="button" class="task-button" onclick="HighFreqPool.startHardReinforcement()" style="margin-top:10px;background:#0369a1;">再过一遍本轮不熟词（' + state.hardReinforcement.length + ' 词）</button>'
          : '') +
        '<button type="button" class="task-button" onclick="HighFreqPool.openCram()" style="margin-top:10px;background:#475569;">打开硬骨头速览表</button>' +
        '<div class="vocab-card-controls">' +
          '<button type="button" class="vc-btn" aria-label="上一步" onclick="HighFreqPool.undoLast()"' + (state.undo ? '' : ' disabled') + '>' + ICONS.undo + '</button>' +
          '<button type="button" class="vc-btn vc-btn-main" onclick="HighFreqPool.backToSetup()">继续下一轮</button>' +
        '</div>' +
      '</div>';
  }

  function renderCard(c) {
    if (state.idx < 0 || state.idx >= state.items.length) state.idx = 0;
    var settings = loadSettings();
    var studyMode = settings.studyMode;
    var flowMode = typeof global.getReciteFlowMode === 'function' ? global.getReciteFlowMode() : 'two_stage';
    var isEffectiveShown = (studyMode === 'four_tier' && flowMode === 'direct_4tier') ? true : state.shown;
    var entry = state.items[state.idx];
    var w = entry.item;
    var hidden = isEffectiveShown ? '' : ' recite-hidden';
    var tierInfo = TIER_LABELS[w.tier] || TIER_LABELS[4];

    var isLeech = !!(studyMode === 'four_tier' && entry.isRepeat && (entry.repeatCount || 0) >= 4 && !entry.leechFinalTry);
    var isSpacer = !!entry.isSpacer;
    if (isLeech || isSpacer || state.fastKeptPending) {
      isEffectiveShown = true;
      hidden = '';
    }

    var tag = studyMode === 'fast_screen' ? '极速快筛' : '四档精背';
    if (state.practiceOnly) tag = '高频加练';
    else if (isSpacer) tag = '回溯巩固';
    else if (isLeech) tag = '认知熔断';
    else if (entry.isRepeat) tag = '重现攻克';
    else if (settings.filter === 'hard_pool') tag = '留住攻坚';
    else if (entry.kind === 'fresh') tag = studyMode === 'fast_screen' ? '极速首筛' : '首次筛查';
    else if (entry.kind === 'due') tag = '考前复测';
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

    var hasKeyForget = Array.isArray(w.tags) && w.tags.indexOf('重点忘记') !== -1;
    var hasTrick = Array.isArray(w.tags) && w.tags.indexOf('熟词僻义') !== -1;

    // Slim front top-meta: 1 compact tier+passages badge + only high-risk tags
    var riskTagsHtml = '';
    if (!isSpacer) {
      if (hasKeyForget) riskTagsHtml += '<span class="hf-meta-pill hf-pill-danger">重点忘记</span>';
      if (hasTrick) riskTagsHtml += '<span class="hf-meta-pill hf-pill-warn">熟词僻义</span>';
    }
    var secondaryTags = Array.isArray(w.tags) ? w.tags.filter(function (t) { return t !== '重点忘记' && t !== '熟词僻义'; }) : [];
    var revealedFootMeta = w.passages + '篇 / ' + w.count + '次 / ' + w.years + '年 · 排名 #' + w.rank +
      (secondaryTags.length ? (' · ' + secondaryTags.join(' · ')) : '');

    // Anti-misdelete trap guard on front of card!
    var trapBannerHtml = '';
    if (!isEffectiveShown && !isSpacer && (hasKeyForget || hasTrick)) {
      var trapCls = hasKeyForget ? 'is-danger' : 'is-warn';
      var trapText = (hasKeyForget && hasTrick)
        ? '高危重点忘记 + 熟词僻义 · 请先翻面核对再决定删留'
        : (hasKeyForget ? '考前高危「重点忘记」词 · 建议核对释义后再斩' : '「熟词僻义」陷阱词 · 切勿凭第一印象误删');
      trapBannerHtml = '<div class="hf-trap-guard ' + trapCls + '">' + ICONS.alert + '<span>' + trapText + '</span></div>';
    }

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
      customRateBarHtml = renderRateBar(isEffectiveShown, studyMode);
    }

    var detailHtml = typeof global.cardDetailMarkup === 'function' ? global.cardDetailMarkup(w, hidden) : '';
    var netHtml = typeof global.WordNetwork !== 'undefined' && global.WordNetwork.renderNetworkHtml
      ? global.WordNetwork.renderNetworkHtml(w.en, isEffectiveShown, w.cn)
      : '';
    var exHtmlRaw = typeof global.cardExamplesMarkup === 'function' ? global.cardExamplesMarkup(w, hidden) : '';
    var exHtml = highlightTargetInHtml(exHtmlRaw, w.en);
    var focusBtn = typeof global.FocusCore !== 'undefined' && global.FocusCore.buttonHTML
      ? global.FocusCore.buttonHTML(w.en, w.cn, 'highfreq', '真题高频560', { compact: true })
      : '';
    var copyBtn = typeof global.StudyCopy !== 'undefined' && global.StudyCopy.buttonHTML
      ? global.StudyCopy.buttonHTML(w.en, w.cn, 'vc-btn')
      : '';
    var revealIcon = typeof global.cardUtilityIcon === 'function' ? global.cardUtilityIcon('reveal') : '显';
    var prevIcon = typeof global.cardUtilityIcon === 'function' ? global.cardUtilityIcon('previous') : ICONS.undo;

    var coreCnHtml = '<div class="hf-core-meaning-box' + hidden + '">' +
      '<div class="hf-core-meaning-label">考场核心释义' + (hasTrick ? ' · 暖色为常考僻义' : '') + '</div>' +
      '<div class="vc-cn" id="hfCardCn">' + formatCoreMeaningHtml(w) + '</div>' +
      '<div class="hf-core-meta-foot">' + esc(revealedFootMeta) + '</div>' +
    '</div>' +
    (w.hbCn ? '<div class="hf-extra-cn-box' + hidden + '"><span class="hf-extra-cn-label">红宝书补充</span><div class="hf-extra-cn-text">' + esc(w.hbCn) + '</div></div>' : '');

    var phoneticHtml = w.phonetic ? '<div class="vc-phonetic hf-phonetic">' + esc(w.phonetic) + '</div>' : '';
    var promptSub = studyMode === 'fast_screen'
      ? '左滑秒删 · 右滑留住 · 点空白翻面核对'
      : '按空格键翻转 · 按 Delete 移出队列';

    var utilityBarHtml = (studyMode === 'fast_screen')
      ? '<div class="vocab-card-controls card-utility-bar hf-utility-3">' +
          '<button type="button" class="vc-btn" aria-label="撤销上一步" title="撤销上一步" onclick="HighFreqPool.undoLast()"' + (state.undo ? '' : ' disabled') + '>' + prevIcon + '</button>' +
          focusBtn +
          copyBtn +
        '</div>'
      : '<div class="vocab-card-controls card-utility-bar">' +
          '<button type="button" class="archive-review-action hf-delete-btn" aria-label="从队列删除" title="从队列删除（误删可撤回）" onclick="HighFreqPool.deleteCurrent()">' + ICONS.trash + '</button>' +
          focusBtn +
          '<button type="button" class="vc-btn vc-btn-main" aria-label="显示释义" title="显示释义" onclick="HighFreqPool.showCard()">' + revealIcon + '</button>' +
          '<button type="button" class="vc-btn" aria-label="撤销上一步" title="撤销上一步" onclick="HighFreqPool.undoLast()"' + (state.undo ? '' : ' disabled') + '>' + prevIcon + '</button>' +
          copyBtn +
        '</div>';

    c.innerHTML =
      '<div class="vocab-card-shell">' +
        '<div class="vocab-card-progress">' + (state.idx + 1) + ' / ' + state.items.length + ' · ' + tag + (state.fastKeptPending ? ' · 点卡片空白继续' : '') + '</div>' +
        '<div class="vocab-card-stage">' +
          '<div class="vocab-card vocab-card-long' + (studyMode === 'fast_screen' ? ' hf-fast-card' : '') + (isEffectiveShown ? ' revealed' : '') + (isSpacer ? ' vc-spacer-card' : '') + '" id="hfReciteCard" onclick="HighFreqPool.onCardClick(event)">' +
            leechBannerHtml +
            '<div class="vc-top-meta">' +
              '<span class="hf-tier-badge ' + tierInfo.cls + '">' + (isSpacer ? '回溯巩固' : (tierInfo.code + ' · ' + w.passages + '篇')) + '</span>' +
              riskTagsHtml +
              extraMetaTag +
            '</div>' +
            '<div class="vc-word-row">' +
              '<div><div class="vc-word">' + esc(w.en) + '</div>' + phoneticHtml + '</div>' +
              '<button class="vc-pronounce-btn" type="button" aria-label="朗读" onclick="event.stopPropagation();playCardWordAudio(&quot;' + esc(w.en) + '&quot;)">' + ICONS.speaker + '</button>' +
            '</div>' +
            trapBannerHtml +
            spacerHintHtml +
            '<div class="vc-phase1-prompt' + (isEffectiveShown ? ' hidden' : '') + '">' +
              '<div class="vc-prompt-box">' +
                '<svg class="vc-prompt-icon" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="7 13 12 18 17 13"/><polyline points="7 6 12 11 17 6"/></svg>' +
                '<span class="vc-prompt-text">点击展开考场释义与例句</span>' +
                '<span class="vc-prompt-sub">' + promptSub + '</span>' +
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
        utilityBarHtml +
        customRateBarHtml +
        '<div class="vc-hint">' +
          '<button type="button" class="home-link" onclick="HighFreqPool.resetSession()">重选梯队/模式</button>' +
        '</div>' +
      '</div>';

    if (typeof global.guardWordNetworkChips === 'function') global.guardWordNetworkChips(c);
    bindSwipe();
    maybeAutoPlayCurrent(entry);
  }

  function bindSwipe() {
    var card = document.getElementById('hfReciteCard');
    if (!card || typeof global.WordsMotion === 'undefined' || typeof global.WordsMotion.bindCardSwipe !== 'function') return;
    var studyMode = loadSettings().studyMode;
    global.WordsMotion.bindCardSwipe(card, {
      edgeReserve: 22,
      touchAction: 'none',
      onReveal: function (x) {
        if (studyMode === 'fast_screen') return;
        var fm = typeof global.getReciteFlowMode === 'function' ? global.getReciteFlowMode() : 'two_stage';
        if (!state.shown && fm !== 'direct_4tier') {
          showCard((x && x > 0) ? 'unfamiliar' : 'familiar');
        }
      },
      onLeft: function () {
        if (studyMode === 'fast_screen') {
          deleteCurrent();
        } else {
          rate('familiar');
        }
      },
      onRight: function () {
        if (studyMode === 'fast_screen') {
          fastKeep();
        } else {
          var fm = typeof global.getReciteFlowMode === 'function' ? global.getReciteFlowMode() : 'two_stage';
          if (!state.shown && fm !== 'direct_4tier') {
            showCard('unfamiliar');
          } else {
            rate('forget');
          }
        }
      }
    });
  }

  // ==================== RENDER CRAM SHEET (硬骨头速览表) ====================
  function renderCram() {
    var c = document.getElementById('highFreqCramContainer');
    if (!c) return;
    updateTrashBadges();
    var all = getAllWords();
    var excluded = loadExcluded();
    var prefs = loadPrefs();
    var meta = loadReviewMeta();
    var summary = getSummaryCounts();

    var tab = state.cramTab || 'hard_pool';
    var list = [];
    all.forEach(function (w) {
      if (excluded[w.en]) return;
      if (tab === 'hard_pool') {
        if (isHardWord(w.en, prefs, meta)) list.push(w);
      } else if (tab === 'key_forget') {
        if (Array.isArray(w.tags) && w.tags.indexOf('重点忘记') !== -1) list.push(w);
      } else if (tab === 'trick') {
        if (Array.isArray(w.tags) && w.tags.indexOf('熟词僻义') !== -1) list.push(w);
      } else if (tab === 't1') {
        if (w.tier === 1) list.push(w);
      }
    });

    if (tab === 'hard_pool') {
      list.sort(function (a, b) {
        var ma = meta[a.en] || {}, mb = meta[b.en] || {};
        var sa = (Number(ma.lapses) || 0) * 2 + (Number(ma.hardHits) || 0);
        var sb = (Number(mb.lapses) || 0) * 2 + (Number(mb.hardHits) || 0);
        if (sb !== sa) return sb - sa;
        return a.rank - b.rank;
      });
    }

    var tabsHtml = '<div class="hf-cram-tabs">' +
      '<button type="button" class="hf-filter-chip is-hard' + (tab === 'hard_pool' ? ' active' : '') + '" onclick="HighFreqPool.chooseCramTab(&quot;hard_pool&quot;)"><span>留住攻坚</span><em>' + summary.filterCounts.hard_pool + '</em></button>' +
      '<button type="button" class="hf-filter-chip is-danger' + (tab === 'key_forget' ? ' active' : '') + '" onclick="HighFreqPool.chooseCramTab(&quot;key_forget&quot;)"><span>重点忘记</span><em>' + summary.filterCounts.key_forget + '</em></button>' +
      '<button type="button" class="hf-filter-chip is-warn' + (tab === 'trick' ? ' active' : '') + '" onclick="HighFreqPool.chooseCramTab(&quot;trick&quot;)"><span>熟词僻义</span><em>' + summary.filterCounts.trick + '</em></button>' +
      '<button type="button" class="hf-filter-chip' + (tab === 't1' ? ' active' : '') + '" onclick="HighFreqPool.chooseCramTab(&quot;t1&quot;)"><span>T1 核弹</span><em>' + summary.filterCounts.t1 + '</em></button>' +
    '</div>';

    var barHtml = '<div class="hf-cram-toolbar">' +
      '<button type="button" class="hf-cram-mask-btn' + (state.cramMaskCn ? ' active' : '') + '" onclick="HighFreqPool.toggleCramMask()">' +
        ICONS.eye + '<span>' + (state.cramMaskCn ? '遮住中文自测中（点单行偷看）' : '已显示全部中文（点此遮罩自测）') + '</span>' +
      '</button>' +
      (tab === 'hard_pool' && list.length ? '<button type="button" class="hf-trash-restore-all" onclick="HighFreqPool.startHardDrillNow()">开刷 ' + list.length + ' 词</button>' : '') +
    '</div>';

    if (!list.length) {
      c.innerHTML = tabsHtml + barHtml + '<div class="archive-empty">该分类下暂无词条。可先用「极速快筛」把不熟词留进攻坚池。</div>';
      return;
    }

    var rowsHtml = list.map(function (w) {
      var tierInfo = TIER_LABELS[w.tier] || TIER_LABELS[4];
      var m = meta[w.en];
      var lapses = m ? (Number(m.lapses) || 0) : 0;
      var revealed = !state.cramMaskCn || !!state.cramRevealed[w.en];
      return '<div class="hf-cram-row" onclick="HighFreqPool.toggleCramRow(&quot;' + esc(w.en) + '&quot;)">' +
        '<div class="hf-cram-main">' +
          '<div class="hf-trash-word-line">' +
            '<span class="hf-tier-badge ' + tierInfo.cls + '">' + tierInfo.code + '</span>' +
            '<strong class="hf-trash-en">' + esc(w.en) + '</strong>' +
            '<span class="hf-freq-pill">' + w.passages + '篇/' + w.count + '次</span>' +
            (lapses ? '<span class="hf-meta-pill hf-pill-danger">忘' + lapses + '次</span>' : '') +
          '</div>' +
          '<div class="hf-cram-cn' + (revealed ? '' : ' is-masked') + '">' + esc(w.cn) + '</div>' +
        '</div>' +
        '<div class="hf-cram-actions" onclick="event.stopPropagation()">' +
          '<button type="button" class="hf-cram-icon-btn" aria-label="朗读" onclick="playCardWordAudio(&quot;' + esc(w.en) + '&quot;)">' + ICONS.speakerSm + '</button>' +
          '<button type="button" class="hf-cram-slash-btn" aria-label="秒删斩词" title="已掌握 · 移入回收站" onclick="HighFreqPool.deleteFromCram(&quot;' + esc(w.en) + '&quot;)">斩</button>' +
        '</div>' +
      '</div>';
    }).join('');

    c.innerHTML = tabsHtml + barHtml + '<div class="hf-trash-list">' + rowsHtml + '</div>';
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
      c.innerHTML = headerHtml + '<div class="archive-empty">回收站为空。快筛或精背时秒删的词会暂存在这里，随时可恢复。</div>';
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
      state.fastKeptPending = false;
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

  function openCram(optTab) {
    if (typeof global.stopAll === 'function') global.stopAll();
    if (optTab) state.cramTab = optTab;
    else {
      var s = getSummaryCounts();
      state.cramTab = s.hard > 0 ? 'hard_pool' : 'key_forget';
    }
    state.cramRevealed = {};
    if (typeof global.showView === 'function') global.showView('highfreq-cram', { skipHomeStats: true });
    renderCram();
  }

  function backFromSub() {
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

  function chooseStudyMode(mode) {
    saveSettings({ studyMode: mode === 'fast_screen' ? 'fast_screen' : 'four_tier' });
    if (typeof global.haptic === 'function') global.haptic(8);
    render();
  }

  function toggleStudyModeLive() {
    var cur = loadSettings().studyMode;
    var next = cur === 'fast_screen' ? 'four_tier' : 'fast_screen';
    saveSettings({ studyMode: next });
    state.fastKeptPending = false;
    saveSession();
    if (typeof global.haptic === 'function') global.haptic(10);
    showFeedback(next === 'fast_screen' ? '已切至「极速快筛」· 进度保留' : '已切至「四档精背」· 进度保留');
    render();
  }

  function toggleAutoAudio() {
    var cur = loadSettings().autoAudio;
    saveSettings({ autoAudio: !cur });
    if (typeof global.haptic === 'function') global.haptic(8);
    updateNavControls();
    showFeedback(!cur ? '已开启切词自动朗读' : '已关闭切词自动朗读');
  }

  function toggleCustomLimit() {
    state.showCustomLimit = !state.showCustomLimit;
    render();
    if (state.showCustomLimit) {
      var el = document.getElementById('hfCustomLimitInput');
      if (el) el.focus();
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
    state.fastKeptPending = false;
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

  function startHardDrillNow() {
    saveSettings({ filter: 'hard_pool', studyMode: 'four_tier', limit: 560 });
    if (typeof global.showView === 'function') global.showView('highfreq', { skipHomeStats: true });
    start();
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
    state.fastKeptPending = false;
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
    state.fastKeptPending = false;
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
    state.fastKeptPending = false;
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
    state.fastKeptPending = false;
    state.undo = null;
    render();
  }

  function resetSession() {
    if (!confirm('重新选择梯队或模式？本轮已评分与已移出的记录都会保留。')) return;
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
      var trap = card.querySelector('.hf-trap-guard');
      if (trap) trap.style.display = 'none';
      var p2 = card.querySelector('.vc-phase2-content');
      if (p2) p2.classList.remove('recite-hidden');
    }
    var rateContainer = document.getElementById('hfRateActions');
    if (rateContainer) {
      rateContainer.outerHTML = renderRateBar(true, loadSettings().studyMode);
    }
  }

  function onCardClick(event) {
    if (!event || !event.target) return;
    if (event.target.closest('button, a, input, select, textarea, .vc-example-pager, .archive-review-action')) return;
    if (loadSettings().studyMode === 'fast_screen' && state.fastKeptPending) {
      confirmFastKeepNext();
      return;
    }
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
    state.fastKeptPending = false;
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

  // Fast Screen: "不熟 · 留住多背"
  function fastKeep() {
    var entry = state.items[state.idx];
    if (!entry) return;
    if (!state.shown && !state.fastKeptPending) {
      // Mark into hard_pool right now and reveal core meaning + play audio so user glances at it
      var srsSnap = applySrsRating(entry.en, 'forget');
      markRatedToday(entry.en, 1);
      if (!state.stats) state.stats = { id: Date.now().toString(36), familiar: 0, hard: 0, due: 0, target: state.items.length };
      state.stats.hard++;
      state.hardReinforcement.push(entry);
      state.undo = {
        idx: state.idx,
        entry: entry,
        srsSnap: srsSnap,
        familiar: false,
        rating: 'forget',
        isFastKeep: true,
        stats: Object.assign({}, state.stats, { hard: Math.max(0, state.stats.hard - 1) })
      };
      state.fastKeptPending = true;
      state.shown = true;
      if (typeof global.haptic === 'function') global.haptic(14);
      if (typeof global.playCardWordAudio === 'function') global.playCardWordAudio(entry.en);
      showFeedback('已留入「留住攻坚」· 看完点下一词');
      render();
      return;
    }
    if (state.fastKeptPending) {
      advanceQueue();
      return;
    }
    // Already peeked manually -> mark hard and advance immediately
    var srsSnap2 = applySrsRating(entry.en, 'forget');
    markRatedToday(entry.en, 1);
    if (!state.stats) state.stats = { id: Date.now().toString(36), familiar: 0, hard: 0, due: 0, target: state.items.length };
    var prevStats = Object.assign({}, state.stats);
    state.stats.hard++;
    state.hardReinforcement.push(entry);
    state.undo = { idx: state.idx, entry: entry, srsSnap: srsSnap2, familiar: false, rating: 'forget', stats: prevStats };
    if (typeof global.haptic === 'function') global.haptic(14);
    showFeedback('已留入「留住攻坚」');
    advanceQueue();
  }

  function confirmFastKeepNext() {
    if (state.fastKeptPending) advanceQueue();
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
      showFeedback(formatRatingHint(rating, srsSnap));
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
    state.fastKeptPending = false;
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

    var removedSnapshots = [];
    for (var i = state.items.length - 1; i >= 0; i--) {
      if (state.items[i] && state.items[i].en === en) {
        removedSnapshots.push({ index: i, entry: state.items[i] });
        state.items.splice(i, 1);
      }
    }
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
      fromCram: false,
      prevIdx: prevIdx,
      removedSnapshots: removedSnapshots
    };
    state.undo = { isDelete: true, en: en };
    state.shown = false;
    state.initialSense = null;
    state.fastKeptPending = false;
    if (!state.done) saveSession();
    if (typeof global.haptic === 'function') global.haptic(14);
    showDeleteToast(en);
    render();
  }

  function deleteFromCram(en) {
    var map = getWordMap();
    var w = map[String(en || '').toLowerCase()];
    if (!w) return;
    excludeWord(w, 'cram_slash');
    state.lastDeleted = { en: w.en, fromCram: true, removedSnapshots: [] };
    if (typeof global.haptic === 'function') global.haptic(12);
    showDeleteToast(w.en);
    renderCram();
  }

  function undoLastDelete() {
    var del = state.lastDeleted;
    if (!del || !del.en) return;
    clearToast();
    if (!restoreWord(del.en)) return;

    if (del.fromCram) {
      state.lastDeleted = null;
      showFeedback('已撤销斩词，恢复回列表');
      renderCram();
      return;
    }

    var sorted = del.removedSnapshots.slice().sort(function (a, b) { return a.index - b.index; });
    sorted.forEach(function (snap) {
      var pos = Math.min(Math.max(0, snap.index), state.items.length);
      state.items.splice(pos, 0, snap.entry);
    });
    state.idx = Math.min(Math.max(0, del.prevIdx), Math.max(0, state.items.length - 1));
    state.done = false;
    state.shown = false;
    state.initialSense = null;
    state.fastKeptPending = false;
    state.lastDeleted = null;
    if (state.undo && state.undo.isDelete) state.undo = null;
    saveSession();
    showFeedback('已撤销删除，恢复至队列');
    render();
  }

  function chooseCramTab(tab) {
    state.cramTab = tab;
    state.cramRevealed = {};
    renderCram();
  }

  function toggleCramMask() {
    state.cramMaskCn = !state.cramMaskCn;
    state.cramRevealed = {};
    renderCram();
  }

  function toggleCramRow(en) {
    if (!state.cramMaskCn) return;
    state.cramRevealed[en] = !state.cramRevealed[en];
    renderCram();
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
      state.fastKeptPending = false;
      state.undo = null;
      showFeedback('另一端已完成本轮 · 已同步最新进度');
    }
    updateHomeEntryStats();
    var view = document.getElementById('view-highfreq');
    if (view && view.style.display !== 'none') render();
    var trashView = document.getElementById('view-highfreq-trash');
    if (trashView && trashView.style.display !== 'none') renderTrash();
    var cramView = document.getElementById('view-highfreq-cram');
    if (cramView && cramView.style.display !== 'none') renderCram();
  }

  function handleKeydown(event) {
    var view = document.getElementById('view-highfreq');
    if (!view || view.style.display === 'none' || !state.started || state.done) return false;
    if (event.repeat) return true;

    var entry = state.items[state.idx];
    if (!entry) return false;
    var studyMode = loadSettings().studyMode;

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
    if (event.key === 'Delete' || event.key === 'Backspace') {
      event.preventDefault();
      deleteCurrent();
      return true;
    }

    if (studyMode === 'fast_screen') {
      if (state.fastKeptPending) {
        if (event.code === 'Space' || event.key === 'Enter' || event.key === '1' || event.key === 'ArrowRight') {
          event.preventDefault();
          confirmFastKeepNext();
          return true;
        }
        return false;
      }
      if (event.code === 'Space' || event.key === 'Enter') {
        event.preventDefault();
        if (!state.shown) showCard('familiar');
        else deleteCurrent();
        return true;
      }
      if (event.key === '1' || event.key === 'ArrowRight') {
        event.preventDefault();
        fastKeep();
        return true;
      }
      if (event.key === '2' || event.key === 'ArrowLeft') {
        event.preventDefault();
        deleteCurrent();
        return true;
      }
      return false;
    }

    var flowMode = typeof global.getReciteFlowMode === 'function' ? global.getReciteFlowMode() : 'two_stage';
    var isShown = (flowMode === 'direct_4tier') ? true : state.shown;
    var isSpacer = !!entry.isSpacer;
    var isLeech = !!(entry.isRepeat && (entry.repeatCount || 0) >= 4 && !entry.leechFinalTry);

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
    openCram: openCram,
    backFromTrash: backFromSub,
    backFromCram: backFromSub,
    chooseStudyMode: chooseStudyMode,
    toggleStudyModeLive: toggleStudyModeLive,
    toggleAutoAudio: toggleAutoAudio,
    toggleCustomLimit: toggleCustomLimit,
    chooseFilter: chooseFilter,
    chooseLimit: chooseLimit,
    applyCustomLimit: applyCustomLimit,
    start: start,
    startHardDrillNow: startHardDrillNow,
    startPracticeAll: startPracticeAll,
    startRepeat: startRepeat,
    startHardReinforcement: startHardReinforcement,
    backToSetup: backToSetup,
    resetSession: resetSession,
    showCard: showCard,
    onCardClick: onCardClick,
    fastKeep: fastKeep,
    confirmFastKeepNext: confirmFastKeepNext,
    rate: rate,
    passSpacer: passSpacer,
    leechAction: leechAction,
    undoLast: undoLast,
    deleteCurrent: deleteCurrent,
    deleteFromCram: deleteFromCram,
    undoLastDelete: undoLastDelete,
    chooseCramTab: chooseCramTab,
    toggleCramMask: toggleCramMask,
    toggleCramRow: toggleCramRow,
    onTrashSearch: onTrashSearch,
    restoreFromTrash: restoreFromTrash,
    restoreAll: restoreAll,
    toggleFlowMode: toggleFlowMode,
    onSyncApplied: onSyncApplied,
    handleKeydown: handleKeydown,
    render: render,
    renderTrash: renderTrash,
    renderCram: renderCram,
    updateHomeEntryStats: updateHomeEntryStats,
    getSummaryCounts: getSummaryCounts
  };
})(typeof window !== 'undefined' ? window : globalThis);
