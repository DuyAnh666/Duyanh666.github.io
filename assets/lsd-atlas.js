/*
 * Tia thoi gian truc doc, 13 ky Dai hoi Dang, Bang doi chieu van kien & So tay tra cuu khi on tap
 * Thiet ke toi gian — han che toi da input va button thua. Chi nap cho lsd.html.
 */
(function () {
    'use strict';

    if (!window.LSD_ATLAS) return;
    const ATLAS = window.LSD_ATLAS;

    const $ = id => document.getElementById(id);
    const esc = (window.QuizAuth && window.QuizAuth.escHtml)
        ? window.QuizAuth.escHtml
        : (s => String(s || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;'));

    const TYPE_MAP = {};
    (ATLAS.types || []).forEach(t => { TYPE_MAP[t.id] = t.label; });

    const state = {
        mainView: 'topics',       // 'topics' | 'atlas'
        atlasTab: 'timeline',     // 'timeline' | 'congresses' | 'comparisons'
        stageFilter: 'all',
        expandedRayIds: new Set(),
        flashcardMode: false,
        drawerOpen: false,
        drawerTab: 'suggest'      // 'suggest' | 'timeline' | 'congresses' | 'comparisons'
    };

    function normText(s) {
        return String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();
    }

    // ---------- Question Matching Engine ----------
    const questionIndexCache = new Map();

    function getQuestionsForItem(item) {
        if (!item) return [];
        if (questionIndexCache.has(item.id)) return questionIndexCache.get(item.id);
        const allQ = Array.isArray(window.QUESTIONS) ? window.QUESTIONS : [];
        const kws = (item.keywords || []).map(normText).filter(Boolean);
        const fallbacks = new Set(item.fallbackTopics || []);

        const matched = [];
        const used = new Set();
        allQ.forEach((q, idx) => {
            const hay = normText([q.question, ...(q.options || []), q.explain || ''].join(' '));
            if (kws.some(kw => hay.includes(kw))) {
                matched.push(q);
                used.add(idx);
            }
        });

        if (matched.length < 6 && fallbacks.size > 0) {
            allQ.forEach((q, idx) => {
                if (!used.has(idx) && fallbacks.has(q.category) && matched.length < 15) {
                    matched.push(q);
                    used.add(idx);
                }
            });
        }
        const capped = matched.slice(0, 25);
        questionIndexCache.set(item.id, capped);
        return capped;
    }

    function findSuggestedItemsForQuestion(q) {
        if (!q) return [];
        const hay = normText([q.question, ...(q.options || []), q.explain || ''].join(' '));
        const cat = q.category || '';
        const scored = [];

        (ATLAS.timeline || []).forEach(item => {
            let score = 0;
            (item.keywords || []).forEach(kw => {
                const nkw = normText(kw);
                if (nkw && hay.includes(nkw)) {
                    score += nkw.length >= 10 ? 5 : 3;
                }
            });
            if (Array.isArray(item.fallbackTopics) && item.fallbackTopics.includes(cat)) {
                score += 2;
            }
            if (score > 0) scored.push({ item, score });
        });

        scored.sort((a, b) => b.score - a.score);
        return scored.slice(0, 3).map(x => x.item);
    }

    // ---------- Rendering Helpers ----------
    function renderFlashSpan(text, extraClass) {
        const cls = ['atlas-maskable', extraClass || ''].filter(Boolean).join(' ');
        if (!state.flashcardMode) {
            return `<span class="${cls}">${esc(text)}</span>`;
        }
        return `<span class="${cls} is-masked" title="Bấm để lật xem" onclick="event.stopPropagation(); LsdAtlas.revealMask(this)">${esc(text)}</span>`;
    }

    function renderTimelineCard(item) {
        const typeLabel = TYPE_MAP[item.type] || 'Mốc lịch sử';
        const pointsHtml = (item.points || []).map(p => `<li>${esc(p)}</li>`).join('');
        return `
        <article class="atlas-card">
            <div class="atlas-card-head">
                <div class="atlas-card-badges">
                    <span class="atlas-year-badge">${esc(item.year)}</span>
                    <span class="atlas-ray-type-badge is-${esc(item.type)}">${esc(typeLabel)}</span>
                    ${item.location ? `<span class="atlas-loc-pill">${esc(item.location)}</span>` : ''}
                </div>
            </div>
            <h3 class="atlas-card-title">${esc(item.title)}</h3>
            <p class="atlas-card-summary">${esc(item.summary)}</p>
            <ul class="atlas-card-points">${pointsHtml}</ul>
            ${item.significance ? `<div class="atlas-card-sig"><strong>Ý nghĩa / Từ khóa thi:</strong> ${esc(item.significance)}</div>` : ''}
        </article>`;
    }

    function renderRayNode(item, opts) {
        const compact = Boolean(opts && opts.compact);
        const isOpen = state.expandedRayIds.has(item.id);
        const typeLabel = TYPE_MAP[item.type] || 'Mốc lịch sử';
        const relatedQs = getQuestionsForItem(item);
        const pointsHtml = (item.points || []).map(p => `<li>${renderFlashSpan(p)}</li>`).join('');

        return `
        <div class="atlas-ray-item atlas-ray-type-${esc(item.type)}${isOpen ? ' is-open' : ''}" data-ray-id="${esc(item.id)}">
            <div class="atlas-ray-year-col">
                <span class="atlas-ray-year">${renderFlashSpan(item.year)}</span>
            </div>
            <div class="atlas-ray-axis-col" aria-hidden="true">
                <span class="atlas-ray-dot" onclick="LsdAtlas.toggleRayNode('${esc(item.id)}')"></span>
                <span class="atlas-ray-tick"></span>
            </div>
            <div class="atlas-ray-content-col">
                <div class="atlas-ray-node-card" onclick="LsdAtlas.toggleRayNode('${esc(item.id)}')">
                    <div class="atlas-ray-node-top">
                        <div class="atlas-ray-node-meta">
                            <span class="atlas-ray-year-mobile">${renderFlashSpan(item.year)}</span>
                            <span class="atlas-ray-type-badge is-${esc(item.type)}">${esc(typeLabel)}</span>
                            ${item.location ? `<span class="atlas-loc-pill">${esc(item.location)}</span>` : ''}
                        </div>
                        <span class="atlas-ray-chevron" aria-hidden="true">${isOpen ? '▲' : '▼'}</span>
                    </div>
                    <h4 class="atlas-ray-title">${esc(item.title)}</h4>
                    <p class="atlas-ray-summary">${esc(item.summary)}</p>
                    ${isOpen ? `
                    <div class="atlas-ray-detail" onclick="event.stopPropagation()">
                        <ul class="atlas-card-points">${pointsHtml}</ul>
                        ${item.significance ? `<div class="atlas-card-sig"><strong>Ý nghĩa / Từ khóa thi:</strong> ${renderFlashSpan(item.significance)}</div>` : ''}
                        ${!compact && relatedQs.length > 0 ? `
                        <div class="atlas-ray-detail-actions">
                            <button type="button" class="btn-atlas-practice" onclick="LsdAtlas.practiceItem('timeline','${esc(item.id)}')">Luyện ${relatedQs.length} câu liên quan</button>
                        </div>` : ''}
                    </div>` : ''}
                </div>
            </div>
        </div>`;
    }

    function renderVerticalRay(items, opts) {
        const compact = Boolean(opts && opts.compact);
        if (!items || items.length === 0) {
            return '<div class="empty-state">Chưa có mốc lịch sử nào trong giai đoạn này.</div>';
        }

        const stagesHtml = (ATLAS.stages || []).map(st => {
            const group = items.filter(i => i.stage === st.id);
            if (group.length === 0) return '';
            return `
                <div class="atlas-ray-stage-row">
                    <div class="atlas-ray-year-col">
                        <span class="atlas-ray-stage-years">${esc(st.shortLabel)}</span>
                    </div>
                    <div class="atlas-ray-axis-col" aria-hidden="true">
                        <span class="atlas-ray-stage-marker"></span>
                    </div>
                    <div class="atlas-ray-content-col">
                        <div class="atlas-ray-stage-banner">
                            <span>${esc(st.label)}</span>
                            <span class="atlas-stage-count">${group.length} mốc</span>
                        </div>
                    </div>
                </div>
                ${group.map(item => renderRayNode(item, { compact })).join('')}`;
        }).join('');

        return `
            <div class="atlas-ray-container${compact ? ' is-compact' : ''}">
                <div class="atlas-ray-origin">
                    <div class="atlas-ray-year-col"></div>
                    <div class="atlas-ray-axis-col" aria-hidden="true"><span class="atlas-ray-cap-start"></span></div>
                    <div class="atlas-ray-content-col"><span class="atlas-ray-cap-label">Bấm vào từng điểm trên tia để mở chi tiết sự kiện</span></div>
                </div>
                ${stagesHtml}
                <div class="atlas-ray-end">
                    <div class="atlas-ray-year-col"></div>
                    <div class="atlas-ray-axis-col" aria-hidden="true"><span class="atlas-ray-arrow-head"></span></div>
                    <div class="atlas-ray-content-col"><span class="atlas-ray-cap-label">Tiếp nối phát triển — Hướng tới mục tiêu 2030 &amp; 2045</span></div>
                </div>
            </div>`;
    }

    function renderCongressCard(c, opts) {
        const compact = Boolean(opts && opts.compact);
        const relatedQs = getQuestionsForItem(c);
        const pointsHtml = (c.keyTakeaways || []).map(p => `<li>${renderFlashSpan(p)}</li>`).join('');
        return `
        <article class="atlas-congress-card">
            <div class="atlas-congress-top">
                <span class="atlas-roman-badge">Đại hội ${esc(c.roman)}</span>
                <span class="atlas-year-badge">${renderFlashSpan(c.year)}</span>
            </div>
            <h3 class="atlas-congress-headline">${esc(c.headline)}</h3>
            <div class="atlas-congress-meta">
                <span><strong>Địa điểm:</strong> ${esc(c.location)}</span>
                <span><strong>Lãnh đạo:</strong> ${renderFlashSpan(c.leader)}</span>
            </div>
            <ul class="atlas-card-points">${pointsHtml}</ul>
            <div class="atlas-congress-footer">
                <span class="atlas-exam-tag">${renderFlashSpan(c.examTag)}</span>
                ${!compact && relatedQs.length > 0 ? `<button type="button" class="btn-atlas-practice" onclick="LsdAtlas.practiceItem('congress','${esc(c.id)}')">Luyện ${relatedQs.length} câu</button>` : ''}
            </div>
        </article>`;
    }

    function renderComparisonsHtml() {
        return (ATLAS.comparisons || []).map(cmp => {
            const thead = `<tr>${cmp.columns.map(col => `<th>${esc(col)}</th>`).join('')}</tr>`;
            const tbody = cmp.rows.map(row => `<tr>${row.map((cell, ci) =>
                ci === 0 ? `<td class="atlas-cmp-label">${esc(cell)}</td>` : `<td>${renderFlashSpan(cell)}</td>`
            ).join('')}</tr>`).join('');
            return `
            <section class="atlas-cmp-card">
                <div class="atlas-cmp-head">
                    <h3>${esc(cmp.title)}</h3>
                    <p>${esc(cmp.subtitle)}</p>
                </div>
                <div class="atlas-table-wrap">
                    <table class="atlas-cmp-table">
                        <thead>${thead}</thead>
                        <tbody>${tbody}</tbody>
                    </table>
                </div>
            </section>`;
        }).join('');
    }

    // ---------- Main Atlas Page Rendering ----------
    function renderAtlasContent() {
        const body = $('lsd-atlas-body');
        if (!body) return;

        document.querySelectorAll('#lsd-atlas-subtabs .atlas-subtab').forEach(btn => {
            btn.classList.toggle('active', btn.getAttribute('data-atlas-tab') === state.atlasTab);
        });
        const fcCb = $('atlas-flashcard-toggle');
        if (fcCb) fcCb.checked = state.flashcardMode;

        if (state.atlasTab === 'timeline') {
            const stagePills = [
                { id: 'all', label: 'Tất cả' },
                ...(ATLAS.stages || []).map(s => ({ id: s.id, label: s.shortLabel }))
            ].map(s => `<button type="button" class="atlas-filter-pill${state.stageFilter === s.id ? ' active' : ''}" onclick="LsdAtlas.setStage('${esc(s.id)}')">${esc(s.label)}</button>`).join('');

            const filtered = (ATLAS.timeline || []).filter(item =>
                state.stageFilter === 'all' || item.stage === state.stageFilter
            );

            body.innerHTML = `
                <div class="atlas-ray-legend-bar">
                    <div class="atlas-pill-row">${stagePills}</div>
                    <div class="atlas-ray-legend">
                        <span class="atlas-legend-item"><i class="atlas-legend-dot is-congress"></i>Đại hội</span>
                        <span class="atlas-legend-item"><i class="atlas-legend-dot is-resolution"></i>Hội nghị TW</span>
                        <span class="atlas-legend-item"><i class="atlas-legend-dot is-platform"></i>Cương lĩnh &amp; Chỉ thị</span>
                        <span class="atlas-legend-item"><i class="atlas-legend-dot is-turning_point"></i>Bước ngoặt</span>
                    </div>
                </div>
                ${renderVerticalRay(filtered, { compact: false })}`;
            return;
        }

        if (state.atlasTab === 'congresses') {
            const allC = ATLAS.congresses || [];
            body.innerHTML = `
                <div class="atlas-congress-grid">
                    ${allC.map(c => renderCongressCard(c, { compact: false })).join('')}
                </div>`;
            return;
        }

        body.innerHTML = `<div class="atlas-cmp-stack">${renderComparisonsHtml()}</div>`;
    }

    function switchMainView(view) {
        state.mainView = view === 'atlas' ? 'atlas' : 'topics';
        const topicsWrap = $('lsd-topics-body-wrap');
        const atlasView = $('lsd-atlas-view');
        if (topicsWrap) topicsWrap.style.display = state.mainView === 'topics' ? 'block' : 'none';
        if (atlasView) atlasView.style.display = state.mainView === 'atlas' ? 'block' : 'none';
        document.querySelectorAll('#lsd-mode-switcher .lsd-mode-tab').forEach(btn => {
            btn.classList.toggle('active', btn.getAttribute('data-lsd-view') === state.mainView);
        });
        if (state.mainView === 'atlas') {
            renderAtlasContent();
        }
    }

    // ---------- In-Quiz Floating Drawer ----------
    function renderDrawerBody() {
        const container = $('lsd-drawer-body');
        if (!container) return;

        document.querySelectorAll('#lsd-drawer-tabs .atlas-subtab').forEach(btn => {
            btn.classList.toggle('active', btn.getAttribute('data-drawer-tab') === state.drawerTab);
        });

        const quizState = window.Quiz && Quiz.getCurrentState ? Quiz.getCurrentState() : null;
        const curQ = quizState ? quizState.question : null;

        if (state.drawerTab === 'suggest') {
            const suggested = findSuggestedItemsForQuestion(curQ);
            if (suggested.length === 0) {
                container.innerHTML = `
                    <div class="atlas-drawer-note">Chưa có mốc gợi ý riêng cho câu này — bạn có thể xem nhanh ở tab <strong>Tia thời gian</strong> hoặc <strong>13 Đại hội</strong>.</div>
                    ${renderVerticalRay(ATLAS.timeline || [], { compact: true })}`;
                return;
            }
            container.innerHTML = `
                <div class="atlas-drawer-note">Mốc lịch sử liên quan tới <strong>Câu ${(quizState.idx || 0) + 1}</strong>:</div>
                <div class="atlas-timeline-list">${suggested.map(i => renderTimelineCard(i)).join('')}</div>`;
            return;
        }

        if (state.drawerTab === 'congresses') {
            container.innerHTML = `<div class="atlas-drawer-stack">${(ATLAS.congresses || []).map(c => renderCongressCard(c, { compact: true })).join('')}</div>`;
            return;
        }

        if (state.drawerTab === 'comparisons') {
            container.innerHTML = `<div class="atlas-cmp-stack">${renderComparisonsHtml()}</div>`;
            return;
        }

        container.innerHTML = renderVerticalRay(ATLAS.timeline || [], { compact: true });
    }

    function openDrawer() {
        const st = window.Quiz && Quiz.getCurrentState ? Quiz.getCurrentState() : null;
        if (st && st.active && st.mode === 'test' && !st.reviewing) return;
        const drawer = $('lsd-atlas-drawer');
        if (!drawer) return;
        state.drawerOpen = true;
        state.drawerTab = 'suggest';
        drawer.classList.add('open');
        drawer.setAttribute('aria-hidden', 'false');
        renderDrawerBody();
    }

    function closeDrawer() {
        const drawer = $('lsd-atlas-drawer');
        if (!drawer) return;
        state.drawerOpen = false;
        drawer.classList.remove('open');
        drawer.setAttribute('aria-hidden', 'true');
    }

    function syncDrawerButtonVisibility(detail) {
        const btn = $('btn-open-lsd-atlas');
        if (!btn) return;
        const st = detail || (window.Quiz && Quiz.getCurrentState ? Quiz.getCurrentState() : null);
        const allow = Boolean(st && st.active && (st.mode === 'practice' || st.reviewing));
        btn.style.display = allow ? 'inline-flex' : 'none';
        if (!allow && state.drawerOpen) {
            closeDrawer();
        } else if (allow && state.drawerOpen && state.drawerTab === 'suggest') {
            renderDrawerBody();
        }
    }

    // ---------- DOM Mounting ----------
    function mountAtlasUI() {
        const topicsView = $('topics-view');
        const examBanner = topicsView ? topicsView.querySelector('.exam-banner-card') : null;
        if (!topicsView || !examBanner || $('lsd-mode-switcher')) return;

        const topicsWrap = document.createElement('div');
        topicsWrap.id = 'lsd-topics-body-wrap';
        while (examBanner.nextSibling) {
            topicsWrap.appendChild(examBanner.nextSibling);
        }

        const switcher = document.createElement('div');
        switcher.id = 'lsd-mode-switcher';
        switcher.className = 'lsd-mode-switcher';
        switcher.innerHTML = `
            <button type="button" class="lsd-mode-tab active" data-lsd-view="topics" onclick="LsdAtlas.switchMainView('topics')">Đề ôn tập (23 đề)</button>
            <button type="button" class="lsd-mode-tab" data-lsd-view="atlas" onclick="LsdAtlas.switchMainView('atlas')">Tia thời gian &amp; Sổ tay Đại hội</button>
        `;

        const atlasView = document.createElement('div');
        atlasView.id = 'lsd-atlas-view';
        atlasView.className = 'lsd-atlas-view';
        atlasView.style.display = 'none';
        atlasView.innerHTML = `
            <div class="atlas-toolbar">
                <div class="atlas-subtabs" id="lsd-atlas-subtabs">
                    <button type="button" class="atlas-subtab active" data-atlas-tab="timeline" onclick="LsdAtlas.setAtlasTab('timeline')">Tia thời gian</button>
                    <button type="button" class="atlas-subtab" data-atlas-tab="congresses" onclick="LsdAtlas.setAtlasTab('congresses')">13 kỳ Đại hội</button>
                    <button type="button" class="atlas-subtab" data-atlas-tab="comparisons" onclick="LsdAtlas.setAtlasTab('comparisons')">Đối chiếu văn kiện</button>
                </div>
                <label class="shuffle-toggle-label atlas-flash-toggle" title="Ẩn năm và từ khóa trọng tâm để tự kiểm tra trí nhớ">
                    <input type="checkbox" id="atlas-flashcard-toggle" onchange="LsdAtlas.toggleFlashcard(this.checked)">
                    <span>Tự nhẩm (che từ khóa)</span>
                </label>
            </div>
            <div id="lsd-atlas-body"></div>
        `;

        topicsView.appendChild(switcher);
        topicsView.appendChild(topicsWrap);
        topicsView.appendChild(atlasView);

        const topbarRight = document.querySelector('#quiz-section .topbar-right');
        const exitBtn = $('btn-exit-quiz');
        if (topbarRight && !$('btn-open-lsd-atlas')) {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.id = 'btn-open-lsd-atlas';
            btn.className = 'btn-open-atlas';
            btn.style.display = 'none';
            btn.textContent = 'Sổ tay lịch sử';
            btn.onclick = openDrawer;
            if (exitBtn) topbarRight.insertBefore(btn, exitBtn);
            else topbarRight.appendChild(btn);
        }

        if (!$('lsd-atlas-drawer')) {
            const drawer = document.createElement('div');
            drawer.id = 'lsd-atlas-drawer';
            drawer.className = 'atlas-drawer-overlay';
            drawer.setAttribute('aria-hidden', 'true');
            drawer.innerHTML = `
                <div class="atlas-drawer-panel" role="dialog" aria-label="Sổ tay Lịch sử Đảng">
                    <div class="atlas-drawer-header">
                        <h3>Sổ tay Lịch sử Đảng</h3>
                        <button type="button" class="btn-exit-quiz" onclick="LsdAtlas.closeDrawer()">Đóng</button>
                    </div>
                    <div class="atlas-drawer-controls">
                        <div class="atlas-subtabs" id="lsd-drawer-tabs">
                            <button type="button" class="atlas-subtab active" data-drawer-tab="suggest" onclick="LsdAtlas.setDrawerTab('suggest')">Gợi ý câu này</button>
                            <button type="button" class="atlas-subtab" data-drawer-tab="timeline" onclick="LsdAtlas.setDrawerTab('timeline')">Tia thời gian</button>
                            <button type="button" class="atlas-subtab" data-drawer-tab="congresses" onclick="LsdAtlas.setDrawerTab('congresses')">13 Đại hội</button>
                            <button type="button" class="atlas-subtab" data-drawer-tab="comparisons" onclick="LsdAtlas.setDrawerTab('comparisons')">Đối chiếu</button>
                        </div>
                    </div>
                    <div class="atlas-drawer-body" id="lsd-drawer-body"></div>
                </div>
            `;
            drawer.addEventListener('click', e => {
                if (e.target === drawer) closeDrawer();
            });
            document.body.appendChild(drawer);
        }

        window.addEventListener('quiz:statechange', e => syncDrawerButtonVisibility(e.detail));
        document.addEventListener('keydown', e => {
            if (e.key === 'Escape' && state.drawerOpen) {
                closeDrawer();
            }
        });
        syncDrawerButtonVisibility();
    }

    // ---------- Public API ----------
    window.LsdAtlas = {
        switchMainView,
        setAtlasTab(tab) {
            state.atlasTab = tab;
            renderAtlasContent();
        },
        setStage(stageId) {
            state.stageFilter = stageId;
            renderAtlasContent();
        },
        toggleRayNode(id) {
            if (state.expandedRayIds.has(id)) state.expandedRayIds.delete(id);
            else state.expandedRayIds.add(id);
            if (state.drawerOpen) renderDrawerBody();
            if (state.mainView === 'atlas' && state.atlasTab === 'timeline') {
                renderAtlasContent();
            }
        },
        toggleFlashcard(checked) {
            state.flashcardMode = Boolean(checked);
            renderAtlasContent();
        },
        revealMask(el) {
            if (!el) return;
            el.classList.toggle('is-revealed');
        },
        practiceItem(kind, id) {
            const list = kind === 'congress' ? (ATLAS.congresses || []) : (ATLAS.timeline || []);
            const item = list.find(x => x.id === id);
            if (!item || !window.Quiz || !Quiz.startCustomPractice) return;
            const qs = getQuestionsForItem(item);
            const title = kind === 'congress'
                ? `Ôn tập nhanh: Đại hội ${item.roman} (${item.year})`
                : `Ôn tập nhanh: ${item.year} — ${item.title}`;
            Quiz.startCustomPractice(title, qs);
        },
        openDrawer,
        closeDrawer,
        setDrawerTab(tab) {
            state.drawerTab = tab;
            renderDrawerBody();
        }
    };

    document.addEventListener('DOMContentLoaded', () => {
        if ($('topics-view')) mountAtlasUI();
        else setTimeout(mountAtlasUI, 0);
    });
})();
