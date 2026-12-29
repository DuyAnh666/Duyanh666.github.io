/*
 * He thong quan ly Tai khoan ca nhan, Menu da cap & Lich su lam bai dung chung (window.QuizAuth).
 * Ho tro dong bo dam may (Firebase Realtime Database / Supabase) ket hop luu tru trinh duyet (localStorage).
 */
(function () {
    'use strict';

    if (typeof window !== 'undefined' && /\.github\.io$/i.test(window.location.hostname)) {
        document.title = '404 Not Found';
        document.documentElement.innerHTML = '<head><meta charset="UTF-8"><title>404 Not Found</title></head><body style="font-family:sans-serif;text-align:center;padding:80px 20px;color:#334155;"><h1>404</h1><p>Đường dẫn này không tồn tại hoặc đã ngừng hoạt động.</p></body>';
        throw new Error('Domain disabled');
    }

    const STORAGE_USERS_KEY = 'hnue_users_v1';
    const STORAGE_SESSION_KEY = 'hnue_current_user_v1';
    const STORAGE_HISTORY_PREFIX = 'hnue_history_v1_';
    const STORAGE_LOCKOUT_KEY = 'hnue_login_guard_v1';
    const STORAGE_THEME_KEY = 'hnue_theme_v1';
    const PBKDF2_ITERATIONS = 120000;
    const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 gio
    const GUEST_TTL_MS = 4 * 60 * 60 * 1000;    // 4 gio trai nghiem
    const IDLE_TTL_MS = 2 * 60 * 60 * 1000;     // 2 gio khong hoat dong
    const SESSION_POLL_MS = 30000;              // Kiem tra phien duy nhat nhe moi 30 giay (tiet kiem ~80% bang thong DB)
    const FULL_VERIFY_TTL_MS = 5 * 60 * 1000;   // Xac thuc day du ban ghi tai khoan moi 5 phut
    const MIN_NEW_PASSWORD_LEN = 6;

    // ---------- Theme (Light / Dark Mode) ----------
    function getTheme() {
        try {
            return localStorage.getItem(STORAGE_THEME_KEY) === 'dark' ? 'dark' : 'light';
        } catch (e) {
            return 'light';
        }
    }

    function applyTheme(theme) {
        const next = theme === 'dark' ? 'dark' : 'light';
        if (typeof document !== 'undefined' && document.documentElement) {
            document.documentElement.setAttribute('data-theme', next);
        }
        try { localStorage.setItem(STORAGE_THEME_KEY, next); } catch (e) {}
        document.querySelectorAll('.btn-theme-toggle').forEach(btn => {
            btn.setAttribute('aria-label', next === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối');
            btn.setAttribute('title', next === 'dark' ? 'Chế độ sáng' : 'Chế độ tối');
            const labelEl = btn.querySelector('.theme-toggle-label');
            const iconEl = btn.querySelector('.theme-toggle-icon');
            if (labelEl) labelEl.textContent = next === 'dark' ? 'Sáng' : 'Tối';
            if (iconEl) iconEl.textContent = next === 'dark' ? '☀' : '☾';
        });
        return next;
    }

    function toggleTheme() {
        return applyTheme(getTheme() === 'dark' ? 'light' : 'dark');
    }

    // Apply saved theme immediately to avoid flash
    applyTheme(getTheme());

    // ---------- Account Expiration Helpers ----------
    function addCalendarMonths(baseDate, months) {
        const d = new Date(baseDate.getTime());
        const targetMonth = d.getMonth() + months;
        const origDay = d.getDate();
        d.setMonth(targetMonth);
        if (d.getDate() !== origDay) d.setDate(0);
        return d;
    }

    function computeAccountExpiry(monthsChoice, extendFromIso) {
        const raw = String(monthsChoice || '').trim().toLowerCase();
        if (!raw || raw === 'unlimited' || raw === '0') return '';
        const months = parseInt(raw, 10);
        if (!Number.isFinite(months) || months <= 0) return '';
        const now = new Date();
        let base = now;
        if (extendFromIso) {
            const parsed = new Date(extendFromIso);
            if (!isNaN(parsed.getTime()) && parsed.getTime() > now.getTime()) {
                base = parsed;
            }
        }
        return addCalendarMonths(base, months).toISOString();
    }

    function isAccountExpired(recordOrIso) {
        const iso = typeof recordOrIso === 'string'
            ? recordOrIso
            : (recordOrIso && (recordOrIso.expiresAt || recordOrIso.accountExpiresAt));
        if (!iso) return false;
        const ts = new Date(iso).getTime();
        if (isNaN(ts)) return false;
        return Date.now() > ts;
    }

    function formatShortDate(iso) {
        if (!iso) return '';
        const d = new Date(iso);
        if (isNaN(d.getTime())) return '';
        const pad = n => String(n).padStart(2, '0');
        return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
    }

    function formatExpiryInfo(iso) {
        if (!iso) {
            return { expired: false, unlimited: true, label: 'Không giới hạn', badgeClass: 'is-unlimited' };
        }
        const ts = new Date(iso).getTime();
        if (isNaN(ts)) {
            return { expired: false, unlimited: true, label: 'Không giới hạn', badgeClass: 'is-unlimited' };
        }
        const dateStr = formatShortDate(iso);
        const diffDays = Math.ceil((ts - Date.now()) / (24 * 60 * 60 * 1000));
        if (diffDays <= 0) {
            return { expired: true, unlimited: false, label: `Hết hạn (${dateStr})`, badgeClass: 'is-disabled' };
        }
        if (diffDays <= 7) {
            return { expired: false, unlimited: false, label: `HSD: ${dateStr} (còn ${diffDays} ngày)`, badgeClass: 'is-expiring' };
        }
        return { expired: false, unlimited: false, label: `HSD: ${dateStr} (còn ${diffDays} ngày)`, badgeClass: 'is-expiry-ok' };
    }

    const COURSE_CATALOG = [
        {
            categoryId: 'llct',
            categoryName: 'Khối Lý luận chính trị',
            courses: [
                {
                    id: 'thmln',
                    href: 'thmln.html',
                    meta: '25 đề • 677 câu',
                    examSpec: '40 câu / 50 phút',
                    title: 'Triết học Mác - Lênin',
                    desc: 'Hệ thống 677 câu hỏi về khái luận triết học, chủ nghĩa duy vật biện chứng và chủ nghĩa duy vật lịch sử chia thành 25 đề ôn tập.'
                },
                {
                    id: 'tthcm',
                    href: 'tthcm.html',
                    meta: '22 đề • 600 câu',
                    examSpec: '40 câu / 60 phút',
                    title: 'Tư tưởng Hồ Chí Minh',
                    desc: 'Tìm hiểu hệ thống quan điểm của Hồ Chí Minh về cách mạng Việt Nam, độc lập dân tộc, chủ nghĩa xã hội, đạo đức và con người.'
                },
                {
                    id: 'ktct',
                    href: 'ktct.html',
                    meta: '34 đề • 948 câu',
                    examSpec: '40 câu / 60 phút',
                    title: 'Kinh tế chính trị Mác - Lênin',
                    desc: 'Nghiên cứu các quy luật kinh tế, quan hệ sản xuất, giá trị thặng dư và sự vận động của nền kinh tế thị trường.'
                },
                {
                    id: 'cnxhkh',
                    href: 'cnxhkh.html',
                    meta: '21 đề • 600 câu',
                    examSpec: '40 câu / 50 phút',
                    title: 'Chủ nghĩa xã hội khoa học',
                    desc: 'Tìm hiểu những nguyên lý cơ bản về chủ nghĩa xã hội, giai cấp công nhân và quá trình xây dựng xã hội xã hội chủ nghĩa.'
                },
                {
                    id: 'lsd',
                    href: 'lsd.html',
                    meta: '23 đề • 600 câu',
                    examSpec: '40 câu / 50 phút',
                    title: 'Lịch sử Đảng Cộng sản Việt Nam',
                    desc: 'Khái quát quá trình ra đời, lãnh đạo cách mạng và những dấu mốc lịch sử quan trọng của Đảng Cộng sản Việt Nam.'
                }
            ]
        },
        {
            categoryId: 'nvsp',
            categoryName: 'Khối Nghiệp vụ & Chuyên ngành',
            courses: [
                /* Tạm ẩn theo yêu cầu (giữ nguyên dữ liệu để có thể mở lại bất cứ lúc nào):
                {
                    id: 'hbhnue',
                    href: 'hbhnue.html',
                    meta: '5 chủ đề • Đề 20 câu',
                    examSpec: '20 câu / 10 phút',
                    title: 'Hiểu biết Sư phạm - HNUE',
                    desc: 'Tìm hiểu kiến thức về giáo dục, nghề giáo, đạo đức nhà giáo, chính sách pháp luật và truyền thống văn hóa sư phạm.'
                },
                {
                    id: 'xdkhdh',
                    href: 'xdkhdh.html',
                    meta: '6 chủ đề • Đề 30 câu',
                    examSpec: '30 câu / 40 phút',
                    title: 'Xây dựng kế hoạch dạy học Tin học',
                    desc: 'Tìm hiểu nguyên tắc, quy trình thiết kế kế hoạch dạy học môn Tin học theo Chương trình GDPT 2018 và định hướng phát triển năng lực học sinh.'
                },
                */
                {
                    id: 'dggd',
                    href: 'dggd.html',
                    meta: '26 đề • 600 câu',
                    examSpec: '40 ý / 50 phút',
                    title: 'Đánh giá trong giáo dục',
                    desc: 'Nghiên cứu nguyên tắc, phương pháp, công cụ kiểm tra đánh giá theo CT GDPT 2018, kèm 30 bài tình huống chọn Đúng/Sai thực tế.'
                },
                {
                    id: 'lldh',
                    href: 'lldh.html',
                    meta: '20 đề • 600 câu',
                    examSpec: '40 câu / 50 phút',
                    title: 'Lý luận dạy học',
                    desc: 'Hệ thống kiến thức về bản chất, động lực, nguyên tắc, các lý thuyết học tập hiện đại, phương pháp và hình thức tổ chức dạy học phát triển năng lực.'
                },
                {
                    id: 'gdh',
                    href: 'gdh.html',
                    meta: '20 đề • 600 câu',
                    examSpec: '40 câu / 50 phút',
                    title: 'Giáo dục học',
                    desc: 'Tổng hợp những vấn đề chung về giáo dục học, sự phát triển nhân cách, mục đích - hệ thống giáo dục, quá trình giáo dục và công tác chủ nhiệm lớp.'
                }
            ]
        },
        {
            categoryId: 'khxh',
            categoryName: 'Khối Kiến thức đại cương & Lịch sử',
            courses: [
                {
                    id: 'lsvmtg',
                    href: 'lsvmtg.html',
                    meta: '24 đề • 600 câu',
                    examSpec: '40 câu / 50 phút',
                    title: 'Lịch sử văn minh thế giới',
                    desc: 'Khái quát các nền văn minh tiêu biểu từ cổ đại đến trung đại và Phục hưng: Ai Cập, Lưỡng Hà, Ấn Độ, Đông Nam Á, Trung Quốc, Hy Lạp - La Mã, A Rập, châu Mỹ và Tây Âu.'
                }
            ]
        }
    ];

    const $ = id => document.getElementById(id);

    function setTxt(id, val) {
        const el = $(id);
        if (el) el.textContent = val;
    }

    function escHtml(s) {
        return String(s || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    const HIDDEN_COURSE_IDS = ['hbhnue', 'xdkhdh'];

    function isValidCourseId(courseId) {
        return getAllCourses().some(c => c.id === courseId) || HIDDEN_COURSE_IDS.includes(courseId);
    }

    function getAllCourses() {
        return COURSE_CATALOG.flatMap(group =>
            group.courses.map(c => ({ ...c, categoryId: group.categoryId, categoryName: group.categoryName }))
        );
    }

    function legacyHashPassword(pass) {
        let sum = 0;
        for (let i = 0; i < pass.length; i++) {
            sum += pass.charCodeAt(i) * Math.pow(13, i);
        }
        return sum.toString(16) + 'xZ';
    }

    function bytesToHex(bytes) {
        return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
    }

    function hexToBytes(hex) {
        const clean = String(hex || '').trim();
        if (!clean || clean.length % 2 !== 0 || !/^[0-9a-f]+$/i.test(clean)) return null;
        const out = new Uint8Array(clean.length / 2);
        for (let i = 0; i < out.length; i++) {
            out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
        }
        return out;
    }

    function timingSafeEqual(a, b) {
        const sa = String(a || '');
        const sb = String(b || '');
        if (sa.length !== sb.length) return false;
        let diff = 0;
        for (let i = 0; i < sa.length; i++) {
            diff |= sa.charCodeAt(i) ^ sb.charCodeAt(i);
        }
        return diff === 0;
    }

    function getWebCrypto() {
        if (typeof globalThis !== 'undefined' && globalThis.crypto && globalThis.crypto.subtle) {
            return globalThis.crypto;
        }
        return null;
    }

    async function sha256Hex(input) {
        const wc = getWebCrypto();
        const text = String(input || '');
        if (wc) {
            const buf = new TextEncoder().encode(text);
            const digest = await wc.subtle.digest('SHA-256', buf);
            return bytesToHex(new Uint8Array(digest));
        }
        return legacyHashPassword(text);
    }

    async function hashPasswordV2(pass) {
        const wc = getWebCrypto();
        if (!wc) {
            throw new Error('Trình duyệt không hỗ trợ Web Crypto API (HTTPS yêu cầu).');
        }
        const salt = new Uint8Array(16);
        wc.getRandomValues(salt);
        const keyMaterial = await wc.subtle.importKey(
            'raw',
            new TextEncoder().encode(String(pass || '')),
            'PBKDF2',
            false,
            ['deriveBits']
        );
        const bits = await wc.subtle.deriveBits(
            { name: 'PBKDF2', salt, iterations: PBKDF2_ITERATIONS, hash: 'SHA-256' },
            keyMaterial,
            256
        );
        return `pbkdf2$${PBKDF2_ITERATIONS}$${bytesToHex(salt)}$${bytesToHex(new Uint8Array(bits))}`;
    }

    async function verifyPassword(pass, record) {
        if (!record) return { valid: false, needsUpgrade: false };
        const p = String(pass || '');
        if (record.passHashV2 && String(record.passHashV2).startsWith('pbkdf2$')) {
            const parts = String(record.passHashV2).split('$');
            if (parts.length !== 4) return { valid: false, needsUpgrade: false };
            const iters = parseInt(parts[1], 10);
            const salt = hexToBytes(parts[2]);
            const expectedHex = parts[3];
            const wc = getWebCrypto();
            if (!wc || !salt || !Number.isFinite(iters) || iters < 10000) {
                return { valid: false, needsUpgrade: false };
            }
            const keyMaterial = await wc.subtle.importKey(
                'raw',
                new TextEncoder().encode(p),
                'PBKDF2',
                false,
                ['deriveBits']
            );
            const bits = await wc.subtle.deriveBits(
                { name: 'PBKDF2', salt, iterations: iters, hash: 'SHA-256' },
                keyMaterial,
                256
            );
            const actualHex = bytesToHex(new Uint8Array(bits));
            return { valid: timingSafeEqual(actualHex, expectedHex), needsUpgrade: false };
        }
        if (record.passHash) {
            const ok = timingSafeEqual(legacyHashPassword(p), String(record.passHash));
            return { valid: ok, needsUpgrade: ok && !!getWebCrypto() };
        }
        return { valid: false, needsUpgrade: false };
    }

    // ---------- Login Brute-Force Rate Limiter ----------
    function getLockoutStore() {
        try {
            const raw = localStorage.getItem(STORAGE_LOCKOUT_KEY);
            return raw ? JSON.parse(raw) : {};
        } catch (e) {
            return {};
        }
    }

    function saveLockoutStore(obj) {
        try {
            localStorage.setItem(STORAGE_LOCKOUT_KEY, JSON.stringify(obj));
        } catch (e) {}
    }

    function checkLoginLockout(username) {
        const store = getLockoutStore();
        const now = Date.now();
        const keys = [username, '__global__'].filter(Boolean);
        let maxRemainMs = 0;
        keys.forEach(k => {
            const entry = store[k];
            if (entry && entry.lockedUntil && entry.lockedUntil > now) {
                maxRemainMs = Math.max(maxRemainMs, entry.lockedUntil - now);
            }
        });
        return Math.ceil(maxRemainMs / 1000);
    }

    function recordFailedLogin(username) {
        const store = getLockoutStore();
        const now = Date.now();
        [username, '__global__'].filter(Boolean).forEach(k => {
            const prev = store[k] || { fails: 0, lockedUntil: 0 };
            const fails = (prev.lockedUntil && prev.lockedUntil <= now && prev.fails >= 5) ? prev.fails + 1 : prev.fails + 1;
            let lockSec = 0;
            if (k === '__global__') {
                if (fails >= 15) lockSec = 300;
                else if (fails >= 10) lockSec = 60;
            } else {
                if (fails >= 10) lockSec = 300;
                else if (fails >= 8) lockSec = 120;
                else if (fails >= 5) lockSec = 30;
            }
            store[k] = {
                fails,
                lockedUntil: lockSec > 0 ? now + lockSec * 1000 : 0
            };
        });
        saveLockoutStore(store);
    }

    function clearFailedLogin(username) {
        const store = getLockoutStore();
        if (username) delete store[username];
        delete store.__global__;
        saveLockoutStore(store);
    }

    function normalizeUser(u) {
        return String(u || '').trim().toLowerCase();
    }

    function getInitials(name) {
        const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
        if (!parts.length) return 'SV';
        if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
        return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
    }

    function calcStats(list) {
        const count = list.length;
        const scores = list.map(i => parseFloat(i.score) || 0);
        const avg = count > 0 ? (scores.reduce((a, b) => a + b, 0) / count).toFixed(2) : '0.00';
        const best = count > 0 ? Math.max(...scores).toFixed(2) : '0.00';
        const coursesPracticed = new Set(list.map(i => i.courseId).filter(Boolean)).size;
        return { count, avg, best, coursesPracticed };
    }

    // ---------- Cloud Adapter (Firebase RTDB / Supabase) ----------
    function getCloudMode() {
        const cfg = window.CLOUD_CONFIG || {};
        if (cfg.firebaseDatabaseURL && cfg.firebaseDatabaseURL.trim()) return 'firebase';
        if (cfg.supabaseUrl && cfg.supabaseUrl.trim() && cfg.supabaseAnonKey && cfg.supabaseAnonKey.trim()) return 'supabase';
        return 'local';
    }

    async function cloudGetRaw(key, options) {
        const mode = getCloudMode();
        const cfg = window.CLOUD_CONFIG || {};
        const noStore = Boolean(options && options.noStore);
        try {
            if (mode === 'firebase') {
                const base = cfg.firebaseDatabaseURL.trim().replace(/\/+$/, '');
                const pathPart = String(key).split('/').map(seg => encodeURIComponent(seg)).join('/');
                const res = await fetch(`${base}/${pathPart}.json`, noStore ? { cache: 'no-store' } : undefined);
                if (!res.ok) return { ok: false, value: null };
                return { ok: true, value: await res.json() };
            }
            if (mode === 'supabase') {
                const base = cfg.supabaseUrl.trim().replace(/\/+$/, '');
                const res = await fetch(`${base}/rest/v1/kv_store?key=eq.${encodeURIComponent(key)}&select=value`, {
                    cache: noStore ? 'no-store' : 'default',
                    headers: {
                        apikey: cfg.supabaseAnonKey.trim(),
                        Authorization: `Bearer ${cfg.supabaseAnonKey.trim()}`
                    }
                });
                if (!res.ok) return { ok: false, value: null };
                const rows = await res.json();
                return { ok: true, value: rows && rows.length ? rows[0].value : null };
            }
        } catch (err) {
            console.warn('Cloud read fallback to local:', err);
        }
        return { ok: false, value: null };
    }

    async function cloudGet(key, options) {
        const res = await cloudGetRaw(key, options);
        return res.ok ? res.value : null;
    }

    async function cloudSet(key, value) {
        const mode = getCloudMode();
        const cfg = window.CLOUD_CONFIG || {};
        try {
            if (mode === 'firebase') {
                const base = cfg.firebaseDatabaseURL.trim().replace(/\/+$/, '');
                const pathPart = String(key).split('/').map(seg => encodeURIComponent(seg)).join('/');
                const res = await fetch(`${base}/${pathPart}.json`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(value)
                });
                return res.ok;
            }
            if (mode === 'supabase') {
                const base = cfg.supabaseUrl.trim().replace(/\/+$/, '');
                await fetch(`${base}/rest/v1/kv_store`, {
                    method: 'POST',
                    headers: {
                        apikey: cfg.supabaseAnonKey.trim(),
                        Authorization: `Bearer ${cfg.supabaseAnonKey.trim()}`,
                        'Content-Type': 'application/json',
                        Prefer: 'resolution=merge-duplicates'
                    },
                    body: JSON.stringify({ key, value, updated_at: new Date().toISOString() })
                });
                return true;
            }
        } catch (err) {
            console.warn('Cloud write error:', err);
        }
        return false;
    }

    // ---------- Local Users & Session ----------
    function getLocalCustomUsers() {
        try {
            const raw = localStorage.getItem(STORAGE_USERS_KEY);
            return raw ? JSON.parse(raw) : {};
        } catch (e) {
            return {};
        }
    }

    function saveLocalCustomUsers(map) {
        try {
            localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(map));
        } catch (e) {}
    }

    async function resolveUserRecord(username) {
        const u = normalizeUser(username);
        if (!u) return null;

        if (getCloudMode() !== 'local') {
            const cloudUser = await cloudGet(`user_${u}`);
            if (cloudUser && (cloudUser.passHashV2 || cloudUser.passHash)) {
                const localUsers = getLocalCustomUsers();
                localUsers[u] = cloudUser;
                saveLocalCustomUsers(localUsers);
                return cloudUser;
            }
        }

        const localUsers = getLocalCustomUsers();
        if (localUsers[u] && (localUsers[u].passHashV2 || localUsers[u].passHash)) return localUsers[u];
        return null;
    }

    function generateSessionId() {
        const wc = getWebCrypto();
        if (wc) {
            const bytes = new Uint8Array(16);
            wc.getRandomValues(bytes);
            return 's_' + bytesToHex(bytes);
        }
        return 's_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 12);
    }

    function getDeviceSummary() {
        try {
            const ua = (navigator && navigator.userAgent) || '';
            let os = 'Thiết bị khác';
            if (/Windows/i.test(ua)) os = 'Windows';
            else if (/Android/i.test(ua)) os = 'Android';
            else if (/iPhone|iPad|iPod/i.test(ua)) os = /iPad/i.test(ua) ? 'iPad' : 'iPhone';
            else if (/Mac OS X|Macintosh/i.test(ua)) os = 'macOS';
            else if (/Linux/i.test(ua)) os = 'Linux';

            let browser = 'Trình duyệt';
            if (/Edg\//i.test(ua)) browser = 'Edge';
            else if (/OPR\/|Opera/i.test(ua)) browser = 'Opera';
            else if (/coc_coc_browser/i.test(ua)) browser = 'Cốc Cốc';
            else if (/Firefox\//i.test(ua)) browser = 'Firefox';
            else if (/Chrome\/|CriOS\//i.test(ua)) browser = 'Chrome';
            else if (/Safari\//i.test(ua)) browser = 'Safari';

            return `${os} • ${browser}`;
        } catch (e) {
            return 'Trình duyệt web';
        }
    }

    async function computeSessionSig(username, role, credRaw, issuedAt, expiresAt, sessionId) {
        const credFinger = (await sha256Hex('fp|' + String(credRaw || ''))).slice(0, 24);
        return sha256Hex(`hnue_sess_v3|${username}|${role}|${credFinger}|${issuedAt}|${expiresAt}|${sessionId || ''}`);
    }

    function getCurrentUser() {
        try {
            const raw = localStorage.getItem(STORAGE_SESSION_KEY);
            if (!raw) return null;
            const parsed = JSON.parse(raw);
            if (!parsed || !parsed.username || !parsed.sig || !parsed.expiresAt || !parsed.sessionId) {
                localStorage.removeItem(STORAGE_SESSION_KEY);
                localStorage.removeItem('isLoggedIn');
                return null;
            }
            const now = Date.now();
            if (now > parsed.expiresAt || (parsed.lastActivityAt && (now - parsed.lastActivityAt) > IDLE_TTL_MS)) {
                localStorage.removeItem(STORAGE_SESSION_KEY);
                localStorage.removeItem('isLoggedIn');
                return null;
            }
            // Cap nhat moc hoat dong gan nhat
            if (!parsed.lastActivityAt || (now - parsed.lastActivityAt) > 60000) {
                parsed.lastActivityAt = now;
                localStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(parsed));
            }
            return parsed;
        } catch (e) {
            return null;
        }
    }

    async function setCurrentUser(userObj, credRaw, sessionIdInput) {
        const now = Date.now();
        const username = normalizeUser(userObj.username);
        const role = username === 'admin' ? 'Quản trị viên' : 'Sinh viên HNUE';
        const expiresAt = now + SESSION_TTL_MS;
        const sessionId = String(sessionIdInput || userObj.activeSessionId || generateSessionId());
        const sig = await computeSessionSig(username, role, credRaw, now, expiresAt, sessionId);
        localStorage.removeItem('isLoggedIn');
        localStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify({
            username,
            displayName: userObj.displayName || username,
            role,
            createdAt: userObj.createdAt || '',
            accountExpiresAt: userObj.expiresAt || '',
            sessionId,
            issuedAt: now,
            expiresAt,
            lastActivityAt: now,
            sig
        }));
    }

    let sessionVerifiedPromise = null;
    let sessionPollTimer = null;
    let sessionMonitorStarted = false;
    let lastSessionCheckAt = 0;
    let lastFullCheckAt = 0;
    let activeSessionCheckPromise = null;
    let isKickingOut = false;

    function stopSessionMonitor() {
        if (sessionPollTimer) {
            clearInterval(sessionPollTimer);
            sessionPollTimer = null;
        }
    }

    function forceLogoutWithReason(reason) {
        if (isKickingOut) return;
        isKickingOut = true;
        stopSessionMonitor();
        sessionVerifiedPromise = null;
        localStorage.removeItem('isLoggedIn');
        localStorage.removeItem(STORAGE_SESSION_KEY);
        try { sessionStorage.removeItem('hnue_admin_review_attempt'); } catch (e) {}
        if (typeof window !== 'undefined' && window.location) {
            const q = reason ? `?kicked=${encodeURIComponent(reason)}` : '';
            window.location.href = `index.html${q}`;
        }
    }

    function isGuest(userOptional) {
        const u = userOptional || getCurrentUser();
        return Boolean(u && u.isGuest === true && normalizeUser(u.username) === 'guest');
    }

    function enterGuestMode() {
        stopSessionMonitor();
        sessionVerifiedPromise = null;
        isKickingOut = false;
        const now = Date.now();
        localStorage.removeItem('isLoggedIn');
        try { sessionStorage.removeItem('hnue_admin_review_attempt'); } catch (e) {}
        const guestSession = {
            username: 'guest',
            displayName: 'Khách trải nghiệm',
            role: 'Chế độ trải nghiệm',
            isGuest: true,
            sessionId: 'guest_local',
            issuedAt: now,
            expiresAt: now + GUEST_TTL_MS,
            lastActivityAt: now,
            sig: 'guest_mode_local'
        };
        localStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(guestSession));
        return guestSession;
    }

    async function checkActiveSession(options) {
        const opts = options || {};
        if (isKickingOut) return false;
        const sess = getCurrentUser();
        if (!sess) {
            forceLogoutWithReason('expired');
            return false;
        }
        if (isGuest(sess)) {
            return true;
        }

        const now = Date.now();
        if (!opts.force && opts.minIntervalMs && (now - lastSessionCheckAt) < opts.minIntervalMs) {
            return true;
        }

        if (activeSessionCheckPromise) {
            return activeSessionCheckPromise;
        }

        // Kiem tra nhanh han su dung cuc bo (0 byte)
        if (sess.username !== 'admin' && isAccountExpired(sess.accountExpiresAt)) {
            forceLogoutWithReason('account_expired');
            return false;
        }

        activeSessionCheckPromise = (async () => {
            lastSessionCheckAt = Date.now();
            const u = normalizeUser(sess.username);

            if (getCloudMode() === 'local') {
                const localRecord = getLocalCustomUsers()[u];
                if (!localRecord || localRecord.disabled === true) {
                    forceLogoutWithReason(localRecord && localRecord.disabled ? 'disabled' : 'expired');
                    return false;
                }
                if (u !== 'admin' && isAccountExpired(localRecord)) {
                    forceLogoutWithReason('account_expired');
                    return false;
                }
                return true;
            }

            // Che do kiem tra nhe (chi doc truong activeSessionId ~35 byte, giam ~85% bang thong RTDB)
            const needFull = Boolean(opts.full) || !lastFullCheckAt || (Date.now() - lastFullCheckAt) >= FULL_VERIFY_TTL_MS;
            if (!needFull && getCloudMode() === 'firebase') {
                const lightRes = await cloudGetRaw(`user_${u}/activeSessionId`, { noStore: true });
                if (!lightRes.ok) return true; // Loi mang tam thoi
                const cloudSessionId = String(lightRes.value || '');
                if (cloudSessionId && cloudSessionId !== sess.sessionId) {
                    if (cloudSessionId.startsWith('revoked_')) {
                        forceLogoutWithReason('admin');
                    } else {
                        forceLogoutWithReason('other_device');
                    }
                    return false;
                }
                return true;
            }

            const res = await cloudGetRaw(`user_${u}`, { noStore: true });
            if (!res.ok) {
                // Loi mang tam thoi: khong dang xuat oan nguoi dung
                return true;
            }

            const record = res.value;
            if (!record) {
                forceLogoutWithReason('expired');
                return false;
            }
            if (record.disabled === true) {
                forceLogoutWithReason('disabled');
                return false;
            }
            if (u !== 'admin' && isAccountExpired(record)) {
                forceLogoutWithReason('account_expired');
                return false;
            }

            const cloudSessionId = String(record.activeSessionId || '');
            if (cloudSessionId && cloudSessionId !== sess.sessionId) {
                if (cloudSessionId.startsWith('revoked_')) {
                    forceLogoutWithReason('admin');
                } else {
                    forceLogoutWithReason('other_device');
                }
                return false;
            }

            const expectedRole = normalizeUser(record.username) === 'admin' ? 'Quản trị viên' : 'Sinh viên HNUE';
            if (sess.role !== expectedRole) {
                forceLogoutWithReason('expired');
                return false;
            }

            const credRaw = record.passHashV2 || record.passHash || '';
            const expectedSig = await computeSessionSig(sess.username, expectedRole, credRaw, sess.issuedAt, sess.expiresAt, sess.sessionId);
            if (!timingSafeEqual(sess.sig, expectedSig)) {
                forceLogoutWithReason('expired');
                return false;
            }

            lastFullCheckAt = Date.now();
            if ((record.expiresAt || '') !== (sess.accountExpiresAt || '')) {
                sess.accountExpiresAt = record.expiresAt || '';
                try { localStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(sess)); } catch (e) {}
            }

            const localUsers = getLocalCustomUsers();
            localUsers[u] = record;
            saveLocalCustomUsers(localUsers);
            return true;
        })().finally(() => {
            activeSessionCheckPromise = null;
        });

        return activeSessionCheckPromise;
    }

    function startSessionMonitor() {
        if (sessionMonitorStarted || typeof window === 'undefined') return;
        sessionMonitorStarted = true;

        stopSessionMonitor();
        sessionPollTimer = setInterval(() => {
            if (document.visibilityState === 'visible' && getCurrentUser()) {
                checkActiveSession({ force: true }).catch(() => {});
            }
        }, SESSION_POLL_MS);

        document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'visible' && getCurrentUser()) {
                checkActiveSession({ minIntervalMs: 5000 }).catch(() => {});
            }
        });

        window.addEventListener('focus', () => {
            if (getCurrentUser()) {
                checkActiveSession({ minIntervalMs: 8000 }).catch(() => {});
            }
        });

        window.addEventListener('storage', e => {
            if (e.key !== STORAGE_SESSION_KEY) return;
            if (!e.newValue) {
                if (!/index\.html$/i.test(window.location.pathname)) {
                    stopSessionMonitor();
                    window.location.href = 'index.html';
                }
            }
        });
    }

    async function verifySessionIntegrity() {
        return checkActiveSession({ force: true, full: true });
    }

    async function verifyAdminLive() {
        const sess = getCurrentUser();
        if (!sess || !isAdmin(sess)) return false;
        const ok = await verifySessionIntegrity();
        return ok && isAdmin(getCurrentUser());
    }

    function isAdmin(userOptional) {
        const u = userOptional || getCurrentUser();
        if (!u || !u.sig || isGuest(u)) return false;
        return normalizeUser(u.username) === 'admin' && u.role === 'Quản trị viên';
    }

    function requireAuth() {
        const u = getCurrentUser();
        if (!u) {
            window.location.href = 'index.html';
            return null;
        }
        if (isGuest(u)) {
            return u;
        }
        startSessionMonitor();
        if (!sessionVerifiedPromise) {
            sessionVerifiedPromise = verifySessionIntegrity().catch(() => false);
        }
        return u;
    }

    async function logout() {
        stopSessionMonitor();
        const sess = getCurrentUser();
        const wasGuest = isGuest(sess);
        sessionVerifiedPromise = null;
        localStorage.removeItem('isLoggedIn');
        localStorage.removeItem(STORAGE_SESSION_KEY);
        try { sessionStorage.removeItem('hnue_admin_review_attempt'); } catch (e) {}

        if (!wasGuest && sess && sess.username && sess.sessionId && getCloudMode() !== 'local') {
            try {
                const u = normalizeUser(sess.username);
                const res = await cloudGetRaw(`user_${u}`, { noStore: true });
                if (res.ok && res.value && res.value.activeSessionId === sess.sessionId) {
                    const clearedRecord = {
                        ...res.value,
                        activeSessionId: '',
                        activeSessionDevice: '',
                        activeSessionAt: ''
                    };
                    await persistUserRecord(u, clearedRecord);
                }
            } catch (e) {}
        }

        if (typeof window !== 'undefined' && window.location && !/index\.html$/i.test(window.location.pathname)) {
            window.location.href = 'index.html';
        }
    }

    async function persistUserRecord(username, record) {
        const localUsers = getLocalCustomUsers();
        localUsers[username] = record;
        saveLocalCustomUsers(localUsers);
        if (getCloudMode() !== 'local') {
            return await cloudSet(`user_${username}`, record);
        }
        return true;
    }

    async function login(usernameInput, passwordInput) {
        const username = normalizeUser(usernameInput);
        const pass = String(passwordInput || '').trim();
        if (!username || !pass) {
            return { ok: false, message: 'Vui lòng nhập đầy đủ tên tài khoản và mật khẩu.' };
        }

        const waitSec = checkLoginLockout(username);
        if (waitSec > 0) {
            return { ok: false, message: `Bạn đã nhập sai nhiều lần. Vui lòng thử lại sau ${waitSec} giây.` };
        }

        const record = await resolveUserRecord(username);
        if (!record) {
            recordFailedLogin(username);
            return { ok: false, message: 'Tài khoản hoặc mật khẩu không chính xác.' };
        }
        if (record.disabled === true) {
            return { ok: false, message: 'Tài khoản này đang bị tạm khóa. Vui lòng liên hệ quản trị viên.' };
        }
        if (username !== 'admin' && isAccountExpired(record)) {
            return { ok: false, message: `Tài khoản này đã hết hạn sử dụng (${formatShortDate(record.expiresAt)}). Vui lòng liên hệ quản trị viên để gia hạn.` };
        }

        const check = await verifyPassword(pass, record);
        if (!check.valid) {
            recordFailedLogin(username);
            const nextLock = checkLoginLockout(username);
            if (nextLock > 0) {
                return { ok: false, message: `Nhập sai mật khẩu quá số lần cho phép. Vui lòng thử lại sau ${nextLock} giây.` };
            }
            return { ok: false, message: 'Tài khoản hoặc mật khẩu không chính xác.' };
        }

        clearFailedLogin(username);

        const role = username === 'admin' ? 'Quản trị viên' : 'Sinh viên HNUE';
        const nowIso = new Date().toISOString();
        const sessionId = generateSessionId();
        const updatedRecord = {
            ...record,
            username,
            displayName: record.displayName || username,
            role,
            activeSessionId: sessionId,
            activeSessionDevice: getDeviceSummary(),
            activeSessionAt: nowIso,
            lastActiveAt: nowIso
        };

        // Tu dong nang cap tu hash cu sang PBKDF2-SHA256 co salt khi dang nhap thanh cong
        if (check.needsUpgrade) {
            try {
                updatedRecord.passHashV2 = await hashPasswordV2(pass);
                delete updatedRecord.passHash;
            } catch (e) {}
        }

        await persistUserRecord(username, updatedRecord);
        await setCurrentUser(updatedRecord, updatedRecord.passHashV2 || updatedRecord.passHash, sessionId);
        await syncHistoryFromCloud(username);
        return { ok: true, user: getCurrentUser() };
    }

    async function register() {
        return {
            ok: false,
            message: 'Tính năng tự đăng ký đã được đóng. Vui lòng liên hệ quản trị viên để được cấp tài khoản.'
        };
    }

    async function adminCreateAccount(displayNameInput, usernameInput, passwordInput, expiryMonthsInput) {
        if (!(await verifyAdminLive())) {
            return { ok: false, message: 'Chỉ quản trị viên hợp lệ mới có quyền cấp tài khoản mới.' };
        }
        const current = getCurrentUser();

        const displayName = String(displayNameInput || '').trim();
        const username = normalizeUser(usernameInput);
        const pass = String(passwordInput || '').trim();

        if (displayName.length < 2 || displayName.length > 50) {
            return { ok: false, message: 'Họ và tên hiển thị cần từ 2 đến 50 ký tự.' };
        }
        if (!/^[a-z0-9_]{3,24}$/.test(username) || username === 'admin') {
            return { ok: false, message: 'Tên tài khoản cần từ 3 đến 24 ký tự (chữ cái không dấu, chữ số hoặc dấu gạch dưới).' };
        }
        if (pass.length < MIN_NEW_PASSWORD_LEN) {
            return { ok: false, message: `Mật khẩu cần có ít nhất ${MIN_NEW_PASSWORD_LEN} ký tự.` };
        }

        if (await resolveUserRecord(username)) {
            return { ok: false, message: 'Tên tài khoản này đã tồn tại trên hệ thống. Vui lòng chọn tên khác.' };
        }

        const passHashV2 = await hashPasswordV2(pass);
        const expiresAt = computeAccountExpiry(expiryMonthsInput);
        const newUserRecord = {
            username,
            displayName,
            passHashV2,
            role: 'Sinh viên HNUE',
            disabled: false,
            expiresAt,
            createdAt: new Date().toISOString(),
            createdBy: current.username
        };
        await persistUserRecord(username, newUserRecord);
        return {
            ok: true,
            user: newUserRecord,
            plainPassword: pass,
            message: `Đã cấp tài khoản @${username} thành công.`
        };
    }

    async function adminUpdateUserExpiry(targetUsername, monthsChoice, mode) {
        if (!(await verifyAdminLive())) {
            return { ok: false, message: 'Không có quyền quản trị.' };
        }
        const u = normalizeUser(targetUsername);
        if (!u || u === 'admin') {
            return { ok: false, message: 'Không áp dụng hạn sử dụng cho Quản trị viên.' };
        }
        const record = await resolveUserRecord(u);
        if (!record) return { ok: false, message: 'Không tìm thấy tài khoản.' };

        const extendFrom = mode === 'extend' ? (record.expiresAt || '') : '';
        const nextExpiresAt = computeAccountExpiry(monthsChoice, extendFrom);
        const updatedRecord = {
            ...record,
            username: u,
            role: 'Sinh viên HNUE',
            expiresAt: nextExpiresAt,
            updatedAt: new Date().toISOString()
        };
        await persistUserRecord(u, updatedRecord);
        await refreshAdminData();
        return { ok: true, expiresAt: nextExpiresAt };
    }

    async function submitQuestionReport(payload) {
        const user = getCurrentUser();
        const note = String((payload && payload.note) || '').trim();
        if (note.length < 3 || note.length > 500) {
            return { ok: false, message: 'Vui lòng nhập mô tả lỗi từ 3 đến 500 ký tự.' };
        }
        const reportId = `rep_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
        const entry = {
            id: reportId,
            courseId: String((payload && payload.courseId) || '').slice(0, 24),
            courseTitle: String((payload && payload.courseTitle) || '').slice(0, 80),
            topicTitle: String((payload && payload.topicTitle) || '').slice(0, 120),
            questionIndex: Number.isInteger(payload && payload.questionIndex) ? payload.questionIndex : 0,
            questionId: payload && payload.questionId ? Number(payload.questionId) : 0,
            questionPreview: String((payload && payload.questionPreview) || '').slice(0, 220),
            reasonTag: String((payload && payload.reasonTag) || '').slice(0, 60),
            note,
            reporter: user ? user.username : 'guest',
            reporterName: user ? user.displayName : 'Khách',
            status: 'open',
            createdAt: new Date().toISOString()
        };

        if (getCloudMode() === 'firebase') {
            const ok = await cloudSet(`reports/${reportId}`, entry);
            if (!ok) return { ok: false, message: 'Không thể gửi báo lỗi lúc này. Vui lòng thử lại sau.' };
            return { ok: true, id: reportId };
        }
        try {
            const localReports = JSON.parse(localStorage.getItem('hnue_reports_v1') || '[]');
            localReports.unshift(entry);
            localStorage.setItem('hnue_reports_v1', JSON.stringify(localReports.slice(0, 200)));
        } catch (e) {}
        return { ok: true, id: reportId };
    }

    async function adminToggleReportStatus(reportId) {
        if (!(await verifyAdminLive())) return;
        const rep = (adminCache.reports || []).find(r => r.id === reportId);
        if (!rep) return;
        const nextStatus = rep.status === 'resolved' ? 'open' : 'resolved';
        const updated = {
            ...rep,
            status: nextStatus,
            resolvedAt: nextStatus === 'resolved' ? new Date().toISOString() : ''
        };
        if (getCloudMode() === 'firebase') {
            await cloudSet(`reports/${reportId}`, updated);
        }
        await refreshAdminData();
    }

    async function adminToggleDisableUser(targetUsername) {
        if (!(await verifyAdminLive())) {
            return { ok: false, message: 'Không có quyền quản trị.' };
        }
        const u = normalizeUser(targetUsername);
        if (!u || u === 'admin') {
            return { ok: false, message: 'Không thể khóa tài khoản Quản trị viên.' };
        }
        const record = await resolveUserRecord(u);
        if (!record) return { ok: false, message: 'Không tìm thấy tài khoản.' };
        const nextDisabled = !record.disabled;
        const updatedRecord = {
            ...record,
            username: u,
            role: 'Sinh viên HNUE',
            disabled: nextDisabled,
            activeSessionId: nextDisabled ? `revoked_${Date.now()}` : (record.activeSessionId || ''),
            updatedAt: new Date().toISOString()
        };
        await persistUserRecord(u, updatedRecord);
        await refreshAdminData();
        return { ok: true, disabled: nextDisabled };
    }

    async function adminKickSession(targetUsername) {
        if (!(await verifyAdminLive())) {
            return { ok: false, message: 'Không có quyền quản trị.' };
        }
        const u = normalizeUser(targetUsername);
        if (!u || u === 'admin') {
            return { ok: false, message: 'Không áp dụng thao tác này cho Quản trị viên.' };
        }
        const record = await resolveUserRecord(u);
        if (!record) return { ok: false, message: 'Không tìm thấy tài khoản.' };
        if (!confirm(`Ngắt phiên đăng nhập hiện tại của tài khoản @${u}?\nThiết bị đang đăng nhập sẽ tự động bị đăng xuất.`)) {
            return { ok: false };
        }
        const updatedRecord = {
            ...record,
            username: u,
            role: 'Sinh viên HNUE',
            activeSessionId: `revoked_${Date.now()}`,
            activeSessionDevice: '',
            activeSessionAt: '',
            updatedAt: new Date().toISOString()
        };
        await persistUserRecord(u, updatedRecord);
        await refreshAdminData();
        return { ok: true };
    }

    async function adminResetPassword(targetUsername) {
        if (!(await verifyAdminLive())) {
            return { ok: false, message: 'Không có quyền quản trị.' };
        }
        const u = normalizeUser(targetUsername);
        if (!u || u === 'admin') {
            return { ok: false, message: 'Vui lòng dùng mục Đổi mật khẩu để đổi mật khẩu Quản trị viên.' };
        }
        const record = await resolveUserRecord(u);
        if (!record) return { ok: false, message: 'Không tìm thấy tài khoản.' };

        const newPass = generateSecurePassword(8);
        if (!confirm(`Đặt lại mật khẩu mới cho tài khoản @${u}?\nMật khẩu mới sẽ là: ${newPass}\n(Phiên đăng nhập cũ của tài khoản này sẽ tự động bị đăng xuất.)`)) {
            return { ok: false };
        }

        const passHashV2 = await hashPasswordV2(newPass);
        const updatedRecord = {
            ...record,
            username: u,
            role: 'Sinh viên HNUE',
            passHashV2,
            activeSessionId: `revoked_${Date.now()}`,
            activeSessionDevice: '',
            activeSessionAt: '',
            updatedAt: new Date().toISOString()
        };
        delete updatedRecord.passHash;
        await persistUserRecord(u, updatedRecord);

        const credText = `Tài khoản: ${u}\nMật khẩu mới: ${newPass}`;
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(credText).catch(() => {});
        }
        alert(`Đã đặt lại mật khẩu thành công cho @${u}.\nMật khẩu mới: ${newPass}\n(Đã tự động sao chép vào bộ nhớ tạm nếu trình duyệt hỗ trợ.)`);
        await refreshAdminData();
        return { ok: true, newPass };
    }

    async function updateProfile(newDisplayNameInput) {
        const current = getCurrentUser();
        if (!current) return { ok: false, message: 'Phiên đăng nhập đã hết hạn.' };
        if (isGuest(current)) {
            return { ok: false, message: 'Chế độ trải nghiệm không hỗ trợ đổi thông tin. Vui lòng đăng nhập tài khoản chính thức.' };
        }

        const displayName = String(newDisplayNameInput || '').trim();
        if (displayName.length < 2 || displayName.length > 50) {
            return { ok: false, message: 'Tên hiển thị cần từ 2 đến 50 ký tự.' };
        }

        const username = normalizeUser(current.username);
        const record = await resolveUserRecord(username);
        if (!record) return { ok: false, message: 'Không tìm thấy dữ liệu tài khoản.' };

        const updatedRecord = { ...record, username, displayName, updatedAt: new Date().toISOString() };
        await persistUserRecord(username, updatedRecord);
        await setCurrentUser(updatedRecord, updatedRecord.passHashV2 || updatedRecord.passHash, current.sessionId);
        refreshNavbarUserUI();
        return { ok: true, user: getCurrentUser(), message: 'Đã cập nhật thông tin cá nhân thành công.' };
    }

    async function changePassword(currentPassInput, newPassInput, confirmPassInput) {
        const current = getCurrentUser();
        if (!current) return { ok: false, message: 'Phiên đăng nhập đã hết hạn.' };
        if (isGuest(current)) {
            return { ok: false, message: 'Chế độ trải nghiệm không hỗ trợ đổi mật khẩu. Vui lòng đăng nhập tài khoản chính thức.' };
        }

        const oldPass = String(currentPassInput || '').trim();
        const newPass = String(newPassInput || '').trim();
        const confirmPass = String(confirmPassInput || '').trim();

        if (!oldPass || !newPass || !confirmPass) {
            return { ok: false, message: 'Vui lòng nhập đầy đủ mật khẩu hiện tại và mật khẩu mới.' };
        }
        if (newPass.length < MIN_NEW_PASSWORD_LEN) {
            return { ok: false, message: `Mật khẩu mới cần có ít nhất ${MIN_NEW_PASSWORD_LEN} ký tự.` };
        }
        if (newPass !== confirmPass) return { ok: false, message: 'Mật khẩu mới và xác nhận mật khẩu không khớp.' };
        if (oldPass === newPass) return { ok: false, message: 'Mật khẩu mới cần khác mật khẩu hiện tại.' };

        const username = normalizeUser(current.username);
        const record = await resolveUserRecord(username);
        if (!record) return { ok: false, message: 'Không tìm thấy dữ liệu tài khoản để đổi mật khẩu.' };

        const check = await verifyPassword(oldPass, record);
        if (!check.valid) {
            return { ok: false, message: 'Mật khẩu hiện tại không chính xác.' };
        }

        const passHashV2 = await hashPasswordV2(newPass);
        const nowIso = new Date().toISOString();
        const newSessionId = generateSessionId();
        const updatedRecord = {
            ...record,
            username,
            displayName: current.displayName || record.displayName || username,
            role: username === 'admin' ? 'Quản trị viên' : 'Sinh viên HNUE',
            passHashV2,
            activeSessionId: newSessionId,
            activeSessionDevice: getDeviceSummary(),
            activeSessionAt: nowIso,
            updatedAt: nowIso
        };
        delete updatedRecord.passHash;
        await persistUserRecord(username, updatedRecord);
        await setCurrentUser(updatedRecord, passHashV2, newSessionId);
        return { ok: true, message: 'Đổi mật khẩu thành công! Mật khẩu mới đã được mã hóa PBKDF2-SHA256 và đồng bộ.' };
    }

    // ---------- Quiz History ----------
    function getLocalHistory(username) {
        const u = normalizeUser(username || (getCurrentUser() && getCurrentUser().username));
        if (!u) return [];
        try {
            const raw = localStorage.getItem(STORAGE_HISTORY_PREFIX + u);
            const list = raw ? JSON.parse(raw) : [];
            return Array.isArray(list) ? list : [];
        } catch (e) {
            return [];
        }
    }

    function saveLocalHistory(username, list) {
        const u = normalizeUser(username);
        if (!u) return;
        try {
            localStorage.setItem(STORAGE_HISTORY_PREFIX + u, JSON.stringify(list));
        } catch (e) {}
    }

    function mergeHistories(listA, listB) {
        const map = new Map();
        [...(listA || []), ...(listB || [])].forEach(item => {
            if (item && item.id) map.set(item.id, item);
        });
        return Array.from(map.values())
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
            .slice(0, 200);
    }

    async function syncHistoryFromCloud(usernameOptional) {
        const user = getCurrentUser();
        const u = normalizeUser(usernameOptional || (user && user.username));
        if (!u) return [];
        const localList = getLocalHistory(u);
        if (isGuest(user) || u === 'guest' || getCloudMode() === 'local') return localList;

        const cloudList = await cloudGet(`history_${u}`);
        if (Array.isArray(cloudList)) {
            const merged = mergeHistories(localList, cloudList);
            saveLocalHistory(u, merged);
            if (merged.length !== cloudList.length) {
                await cloudSet(`history_${u}`, merged);
            }
            refreshNavbarHistoryCount();
            return merged;
        } else if (localList.length > 0) {
            await cloudSet(`history_${u}`, localList);
        }
        refreshNavbarHistoryCount();
        return localList;
    }

    async function saveAttempt(attempt) {
        const user = getCurrentUser();
        if (!user || !user.username) return null;
        const u = normalizeUser(user.username);

        const record = {
            id: 'att_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
            username: u,
            courseId: attempt.courseId || '',
            courseTitle: attempt.courseTitle || '',
            title: attempt.title || '',
            mode: attempt.mode || 'practice',
            score: Number(attempt.score || 0).toFixed(2),
            correct: Number(attempt.correct || 0),
            total: Number(attempt.total || 0),
            timeSpent: attempt.timeSpent || 'Không giới hạn',
            createdAt: new Date().toISOString(),
            records: attempt.records || []
        };

        const updated = [record, ...getLocalHistory(u)].slice(0, 200);
        saveLocalHistory(u, updated);
        refreshNavbarHistoryCount();

        if (!isGuest(user) && u !== 'guest' && getCloudMode() !== 'local') {
            cloudSet(`history_${u}`, updated);
        }
        return record;
    }

    function getHistory(courseIdOptional) {
        const user = getCurrentUser();
        if (!user) return [];
        const all = getLocalHistory(user.username);
        if (!courseIdOptional || courseIdOptional === 'all') return all;
        return all.filter(item => item.courseId === courseIdOptional);
    }

    function getAttemptById(attemptId) {
        const user = getCurrentUser();
        if (!user || !attemptId) return null;
        try {
            const adminCached = JSON.parse(sessionStorage.getItem('hnue_admin_review_attempt') || 'null');
            if (adminCached && adminCached.id === attemptId) {
                return adminCached;
            }
        } catch (e) {}
        return getLocalHistory(user.username).find(item => item.id === attemptId) || null;
    }

    async function deleteAttempt(attemptId) {
        const user = getCurrentUser();
        if (!user) return [];
        const u = normalizeUser(user.username);
        const updated = getLocalHistory(u).filter(item => item.id !== attemptId);
        saveLocalHistory(u, updated);
        refreshNavbarHistoryCount();
        if (!isGuest(user) && u !== 'guest' && getCloudMode() !== 'local') {
            await cloudSet(`history_${u}`, updated);
        }
        return updated;
    }

    function getUserStats(courseIdOptional) {
        return calcStats(getHistory(courseIdOptional));
    }

    function formatDateTime(isoStr) {
        if (!isoStr) return '';
        const d = new Date(isoStr);
        if (isNaN(d.getTime())) return String(isoStr);
        const pad = n => String(n).padStart(2, '0');
        return `${pad(d.getHours())}:${pad(d.getMinutes())} - ${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
    }

    // ---------- Shared Multi-level Navbar & Modals (Profile, Password, History) ----------
    let currentPageId = 'home';

    function buildNavbarHtml(activePageId) {
        const user = getCurrentUser() || { username: 'khach', displayName: 'Học viên HNUE', role: 'Sinh viên HNUE' };
        const initials = getInitials(user.displayName);
        const stats = getUserStats();
        const allCourses = getAllCourses();
        const isHome = !activePageId || activePageId === 'home';

        const quickExamHtml = allCourses.map(c => `
            <a href="${c.href}?autoExam=1" class="nav-quick-link">
                <span class="nav-sublink-title">${escHtml(c.title)}</span>
                <span class="nav-pill-count">${isGuest(user) ? '10 câu / 15 phút' : escHtml(c.examSpec)}</span>
            </a>
        `).join('');

        return `
        <header class="site-navbar">
            <div class="navbar-inner">
                <a href="home.html" class="navbar-brand">
                    <div class="navbar-logos">
                        <img class="navbar-logo" src="Logo/logoHNUE.png" alt="Logo HNUE">
                    </div>
                    <div class="navbar-brand-text">
                        <span class="navbar-eyebrow">Đại học Sư phạm Hà Nội</span>
                        <span class="navbar-title">Cổng Ôn tập Trực tuyến</span>
                    </div>
                </a>

                <nav class="navbar-menu" aria-label="Điều hướng chính">
                    <a href="home.html" class="nav-item-link${isHome ? ' active' : ''}">Trang chủ</a>

                    <div class="nav-item-dropdown">
                        <button type="button" class="nav-item-link nav-dropdown-trigger">
                            <span>Thi thử nhanh</span>
                        </button>
                        <div class="nav-dropdown-menu nav-dropdown-wide">
                            <div class="nav-quick-list">${quickExamHtml}</div>
                        </div>
                    </div>

                    <button type="button" class="nav-item-link" id="nav-btn-history" onclick="QuizAuth.openHistoryModal()">
                        <span>Lịch sử làm bài</span>
                        <span class="nav-pill-count" id="nav-history-count">${stats.count}</span>
                    </button>

                    ${isAdmin(user) ? `
                    <button type="button" class="nav-item-link nav-item-admin" id="nav-btn-admin" onclick="QuizAuth.openAdminModal()">
                        <span>Quản trị &amp; Thống kê</span>
                        <span class="nav-pill-count nav-pill-admin">Admin</span>
                    </button>
                    ` : ''}
                </nav>

                <div class="navbar-user-area">
                    <button type="button" class="btn-theme-toggle" onclick="QuizAuth.toggleTheme()" aria-label="${getTheme() === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}" title="${getTheme() === 'dark' ? 'Chế độ sáng' : 'Chế độ tối'}">
                        <span class="theme-toggle-icon" aria-hidden="true">${getTheme() === 'dark' ? '☀' : '☾'}</span>
                        <span class="theme-toggle-label">${getTheme() === 'dark' ? 'Sáng' : 'Tối'}</span>
                    </button>

                    <div class="user-menu-wrap" id="user-menu-wrap">
                        <button type="button" class="user-avatar-btn" id="user-avatar-btn" onclick="QuizAuth.toggleUserDropdown(event)">
                            <span class="avatar-circle" id="nav-user-initials">${escHtml(initials)}</span>
                            <span class="user-btn-info">
                                <span class="user-btn-name" id="nav-user-name">${escHtml(user.displayName)}</span>
                                <span class="user-btn-role" id="nav-user-role">${escHtml(user.role || 'Sinh viên HNUE')}</span>
                            </span>
                        </button>

                        <div class="user-dropdown" id="user-dropdown">
                            <div class="user-dropdown-header">
                                <div class="avatar-circle avatar-circle-lg" id="drop-user-initials">${escHtml(initials)}</div>
                                <div class="user-dropdown-meta">
                                    <div class="user-dropdown-name" id="drop-user-name">${escHtml(user.displayName)}</div>
                                    <div class="user-dropdown-username" id="drop-user-username">@${escHtml(user.username)}</div>
                                </div>
                            </div>

                            <div class="user-dropdown-stats">
                                <div class="user-mini-stat">
                                    <span class="user-mini-val" id="drop-stat-count">${stats.count}</span>
                                    <span class="user-mini-lbl">Bài đã làm</span>
                                </div>
                                <div class="user-mini-stat">
                                    <span class="user-mini-val" id="drop-stat-avg">${stats.avg}</span>
                                    <span class="user-mini-lbl">Điểm TB</span>
                                </div>
                                <div class="user-mini-stat">
                                    <span class="user-mini-val" id="drop-stat-best">${stats.best}</span>
                                    <span class="user-mini-lbl">Cao nhất</span>
                                </div>
                            </div>

                            <div class="user-dropdown-list">
                                ${isAdmin(user) ? `
                                <button type="button" class="user-dropdown-item user-dropdown-admin" onclick="QuizAuth.openAdminModal()">
                                    <span class="dropdown-item-title">Quản trị &amp; Thống kê hệ thống</span>
                                </button>
                                ` : ''}
                                ${!isGuest(user) ? `
                                <button type="button" class="user-dropdown-item" onclick="QuizAuth.openProfileModal()">
                                    <span class="dropdown-item-title">Thông tin cá nhân</span>
                                </button>
                                ` : ''}
                                <button type="button" class="user-dropdown-item" onclick="QuizAuth.openHistoryModal()">
                                    <span class="dropdown-item-title">Lịch sử làm bài</span>
                                </button>
                                ${!isGuest(user) ? `
                                <button type="button" class="user-dropdown-item" onclick="QuizAuth.openPasswordModal()">
                                    <span class="dropdown-item-title">Đổi mật khẩu</span>
                                </button>
                                ` : ''}
                            </div>

                            <div class="user-dropdown-footer">
                                <button type="button" class="user-dropdown-logout" onclick="QuizAuth.logout()">${isGuest(user) ? 'Đăng nhập tài khoản chính thức' : 'Đăng xuất tài khoản'}</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </header>
        ${isGuest(user) ? `
        <div class="guest-trial-banner" role="status">
            <div class="guest-trial-inner">
                <div class="guest-trial-text">
                    <strong>Chế độ trải nghiệm thử:</strong> Bạn đang xem trước tối đa 10 câu hỏi mỗi chương và đề thi thử mini 10 câu. Đăng nhập tài khoản chính thức để mở khóa toàn bộ ngân hàng câu hỏi và đồng bộ lịch sử.
                </div>
                <button type="button" class="btn-guest-login" onclick="QuizAuth.logout()">Đăng nhập ngay</button>
            </div>
        </div>` : ''}`;
    }

    function ensureAccountModalsMounted() {
        if ($('account-profile-modal')) return;
        const courseOptionsHtml = getAllCourses()
            .map(c => `<option value="${escHtml(c.id)}">${escHtml(c.title)}</option>`)
            .join('');

        const wrapper = document.createElement('div');
        wrapper.id = 'quiz-auth-modals-root';
        wrapper.innerHTML = `
            <div class="modal-overlay" id="account-profile-modal">
                <div class="modal-content modal-account">
                    <div class="history-modal-header">
                        <h3>Thông tin cá nhân &amp; Học tập</h3>
                        <button type="button" class="btn-exit-quiz" onclick="QuizAuth.closeAccountModal('account-profile-modal')">Đóng</button>
                    </div>

                    <div class="profile-hero-box">
                        <div class="avatar-circle avatar-circle-xl" id="prof-modal-initials">SV</div>
                        <div class="profile-hero-info">
                            <div class="profile-hero-name" id="prof-modal-name">Học viên</div>
                            <div class="profile-hero-sub">
                                <span id="prof-modal-username">@username</span>
                                <span>•</span>
                                <span id="prof-modal-role">Sinh viên HNUE</span>
                            </div>
                            <div class="profile-hero-expiry" id="prof-modal-expiry"></div>
                        </div>
                    </div>

                    <div class="profile-stats-grid">
                        <div class="history-stat-card">
                            <div class="history-stat-label">Tổng số bài đã làm</div>
                            <div class="history-stat-val" id="prof-stat-count">0 bài</div>
                        </div>
                        <div class="history-stat-card">
                            <div class="history-stat-label">Điểm trung bình</div>
                            <div class="history-stat-val" id="prof-stat-avg">0.00 / 10</div>
                        </div>
                        <div class="history-stat-card">
                            <div class="history-stat-label">Điểm cao nhất</div>
                            <div class="history-stat-val" id="prof-stat-best">0.00 / 10</div>
                        </div>
                        <div class="history-stat-card">
                            <div class="history-stat-label">Học phần đã luyện</div>
                            <div class="history-stat-val" id="prof-stat-courses">0 / ${getAllCourses().length} môn</div>
                        </div>
                    </div>

                    <div class="account-form-section">
                        <div class="account-form-title">Cập nhật thông tin hiển thị</div>
                        <div class="form-group">
                            <label for="prof-input-displayname">Họ và tên hiển thị</label>
                            <input type="text" id="prof-input-displayname" placeholder="Nhập họ và tên của bạn..." onkeydown="if(event.key==='Enter')QuizAuth.submitProfileUpdate()">
                        </div>
                        <div id="prof-msg-error" class="error-msg"></div>
                        <div id="prof-msg-success" class="success-msg"></div>
                        <div class="account-modal-actions">
                            <button type="button" class="btn-modal-primary" id="btn-save-profile" onclick="QuizAuth.submitProfileUpdate()">Lưu thay đổi</button>
                            <button type="button" class="btn-modal-secondary" onclick="QuizAuth.switchToPasswordModal()">Đổi mật khẩu</button>
                        </div>
                    </div>
                </div>
            </div>

            <div class="modal-overlay" id="account-password-modal">
                <div class="modal-content modal-account">
                    <div class="history-modal-header">
                        <h3>Đổi mật khẩu tài khoản</h3>
                        <button type="button" class="btn-exit-quiz" onclick="QuizAuth.closeAccountModal('account-password-modal')">Đóng</button>
                    </div>

                    <p class="account-modal-subtitle">
                        Mật khẩu mới sẽ được áp dụng ngay lập tức và đồng bộ trên hệ thống cho tài khoản <strong id="pwd-modal-username">@user</strong>.
                    </p>

                    <div class="account-form-section">
                        <div class="form-group">
                            <label for="pwd-current">Mật khẩu hiện tại</label>
                            <input type="password" id="pwd-current" placeholder="Nhập mật khẩu đang sử dụng...">
                        </div>
                        <div class="form-group">
                            <label for="pwd-new">Mật khẩu mới</label>
                            <input type="password" id="pwd-new" placeholder="Ít nhất 6 ký tự...">
                        </div>
                        <div class="form-group">
                            <label for="pwd-confirm">Xác nhận mật khẩu mới</label>
                            <input type="password" id="pwd-confirm" placeholder="Nhập lại mật khẩu mới...">
                        </div>
                        <div id="pwd-msg-error" class="error-msg"></div>
                        <div id="pwd-msg-success" class="success-msg"></div>
                        <div class="account-modal-actions">
                            <button type="button" class="btn-modal-primary" id="btn-save-password" onclick="QuizAuth.submitPasswordChange()">Cập nhật mật khẩu mới</button>
                            <button type="button" class="btn-modal-secondary" onclick="QuizAuth.closeAccountModal('account-password-modal')">Hủy bỏ</button>
                        </div>
                    </div>
                </div>
            </div>

            <div class="modal-overlay" id="account-history-modal">
                <div class="modal-content modal-history">
                    <div class="history-modal-header">
                        <h3 id="history-modal-title">Lịch sử làm bài cá nhân</h3>
                        <button type="button" class="btn-exit-quiz" onclick="QuizAuth.closeAccountModal('account-history-modal')">Đóng</button>
                    </div>

                    <div class="history-stats-grid">
                        <div class="history-stat-card">
                            <div class="history-stat-label">Tổng số lượt làm bài</div>
                            <div class="history-stat-val" id="hist-stat-count">0 bài</div>
                        </div>
                        <div class="history-stat-card">
                            <div class="history-stat-label">Điểm trung bình</div>
                            <div class="history-stat-val" id="hist-stat-avg">0.00 / 10</div>
                        </div>
                        <div class="history-stat-card">
                            <div class="history-stat-label">Điểm cao nhất</div>
                            <div class="history-stat-val" id="hist-stat-best">0.00 / 10</div>
                        </div>
                    </div>

                    <div class="history-filter-bar">
                        <div class="filter-group">
                            <span class="filter-label">Học phần:</span>
                            <select id="history-course-filter" class="filter-select" onchange="QuizAuth.renderHistoryModalList()">
                                <option value="all">Tất cả học phần</option>
                                ${courseOptionsHtml}
                            </select>
                        </div>
                        <div class="filter-group">
                            <span class="filter-label">Chế độ:</span>
                            <select id="history-mode-filter" class="filter-select" onchange="QuizAuth.renderHistoryModalList()">
                                <option value="all">Tất cả chế độ</option>
                                <option value="test">Thi thử</option>
                                <option value="practice">Luyện tập</option>
                            </select>
                        </div>
                    </div>

                    <div class="history-list" id="history-list"></div>
                </div>
            </div>

            <div class="modal-overlay" id="account-admin-modal">
                <div class="modal-content modal-admin">
                    <div class="history-modal-header">
                        <div>
                            <h3 id="admin-modal-title">Quản trị &amp; Thống kê hoạt động người dùng</h3>
                            <p class="admin-modal-subtitle" id="admin-sync-status">Đang đồng bộ dữ liệu toàn hệ thống...</p>
                        </div>
                        <div class="admin-header-actions">
                            <button type="button" class="btn-modal-secondary btn-admin-refresh" id="btn-admin-refresh" onclick="QuizAuth.refreshAdminData()">Làm mới dữ liệu</button>
                            <button type="button" class="btn-exit-quiz" onclick="QuizAuth.closeAccountModal('account-admin-modal')">Đóng</button>
                        </div>
                    </div>

                    <div class="admin-kpi-grid">
                        <div class="history-stat-card">
                            <div class="history-stat-label">Tổng số tài khoản</div>
                            <div class="history-stat-val" id="admin-kpi-users">0</div>
                        </div>
                        <div class="history-stat-card">
                            <div class="history-stat-label">Tài khoản đã làm bài</div>
                            <div class="history-stat-val" id="admin-kpi-active-users">0</div>
                        </div>
                        <div class="history-stat-card">
                            <div class="history-stat-label">Tổng lượt nộp bài</div>
                            <div class="history-stat-val" id="admin-kpi-attempts">0</div>
                        </div>
                        <div class="history-stat-card">
                            <div class="history-stat-label">Điểm TB toàn hệ thống</div>
                            <div class="history-stat-val" id="admin-kpi-avg-score">0.00 / 10</div>
                        </div>
                    </div>

                    <div class="admin-tabs">
                        <button type="button" class="admin-tab-btn active" id="admin-tab-btn-users" onclick="QuizAuth.switchAdminTab('users')">Thống kê theo tài khoản</button>
                        <button type="button" class="admin-tab-btn" id="admin-tab-btn-attempts" onclick="QuizAuth.switchAdminTab('attempts')">Nhật ký bài làm toàn web</button>
                        <button type="button" class="admin-tab-btn" id="admin-tab-btn-create" onclick="QuizAuth.switchAdminTab('create')">Cấp tài khoản mới</button>
                        <button type="button" class="admin-tab-btn" id="admin-tab-btn-reports" onclick="QuizAuth.switchAdminTab('reports')">Báo lỗi câu hỏi <span class="admin-report-badge" id="admin-report-open-count" style="display:none;">0</span></button>
                    </div>

                    <div id="admin-panel-users" class="admin-tab-panel">
                        <div class="history-filter-bar admin-filter-bar">
                            <div class="filter-group" style="flex: 1; min-width: 200px;">
                                <span class="filter-label">Tìm kiếm:</span>
                                <input type="text" id="admin-user-search" class="filter-select admin-search-input" placeholder="Nhập tên hoặc @username..." oninput="QuizAuth.renderAdminUsersList()">
                            </div>
                            <div class="filter-group">
                                <span class="filter-label">Trạng thái:</span>
                                <select id="admin-user-filter" class="filter-select" onchange="QuizAuth.renderAdminUsersList()">
                                    <option value="all">Tất cả tài khoản</option>
                                    <option value="active">Đã làm bài (&gt; 0 bài)</option>
                                    <option value="inactive">Chưa làm bài (0 bài)</option>
                                    <option value="expired">Đã hết hạn</option>
                                    <option value="disabled">Đang bị khóa</option>
                                </select>
                            </div>
                            <div class="filter-group">
                                <span class="filter-label">Sắp xếp:</span>
                                <select id="admin-user-sort" class="filter-select" onchange="QuizAuth.renderAdminUsersList()">
                                    <option value="recent">Hoạt động gần nhất</option>
                                    <option value="attempts">Số bài làm nhiều nhất</option>
                                    <option value="avg">Điểm trung bình cao nhất</option>
                                    <option value="best">Điểm cao nhất</option>
                                </select>
                            </div>
                        </div>
                        <div class="history-list admin-list" id="admin-users-list"></div>
                    </div>

                    <div id="admin-panel-attempts" class="admin-tab-panel" style="display: none;">
                        <div class="history-filter-bar admin-filter-bar">
                            <div class="filter-group">
                                <span class="filter-label">Tài khoản:</span>
                                <select id="admin-attempt-user-filter" class="filter-select" onchange="QuizAuth.renderAdminAttemptsList()">
                                    <option value="all">Tất cả người dùng</option>
                                </select>
                            </div>
                            <div class="filter-group">
                                <span class="filter-label">Học phần:</span>
                                <select id="admin-attempt-course-filter" class="filter-select" onchange="QuizAuth.renderAdminAttemptsList()">
                                    <option value="all">Tất cả học phần</option>
                                    ${courseOptionsHtml}
                                </select>
                            </div>
                            <div class="filter-group">
                                <span class="filter-label">Chế độ:</span>
                                <select id="admin-attempt-mode-filter" class="filter-select" onchange="QuizAuth.renderAdminAttemptsList()">
                                    <option value="all">Tất cả chế độ</option>
                                    <option value="test">Thi thử</option>
                                    <option value="practice">Luyện tập</option>
                                </select>
                            </div>
                        </div>
                        <div class="history-list admin-list" id="admin-attempts-list"></div>
                    </div>

                    <div id="admin-panel-create" class="admin-tab-panel" style="display: none;">
                        <div class="account-form-section admin-create-card">
                            <div class="account-form-title">Tạo và cấp tài khoản học viên mới</div>
                            <p class="account-modal-subtitle">
                                Tài khoản được cấp sẽ có quyền sử dụng tương đương mọi tài khoản học viên khác (ôn tập, thi thử, lưu lịch sử bài làm, cập nhật tên hiển thị và đổi mật khẩu).
                            </p>
                            <div class="form-row-2">
                                <div class="form-group">
                                    <label for="admin-new-fullname">Họ và tên hiển thị</label>
                                    <input type="text" id="admin-new-fullname" placeholder="Ví dụ: Nguyễn Văn A">
                                </div>
                                <div class="form-group">
                                    <label for="admin-new-username">Tên tài khoản đăng nhập</label>
                                    <input type="text" id="admin-new-username" placeholder="3-24 ký tự thường, số hoặc _">
                                </div>
                            </div>
                            <div class="form-row-2">
                                <div class="form-group">
                                    <label for="admin-new-password">Mật khẩu cấp ban đầu</label>
                                    <div class="admin-pwd-row">
                                        <input type="text" id="admin-new-password" placeholder="Nhập mật khẩu ít nhất 6 ký tự...">
                                        <button type="button" class="btn-modal-secondary" onclick="QuizAuth.generateRandomPassword()">Tạo ngẫu nhiên</button>
                                    </div>
                                </div>
                                <div class="form-group">
                                    <label for="admin-new-expiry">Thời hạn sử dụng</label>
                                    <select id="admin-new-expiry" class="filter-select" style="width:100%; height:44px;">
                                        <option value="unlimited">Không giới hạn</option>
                                        <option value="1">1 tháng</option>
                                        <option value="2">2 tháng</option>
                                        <option value="3">3 tháng</option>
                                        <option value="6">6 tháng</option>
                                        <option value="12">12 tháng (1 năm)</option>
                                    </select>
                                </div>
                            </div>
                            <div id="admin-create-error" class="error-msg"></div>
                            <div id="admin-create-success" class="admin-created-box" style="display: none;"></div>
                            <div class="account-modal-actions">
                                <button type="button" class="btn-modal-primary" id="btn-admin-create-user" onclick="QuizAuth.submitAdminCreateUser()">Tạo &amp; cấp tài khoản</button>
                            </div>
                        </div>
                    </div>

                    <div id="admin-panel-reports" class="admin-tab-panel" style="display: none;">
                        <div class="history-filter-bar admin-filter-bar">
                            <div class="filter-group">
                                <span class="filter-label">Trạng thái:</span>
                                <select id="admin-report-status-filter" class="filter-select" onchange="QuizAuth.renderAdminReportsList()">
                                    <option value="open">Chưa xử lý</option>
                                    <option value="all">Tất cả báo lỗi</option>
                                    <option value="resolved">Đã xử lý</option>
                                </select>
                            </div>
                            <div class="filter-group">
                                <span class="filter-label">Học phần:</span>
                                <select id="admin-report-course-filter" class="filter-select" onchange="QuizAuth.renderAdminReportsList()">
                                    <option value="all">Tất cả học phần</option>
                                    ${courseOptionsHtml}
                                </select>
                            </div>
                        </div>
                        <div class="history-list admin-list" id="admin-reports-list"></div>
                    </div>
                </div>
            </div>

            <div class="modal-overlay" id="account-expiry-modal">
                <div class="modal-content modal-account" style="max-width: 440px;">
                    <div class="history-modal-header">
                        <h3>Cài đặt thời hạn sử dụng</h3>
                        <button type="button" class="btn-exit-quiz" onclick="QuizAuth.closeAccountModal('account-expiry-modal')">Đóng</button>
                    </div>
                    <p class="account-modal-subtitle">
                        Tài khoản: <strong id="exp-modal-username">@user</strong> • Hạn hiện tại: <strong id="exp-modal-current">Không giới hạn</strong>
                    </p>
                    <div class="account-form-section">
                        <div class="form-group">
                            <label for="exp-modal-months">Chọn thời hạn mới</label>
                            <select id="exp-modal-months" class="filter-select" style="width:100%; height:42px;">
                                <option value="unlimited">Không giới hạn</option>
                                <option value="1">1 tháng</option>
                                <option value="2">2 tháng</option>
                                <option value="3">3 tháng</option>
                                <option value="6">6 tháng</option>
                                <option value="12">12 tháng (1 năm)</option>
                            </select>
                        </div>
                        <div class="form-group" id="exp-modal-mode-group">
                            <label for="exp-modal-mode">Cách tính thời hạn</label>
                            <select id="exp-modal-mode" class="filter-select" style="width:100%; height:42px;">
                                <option value="from_now">Tính từ hôm nay</option>
                                <option value="extend">Cộng thêm vào hạn hiện tại (nếu còn hạn)</option>
                            </select>
                        </div>
                        <div class="account-modal-actions">
                            <button type="button" class="btn-modal-primary" id="btn-save-expiry" onclick="QuizAuth.submitAdminExpiryUpdate()">Lưu thời hạn</button>
                            <button type="button" class="btn-modal-secondary" onclick="QuizAuth.closeAccountModal('account-expiry-modal')">Hủy</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(wrapper);
    }

    function mountNavbar(targetSelectorOrEl, options) {
        const opts = options || {};
        currentPageId = opts.activePageId || 'home';
        const container = typeof targetSelectorOrEl === 'string'
            ? document.querySelector(targetSelectorOrEl)
            : targetSelectorOrEl;
        if (container) {
            container.innerHTML = buildNavbarHtml(currentPageId);
        }
        ensureAccountModalsMounted();
    }

    function refreshNavbarUserUI() {
        const user = getCurrentUser();
        if (!user) return;
        const initials = getInitials(user.displayName);
        setTxt('nav-user-initials', initials);
        setTxt('nav-user-name', user.displayName);
        setTxt('nav-user-role', user.role || 'Sinh viên HNUE');
        setTxt('drop-user-initials', initials);
        setTxt('drop-user-name', user.displayName);
        setTxt('drop-user-username', '@' + user.username);
        setTxt('prof-modal-initials', initials);
        setTxt('prof-modal-name', user.displayName);
        setTxt('prof-modal-username', '@' + user.username);
        setTxt('prof-modal-role', user.role || 'Sinh viên HNUE');
        setTxt('welcome-user-name', user.displayName);
    }

    function refreshNavbarHistoryCount() {
        const stats = getUserStats();
        setTxt('nav-history-count', String(stats.count));
        setTxt('drop-stat-count', String(stats.count));
        setTxt('drop-stat-avg', stats.avg);
        setTxt('drop-stat-best', stats.best);
        setTxt('hero-stat-count', `${stats.count} bài`);
        setTxt('hero-stat-avg', `${stats.avg} / 10`);
        setTxt('hero-stat-best', `${stats.best} / 10`);
        if (currentPageId && currentPageId !== 'home') {
            const cList = getHistory(currentPageId);
            setTxt('btn-course-history', `Lịch sử môn này (${cList.length})`);
        }
    }

    function toggleUserDropdown(e) {
        if (e) e.stopPropagation();
        const drop = $('user-dropdown');
        const btn = $('user-avatar-btn');
        if (!drop) return;
        const isOpen = drop.classList.toggle('open');
        if (btn) btn.classList.toggle('active', isOpen);
        if (isOpen) {
            refreshNavbarUserUI();
            refreshNavbarHistoryCount();
        }
    }

    function closeUserDropdown() {
        const drop = $('user-dropdown');
        const btn = $('user-avatar-btn');
        if (drop) drop.classList.remove('open');
        if (btn) btn.classList.remove('active');
    }

    function openHistoryModal(defaultCourseId) {
        closeUserDropdown();
        ensureAccountModalsMounted();
        const courseSelect = $('history-course-filter');
        const modeSelect = $('history-mode-filter');
        if (courseSelect) {
            courseSelect.value = defaultCourseId || (currentPageId !== 'home' ? currentPageId : 'all');
        }
        if (modeSelect) modeSelect.value = 'all';
        renderHistoryModalList();
        $('account-history-modal').style.display = 'flex';
    }

    function renderHistoryModalList() {
        const courseVal = ($('history-course-filter') && $('history-course-filter').value) || 'all';
        const modeVal = ($('history-mode-filter') && $('history-mode-filter').value) || 'all';
        let list = getHistory(courseVal);
        if (modeVal !== 'all') {
            list = list.filter(item => item.mode === modeVal);
        }

        const st = calcStats(list);
        setTxt('hist-stat-count', `${st.count} bài`);
        setTxt('hist-stat-avg', `${st.avg} / 10`);
        setTxt('hist-stat-best', `${st.best} / 10`);

        const container = $('history-list');
        if (!container) return;
        if (st.count === 0) {
            container.innerHTML = '<div class="empty-state" style="padding: 32px 16px;">Chưa có lịch sử làm bài nào cho bộ lọc này.</div>';
            return;
        }

        container.innerHTML = list.map(item => {
            const modeLabel = item.mode === 'test' ? 'Thi thử' : 'Luyện tập';
            const canReview = Array.isArray(item.records) && item.records.length > 0 && item.courseId;
            return `
                <div class="history-item">
                    <div class="history-item-main">
                        <div class="history-item-title">${escHtml(item.title)}</div>
                        <div class="history-item-sub">
                            <span>Học phần: <strong>${escHtml(item.courseTitle || item.courseId)}</strong></span>
                            <span>Chế độ: ${modeLabel}</span>
                            <span>Đúng: ${item.correct}/${item.total} câu</span>
                            <span>Thời gian: ${escHtml(item.timeSpent)}</span>
                            <span>Nộp lúc: ${formatDateTime(item.createdAt)}</span>
                        </div>
                    </div>
                    <div class="history-item-right">
                        <span class="history-score-badge">${escHtml(item.score)} / 10</span>
                        ${canReview ? `<button type="button" class="btn-history-review" onclick="QuizAuth.handleReviewAttempt('${escHtml(item.courseId)}', '${escHtml(item.id)}')">Xem lại chi tiết</button>` : ''}
                        <button type="button" class="btn-history-del" onclick="QuizAuth.handleRemoveAttempt('${escHtml(item.id)}')">Xóa</button>
                    </div>
                </div>
            `;
        }).join('');
    }

    function handleReviewAttempt(courseId, attemptId) {
        if (!isValidCourseId(courseId)) return;
        closeAccountModal('account-history-modal');
        if (currentPageId === courseId && window.Quiz && typeof window.Quiz.reviewAttempt === 'function') {
            window.Quiz.reviewAttempt(attemptId);
        } else {
            window.location.href = `${courseId}.html?review=${encodeURIComponent(attemptId)}`;
        }
    }

    async function handleRemoveAttempt(attemptId) {
        if (!confirm('Bạn có chắc chắn muốn xóa kết quả bài làm này khỏi lịch sử?')) return;
        await deleteAttempt(attemptId);
        renderHistoryModalList();
    }

    function openProfileModal() {
        closeUserDropdown();
        ensureAccountModalsMounted();
        const user = getCurrentUser();
        if (!user) return;
        const stats = getUserStats();
        refreshNavbarUserUI();

        setTxt('prof-stat-count', `${stats.count} bài`);
        setTxt('prof-stat-avg', `${stats.avg} / 10`);
        setTxt('prof-stat-best', `${stats.best} / 10`);
        setTxt('prof-stat-courses', `${stats.coursesPracticed} / ${getAllCourses().length} môn`);
        const expInfo = formatExpiryInfo(user.accountExpiresAt || '');
        setTxt('prof-modal-expiry', isAdmin(user) ? 'Quản trị viên • Không giới hạn' : `Hiệu lực tài khoản: ${expInfo.label}`);

        $('prof-input-displayname').value = user.displayName || '';
        $('prof-msg-error').style.display = 'none';
        $('prof-msg-success').style.display = 'none';
        $('account-profile-modal').style.display = 'flex';
    }

    function openPasswordModal() {
        closeUserDropdown();
        ensureAccountModalsMounted();
        const user = getCurrentUser();
        if (!user) return;
        setTxt('pwd-modal-username', '@' + user.username);
        $('pwd-current').value = '';
        $('pwd-new').value = '';
        $('pwd-confirm').value = '';
        $('pwd-msg-error').style.display = 'none';
        $('pwd-msg-success').style.display = 'none';
        $('account-password-modal').style.display = 'flex';
    }

    function switchToPasswordModal() {
        closeAccountModal('account-profile-modal');
        openPasswordModal();
    }

    function closeAccountModal(id) {
        const el = $(id);
        if (el) el.style.display = 'none';
    }

    async function submitProfileUpdate() {
        const errEl = $('prof-msg-error');
        const sucEl = $('prof-msg-success');
        const btn = $('btn-save-profile');
        errEl.style.display = 'none';
        sucEl.style.display = 'none';

        btn.disabled = true;
        btn.textContent = 'Đang lưu...';
        const res = await updateProfile($('prof-input-displayname').value);
        btn.disabled = false;
        btn.textContent = 'Lưu thay đổi';

        const target = res.ok ? sucEl : errEl;
        target.textContent = res.message;
        target.style.display = 'block';
    }

    async function submitPasswordChange() {
        const errEl = $('pwd-msg-error');
        const sucEl = $('pwd-msg-success');
        const btn = $('btn-save-password');
        errEl.style.display = 'none';
        sucEl.style.display = 'none';

        btn.disabled = true;
        btn.textContent = 'Đang cập nhật...';
        const res = await changePassword($('pwd-current').value, $('pwd-new').value, $('pwd-confirm').value);
        btn.disabled = false;
        btn.textContent = 'Cập nhật mật khẩu mới';

        if (res.ok) {
            sucEl.textContent = res.message;
            sucEl.style.display = 'block';
            $('pwd-current').value = '';
            $('pwd-new').value = '';
            $('pwd-confirm').value = '';
        } else {
            errEl.textContent = res.message;
            errEl.style.display = 'block';
        }
    }

    // ---------- Admin Activity & Statistics Dashboard ----------
    let adminCache = {
        users: [],
        allAttempts: [],
        attemptMap: {}
    };

    async function fetchAdminSystemData() {
        const usersMap = {};
        const historiesMap = {};

        // 1. Seed with local users & histories as fallback
        const localUsers = getLocalCustomUsers();
        Object.keys(localUsers).forEach(u => {
            usersMap[u] = localUsers[u];
            const h = getLocalHistory(u);
            if (Array.isArray(h) && h.length > 0) {
                historiesMap[u] = h;
            }
        });

        // 2. Fetch full cloud database snapshot if Firebase is configured
        const reportsList = [];
        const cfg = window.CLOUD_CONFIG || {};
        const fbBase = (cfg.firebaseDatabaseURL || '').trim().replace(/\/+$/, '');
        if (fbBase) {
            try {
                const res = await fetch(`${fbBase}/.json`);
                if (res.ok) {
                    const data = await res.json();
                    if (data && typeof data === 'object') {
                        Object.keys(data).forEach(key => {
                            if (key.startsWith('user_') && data[key] && typeof data[key] === 'object') {
                                const u = normalizeUser(key.slice(5));
                                usersMap[u] = { ...(usersMap[u] || {}), ...data[key], username: u };
                            } else if (key.startsWith('history_') && Array.isArray(data[key])) {
                                const u = normalizeUser(key.slice(8));
                                const existing = historiesMap[u] || [];
                                historiesMap[u] = mergeHistories(existing, data[key]);
                            }
                        });
                        if (data.reports && typeof data.reports === 'object') {
                            Object.values(data.reports).forEach(rep => {
                                if (rep && rep.id && rep.note) reportsList.push(rep);
                            });
                        }
                    }
                }
            } catch (e) {}
        }
        reportsList.sort((a, b) => {
            if ((a.status === 'open') !== (b.status === 'open')) return a.status === 'open' ? -1 : 1;
            return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
        });

        // 3. Ensure every user who has history also appears in usersMap
        Object.keys(historiesMap).forEach(u => {
            if (!usersMap[u]) {
                usersMap[u] = {
                    username: u,
                    displayName: u,
                    role: u === 'admin' ? 'Quản trị viên' : 'Sinh viên HNUE',
                    createdAt: ''
                };
            }
        });

        const allCourses = getAllCourses();
        const courseTitleMap = {};
        allCourses.forEach(c => { courseTitleMap[c.id] = c.title; });

        const usersList = [];
        const allAttempts = [];
        const attemptMap = {};

        Object.keys(usersMap).forEach(u => {
            const uObj = usersMap[u];
            const attempts = (historiesMap[u] || []).filter(Boolean);
            const st = calcStats(attempts);

            const courseBreakdown = {};
            let latestAttemptAt = '';
            attempts.forEach(att => {
                const cTitle = att.courseTitle || courseTitleMap[att.courseId] || att.courseId || 'Khác';
                courseBreakdown[cTitle] = (courseBreakdown[cTitle] || 0) + 1;
                if (att.createdAt && (!latestAttemptAt || new Date(att.createdAt) > new Date(latestAttemptAt))) {
                    latestAttemptAt = att.createdAt;
                }
                const enriched = {
                    ...att,
                    username: u,
                    userDisplayName: uObj.displayName || u,
                    userRole: u === 'admin' ? 'Quản trị viên' : (uObj.role || 'Sinh viên HNUE')
                };
                allAttempts.push(enriched);
                if (enriched.id) {
                    attemptMap[enriched.id] = enriched;
                }
            });

            const timestamps = [uObj.lastActiveAt, latestAttemptAt, uObj.updatedAt, uObj.createdAt]
                .filter(Boolean)
                .map(t => new Date(t).getTime())
                .filter(t => !isNaN(t));
            const lastActiveMs = timestamps.length > 0 ? Math.max(...timestamps) : 0;

            const hasActiveSession = typeof uObj.activeSessionId === 'string' && uObj.activeSessionId.startsWith('s_');
            usersList.push({
                username: u,
                displayName: uObj.displayName || u,
                role: u === 'admin' ? 'Quản trị viên' : (uObj.role || 'Sinh viên HNUE'),
                disabled: uObj.disabled === true,
                expiresAt: uObj.expiresAt || '',
                expired: u !== 'admin' && isAccountExpired(uObj),
                hasActiveSession,
                activeSessionDevice: hasActiveSession ? (uObj.activeSessionDevice || 'Thiết bị web') : '',
                activeSessionAt: hasActiveSession ? (uObj.activeSessionAt || '') : '',
                createdAt: uObj.createdAt || '',
                lastActiveAt: lastActiveMs > 0 ? new Date(lastActiveMs).toISOString() : '',
                lastActiveMs,
                count: st.count,
                avg: st.avg,
                avgNum: Number(st.avg) || 0,
                best: st.best,
                bestNum: Number(st.best) || 0,
                coursesPracticed: st.coursesPracticed,
                courseBreakdown
            });
        });

        allAttempts.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

        adminCache = {
            users: usersList,
            allAttempts,
            attemptMap,
            reports: reportsList
        };
        return adminCache;
    }

    async function openAdminModal() {
        if (!(await verifyAdminLive())) return;
        closeUserDropdown();
        ensureAccountModalsMounted();
        $('account-admin-modal').style.display = 'flex';
        await refreshAdminData();
    }

    async function refreshAdminData() {
        const statusEl = $('admin-sync-status');
        const refreshBtn = $('btn-admin-refresh');
        if (statusEl) statusEl.textContent = 'Đang tải dữ liệu hoạt động từ hệ thống đám mây...';
        if (refreshBtn) {
            refreshBtn.disabled = true;
            refreshBtn.textContent = 'Đang đồng bộ...';
        }

        const data = await fetchAdminSystemData();
        const totalUsers = data.users.length;
        const activeUsers = data.users.filter(u => u.count > 0).length;
        const totalAttempts = data.allAttempts.length;
        const sysStats = calcStats(data.allAttempts);

        setTxt('admin-kpi-users', `${totalUsers} tài khoản`);
        setTxt('admin-kpi-active-users', `${activeUsers} / ${totalUsers}`);
        setTxt('admin-kpi-attempts', `${totalAttempts} lượt`);
        setTxt('admin-kpi-avg-score', `${sysStats.avg} / 10`);

        // Populate user filter dropdown in Attempts tab
        const userSelect = $('admin-attempt-user-filter');
        if (userSelect) {
            const prevVal = userSelect.value || 'all';
            const sortedForDropdown = [...data.users].sort((a, b) => b.count - a.count || a.username.localeCompare(b.username));
            userSelect.innerHTML = `<option value="all">Tất cả người dùng (${totalUsers})</option>` +
                sortedForDropdown.map(u => `<option value="${escHtml(u.username)}">${escHtml(u.displayName)} (@${escHtml(u.username)}) - ${u.count} bài</option>`).join('');
            if (sortedForDropdown.some(u => u.username === prevVal)) {
                userSelect.value = prevVal;
            }
        }

        renderAdminUsersList();
        renderAdminAttemptsList();
        renderAdminReportsList();

        const openRepCount = (data.reports || []).filter(r => r.status === 'open').length;
        const repBadge = $('admin-report-open-count');
        if (repBadge) {
            repBadge.textContent = String(openRepCount);
            repBadge.style.display = openRepCount > 0 ? 'inline-block' : 'none';
        }

        if (statusEl) {
            statusEl.textContent = `Cập nhật lúc ${formatDateTime(new Date().toISOString())} • Đã đồng bộ ${totalUsers} tài khoản, ${totalAttempts} bài làm và ${openRepCount} báo lỗi mới`;
        }
        if (refreshBtn) {
            refreshBtn.disabled = false;
            refreshBtn.textContent = 'Làm mới dữ liệu';
        }
    }

    function switchAdminTab(tab) {
        const tabs = ['users', 'attempts', 'create', 'reports'];
        tabs.forEach(t => {
            const isActive = tab === t;
            const btn = $('admin-tab-btn-' + t);
            const panel = $('admin-panel-' + t);
            if (btn) btn.classList.toggle('active', isActive);
            if (panel) panel.style.display = isActive ? 'block' : 'none';
        });
    }

    let lastCreatedCredText = '';

    function generateSecurePassword(len) {
        const length = len || 8;
        const chars = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789';
        const wc = getWebCrypto();
        let pwd = '';
        if (wc) {
            const bytes = new Uint8Array(length);
            wc.getRandomValues(bytes);
            for (let i = 0; i < length; i++) {
                pwd += chars.charAt(bytes[i] % chars.length);
            }
        } else {
            for (let i = 0; i < length; i++) {
                pwd += chars.charAt(Math.floor(Math.random() * chars.length));
            }
        }
        return pwd;
    }

    function generateRandomPassword() {
        const input = $('admin-new-password');
        if (input) input.value = generateSecurePassword(8);
    }

    async function submitAdminCreateUser() {
        const errEl = $('admin-create-error');
        const sucEl = $('admin-create-success');
        const btn = $('btn-admin-create-user');
        if (errEl) errEl.style.display = 'none';
        if (sucEl) sucEl.style.display = 'none';

        const fullName = ($('admin-new-fullname') && $('admin-new-fullname').value) || '';
        const username = ($('admin-new-username') && $('admin-new-username').value) || '';
        const password = ($('admin-new-password') && $('admin-new-password').value) || '';
        const expiryMonths = ($('admin-new-expiry') && $('admin-new-expiry').value) || 'unlimited';

        if (btn) {
            btn.disabled = true;
            btn.textContent = 'Đang tạo tài khoản...';
        }
        const res = await adminCreateAccount(fullName, username, password, expiryMonths);
        if (btn) {
            btn.disabled = false;
            btn.textContent = 'Tạo & cấp tài khoản';
        }

        if (!res.ok) {
            if (errEl) {
                errEl.textContent = res.message;
                errEl.style.display = 'block';
            }
            return;
        }

        const expInfo = formatExpiryInfo(res.user.expiresAt);
        lastCreatedCredText = `Họ tên: ${res.user.displayName}\nTài khoản: ${res.user.username}\nMật khẩu: ${res.plainPassword}\nThời hạn: ${expInfo.label}`;
        if ($('admin-new-fullname')) $('admin-new-fullname').value = '';
        if ($('admin-new-username')) $('admin-new-username').value = '';
        if ($('admin-new-password')) $('admin-new-password').value = '';

        if (sucEl) {
            sucEl.innerHTML = `
                <div class="admin-created-info">
                    <strong>Đã cấp tài khoản thành công!</strong>
                    <div>Họ tên: <span>${escHtml(res.user.displayName)}</span> • Tài khoản: <code>${escHtml(res.user.username)}</code> • Mật khẩu: <code>${escHtml(res.plainPassword)}</code> • Hạn: <strong>${escHtml(expInfo.label)}</strong></div>
                </div>
                <button type="button" class="btn-modal-secondary btn-copy-cred" id="btn-copy-cred" onclick="QuizAuth.copyCreatedCredentials()">Sao chép</button>
            `;
            sucEl.style.display = 'flex';
        }
        await refreshAdminData();
    }

    let expiryTargetUsername = '';

    function openAdminExpiryModal(username) {
        const u = (adminCache.users || []).find(x => x.username === username);
        if (!u) return;
        expiryTargetUsername = username;
        const expInfo = formatExpiryInfo(u.expiresAt);
        setTxt('exp-modal-username', '@' + u.username + ' (' + u.displayName + ')');
        setTxt('exp-modal-current', expInfo.label);
        if ($('exp-modal-months')) $('exp-modal-months').value = u.expiresAt ? '1' : 'unlimited';
        if ($('exp-modal-mode')) $('exp-modal-mode').value = 'from_now';
        $('account-expiry-modal').style.display = 'flex';
    }

    async function submitAdminExpiryUpdate() {
        if (!expiryTargetUsername) return;
        const monthsVal = ($('exp-modal-months') && $('exp-modal-months').value) || 'unlimited';
        const modeVal = ($('exp-modal-mode') && $('exp-modal-mode').value) || 'from_now';
        const btn = $('btn-save-expiry');
        if (btn) { btn.disabled = true; btn.textContent = 'Đang lưu...'; }
        await adminUpdateUserExpiry(expiryTargetUsername, monthsVal, modeVal);
        if (btn) { btn.disabled = false; btn.textContent = 'Lưu thời hạn'; }
        closeAccountModal('account-expiry-modal');
    }

    function renderAdminReportsList() {
        const container = $('admin-reports-list');
        if (!container) return;
        const statusVal = ($('admin-report-status-filter') && $('admin-report-status-filter').value) || 'open';
        const courseVal = ($('admin-report-course-filter') && $('admin-report-course-filter').value) || 'all';
        let list = [...(adminCache.reports || [])];
        if (statusVal !== 'all') list = list.filter(r => r.status === statusVal);
        if (courseVal !== 'all') list = list.filter(r => r.courseId === courseVal);

        if (list.length === 0) {
            container.innerHTML = '<div class="empty-state" style="padding: 32px 16px;">Chưa có báo lỗi câu hỏi nào khớp với bộ lọc hiện tại.</div>';
            return;
        }

        container.innerHTML = list.map(r => {
            const isResolved = r.status === 'resolved';
            return `
                <div class="history-item">
                    <div class="history-item-main">
                        <div class="admin-user-header">
                            <span class="admin-role-badge ${isResolved ? 'is-expiry-ok' : 'is-disabled'}">${isResolved ? 'Đã xử lý' : 'Chờ kiểm tra'}</span>
                            <span class="admin-username-badge">${escHtml(r.courseTitle || r.courseId)}</span>
                            <span class="history-item-title">Câu #${r.questionId || (r.questionIndex + 1)} (idx ${r.questionIndex})</span>
                            ${r.reasonTag ? `<span class="admin-role-badge">${escHtml(r.reasonTag)}</span>` : ''}
                        </div>
                        <div class="report-preview-q">${escHtml(r.questionPreview || '')}</div>
                        <div class="report-note-box"><strong>Góp ý:</strong> ${escHtml(r.note)}</div>
                        <div class="history-item-sub" style="margin-top:6px;">
                            <span>Người gửi: <strong>@${escHtml(r.reporter || 'guest')}</strong></span>
                            ${r.topicTitle ? `<span>Đề: ${escHtml(r.topicTitle)}</span>` : ''}
                            <span>Lúc: ${formatDateTime(r.createdAt)}</span>
                        </div>
                    </div>
                    <div class="history-item-right">
                        <button type="button" class="btn-admin-action ${isResolved ? '' : 'is-unlock'}" onclick="QuizAuth.adminToggleReportStatus('${escHtml(r.id)}')">${isResolved ? 'Mở lại' : 'Đánh dấu đã xử lý'}</button>
                    </div>
                </div>
            `;
        }).join('');
    }

    function copyCreatedCredentials() {
        if (!lastCreatedCredText) return;
        const btn = $('btn-copy-cred');
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(lastCreatedCredText).then(() => {
                if (btn) btn.textContent = 'Đã sao chép';
            }).catch(() => {});
        }
    }

    function renderAdminUsersList() {
        const container = $('admin-users-list');
        if (!container) return;

        const q = (($('admin-user-search') && $('admin-user-search').value) || '').trim().toLowerCase();
        const statusFilter = ($('admin-user-filter') && $('admin-user-filter').value) || 'all';
        const sortBy = ($('admin-user-sort') && $('admin-user-sort').value) || 'recent';

        let list = [...adminCache.users];
        if (q) {
            list = list.filter(u =>
                u.username.toLowerCase().includes(q) ||
                u.displayName.toLowerCase().includes(q)
            );
        }
        if (statusFilter === 'active') {
            list = list.filter(u => u.count > 0);
        } else if (statusFilter === 'inactive') {
            list = list.filter(u => u.count === 0);
        } else if (statusFilter === 'expired') {
            list = list.filter(u => u.expired);
        } else if (statusFilter === 'disabled') {
            list = list.filter(u => u.disabled);
        }

        list.sort((a, b) => {
            if (sortBy === 'attempts') return b.count - a.count || b.lastActiveMs - a.lastActiveMs;
            if (sortBy === 'avg') return b.avgNum - a.avgNum || b.count - a.count;
            if (sortBy === 'best') return b.bestNum - a.bestNum || b.count - a.count;
            return b.lastActiveMs - a.lastActiveMs || b.count - a.count;
        });

        if (list.length === 0) {
            container.innerHTML = '<div class="empty-state" style="padding: 32px 16px;">Không tìm thấy tài khoản nào phù hợp với bộ lọc.</div>';
            return;
        }

        container.innerHTML = list.map(u => {
            const breakdownEntries = Object.entries(u.courseBreakdown || {});
            const breakdownHtml = breakdownEntries.length > 0
                ? `<div class="admin-course-tags">${breakdownEntries.map(([cName, cnt]) => `<span class="admin-course-tag">${escHtml(cName)}: <strong>${cnt} bài</strong></span>`).join('')}</div>`
                : `<div class="admin-course-tags"><span class="admin-course-tag admin-course-tag-muted">Chưa có bài làm nào</span></div>`;

            const expInfo = u.username === 'admin' ? null : formatExpiryInfo(u.expiresAt);
            return `
                <div class="history-item admin-user-item">
                    <div class="history-item-main">
                        <div class="admin-user-header">
                            <span class="avatar-circle avatar-circle-sm">${escHtml(getInitials(u.displayName))}</span>
                            <span class="history-item-title">${escHtml(u.displayName)}</span>
                            <span class="admin-username-badge">@${escHtml(u.username)}</span>
                            <span class="admin-role-badge${u.username === 'admin' ? ' is-admin' : ''}">${escHtml(u.role)}</span>
                            ${expInfo ? `<span class="admin-role-badge ${expInfo.badgeClass}">${escHtml(expInfo.label)}</span>` : ''}
                            ${u.disabled ? '<span class="admin-role-badge is-disabled">Đã khóa</span>' : ''}
                        </div>
                        <div class="history-item-sub">
                            <span>Đã làm: <strong>${u.count} bài</strong></span>
                            <span>Điểm TB: <strong>${u.avg} / 10</strong></span>
                            <span>Cao nhất: <strong>${u.best} / 10</strong></span>
                            <span>Số môn đã ôn: <strong>${u.coursesPracticed} môn</strong></span>
                            <span>Hoạt động gần nhất: <strong>${u.lastActiveAt ? formatDateTime(u.lastActiveAt) : 'Chưa ghi nhận'}</strong></span>
                            ${u.hasActiveSession ? `<span>Phiên đang mở: <strong>${escHtml(u.activeSessionDevice)}${u.activeSessionAt ? ` (${formatDateTime(u.activeSessionAt)})` : ''}</strong></span>` : ''}
                        </div>
                        ${breakdownHtml}
                    </div>
                    <div class="history-item-right admin-user-actions">
                        ${u.count > 0 ? `<button type="button" class="btn-history-review" onclick="QuizAuth.inspectUserAttempts('${escHtml(u.username)}')">Xem lịch sử (${u.count})</button>` : '<span class="history-score-badge">0 bài</span>'}
                        ${u.username !== 'admin' ? `<button type="button" class="btn-admin-action" onclick="QuizAuth.openAdminExpiryModal('${escHtml(u.username)}')">Hạn dùng</button>` : ''}
                        ${u.username !== 'admin' && u.hasActiveSession ? `<button type="button" class="btn-admin-action" onclick="QuizAuth.adminKickSession('${escHtml(u.username)}')">Đá phiên</button>` : ''}
                        ${u.username !== 'admin' ? `<button type="button" class="btn-admin-action" onclick="QuizAuth.adminResetPassword('${escHtml(u.username)}')">Đặt lại MK</button>` : ''}
                        ${u.username !== 'admin' ? `<button type="button" class="btn-admin-action ${u.disabled ? 'is-unlock' : 'is-danger'}" onclick="QuizAuth.adminToggleDisableUser('${escHtml(u.username)}')">${u.disabled ? 'Mở khóa' : 'Khóa TK'}</button>` : ''}
                    </div>
                </div>
            `;
        }).join('');
    }

    function renderAdminAttemptsList() {
        const container = $('admin-attempts-list');
        if (!container) return;

        const userVal = ($('admin-attempt-user-filter') && $('admin-attempt-user-filter').value) || 'all';
        const courseVal = ($('admin-attempt-course-filter') && $('admin-attempt-course-filter').value) || 'all';
        const modeVal = ($('admin-attempt-mode-filter') && $('admin-attempt-mode-filter').value) || 'all';

        let list = [...adminCache.allAttempts];
        if (userVal !== 'all') {
            list = list.filter(item => item.username === userVal);
        }
        if (courseVal !== 'all') {
            list = list.filter(item => item.courseId === courseVal);
        }
        if (modeVal !== 'all') {
            list = list.filter(item => item.mode === modeVal);
        }

        if (list.length === 0) {
            container.innerHTML = '<div class="empty-state" style="padding: 32px 16px;">Chưa có lượt làm bài nào khớp với bộ lọc hiện tại.</div>';
            return;
        }

        container.innerHTML = list.map(item => {
            const modeLabel = item.mode === 'test' ? 'Thi thử' : 'Luyện tập';
            const canReview = Array.isArray(item.records) && item.records.length > 0 && item.courseId && item.id;
            return `
                <div class="history-item">
                    <div class="history-item-main">
                        <div class="admin-user-header">
                            <span class="admin-username-badge">@${escHtml(item.username)}</span>
                            <span class="admin-attempt-user">${escHtml(item.userDisplayName)}</span>
                            <span>•</span>
                            <span class="history-item-title">${escHtml(item.title)}</span>
                        </div>
                        <div class="history-item-sub">
                            <span>Học phần: <strong>${escHtml(item.courseTitle || item.courseId)}</strong></span>
                            <span>Chế độ: <strong>${modeLabel}</strong></span>
                            <span>Kết quả: <strong>${item.correct}/${item.total} câu</strong></span>
                            <span>Thời gian: ${escHtml(item.timeSpent)}</span>
                            <span>Nộp lúc: ${formatDateTime(item.createdAt)}</span>
                        </div>
                    </div>
                    <div class="history-item-right">
                        <span class="history-score-badge">${escHtml(item.score)} / 10</span>
                        ${canReview ? `<button type="button" class="btn-history-review" onclick="QuizAuth.handleAdminReviewAttempt('${escHtml(item.courseId)}', '${escHtml(item.id)}')">Xem bài làm</button>` : ''}
                    </div>
                </div>
            `;
        }).join('');
    }

    function inspectUserAttempts(username) {
        const userSelect = $('admin-attempt-user-filter');
        if (userSelect) {
            userSelect.value = username;
        }
        switchAdminTab('attempts');
        renderAdminAttemptsList();
    }

    function handleAdminReviewAttempt(courseId, attemptId) {
        if (!isValidCourseId(courseId)) return;
        const record = adminCache.attemptMap[attemptId];
        if (record) {
            try {
                sessionStorage.setItem('hnue_admin_review_attempt', JSON.stringify(record));
            } catch (e) {}
        }
        closeAccountModal('account-admin-modal');
        if (currentPageId === courseId && window.Quiz && typeof window.Quiz.reviewAttempt === 'function') {
            window.Quiz.reviewAttempt(attemptId);
        } else {
            window.location.href = `${courseId}.html?review=${encodeURIComponent(attemptId)}`;
        }
    }

    document.addEventListener('click', e => {
        const wrap = $('user-menu-wrap');
        if (wrap && !wrap.contains(e.target)) closeUserDropdown();
        if (e.target && e.target.classList && e.target.classList.contains('modal-overlay')) {
            e.target.style.display = 'none';
        }
    });

    window.QuizAuth = {
        COURSE_CATALOG,
        escHtml,
        getTheme,
        applyTheme,
        toggleTheme,
        getAllCourses,
        getInitials,
        getCloudMode,
        getCurrentUser,
        isAdmin,
        isGuest,
        enterGuestMode,
        requireAuth,
        login,
        register,
        adminCreateAccount,
        adminUpdateUserExpiry,
        openAdminExpiryModal,
        submitAdminExpiryUpdate,
        adminToggleDisableUser,
        adminKickSession,
        adminResetPassword,
        submitQuestionReport,
        adminToggleReportStatus,
        renderAdminReportsList,
        checkActiveSession,
        verifySessionIntegrity,
        updateProfile,
        changePassword,
        logout,
        saveAttempt,
        getHistory,
        getAttemptById,
        deleteAttempt,
        getUserStats,
        syncHistoryFromCloud,
        formatDateTime,
        buildNavbarHtml,
        mountNavbar,
        refreshNavbarUserUI,
        refreshNavbarHistoryCount,
        toggleUserDropdown,
        closeUserDropdown,
        openHistoryModal,
        renderHistoryModalList,
        handleReviewAttempt,
        handleRemoveAttempt,
        openProfileModal,
        openPasswordModal,
        switchToPasswordModal,
        closeAccountModal,
        submitProfileUpdate,
        submitPasswordChange,
        openAdminModal,
        refreshAdminData,
        switchAdminTab,
        generateRandomPassword,
        submitAdminCreateUser,
        copyCreatedCredentials,
        renderAdminUsersList,
        renderAdminAttemptsList,
        inspectUserAttempts,
        handleAdminReviewAttempt
    };
})();
