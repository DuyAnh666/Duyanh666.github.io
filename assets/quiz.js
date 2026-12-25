/*
 * Quiz engine dung chung cho tat ca khoa hoc.
 * Doc cau hinh tu window.COURSE (courses/<id>.js) va du lieu tu window.QUESTIONS (data/<id>.js).
 */
(function () {
    'use strict';

    if (!window.QuizAuth || !QuizAuth.requireAuth()) {
        if (!window.QuizAuth) window.location.href = 'index.html';
        return;
    }

    const COURSE_ID = (window.location.pathname.split('/').pop() || '')
        .replace(/\.html.*$/i, '')
        .toLowerCase();
    const C = window.COURSE;
    const ALL = (window.QUESTIONS || []).map(q => {
        if (!Number.isInteger(q.correctIndex) && Number.isInteger(q.answer)) {
            q.correctIndex = q.answer;
        }
        return q;
    });
    const TOPICS = C.topics || [];
    const EXAM = C.exam;
    const QUESTION_SETS = Array.isArray(C.questionSets) ? C.questionSets : null;
    const SUBTITLE = C.subtitle || 'Hệ thống trắc nghiệm ôn tập và thi thử chuẩn Đại học Sư phạm Hà Nội';
    const UNIT = C.unit || 'chương';
    const UNIT_CAP = UNIT.charAt(0).toUpperCase() + UNIT.slice(1);
    const TOPIC_MINUTES = C.topicMinutes || (n => (n <= 30 ? 25 : 40));
    const FEEDBACK_INFO = C.feedbackInfo || ((q, topic) => `${UNIT_CAP}: ${topic ? topic.title : ''}`);
    const IS_GUEST = Boolean(window.QuizAuth && QuizAuth.isGuest && QuizAuth.isGuest());
    const GUEST_TOPIC_LIMIT = 10;
    const GUEST_CASE_TOPIC_LIMIT = 3;
    const GUEST_EXAM_TOTAL = 10;
    const GUEST_EXAM_MINUTES = 15;

    const FILTERS = (Array.isArray(C.filters) ? C.filters : []).map(f => {
        if (f.options) return f;
        const seen = new Set();
        const options = [];
        TOPICS.forEach(t => {
            const val = t[f.field || 'id'];
            if (!val || seen.has(val)) return;
            seen.add(val);
            const label = t.shortTitle || (t.title.includes(':') ? t.title.split(':')[0].trim() : t.title);
            options.push({ value: val, label });
        });
        return { ...f, options };
    });

    const activeFilterValues = {};
    FILTERS.forEach(f => { activeFilterValues[f.id] = f.defaultValue || 'all'; });

    // ---------- Helpers ----------
    const $ = id => document.getElementById(id);
    const show = (id, display) => {
        const el = $(id);
        if (el) el.style.display = display;
    };
    const pad = n => String(n).padStart(2, '0');
    const fmtTime = s => `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
    const isCaseTF = q => Boolean(q && q.type === 'case_tf' && Array.isArray(q.statements) && q.statements.length > 0);
    const isGraded = q => isCaseTF(q) || Number.isInteger(q.correctIndex);
    const isQuestionAnswered = (q, ans) => {
        if (isCaseTF(q)) {
            return Array.isArray(ans) && ans.length === q.statements.length && ans.every(v => v === true || v === false);
        }
        return ans !== null && ans !== undefined;
    };
    const isQuestionPartial = (q, ans) => {
        if (!isCaseTF(q) || !Array.isArray(ans)) return false;
        const done = ans.filter(v => v === true || v === false).length;
        return done > 0 && done < q.statements.length;
    };
    const countQuestionScore = (q, ans) => {
        if (isCaseTF(q)) {
            const total = q.statements.length;
            let correct = 0;
            if (Array.isArray(ans)) {
                q.statements.forEach((st, si) => {
                    if (ans[si] === Boolean(st.answer)) correct++;
                });
            }
            return { correct, total };
        }
        if (!Number.isInteger(q.correctIndex)) return { correct: 0, total: 0 };
        return { correct: ans === q.correctIndex ? 1 : 0, total: 1 };
    };
    const esc = (window.QuizAuth && QuizAuth.escHtml)
        ? QuizAuth.escHtml
        : (s => String(s || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;'));

    function safeImageSrc(src) {
        const s = String(src || '').trim();
        if (!s || /^(?:javascript|vbscript|data):/i.test(s) || s.includes('..') || /^https?:\/\//i.test(s)) {
            return '';
        }
        return esc(s);
    }

    function stripSourcePrefix(text) {
        if (!text) return '';
        let cleaned = text.replace(/^(?:(?:câu|câu hỏi|question)\s*\d+[^:\.\n]*[:\.\-]\s*|\d+[\.:]\s*)/i, '').trim();
        cleaned = cleaned.replace(/^(?:\((?:nhận biết|thông hiểu|vận dụng|nb|th|vd)\)|\[(?:nhận biết|thông hiểu|vận dụng|nb|th|vd)\])\s*[:\.\-]?\s*/i, '').trim();
        if (!cleaned) return text;
        return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
    }

    function stripOptionLabel(text) {
        if (!text) return '';
        return String(text).replace(/^[A-Fa-f][\.\:\)]\s*/, '').trim();
    }

    function shuffle(arr) {
        const a = [...arr];
        for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
    }

    // ---------- State ----------
    let quiz = [];
    let idx = 0;
    let answers = [];
    let flags = [];
    let mode = 'practice'; // 'practice' | 'test'
    let reviewing = false;
    let reviewFilter = 'all';
    let timer = null;
    let remaining = 0;
    let initial = 0;
    let startedAt = 0;
    let pending = null;
    let pendingContext = null; // { type: 'exam' | 'topic', topicId, selectedMode, activeSet }
    let submitting = false;

    // ---------- Filters ----------
    function filterValues() {
        const v = {};
        FILTERS.forEach(f => {
            const sel = $('filter-' + f.id);
            v[f.id] = sel ? sel.value : (activeFilterValues[f.id] || f.defaultValue || 'all');
        });
        return v;
    }

    function setFilter(filterId, val) {
        activeFilterValues[filterId] = val;
        const sel = $('filter-' + filterId);
        if (sel) sel.value = val;
        document.querySelectorAll(`[data-filter-id="${filterId}"]`).forEach(btn => {
            btn.classList.toggle('active', btn.getAttribute('data-filter-val') === val);
        });
        renderTopics();
    }

    function getActiveQuestionSet(vals) {
        if (!QUESTION_SETS || QUESTION_SETS.length === 0) return null;
        const filterSetVal = vals && vals.set;
        if (filterSetVal && filterSetVal !== 'all') return filterSetVal;
        return QUESTION_SETS[0].value;
    }

    function matchQuestion(q, f, val) {
        return val === 'all' || q[f.field] === val || (f.listField && (q[f.listField] || []).includes(val));
    }

    function applyQuestionFilters(qs, vals, onlyIds) {
        return FILTERS
            .filter(f => f.target === 'question' && (!onlyIds || onlyIds.includes(f.id)))
            .reduce((acc, f) => acc.filter(q => matchQuestion(q, f, vals[f.id])), qs);
    }

    function topicVisible(topic, vals) {
        return FILTERS.every(f => f.target !== 'topic' || vals[f.id] === 'all' || topic[f.field] === vals[f.id]);
    }

    function hasActiveQuestionFilter(vals) {
        return FILTERS.some(f => f.target === 'question' && vals[f.id] !== 'all');
    }

    function filterOptionLabel(f, o) {
        let label = o.label;
        if (f.showCount) {
            const n = o.value === 'all' ? ALL.length : ALL.filter(q => matchQuestion(q, f, o.value)).length;
            label += ` (${n} câu)`;
        }
        return label;
    }

    function filterHtml(f) {
        const currentVal = activeFilterValues[f.id] || f.defaultValue || 'all';
        const options = [{ value: 'all', label: f.all }, ...f.options].map(o => {
            const sel = o.value === currentVal ? ' selected' : '';
            return `<option value="${esc(o.value)}"${sel}>${esc(filterOptionLabel(f, o))}</option>`;
        }).join('');
        return `
            <div class="filter-group">
                <span class="filter-label">${f.label}:</span>
                <select id="filter-${f.id}" class="filter-select" onchange="Quiz.setFilter('${esc(f.id)}', this.value)">${options}</select>
            </div>`;
    }

    function renderTopicsToolbarHtml() {
        if (FILTERS.length === 0) {
            return `
            <div class="topics-section-bar">
                <h2 class="topics-section-heading">Danh sách ${esc(UNIT)} ôn tập</h2>
                <div class="filter-counter" id="filter-counter"></div>
            </div>`;
        }
        if (FILTERS.length === 1 && FILTERS[0].options.length <= 8) {
            const f = FILTERS[0];
            const currentVal = activeFilterValues[f.id] || f.defaultValue || 'all';
            const items = f.target === 'question' && f.defaultValue
                ? [...f.options, { value: 'all', label: f.all }]
                : [{ value: 'all', label: f.all }, ...f.options];
            const pillsHtml = items.map(o => {
                const fullLabel = filterOptionLabel(f, o);
                const shortLabel = o.shortLabel || fullLabel.replace(/:\s+.*(\(\d+ đề\))$/, ' $1');
                const active = o.value === currentVal ? ' active' : '';
                return `<button type="button" class="cat-tab${active}" title="${esc(fullLabel)}" data-filter-id="${esc(f.id)}" data-filter-val="${esc(o.value)}" onclick="Quiz.setFilter('${esc(f.id)}', '${esc(o.value)}')">${esc(shortLabel)}</button>`;
            }).join('');
            return `
            <div class="topics-section-bar topics-section-bar-tabs">
                <div class="home-category-tabs">${pillsHtml}</div>
                <div class="filter-counter" id="filter-counter"></div>
            </div>`;
        }
        return `
            <div class="filters-panel">
                <div class="filters-row">
                    ${FILTERS.map(filterHtml).join('')}
                    <div class="filter-counter" id="filter-counter"></div>
                </div>
            </div>`;
    }

    // ---------- Page skeleton ----------
    function renderApp() {
        document.title = `${C.title} - Ôn tập HNUE`;
        const bannerDesc = IS_GUEST
            ? `Bản trải nghiệm cho phép thi thử đề mini ${GUEST_EXAM_TOTAL} câu (${GUEST_EXAM_MINUTES} phút) và luyện tập tối đa ${GUEST_TOPIC_LIMIT} câu mẫu mỗi ${UNIT}. Đăng nhập tài khoản chính thức để mở khóa toàn bộ ngân hàng câu hỏi.`
            : ((C.banner && C.banner.desc) || '');
        const displayExamTotal = IS_GUEST ? GUEST_EXAM_TOTAL : EXAM.total;
        const displayExamMinutes = IS_GUEST ? GUEST_EXAM_MINUTES : EXAM.minutes;
        $('app').innerHTML = `
    <div id="course-navbar-root"></div>

    <div class="course-subbanner">
        <div class="course-subbanner-inner">
            <div class="course-subbanner-left">
                <div class="course-breadcrumb">
                    <a href="home.html">Trang chủ</a>
                    <span>/</span>
                    <span>${esc(C.title)}</span>
                </div>
                <h1>${C.title}</h1>
                <div class="brand-subtitle">${SUBTITLE}</div>
            </div>
            <div class="course-subbanner-right">
                <span class="course-header-meta">${IS_GUEST ? `Trải nghiệm: ${displayExamTotal} câu / ${displayExamMinutes} phút` : `Đề chuẩn: ${EXAM.total} câu / ${EXAM.minutes} phút`}</span>
                <a href="home.html" class="back-home">Danh mục học phần</a>
            </div>
        </div>
    </div>

    <div id="main-app">
        <div id="topics-view" class="content-container">
            <div class="exam-banner-card">
                <div class="exam-banner-info">
                    <span class="exam-banner-eyebrow">${IS_GUEST ? 'Đề thi thử trải nghiệm (Mini)' : 'Đề thi thử tổng hợp'}</span>
                    <h2>${EXAM.title}</h2>
                    <p>${bannerDesc}</p>
                    <div class="exam-banner-specs">
                        <span class="exam-spec-pill">Số lượng: ${displayExamTotal} câu hỏi${IS_GUEST ? ' (dùng thử)' : ''}</span>
                        <span class="exam-spec-pill">Thời gian: ${displayExamMinutes} phút</span>
                        <span class="exam-spec-pill">Chấm điểm: Thang điểm 10</span>
                    </div>
                </div>
                <div>
                    <button class="btn-exam-start" onclick="Quiz.promptExam()">${IS_GUEST ? `Thi thử nhanh (${displayExamTotal} câu)` : 'Bắt đầu thi thử'}</button>
                </div>
            </div>

            ${renderTopicsToolbarHtml()}

            <div class="topics-grid" id="topics-grid"></div>
        </div>

        <div id="quiz-section">
            <div class="quiz-topbar">
                <div class="topbar-left">
                    <span class="quiz-mode-badge" id="quiz-mode-badge">Luyện tập</span>
                    <span id="quiz-topic-title" class="quiz-topic-heading"></span>
                </div>
                <div class="topbar-right">
                    <span class="badge-timer" id="quiz-timer" style="display: none;">00:00</span>
                    <button class="btn-exit-quiz" onclick="Quiz.exit()">Thoát</button>
                </div>
            </div>

            <div class="quiz-layout">
                <div class="quiz-main-column">
                    <div class="question-card">
                        <div class="q-progress-track">
                            <div class="q-progress-fill" id="q-progress-fill"></div>
                        </div>
                        <div class="q-meta">
                            <div class="q-meta-left">
                                <span class="q-index" id="q-index-text"></span>
                                <span class="q-tag-meta" id="q-tag-meta" style="display: none;"></span>
                            </div>
                            <button class="btn-flag" id="btn-flag" onclick="Quiz.toggleFlag()">Đặt cờ xem lại</button>
                        </div>
                        <div class="q-text" id="q-text"></div>
                        <div class="options-list" id="options-list"></div>
                        <div class="practice-feedback" id="practice-feedback"></div>
                        <div class="q-nav-actions">
                            <button class="btn-nav btn-prev" id="btn-prev" onclick="Quiz.nav(-1)">← Câu trước</button>
                            <button class="btn-nav btn-next" id="btn-next" onclick="Quiz.nav(1)">Câu tiếp →</button>
                        </div>
                    </div>
                </div>

                <div class="quiz-side-column">
                    <div class="side-header">
                        <div class="side-title">Bảng câu hỏi</div>
                        <div class="side-progress" id="side-progress"></div>
                    </div>
                    <div class="side-live-stats" id="side-live-stats" style="display: none;"></div>
                    <div class="review-filter-bar" id="review-filters" style="display: none;">
                        <button class="review-pill active" onclick="Quiz.setReviewFilter('all', this)">Tất cả</button>
                        <button class="review-pill" onclick="Quiz.setReviewFilter('correct', this)">Đúng</button>
                        <button class="review-pill" onclick="Quiz.setReviewFilter('incorrect', this)">Sai / Chưa làm</button>
                        <button class="review-pill" onclick="Quiz.setReviewFilter('flagged', this)">Có cờ</button>
                    </div>
                    <div class="palette-grid" id="palette-grid"></div>
                    <div class="side-legend" id="side-legend"></div>
                    <button type="button" class="btn-submit-quiz btn-side-submit" id="btn-submit" onclick="Quiz.submit(false)">Nộp bài &amp; Chấm điểm</button>
                </div>
            </div>
        </div>
    </div>

    <footer class="site-footer">
        <div>Hệ thống Ôn tập và Thi thử Trực tuyến — Trường Đại học Sư phạm Hà Nội</div>
    </footer>

    <div class="modal-overlay" id="result-modal">
        <div class="modal-content">
            <h3 class="modal-title">Kết quả bài làm</h3>
            <div class="modal-score" id="res-score"></div>
            <div class="modal-stats">
                <div class="modal-stats-row"><span>Số câu trả lời đúng:</span><span class="modal-stats-val" id="res-correct" style="color: var(--success);"></span></div>
                <div class="modal-stats-row"><span>Số câu sai / chưa làm:</span><span class="modal-stats-val" id="res-incorrect" style="color: var(--danger);"></span></div>
                <div class="modal-stats-row"><span>Tổng số câu hỏi:</span><span class="modal-stats-val" id="res-total"></span></div>
                <div class="modal-stats-row"><span>Thời gian hoàn thành:</span><span class="modal-stats-val" id="res-time"></span></div>
                ${C.levelStats ? `
                <div class="level-stats-box">
                    <div class="level-stat-col"><div class="level-stat-label">Nhận biết (NB)</div><div class="level-stat-value" id="res-NB"></div></div>
                    <div class="level-stat-col"><div class="level-stat-label">Thông hiểu (TH)</div><div class="level-stat-value" id="res-TH"></div></div>
                    <div class="level-stat-col"><div class="level-stat-label">Vận dụng (VD)</div><div class="level-stat-value" id="res-VD"></div></div>
                </div>` : ''}
            </div>
            <div class="modal-actions">
                ${IS_GUEST ? `
                <div class="guest-result-cta">
                    <span>Bạn đang ở chế độ trải nghiệm giới hạn. Đăng nhập tài khoản chính thức để mở khóa toàn bộ ngân hàng câu hỏi và đồng bộ kết quả.</span>
                    <button type="button" class="btn-guest-login" onclick="QuizAuth.logout()">Đăng nhập tài khoản chính thức</button>
                </div>` : ''}
                <button class="btn-modal-primary" onclick="Quiz.enterReview()">Xem lại chi tiết bài làm</button>
                <button class="btn-modal-secondary" onclick="Quiz.restart()">Làm lại đề này</button>
                <button class="btn-modal-secondary" onclick="Quiz.toTopics()">Về danh sách ${UNIT}</button>
            </div>
        </div>
    </div>`;
    }

    // ---------- Topics view ----------
    function examPool(vals) {
        let pool = applyQuestionFilters(ALL, vals, EXAM.poolFilters || []);
        if (EXAM.gradedOnly) pool = pool.filter(isGraded);
        return pool;
    }

    function updateCourseHistoryBtn() {
        if (window.QuizAuth && QuizAuth.refreshNavbarHistoryCount) {
            QuizAuth.refreshNavbarHistoryCount();
        }
    }

    function renderTopics() {
        const vals = filterValues();
        const strictCount = hasActiveQuestionFilter(vals);
        const courseHistory = (window.QuizAuth && QuizAuth.getHistory) ? QuizAuth.getHistory(COURSE_ID) : [];
        let visible = 0, total = 0;

        const html = TOPICS.map(topic => {
            if (!topicVisible(topic, vals)) return '';

            const qs = applyQuestionFilters(ALL.filter(q => q.category === topic.id), vals);
            if (qs.length === 0 && strictCount) return '';

            visible++;
            total += qs.length;

            const isAllCaseTopic = qs.length > 0 && qs.every(isCaseTF);
            const guestCap = isAllCaseTopic ? GUEST_CASE_TOPIC_LIMIT : GUEST_TOPIC_LIMIT;
            const totalSubItems = isAllCaseTopic ? qs.reduce((acc, q) => acc + q.statements.length, 0) : 0;
            const countLabel = IS_GUEST
                ? (qs.length > guestCap
                    ? (isAllCaseTopic ? `Mở thử ${guestCap} / ${qs.length} tình huống` : `Mở thử ${guestCap} / ${qs.length} câu hỏi`)
                    : (isAllCaseTopic ? `Mở thử ${qs.length} tình huống` : `Mở thử ${qs.length} câu hỏi`))
                : (isAllCaseTopic ? `${qs.length} tình huống (${totalSubItems} ý Đ/S)` : `${qs.length} câu hỏi`);

            const topicAttempts = courseHistory.filter(h => h.title && h.title.startsWith(topic.title));
            const bestScore = topicAttempts.length > 0
                ? Math.max(...topicAttempts.map(h => parseFloat(h.score) || 0)).toFixed(2)
                : null;
            const bestChip = bestScore !== null
                ? `<div class="card-progress-chip">Đã làm ${topicAttempts.length} lượt • Cao nhất ${bestScore}/10</div>`
                : '';

            return `
                <div class="topic-card">
                    <div class="card-body">
                        <h3 class="topic-title">${topic.title}</h3>
                        <p class="topic-desc">${topic.desc}</p>
                        ${bestChip}
                    </div>
                    <div class="topic-footer">
                        <span class="topic-count">${countLabel}</span>
                        <div class="topic-actions">
                            <button class="btn-topic-practice" onclick="Quiz.promptTopic('${topic.id}', 'practice')">Luyện tập</button>
                            <button class="btn-topic-test" onclick="Quiz.promptTopic('${topic.id}', 'test')">Thi thử</button>
                        </div>
                    </div>
                </div>`;
        }).join('');

        $('topics-grid').innerHTML = html ||
            '<div class="empty-state">Chưa có câu hỏi hoặc chủ đề phù hợp với điều kiện lọc hiện tại.</div>';
        $('filter-counter').textContent = `${visible} ${UNIT} • ${total} câu hỏi`;
        updateCourseHistoryBtn();
    }

    // ---------- Direct 1-click session start ----------
    function selectQuestionSet(setVal) {
        setFilter('set', setVal);
    }

    async function launchPendingSession() {
        if (!pending) return;
        if (window.QuizAuth && QuizAuth.checkActiveSession) {
            const ok = await QuizAuth.checkActiveSession({ force: true });
            if (!ok) return;
        }
        startSession(pending);
    }

    function prepareTopicSession(topicId, selectedMode, forcedSet) {
        const topic = TOPICS.find(t => t.id === topicId);
        if (!topic) return;

        const vals = { ...filterValues() };
        const activeSet = forcedSet || getActiveQuestionSet(vals);
        if (activeSet) vals.set = activeSet;

        pendingContext = { type: 'topic', topicId, selectedMode, activeSet };

        let qs = applyQuestionFilters(ALL.filter(q => q.category === topicId), vals);
        if (selectedMode === 'test' || IS_GUEST) {
            const graded = qs.filter(isGraded);
            if (graded.length > 0) qs = graded;
        }
        if (qs.length === 0) {
            alert('Chưa có câu hỏi trong mục này theo bộ lọc hiện tại.');
            return;
        }
        const isAllCaseTopic = qs.length > 0 && qs.every(isCaseTF);
        const guestCap = isAllCaseTopic ? GUEST_CASE_TOPIC_LIMIT : GUEST_TOPIC_LIMIT;
        if (IS_GUEST && qs.length > guestCap) {
            qs = qs.slice(0, guestCap);
        }

        const setObj = QUESTION_SETS ? QUESTION_SETS.find(s => s.value === activeSet) : null;
        const setSuffix = setObj ? ` — ${setObj.label.replace(/\s*\(\d+\s*câu\)/i, '')}` : '';
        const baseMinutes = selectedMode === 'test'
            ? (isAllCaseTopic ? Math.max(15, Math.min(90, qs.length * 3)) : TOPIC_MINUTES(qs.length))
            : 0;
        const minutes = IS_GUEST && selectedMode === 'test' ? Math.min(baseMinutes, GUEST_EXAM_MINUTES) : baseMinutes;
        pending = {
            title: topic.title + setSuffix + (IS_GUEST ? ' (Trải nghiệm)' : ''),
            questions: selectedMode === 'test' ? shuffle(qs) : qs,
            mode: selectedMode,
            timeMinutes: minutes
        };
        launchPendingSession();
    }

    function promptTopic(topicId, selectedMode) {
        prepareTopicSession(topicId, selectedMode, null);
    }

    function buildExam(pool, targetTotal) {
        const limit = targetTotal || EXAM.total;
        const appendMap = EXAM.appendMatrix || null;

        if (IS_GUEST) {
            if (appendMap) {
                const appendCats = new Set(Object.keys(appendMap));
                const casePicked = [];
                Object.entries(appendMap).forEach(([key, n]) => {
                    const cPool = pool.filter(q => q[EXAM.by] === key).slice(0, GUEST_CASE_TOPIC_LIMIT);
                    shuffle(cPool).slice(0, Math.min(n, 1)).forEach(q => casePicked.push(q));
                });
                const caseSubPoints = casePicked.reduce((acc, q) => acc + (isCaseTF(q) ? q.statements.length : 1), 0);
                const mcqNeed = Math.max(1, limit - caseSubPoints);
                const mcqPool = pool.filter(q => !appendCats.has(q[EXAM.by]) && !isCaseTF(q));
                const byKey = new Map();
                mcqPool.forEach(q => {
                    const k = q[EXAM.by] || q.category || 'default';
                    if (!byKey.has(k)) byKey.set(k, []);
                    if (byKey.get(k).length < GUEST_TOPIC_LIMIT) byKey.get(k).push(q);
                });
                const mcqPicked = [];
                const buckets = Array.from(byKey.values());
                let round = 0;
                while (mcqPicked.length < mcqNeed && buckets.some(b => round < b.length)) {
                    for (let bIdx = 0; bIdx < buckets.length && mcqPicked.length < mcqNeed; bIdx++) {
                        if (round < buckets[bIdx].length) mcqPicked.push(buckets[bIdx][round]);
                    }
                    round++;
                }
                return [...shuffle(mcqPicked).slice(0, mcqNeed), ...casePicked];
            }
            // Chon deu cac cau mau o dau moi chuong/nhom de khach trai nghiem tong quat ma van bao ve ngan hang cau hoi
            const byKey = new Map();
            pool.forEach(q => {
                const k = q[EXAM.by] || q.category || 'default';
                if (!byKey.has(k)) byKey.set(k, []);
                if (byKey.get(k).length < GUEST_TOPIC_LIMIT) byKey.get(k).push(q);
            });
            const picked = [];
            const buckets = Array.from(byKey.values());
            let round = 0;
            while (picked.length < limit && buckets.some(b => round < b.length)) {
                for (let bIdx = 0; bIdx < buckets.length && picked.length < limit; bIdx++) {
                    if (round < buckets[bIdx].length) {
                        picked.push(buckets[bIdx][round]);
                    }
                }
                round++;
            }
            return shuffle(picked).slice(0, limit);
        }

        const appendCats = appendMap ? new Set(Object.keys(appendMap)) : new Set();
        const picked = [];
        const used = new Set();
        const matrixTarget = Object.values(EXAM.matrix || {}).reduce((a, b) => a + b, 0);
        const mainLimit = appendMap ? matrixTarget : limit;

        Object.entries(EXAM.matrix).forEach(([key, n]) => {
            shuffle(pool.filter(q => q[EXAM.by] === key && !isCaseTF(q))).slice(0, n).forEach(q => { picked.push(q); used.add(q); });
        });
        if (picked.length < mainLimit) {
            shuffle(pool.filter(q => !used.has(q) && !appendCats.has(q[EXAM.by]) && !isCaseTF(q)))
                .slice(0, mainLimit - picked.length)
                .forEach(q => { picked.push(q); used.add(q); });
        }
        const mainPart = shuffle(picked).slice(0, mainLimit);

        const appendedPart = [];
        if (appendMap) {
            Object.entries(appendMap).forEach(([key, n]) => {
                shuffle(pool.filter(q => q[EXAM.by] === key && !used.has(q)))
                    .slice(0, n)
                    .forEach(q => { appendedPart.push(q); used.add(q); });
            });
        }
        return [...mainPart, ...appendedPart];
    }

    function prepareExamSession(forcedSet) {
        const vals = { ...filterValues() };
        const activeSet = forcedSet || getActiveQuestionSet(vals);
        if (activeSet) vals.set = activeSet;

        pendingContext = { type: 'exam', activeSet };

        const pool = examPool(vals);
        if (pool.length === 0) {
            alert('Chưa có dữ liệu câu hỏi trong ngân hàng đề thi thử của học phần này.');
            return;
        }
        const setObj = QUESTION_SETS ? QUESTION_SETS.find(s => s.value === activeSet) : null;
        const setLabel = setObj ? setObj.label.replace(/\s*\(\d+\s*câu\)/i, '') : '';
        const otherSuffix = (EXAM.poolFilters || [])
            .filter(id => id !== 'set')
            .map(id => vals[id])
            .filter(v => v && v !== 'all');
        const allTags = [setLabel, ...otherSuffix].filter(Boolean);

        const targetExamTotal = IS_GUEST ? Math.min(GUEST_EXAM_TOTAL, pool.length) : EXAM.total;
        const targetExamMinutes = IS_GUEST ? GUEST_EXAM_MINUTES : EXAM.minutes;
        pending = {
            title: EXAM.title + (allTags.length ? ` (${allTags.join(', ')})` : '') + (IS_GUEST ? ' — Mini trải nghiệm' : ''),
            questions: buildExam(pool, targetExamTotal),
            mode: 'test',
            timeMinutes: targetExamMinutes
        };
        launchPendingSession();
    }

    function promptExam() {
        prepareExamSession(null);
    }

    function closeModal(id) { show(id, 'none'); }

    async function confirmStart() {
        launchPendingSession();
    }

    function updateSideLegend() {
        const el = $('side-legend');
        if (!el) return;
        if (reviewing || mode === 'practice') {
            el.innerHTML = `
                <div class="legend-row"><div class="legend-dot" style="background: var(--success-bg); border: 1px solid var(--success-border);"></div><span>Trả lời đúng</span></div>
                <div class="legend-row"><div class="legend-dot" style="background: var(--danger-bg); border: 1px solid var(--danger-border);"></div><span>Trả lời sai</span></div>
                <div class="legend-row"><div class="legend-dot" style="background: #ffffff; border: 1px solid #cbd5e1;"></div><span>Chưa làm</span></div>
                <div class="legend-row"><div class="legend-dot" style="background: #f59e0b;"></div><span>Đã đặt cờ</span></div>`;
        } else {
            el.innerHTML = `
                <div class="legend-row"><div class="legend-dot" style="background: #eff6ff; border: 1px solid #93c5fd;"></div><span>Đã chọn đáp án</span></div>
                <div class="legend-row"><div class="legend-dot" style="background: #ffffff; border: 1px solid #cbd5e1;"></div><span>Chưa trả lời</span></div>
                <div class="legend-row"><div class="legend-dot" style="background: #f59e0b;"></div><span>Đã đặt cờ</span></div>`;
        }
    }

    // ---------- Session ----------
    function startSession(cfg) {
        quiz = cfg.questions;
        idx = 0;
        answers = new Array(quiz.length).fill(null);
        flags = new Array(quiz.length).fill(false);
        mode = cfg.mode;
        reviewing = false;
        reviewFilter = 'all';

        show('topics-view', 'none');
        show('quiz-section', 'block');
        show('review-filters', 'none');
        show('btn-submit', 'block');
        $('btn-submit').textContent = mode === 'test' ? 'Nộp bài & Chấm điểm' : 'Kết thúc & Xem thống kê';
        $('quiz-mode-badge').textContent = mode === 'test' ? 'Thi thử' : 'Luyện tập';
        $('quiz-topic-title').textContent = cfg.title;
        updateSideLegend();

        const badge = $('quiz-timer');
        startedAt = Date.now();
        if (mode === 'test' && cfg.timeMinutes > 0) {
            show('quiz-timer', 'inline-block');
            badge.classList.remove('urgent');
            initial = remaining = cfg.timeMinutes * 60;
            startTimer();
        } else {
            show('quiz-timer', 'none');
            initial = remaining = 0;
            stopTimer();
        }
        loadQuestion(0);
    }

    function startTimer() {
        stopTimer();
        updateTimer();
        timer = setInterval(() => {
            remaining--;
            updateTimer();
            if (remaining <= 0) {
                stopTimer();
                alert('Thời gian làm bài đã kết thúc! Hệ thống sẽ tự động nộp bài.');
                submit(true);
            }
        }, 1000);
    }

    function stopTimer() {
        if (timer) { clearInterval(timer); timer = null; }
    }

    function updateTimer() {
        const el = $('quiz-timer');
        el.textContent = fmtTime(Math.max(remaining, 0));
        el.classList.toggle('urgent', remaining <= 180);
    }

    function analyzeWrongChoice(q, chosenIdx, chosenText, correctLetter, correctText) {
        const stem = stripSourcePrefix(q.question || '');
        const chosenLetter = 'ABCDEF'[chosenIdx] || '';
        const chosenClean = chosenText.replace(/\.$/, '').trim();
        const correctClean = correctText.replace(/\.$/, '').trim();

        const negMatch = stem.match(/(không đúng|không phải|không thuộc|không phản ánh|không bao gồm|không phải là|ngoại trừ|sai khi nói về|nhận định nào sau đây là sai)/i);
        if (negMatch) {
            return `Câu hỏi dạng phủ định ("${negMatch[1]}"). Lựa chọn ${chosenLetter} ("${chosenClean}") thực tế là nội dung đúng với kiến thức bài học nên không phải phương án cần tìm; phương án ngoại trừ / không đúng cần chọn là ${correctLetter} ("${correctClean}").`;
        }

        if (/^(tất cả|cả a|cả ba|cả 3|cả hai|bao gồm cả|a, b, c đều đúng|a và b đều đúng|b và c đều đúng)/i.test(correctClean)) {
            return `Lựa chọn ${chosenLetter} ("${chosenClean}") mới chỉ nêu một khía cạnh đúng nhưng chưa đầy đủ, vì các nội dung còn lại cũng chính xác. Do đó cần chọn phương án tổng hợp ${correctLetter} ("${correctClean}").`;
        }

        if (/^(tất cả|cả a|cả ba|cả 3|cả hai|bao gồm cả)/i.test(chosenClean)) {
            return `Lựa chọn ${chosenLetter} ("${chosenClean}") gộp cả những phương án gây nhiễu chưa chính xác. Đáp án đúng duy nhất phù hợp yêu cầu đề bài là ${correctLetter} ("${correctClean}").`;
        }

        if (/(\.{3,}|…|___)/.test(stem)) {
            return `Khi điền lựa chọn ${chosenLetter} ("${chosenClean}") vào chỗ trống thì mệnh đề không khớp với nội dung chuẩn của giáo trình/văn kiện. Cụm từ chính xác cần điền là ${correctLetter} ("${correctClean}").`;
        }

        const supMatch = stem.match(/(quan trọng nhất|cơ bản nhất|quyết định nhất|chủ yếu nhất|cao nhất|lớn nhất|hàng đầu|then chốt|trung tâm|đầu tiên|sâu xa nhất|cốt lõi nhất|trực tiếp nhất)/i);
        if (supMatch) {
            return `Đề bài hỏi yếu tố "${supMatch[1]}". Lựa chọn ${chosenLetter} ("${chosenClean}") có thể liên quan đến chủ đề nhưng chưa đúng vai trò/mức độ đề bài nhấn mạnh; phương án chính xác là ${correctLetter} ("${correctClean}").`;
        }

        if (/\b(năm|thế kỷ|thế kỉ|giai đoạn|thời gian|khi nào|bao nhiêu|mấy)\b/i.test(stem) && /\d/.test(chosenClean) && /\d/.test(correctClean)) {
            return `Lựa chọn ${chosenLetter} ("${chosenClean}") là mốc thời gian hoặc con số gây nhiễu dễ nhầm lẫn. Mốc/số liệu chính xác tương ứng với câu hỏi là ${correctLetter} ("${correctClean}").`;
        }

        if (/\b(ai là|tác giả|nhà tư tưởng|tác phẩm nào|văn kiện nào|hội nghị nào|đại hội nào)\b/i.test(stem)) {
            return `Lựa chọn ${chosenLetter} ("${chosenClean}") bị nhầm lẫn sang nhân vật, tác phẩm hoặc sự kiện khác. Đối tượng chính xác gắn với nội dung câu hỏi là ${correctLetter} ("${correctClean}").`;
        }

        return `Lựa chọn ${chosenLetter} ("${chosenClean}") chưa khớp với bản chất khái niệm hoặc yêu cầu câu hỏi đặt ra; đáp án chính xác là ${correctLetter} ("${correctClean}").`;
    }

    function buildDynamicFeedbackHtml(q, chosenIdx, topic) {
        const ok = chosenIdx === q.correctIndex;
        const unans = chosenIdx === null;
        const correctLetter = 'ABCDEF'[q.correctIndex] || '';
        const correctText = stripOptionLabel((q.options && q.options[q.correctIndex]) || '');
        const chosenLetter = !unans ? ('ABCDEF'[chosenIdx] || '') : '';
        const chosenText = !unans ? stripOptionLabel((q.options && q.options[chosenIdx]) || '') : '';
        const explainText = (q.explain || q.explanation || '').trim();
        const sourceMeta = FEEDBACK_INFO(q, topic);

        const titleHtml = ok
            ? `<div class="fb-title is-ok">Chính xác! Phương án đúng là ${correctLetter}</div>`
            : unans
                ? `<div class="fb-title is-bad">Chưa chọn đáp án. Phương án đúng là ${correctLetter}</div>`
                : `<div class="fb-title is-bad">Chưa chính xác (Bạn chọn ${chosenLetter}). Phương án đúng là ${correctLetter}</div>`;

        const analysisHtml = (!ok && !unans)
            ? `<div class="fb-block fb-analysis"><span class="fb-label">Phân tích lựa chọn ${chosenLetter}:</span> ${esc(analyzeWrongChoice(q, chosenIdx, chosenText, correctLetter, correctText))}</div>`
            : '';

        const explainHtml = explainText
            ? `<div class="fb-block fb-explain"><span class="fb-label">Giải thích kiến thức:</span> ${esc(explainText)}</div>`
            : '';

        const metaHtml = sourceMeta
            ? `<div class="fb-meta">${esc(sourceMeta)}</div>`
            : '';

        return `${titleHtml}${analysisHtml}${explainHtml}${metaHtml}`;
    }


    function loadQuestion(i) {
        if (i < 0 || i >= quiz.length) return;
        idx = i;
        const q = quiz[i];
        const topic = TOPICS.find(t => t.id === q.category);

        $('q-index-text').textContent = `Câu ${i + 1} / ${quiz.length}`;
        const tagMeta = $('q-tag-meta');
        const metaParts = [q.setName, q.levelName, q.group].filter(Boolean);
        if (metaParts.length > 0) {
            tagMeta.textContent = metaParts.join(' • ');
            tagMeta.style.display = 'inline-block';
        } else {
            tagMeta.style.display = 'none';
        }

        const cleanText = stripSourcePrefix(q.question);
        const safeImg = safeImageSrc(q.image);
        const imgHtml = safeImg
            ? `<div class="q-image-wrap"><img class="q-image" src="${safeImg}" alt="Hình minh họa câu hỏi"></div>`
            : '';

        const flagBtn = $('btn-flag');
        flagBtn.classList.toggle('active', flags[i]);
        flagBtn.textContent = flags[i] ? 'Bỏ cờ đánh dấu' : 'Đặt cờ xem lại';

        const fb = $('practice-feedback');
        fb.classList.remove('is-correct', 'is-incorrect');

        if (isCaseTF(q)) {
            const titleText = q.title ? `${q.title}` : cleanText;
            const paragraphs = String(q.passage || '')
                .split(/\n+/)
                .map(p => p.trim())
                .filter(Boolean)
                .map(p => `<p>${esc(p)}</p>`)
                .join('');
            $('q-text').innerHTML = `
                <div class="case-heading"><span class="q-num">Câu ${i + 1}.</span> ${esc(titleText)}</div>
                <div class="case-instruction">${esc(q.question || 'Đọc tình huống sau và chọn Đúng hoặc Sai cho từng nhận định bên dưới:')}</div>
                <div class="case-passage-box">${paragraphs}</div>${imgHtml}`;

            const curAns = Array.isArray(answers[i]) ? answers[i] : new Array(q.statements.length).fill(null);
            const letters = 'abcdefghij';
            let answeredSubCount = 0;
            let correctSubCount = 0;

            $('options-list').innerHTML = `<div class="tf-statements-list">` + q.statements.map((st, sIdx) => {
                const userVal = curAns[sIdx];
                const hasVal = userVal === true || userVal === false;
                if (hasVal) answeredSubCount++;
                const isCorrect = hasVal && userVal === Boolean(st.answer);
                if (isCorrect) correctSubCount++;
                const revealSub = reviewing || (mode === 'practice' && hasVal);
                const lockSub = revealSub;

                let rowCl = 'tf-statement-row';
                if (revealSub) rowCl += isCorrect ? ' is-correct' : ' is-incorrect';

                const trueBtnCl = ['tf-btn', 'tf-btn-true',
                    userVal === true ? 'selected' : '',
                    revealSub && st.answer === true ? 'correct' : '',
                    revealSub && userVal === true && st.answer !== true ? 'incorrect' : '',
                    lockSub ? 'locked' : ''
                ].filter(Boolean).join(' ');

                const falseBtnCl = ['tf-btn', 'tf-btn-false',
                    userVal === false ? 'selected' : '',
                    revealSub && st.answer === false ? 'correct' : '',
                    revealSub && userVal === false && st.answer !== false ? 'incorrect' : '',
                    lockSub ? 'locked' : ''
                ].filter(Boolean).join(' ');

                const explainBlock = revealSub ? `
                    <div class="tf-statement-explain ${isCorrect ? 'is-ok' : 'is-bad'}">
                        <strong>${isCorrect ? 'Chính xác' : (hasVal ? 'Chưa chính xác' : 'Chưa chọn')} — Đáp án đúng: ${st.answer ? 'Đúng' : 'Sai'}.</strong>
                        ${st.explain ? ` ${esc(st.explain)}` : ''}
                    </div>` : '';

                return `
                    <div class="${rowCl}" data-tf-idx="${sIdx}">
                        <div class="tf-statement-main">
                            <div class="tf-statement-text">
                                <span class="tf-statement-letter">${letters[sIdx] || (sIdx + 1)})</span>
                                <span>${esc(st.text)}</span>
                            </div>
                            <div class="tf-btn-group">
                                <button type="button" class="${trueBtnCl}" data-tf-val="true" onclick="Quiz.selectTF(${sIdx}, true)">Đúng</button>
                                <button type="button" class="${falseBtnCl}" data-tf-val="false" onclick="Quiz.selectTF(${sIdx}, false)">Sai</button>
                            </div>
                        </div>
                        ${explainBlock}
                    </div>`;
            }).join('') + `</div>`;

            const allDone = answeredSubCount === q.statements.length;
            if (reviewing || (mode === 'practice' && allDone)) {
                const allOk = correctSubCount === q.statements.length;
                fb.classList.add('show', allOk ? 'is-correct' : 'is-incorrect');
                const sourceMeta = FEEDBACK_INFO(q, topic);
                fb.innerHTML = `
                    <div class="fb-title ${allOk ? 'is-ok' : 'is-bad'}">Kết quả bài tình huống: Đúng ${correctSubCount} / ${q.statements.length} nhận định</div>
                    ${sourceMeta ? `<div class="fb-meta">${esc(sourceMeta)}</div>` : ''}`;
            } else {
                fb.classList.remove('show');
            }
        } else {
            $('q-text').innerHTML = `<span class="q-num">Câu ${i + 1}.</span> ${esc(cleanText)}${imgHtml}`;

            const answered = answers[i] !== null;
            const verified = isGraded(q);
            const revealed = verified && (reviewing || (mode === 'practice' && answered));
            const locked = revealed;

            $('options-list').innerHTML = q.options.map((text, k) => {
                const selected = answers[i] === k;
                let cl = 'option-item' + (selected ? ' selected' : '');
                if (locked) cl += ' locked';
                if (revealed) {
                    if (k === q.correctIndex) cl += ' correct';
                    else if (selected) cl += ' incorrect';
                }
                const letter = 'ABCDEF'[k] || String(k + 1);
                const body = stripOptionLabel(text);
                return `
                    <div class="${cl}" data-opt-idx="${k}" onclick="Quiz.select(${k})">
                        <span class="option-letter">${letter}</span>
                        <span class="option-content">${esc(body)}</span>
                    </div>`;
            }).join('');

            if (!verified) {
                fb.classList.add('show');
                fb.innerHTML = `<div style="color: var(--text-muted); font-size: 0.88rem;">${C.unverifiedNote ? C.unverifiedNote(q) : 'Câu hỏi chưa có đáp án xác định.'}</div>`;
            } else if (revealed) {
                const ok = answers[i] === q.correctIndex;
                fb.classList.add('show', ok ? 'is-correct' : 'is-incorrect');
                fb.innerHTML = buildDynamicFeedbackHtml(q, answers[i], topic);
            } else {
                fb.classList.remove('show');
            }
        }

        $('btn-prev').disabled = (i === 0);
        const nextBtn = $('btn-next');
        const isLast = i === quiz.length - 1;
        nextBtn.classList.toggle('is-finish', isLast && !reviewing);
        nextBtn.textContent = isLast
            ? (reviewing ? 'Hoàn tất xem lại' : (mode === 'test' ? 'Nộp bài' : 'Xem kết quả'))
            : 'Câu tiếp →';
        renderPalette();
    }

    function paletteClassFor(q, i) {
        const verified = isGraded(q);
        const fullyAnswered = isQuestionAnswered(q, answers[i]);
        const partial = isQuestionPartial(q, answers[i]);
        const sc = countQuestionScore(q, answers[i]);
        const ok = sc.total > 0 && sc.correct === sc.total;

        let cl = 'palette-btn';
        if (i === idx) cl += ' current';
        if (flags[i]) cl += ' flagged';
        if (fullyAnswered) {
            cl += ' answered';
            if ((reviewing || mode === 'practice') && verified) {
                if (ok) cl += ' correct';
                else if (isCaseTF(q) && sc.correct > 0) cl += ' partial-score';
                else cl += ' incorrect';
            }
        } else if (partial) {
            cl += ' partial';
            if (reviewing && verified) cl += sc.correct > 0 ? ' partial-score' : ' incorrect';
        } else if (reviewing && verified) {
            cl += ' incorrect';
        }
        return cl;
    }

    function updateProgressAndLiveStats() {
        const answeredCount = quiz.filter((q, i) => isQuestionAnswered(q, answers[i])).length;
        const pct = quiz.length > 0 ? Math.round((answeredCount / quiz.length) * 100) : 0;
        const progEl = $('side-progress');
        if (progEl) progEl.textContent = `${answeredCount}/${quiz.length} (${pct}%)`;
        const fillEl = $('q-progress-fill');
        if (fillEl) fillEl.style.width = `${pct}%`;

        const liveStatsEl = $('side-live-stats');
        if (!liveStatsEl) return;
        if (reviewing || mode === 'practice') {
            let okCnt = 0, badCnt = 0;
            quiz.forEach((q, i) => {
                if (!isGraded(q)) return;
                if (isCaseTF(q)) {
                    const ansArr = Array.isArray(answers[i]) ? answers[i] : [];
                    q.statements.forEach((st, si) => {
                        if (ansArr[si] === true || ansArr[si] === false) {
                            if (ansArr[si] === Boolean(st.answer)) okCnt++;
                            else badCnt++;
                        } else if (reviewing) {
                            badCnt++;
                        }
                    });
                } else if (answers[i] !== null) {
                    if (answers[i] === q.correctIndex) okCnt++;
                    else badCnt++;
                } else if (reviewing) {
                    badCnt++;
                }
            });
            liveStatsEl.style.display = 'flex';
            liveStatsEl.innerHTML = `
                <span class="live-stat-pill is-ok">Đúng: ${okCnt}</span>
                <span class="live-stat-pill is-bad">Sai: ${badCnt}</span>`;
        } else {
            liveStatsEl.style.display = 'none';
        }
    }

    function updatePaletteItemInPlace(qIdx) {
        updateProgressAndLiveStats();
        const btn = document.querySelector(`.palette-btn[data-q-idx="${qIdx}"]`);
        if (btn && quiz[qIdx]) {
            btn.className = paletteClassFor(quiz[qIdx], qIdx);
        }
    }

    function deferSessionCheck() {
        if (window.QuizAuth && QuizAuth.checkActiveSession) {
            setTimeout(() => {
                QuizAuth.checkActiveSession({ minIntervalMs: 10000 }).catch(() => {});
            }, 0);
        }
    }

    function select(k) {
        if (reviewing) return;
        const q = quiz[idx];
        if (isCaseTF(q)) return;
        const verified = isGraded(q);
        if (mode === 'practice' && answers[idx] !== null && verified) return;
        answers[idx] = k;

        const revealed = verified && mode === 'practice';
        const optNodes = document.querySelectorAll('#options-list .option-item[data-opt-idx]');
        if (optNodes.length === q.options.length) {
            optNodes.forEach(node => {
                const optIdx = parseInt(node.getAttribute('data-opt-idx'), 10);
                const isSel = optIdx === k;
                let cl = 'option-item' + (isSel ? ' selected' : '');
                if (revealed) {
                    cl += ' locked';
                    if (optIdx === q.correctIndex) cl += ' correct';
                    else if (isSel) cl += ' incorrect';
                }
                node.className = cl;
            });
            const fb = $('practice-feedback');
            if (fb && revealed) {
                const topic = TOPICS.find(t => t.id === q.category);
                const ok = k === q.correctIndex;
                fb.classList.remove('is-correct', 'is-incorrect');
                fb.classList.add('show', ok ? 'is-correct' : 'is-incorrect');
                fb.innerHTML = buildDynamicFeedbackHtml(q, k, topic);
            }
            updatePaletteItemInPlace(idx);
        } else {
            loadQuestion(idx);
        }
        deferSessionCheck();
    }

    function selectTF(sIdx, val) {
        if (reviewing) return;
        const q = quiz[idx];
        if (!isCaseTF(q) || sIdx < 0 || sIdx >= q.statements.length) return;
        if (!Array.isArray(answers[idx]) || answers[idx].length !== q.statements.length) {
            answers[idx] = new Array(q.statements.length).fill(null);
        }
        if (mode === 'practice' && (answers[idx][sIdx] === true || answers[idx][sIdx] === false)) return;
        const boolVal = Boolean(val);
        answers[idx][sIdx] = boolVal;

        // Surgical in-place DOM update (0ms latency, zero scroll jump, zero passage reflow)
        const row = document.querySelector(`#options-list .tf-statement-row[data-tf-idx="${sIdx}"]`);
        if (row) {
            const st = q.statements[sIdx];
            const revealSub = mode === 'practice';
            const isCorrect = boolVal === Boolean(st.answer);
            row.className = 'tf-statement-row' + (revealSub ? (isCorrect ? ' is-correct' : ' is-incorrect') : '');

            const btnTrue = row.querySelector('.tf-btn[data-tf-val="true"]');
            const btnFalse = row.querySelector('.tf-btn[data-tf-val="false"]');
            if (btnTrue) {
                btnTrue.className = ['tf-btn', 'tf-btn-true',
                    boolVal === true ? 'selected' : '',
                    revealSub && st.answer === true ? 'correct' : '',
                    revealSub && boolVal === true && st.answer !== true ? 'incorrect' : '',
                    revealSub ? 'locked' : ''
                ].filter(Boolean).join(' ');
            }
            if (btnFalse) {
                btnFalse.className = ['tf-btn', 'tf-btn-false',
                    boolVal === false ? 'selected' : '',
                    revealSub && st.answer === false ? 'correct' : '',
                    revealSub && boolVal === false && st.answer !== false ? 'incorrect' : '',
                    revealSub ? 'locked' : ''
                ].filter(Boolean).join(' ');
            }

            if (revealSub) {
                let expEl = row.querySelector('.tf-statement-explain');
                if (!expEl) {
                    expEl = document.createElement('div');
                    row.appendChild(expEl);
                }
                expEl.className = `tf-statement-explain ${isCorrect ? 'is-ok' : 'is-bad'}`;
                expEl.innerHTML = `<strong>${isCorrect ? 'Chính xác' : 'Chưa chính xác'} — Đáp án đúng: ${st.answer ? 'Đúng' : 'Sai'}.</strong>${st.explain ? ` ${esc(st.explain)}` : ''}`;

                const curAns = answers[idx];
                const allDone = curAns.every(v => v === true || v === false);
                if (allDone) {
                    const correctSubCount = q.statements.reduce((acc, s, i) => acc + (curAns[i] === Boolean(s.answer) ? 1 : 0), 0);
                    const allOk = correctSubCount === q.statements.length;
                    const fb = $('practice-feedback');
                    if (fb) {
                        const topic = TOPICS.find(t => t.id === q.category);
                        const sourceMeta = FEEDBACK_INFO(q, topic);
                        fb.classList.remove('is-correct', 'is-incorrect');
                        fb.classList.add('show', allOk ? 'is-correct' : 'is-incorrect');
                        fb.innerHTML = `
                            <div class="fb-title ${allOk ? 'is-ok' : 'is-bad'}">Kết quả bài tình huống: Đúng ${correctSubCount} / ${q.statements.length} nhận định</div>
                            ${sourceMeta ? `<div class="fb-meta">${esc(sourceMeta)}</div>` : ''}`;
                    }
                }
            }
            updatePaletteItemInPlace(idx);
        } else {
            loadQuestion(idx);
        }
        deferSessionCheck();
    }

    function toggleFlag() {
        flags[idx] = !flags[idx];
        const flagBtn = $('btn-flag');
        if (flagBtn) {
            flagBtn.classList.toggle('active', flags[idx]);
            flagBtn.textContent = flags[idx] ? 'Bỏ cờ đánh dấu' : 'Đặt cờ xem lại';
        }
        updatePaletteItemInPlace(idx);
    }

    function nav(delta) {
        deferSessionCheck();
        const next = idx + delta;
        if (next >= 0 && next < quiz.length) loadQuestion(next);
        else if (next >= quiz.length) reviewing ? toTopics() : submit(false);
    }

    function renderPalette() {
        updateProgressAndLiveStats();

        let html = '';
        quiz.forEach((q, i) => {
            const sc = countQuestionScore(q, answers[i]);
            const ok = sc.total > 0 && sc.correct === sc.total;

            if (reviewing) {
                if (reviewFilter === 'correct' && !ok) return;
                if (reviewFilter === 'incorrect' && ok) return;
                if (reviewFilter === 'flagged' && !flags[i]) return;
            }
            html += `<div class="${paletteClassFor(q, i)}" data-q-idx="${i}" onclick="Quiz.go(${i})">${i + 1}</div>`;
        });
        $('palette-grid').innerHTML = html ||
            '<div style="grid-column: 1/-1; text-align: center; color: var(--text-muted); font-size: 0.8rem; padding: 12px 0;">Không có câu hỏi thỏa mãn bộ lọc.</div>';
    }

    // ---------- Submit / review ----------
    async function submit(force) {
        if (reviewing) { toTopics(); return; }
        if (submitting) return;

        const unanswered = quiz.filter((q, i) => !isQuestionAnswered(q, answers[i])).length;
        if (!force && unanswered > 0 && !confirm(`Bạn còn ${unanswered} câu chưa hoàn thành đầy đủ. Bạn có chắc chắn muốn nộp bài?`)) return;

        submitting = true;
        try {
            if (window.QuizAuth && QuizAuth.checkActiveSession) {
                const ok = await QuizAuth.checkActiveSession({ force: true });
                if (!ok) {
                    stopTimer();
                    return;
                }
            }
            stopTimer();

            const hasCaseTF = quiz.some(isCaseTF);
            let correct = 0, graded = 0;
            const levels = { NB: [0, 0], TH: [0, 0], VD: [0, 0] }; // [correct, total]
            quiz.forEach((q, i) => {
                if (!isGraded(q)) return;
                const sc = countQuestionScore(q, answers[i]);
                graded += sc.total;
                correct += sc.correct;
                if (levels[q.level]) {
                    levels[q.level][1] += sc.total;
                    levels[q.level][0] += sc.correct;
                }
            });

            const total = graded > 0 ? graded : quiz.length;
            const score = total > 0 ? ((correct / total) * 10).toFixed(2) : '0.00';
            const elapsedSec = startedAt > 0 ? Math.max(1, Math.round((Date.now() - startedAt) / 1000)) : 0;
            const timeSpentStr = mode === 'test' && initial > 0
                ? fmtTime(initial - remaining)
                : (elapsedSec > 0 ? fmtTime(elapsedSec) : 'Không giới hạn');

            // Luu lich su lam bai cua tai khoan
            if (window.QuizAuth) {
                const records = quiz.map((q, i) => {
                    const serializedAns = isCaseTF(q)
                        ? (Array.isArray(answers[i]) ? answers[i].map(v => (v === true ? 1 : v === false ? 0 : null)) : null)
                        : answers[i];
                    return [ALL.indexOf(q), serializedAns, flags[i] ? 1 : 0];
                });
                QuizAuth.saveAttempt({
                    courseId: COURSE_ID,
                    courseTitle: C.title,
                    title: $('quiz-topic-title').textContent || C.title,
                    mode,
                    score,
                    correct,
                    total: hasCaseTF ? total : quiz.length,
                    timeSpent: timeSpentStr,
                    records
                }).then(() => {
                    updateCourseHistoryBtn();
                });
            }

            const unitWord = hasCaseTF ? 'ý' : 'câu';
            $('res-score').textContent = `${score} / 10`;
            $('res-correct').textContent = `${correct} ${unitWord}`;
            $('res-incorrect').textContent = `${total - correct} ${unitWord}`;
            $('res-total').textContent = hasCaseTF ? `${total} ý (${quiz.length} câu/tình huống)` : `${quiz.length} câu`;
            $('res-time').textContent = timeSpentStr;
            if (C.levelStats) {
                Object.entries(levels).forEach(([k, [c, t]]) => { $('res-' + k).textContent = `${c} / ${t}`; });
            }
            show('result-modal', 'flex');
        } finally {
            submitting = false;
        }
    }

    function enterReview() {
        closeModal('result-modal');
        reviewing = true;
        reviewFilter = 'all';
        document.querySelectorAll('.review-pill').forEach((p, idxPill) => p.classList.toggle('active', idxPill === 0));
        show('quiz-timer', 'none');
        show('review-filters', 'flex');
        $('quiz-mode-badge').textContent = 'Xem lại bài làm';
        $('btn-submit').textContent = 'Trở về danh sách';
        updateSideLegend();
        loadQuestion(0);
    }

    function setReviewFilter(filter, btn) {
        reviewFilter = filter;
        document.querySelectorAll('.review-pill').forEach(p => p.classList.remove('active'));
        btn.classList.add('active');
        renderPalette();
    }

    function restart() {
        closeModal('result-modal');
        answers = new Array(quiz.length).fill(null);
        flags = new Array(quiz.length).fill(false);
        reviewing = false;
        show('review-filters', 'none');
        $('btn-submit').textContent = mode === 'test' ? 'Nộp bài & Chấm điểm' : 'Kết thúc & Xem thống kê';
        $('quiz-mode-badge').textContent = mode === 'test' ? 'Thi thử' : 'Luyện tập';
        startedAt = Date.now();
        updateSideLegend();
        if (mode === 'test' && initial > 0) {
            show('quiz-timer', 'inline-block');
            remaining = initial;
            startTimer();
        }
        loadQuestion(0);
    }

    function toTopics() {
        closeModal('result-modal');
        if (window.QuizAuth && QuizAuth.closeAccountModal) {
            QuizAuth.closeAccountModal('account-history-modal');
        }
        stopTimer();
        if (window.history && window.history.replaceState && window.location.search.includes('review=')) {
            window.history.replaceState({}, document.title, window.location.pathname);
        }
        show('quiz-section', 'none');
        show('topics-view', 'block');
        renderTopics();
    }

    function exit() {
        if (reviewing || confirm('Bạn có chắc chắn muốn thoát bài làm hiện tại? Kết quả chưa nộp sẽ không được lưu.')) toTopics();
    }

    // ---------- Course History & Attempt Review (delegates modal UI to QuizAuth) ----------
    function openHistory() {
        if (window.QuizAuth && QuizAuth.openHistoryModal) {
            QuizAuth.openHistoryModal(COURSE_ID);
        }
    }

    function reviewAttempt(attemptId) {
        if (!window.QuizAuth) return;
        const att = QuizAuth.getAttemptById(attemptId);
        if (!att || !Array.isArray(att.records) || att.records.length === 0) {
            alert('Không tìm thấy dữ liệu chi tiết của bài làm này.');
            return;
        }

        const loadedQuestions = [];
        const loadedAnswers = [];
        const loadedFlags = [];

        att.records.forEach(rec => {
            const [qIdx, ansIdx, flagBit] = rec;
            if (Number.isInteger(qIdx) && qIdx >= 0 && qIdx < ALL.length) {
                const qObj = ALL[qIdx];
                loadedQuestions.push(qObj);
                if (isCaseTF(qObj)) {
                    const restored = Array.isArray(ansIdx)
                        ? qObj.statements.map((_, si) => (ansIdx[si] === 1 || ansIdx[si] === true ? true : (ansIdx[si] === 0 || ansIdx[si] === false ? false : null)))
                        : new Array(qObj.statements.length).fill(null);
                    loadedAnswers.push(restored);
                } else {
                    loadedAnswers.push(ansIdx === null || ansIdx === undefined ? null : ansIdx);
                }
                loadedFlags.push(Boolean(flagBit));
            }
        });

        if (loadedQuestions.length === 0) {
            alert('Dữ liệu câu hỏi của bài làm này không còn tương thích.');
            return;
        }

        if (QuizAuth.closeAccountModal) {
            QuizAuth.closeAccountModal('account-history-modal');
        }
        quiz = loadedQuestions;
        answers = loadedAnswers;
        flags = loadedFlags;
        mode = att.mode || 'test';
        reviewing = true;
        reviewFilter = 'all';
        idx = 0;

        show('topics-view', 'none');
        show('quiz-section', 'block');
        show('quiz-timer', 'none');
        show('review-filters', 'flex');
        document.querySelectorAll('.review-pill').forEach((p, idxPill) => p.classList.toggle('active', idxPill === 0));
        $('quiz-mode-badge').textContent = `Xem lại lịch sử (${att.score}/10)`;
        $('quiz-topic-title').textContent = att.title;
        $('btn-submit').textContent = 'Trở về danh sách';
        updateSideLegend();
        loadQuestion(0);
    }

    // ---------- Init ----------
    document.addEventListener('DOMContentLoaded', () => {
        renderApp();
        if (window.QuizAuth && QuizAuth.mountNavbar) {
            QuizAuth.mountNavbar('#course-navbar-root', { activePageId: COURSE_ID });
        }
        renderTopics();

        const checkUrlParams = () => {
            const params = new URLSearchParams(window.location.search);
            const revId = params.get('review');
            if (revId && window.QuizAuth) {
                const found = QuizAuth.getAttemptById(revId);
                if (found) {
                    reviewAttempt(revId);
                    return true;
                }
            }
            if (params.get('autoExam') === '1') {
                if (window.history && window.history.replaceState) {
                    window.history.replaceState({}, document.title, window.location.pathname);
                }
                promptExam();
                return true;
            }
            return false;
        };

        if (!checkUrlParams() && window.QuizAuth) {
            QuizAuth.syncHistoryFromCloud().then(() => {
                renderTopics();
                checkUrlParams();
            });
        }

        document.addEventListener('keydown', e => {
            if ($('quiz-section').style.display !== 'block') return;
            const resModal = $('result-modal');
            if (resModal && resModal.style.display === 'flex') return;
            const tag = (e.target && e.target.tagName || '').toLowerCase();
            if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

            if (e.key === 'ArrowLeft' && idx > 0) {
                e.preventDefault();
                nav(-1);
            } else if (e.key === 'ArrowRight' && idx < quiz.length - 1) {
                e.preventDefault();
                nav(1);
            } else if (!reviewing && quiz[idx] && !isCaseTF(quiz[idx])) {
                const keyMap = { '1': 0, '2': 1, '3': 2, '4': 3, 'a': 0, 'b': 1, 'c': 2, 'd': 3 };
                const k = keyMap[String(e.key || '').toLowerCase()];
                if (k !== undefined && k < (quiz[idx].options || []).length) {
                    e.preventDefault();
                    select(k);
                }
            }
        });
    });

    window.Quiz = {
        applyFilters: renderTopics,
        setFilter,
        promptTopic, promptExam, selectQuestionSet, confirmStart, closeModal,
        select, selectTF, toggleFlag, nav, go: loadQuestion,
        submit, enterReview, setReviewFilter, restart, toTopics, exit,
        openHistory, reviewAttempt
    };
})();
