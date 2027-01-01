// App State Variables
let bookmarksSet = loadBookmarks();
let lastSearchResults = [];

// Story checkpoint cadence: one story after every N lessons, plus a final
// graduation story once every lesson in the course is complete.
const LESSONS_PER_STORY_BLOCK = 6;

// Game State Variables
let selectedGameLessons = new Set();
let gameSessionLength = 10;

// --- Global audio settings: mute + speed + voice (en-IN preferred, falls back silently) ---
function loadAudioSettings() {
    try {
        return JSON.parse(localStorage.getItem('audioSettings') || '{"muted":false,"rate":0.85}');
    } catch (e) {
        return { muted: false, rate: 0.85 };
    }
}
let audioSettings = loadAudioSettings();
let cachedIndianVoice = null;
let voicesReady = false;

function saveAudioSettings() {
    try { localStorage.setItem('audioSettings', JSON.stringify(audioSettings)); } catch (e) { /* fail silently */ }
}

function pickIndianVoice() {
    if (!('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices();
    if (!voices || voices.length === 0) return null;
    voicesReady = true;
    // Prefer an explicit en-IN voice; fall back to any voice with "India" in its name; else null (default voice is used).
    return voices.find(v => v.lang === 'en-IN')
        || voices.find(v => /india/i.test(v.name))
        || null;
}

if ('speechSynthesis' in window) {
    // Voice list loads async on many browsers - refresh our cached pick once it's ready.
    window.speechSynthesis.onvoiceschanged = () => { cachedIndianVoice = pickIndianVoice(); };
    cachedIndianVoice = pickIndianVoice();
}

function toggleGlobalMute() {
    audioSettings.muted = !audioSettings.muted;
    saveAudioSettings();
    updateAudioControlUI();
    if (audioSettings.muted && 'speechSynthesis' in window) window.speechSynthesis.cancel();
}

function toggleSpeedMenu() {
    const menu = document.getElementById('speed-menu');
    const btn = document.getElementById('speed-btn');
    if (!menu) return;
    const opening = menu.style.display === 'none';
    menu.style.display = opening ? 'flex' : 'none';
    if (btn) btn.setAttribute('aria-expanded', opening ? 'true' : 'false');
}

function setAudioSpeed(rate) {
    audioSettings.rate = rate;
    saveAudioSettings();
    updateAudioControlUI();
    toggleSpeedMenu();
}

function updateAudioControlUI() {
    const muteBtn = document.getElementById('mute-toggle-btn');
    const speedBtn = document.getElementById('speed-btn');
    if (muteBtn) {
        muteBtn.innerText = audioSettings.muted ? '🔇' : '🔊';
        muteBtn.setAttribute('aria-label', audioSettings.muted ? 'Unmute audio' : 'Mute audio');
    }
    if (speedBtn) speedBtn.innerText = `${audioSettings.rate}x ▾`;
    document.querySelectorAll('#speed-menu button').forEach(btn => {
        btn.classList.toggle('active', Number(btn.dataset.rate) === audioSettings.rate);
    });
}

// Close the speed dropdown when tapping anywhere outside it
document.addEventListener('click', (e) => {
    const wrap = document.querySelector('.speed-dropdown-wrap');
    const menu = document.getElementById('speed-menu');
    if (wrap && menu && menu.style.display !== 'none' && !wrap.contains(e.target)) {
        menu.style.display = 'none';
        const btn = document.getElementById('speed-btn');
        if (btn) btn.setAttribute('aria-expanded', 'false');
    }
});

function speak(text) {
    if (audioSettings.muted) return;
    if (!('speechSynthesis' in window)) {
        showToast('Audio isn\'t supported on this browser.');
        return;
    }
    try {
        const utterance = new SpeechSynthesisUtterance(text);
        // Prefer an Indian-English voice if the device has one installed; otherwise
        // leave lang as en-IN (browsers fall back to their default English voice
        // automatically when no exact match exists - no error, just default accent).
        utterance.lang = 'en-IN';
        if (cachedIndianVoice) utterance.voice = cachedIndianVoice;
        utterance.rate = audioSettings.rate;
        utterance.onerror = () => showToast('Couldn\'t play audio. Try again.');
        window.speechSynthesis.speak(utterance);
    } catch (e) {
        showToast('Couldn\'t play audio. Try again.');
    }
}

// --- TOAST (lightweight feedback for things like audio failures) ---
let toastTimer = null;
function showToast(message) {
    let el = document.getElementById('app-toast');
    if (!el) {
        el = document.createElement('div');
        el.id = 'app-toast';
        el.className = 'app-toast';
        document.body.appendChild(el);
    }
    el.innerText = message;
    el.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('visible'), 2500);
}

function capitalize(s) {
    return s ? s.charAt(0).toUpperCase() + s.slice(1) : '';
}

let currentMainTab = 'learn';
let currentLearnMode = 'vocab';

function switchTab(tab) {
    currentMainTab = tab;
    if (flowState) {
        flowState = null;
    }
    setFlowMode(false);
    if (tab === 'learn' && currentLearnMode === 'grammar') {
        resetLessonPagesToList();
        switchLearnMode('grammar');
    }

    // Bottom nav buttons + content sections
    document.querySelectorAll('.bottom-nav-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tab === tab);
    });
    document.querySelectorAll('.content-section').forEach(sec => sec.classList.remove('active'));

    const section = document.getElementById(`${tab}-section`);
    if (section) section.classList.add('active');

    // Search bar is only relevant on Vocabulary Learn and Vault
    const searchWrap = document.getElementById('search-bar-wrap');
    const searchInput = document.getElementById('search-input');
    const searchResults = document.getElementById('search-results');
    const showSearch = (tab === 'learn' && currentLearnMode !== 'grammar') || tab === 'vault';
    if (searchWrap) searchWrap.style.display = showSearch ? '' : 'none';
    if (searchResults) searchResults.innerHTML = '';
    if (searchInput) {
        searchInput.value = '';
        searchInput.placeholder = tab === 'vault' ? 'Search your vault...' : 'Search across all lessons...';
    }
    const clearBtn = document.getElementById('search-clear-btn');
    if (clearBtn) clearBtn.style.display = 'none';

    if (tab === 'game') {
        renderGameSetup();
    } else if (tab === 'vault') {
        renderVault();
    } else if (tab === 'profile') {
        renderProfile();
    }
}

// --- RESUME LAST LESSON (used only for the "Continue" shortcut card) ---
function loadLastLesson() {
    try {
        const raw = localStorage.getItem('lastLesson');
        if (!raw) return null;
        let id = JSON.parse(raw);
        if (Array.isArray(id)) id = id[0]; // back-compat with the old paired-id format
        return courseData[id] ? id : null;
    } catch (e) {
        return null;
    }
}

function saveLastLesson(id) {
    try { localStorage.setItem('lastLesson', JSON.stringify(id)); } catch (e) { /* fail silently */ }
}

function resetLessonPagesToList() {
    const lessonsPage = document.getElementById('page-lessons');
    const lessonPage = document.getElementById('page-lesson');
    if (lessonPage) {
        lessonPage.classList.remove('active');
        lessonPage.style.display = 'none';
    }
    if (lessonsPage) {
        lessonsPage.classList.add('active');
        lessonsPage.style.display = 'block';
    }
    activePage = 'page-lessons';
}

// --- Vocabulary / Grammar mode toggle (top of Learn tab) ---
function switchLearnMode(mode) {
    currentLearnMode = mode;
    const vocabBtn = document.getElementById('learn-mode-vocab-btn');
    const grammarBtn = document.getElementById('learn-mode-grammar-btn');
    const learnPages = document.getElementById('learn-pages');
    const grammarPage = document.getElementById('grammar-page');
    const searchWrap = document.getElementById('search-bar-wrap');
    const searchResults = document.getElementById('search-results');
    if (!vocabBtn || !grammarBtn || !learnPages || !grammarPage) return;

    if (mode === 'grammar') {
        vocabBtn.classList.remove('active');
        grammarBtn.classList.add('active');
        learnPages.style.display = 'none';
        grammarPage.style.display = 'block';
        if (searchWrap) searchWrap.style.display = 'none';
        if (searchResults) searchResults.innerHTML = '';
        renderGrammarPage();
    } else {
        grammarBtn.classList.remove('active');
        vocabBtn.classList.add('active');
        grammarPage.style.display = 'none';
        learnPages.style.display = 'block';
        if (searchWrap && currentMainTab === 'learn') searchWrap.style.display = '';
    }
}

// --- LEARN: 3-PAGE SLIDING NAVIGATION (categories -> category lessons -> lesson) ---
let activePage = 'page-lessons';

function slidePages(fromId, toId, direction) {
    const container = document.getElementById('learn-pages');
    const fromEl = document.getElementById(fromId);
    const toEl = document.getElementById(toId);
    if (!container || !fromEl || !toEl || fromEl === toEl) return;

    const inFlow = document.body.classList.contains('in-flow-mode');
    if (!inFlow) {
        const startHeight = fromEl.offsetHeight;
        container.style.height = startHeight + 'px';
        container.style.overflow = 'hidden';
    }

    fromEl.style.position = 'absolute';
    fromEl.style.top = '0';
    fromEl.style.left = '0';
    fromEl.style.width = '100%';
    fromEl.style.transform = 'translateX(0)';
    fromEl.style.transition = 'none';

    toEl.style.display = inFlow ? 'flex' : 'block';
    toEl.classList.add('active');
    toEl.style.position = 'absolute';
    toEl.style.top = '0';
    toEl.style.left = '0';
    toEl.style.width = '100%';
    toEl.style.transform = direction === 'forward' ? 'translateX(100%)' : 'translateX(-100%)';
    toEl.style.transition = 'none';

    // force reflow so the starting transforms are applied before we animate
    void toEl.offsetWidth;

    fromEl.style.transition = 'transform 0.32s cubic-bezier(0.4,0,0.2,1)';
    toEl.style.transition = 'transform 0.32s cubic-bezier(0.4,0,0.2,1)';

    requestAnimationFrame(() => {
        if (!inFlow) {
            container.style.height = toEl.scrollHeight + 'px';
        }
        fromEl.style.transform = direction === 'forward' ? 'translateX(-100%)' : 'translateX(100%)';
        toEl.style.transform = 'translateX(0)';
    });

    setTimeout(() => {
        fromEl.classList.remove('active');
        fromEl.style.display = 'none';
        fromEl.style.position = '';
        fromEl.style.transform = '';
        fromEl.style.transition = '';
        toEl.style.display = '';
        toEl.style.position = '';
        toEl.style.transform = '';
        toEl.style.transition = '';
        container.style.height = '';
        container.style.overflow = '';
    }, 340);
}

function goToPage(newPageId, direction) {
    if (activePage === newPageId) return;
    slidePages(activePage, newPageId, direction);
    activePage = newPageId;
}

function renderLessonsPage() {
    const continueWrap = document.getElementById('continue-card-wrap');
    const listEl = document.getElementById('lessons-list');
    if (!continueWrap || !listEl) return;

    const last = loadLastLesson();
    if (last && !isLessonComplete(last)) {
        const meta = (typeof lessonMeta !== 'undefined' && lessonMeta[last]) || {};
        continueWrap.innerHTML = `
            <div class="continue-card" onclick="resumeLastLesson(${last})">
                <div>
                    <div class="continue-card-label">Continue where you left off</div>
                    <div class="continue-card-title">${meta.icon || '📘'} Lesson ${last}${meta.title ? ': ' + meta.title : ''}</div>
                </div>
                <span class="continue-card-arrow">▶</span>
            </div>
        `;
    } else {
        continueWrap.innerHTML = '';
    }

    const totalLessons = Object.keys(courseData).length;
    let html = '';
    for (let n = 1; n <= totalLessons; n++) {
        html += renderLessonRow(n);
        const blockNum = Math.ceil(n / LESSONS_PER_STORY_BLOCK);
        const isEndOfBlock = (n % LESSONS_PER_STORY_BLOCK === 0) || (n === totalLessons);
        // Fires on the normal every-6th-lesson boundary, and also on the
        // very last lesson if it belongs to a trailing partial block (e.g.
        // course ends on lesson 100, block 17 only has lessons 97-100) -
        // as long as that block has a story defined.
        if (isEndOfBlock && typeof storyMeta !== 'undefined' && storyMeta[blockNum]) {
            html += renderStoryRow(blockNum);
        }
    }
    html += renderFinalStoryRow();
    listEl.innerHTML = html;
}

function renderLessonRow(n) {
    const words = courseData[n] || [];
    const complete = isLessonComplete(n);
    const drillDone = isSentenceDrillComplete(n);
    const meta = (typeof lessonMeta !== 'undefined' && lessonMeta[n]) || {};
    const previewRows = words.map(w => `
        <div class="lesson-preview-word">
            <span class="lpw-word">${w.word}</span>
            <span class="lpw-meaning">${w.meaning}</span>
        </div>
    `).join('');

    let html = `
        <div class="lesson-row ${complete ? 'is-complete' : ''}">
            <div class="lesson-row-main">
                <span class="lesson-row-status">${complete ? '✅' : '⭕'}</span>
                <div class="lesson-row-info">
                    <div class="lesson-row-title">Lesson ${n}${meta.title ? ': ' + meta.title : ''}</div>
                    <div class="lesson-row-sub">${words.length} word${words.length > 1 ? 's' : ''}</div>
                </div>
                <button class="lesson-preview-toggle" onclick="toggleLessonPreview(${n}, this)" aria-label="Preview words in this lesson">▼</button>
            </div>
            <div class="lesson-preview-panel" id="lesson-preview-${n}" style="display:none;">
                ${previewRows}
            </div>
            <button class="lesson-row-start-btn" onclick='startLessonFlow(${n})'>${complete ? 'Review' : 'Start'} ▶</button>
        </div>
    `;

    if (complete) {
        html += `
        <div class="sentence-drill-row ${drillDone ? 'is-complete' : ''}">
            <div class="lesson-row-main">
                <span class="lesson-row-status">${drillDone ? '✅' : '📝'}</span>
                <div class="lesson-row-info">
                    <div class="lesson-row-title">Sentence Drill · Lesson ${n}</div>
                    <div class="lesson-row-sub">Optional practice</div>
                </div>
            </div>
            <button class="lesson-row-start-btn" onclick='startSentenceDrill(${n})'>${drillDone ? 'Review' : 'Start'} ▶</button>
        </div>
        `;
    }

    return html;
}

function storyBlockLessons(blockNum) {
    const start = (blockNum - 1) * LESSONS_PER_STORY_BLOCK + 1;
    const end = blockNum * LESSONS_PER_STORY_BLOCK;
    const ids = [];
    for (let i = start; i <= end; i++) if (courseData[i]) ids.push(i);
    return ids;
}

function isStoryBlockUnlocked(blockNum) {
    return storyBlockLessons(blockNum).every(isLessonComplete);
}

function renderStoryRow(blockNum) {
    const unlocked = isStoryBlockUnlocked(blockNum);
    const done = isStoryBlockComplete(blockNum);
    const story = (typeof storyMeta !== 'undefined' && storyMeta[blockNum]) || null;
    const title = story ? story.title : `Story ${blockNum}`;
    const range = storyBlockLessons(blockNum);
    const rangeLabel = range.length ? `Lessons ${range[0]}-${range[range.length - 1]}` : '';

    return `
        <div class="story-row ${done ? 'is-complete' : ''} ${!unlocked ? 'is-locked' : ''}">
            <div class="lesson-row-main">
                <span class="lesson-row-status">${done ? '✅' : unlocked ? '📖' : '🔒'}</span>
                <div class="lesson-row-info">
                    <div class="lesson-row-title">Story: ${title}</div>
                    <div class="lesson-row-sub">${rangeLabel}</div>
                </div>
            </div>
            <button class="lesson-row-start-btn story-start-btn" ${!unlocked ? 'disabled' : ''} onclick="startStoryBlock(${blockNum})">
                ${!unlocked ? '🔒 Locked' : done ? 'Retake' : 'Read'} ▶
            </button>
        </div>
    `;
}

function isFinalStoryUnlocked() {
    const totalLessons = Object.keys(courseData).length;
    for (let i = 1; i <= totalLessons; i++) {
        if (!isLessonComplete(i)) return false;
    }
    return true;
}

function renderFinalStoryRow() {
    const unlocked = isFinalStoryUnlocked();
    const done = isFinalStoryComplete();
    const story = (typeof finalStory !== 'undefined') ? finalStory : null;
    const title = (story && story.title) ? story.title : 'Final Story & Certificate';
    const totalLessons = Object.keys(courseData).length;

    return `
        <div class="story-row final-story-row ${done ? 'is-complete' : ''} ${!unlocked ? 'is-locked' : ''}">
            <div class="lesson-row-main">
                <span class="lesson-row-status">${done ? '🏆' : unlocked ? '🎓' : '🔒'}</span>
                <div class="lesson-row-info">
                    <div class="lesson-row-title">${title}</div>
                    <div class="lesson-row-sub">Complete all ${totalLessons} lessons to unlock</div>
                </div>
            </div>
            <button class="lesson-row-start-btn story-start-btn" ${!unlocked ? 'disabled' : ''} onclick="startFinalStory()">
                ${!unlocked ? '🔒 Locked' : done ? 'Retake' : 'Start'} ▶
            </button>
        </div>
    `;
}

function resumeLastLesson(lessonId) {
    startLessonFlow(lessonId);
}

function toggleLessonPreview(lessonId, btn, forceOpen) {
    const panel = document.getElementById(`lesson-preview-${lessonId}`);
    if (!panel) return;
    const shouldOpen = forceOpen === true ? true : (panel.style.display === 'none');
    panel.style.display = shouldOpen ? 'block' : 'none';
    const toggleBtn = btn || (panel.previousElementSibling ? panel.previousElementSibling.querySelector('.lesson-preview-toggle') : null);
    if (toggleBtn) toggleBtn.classList.toggle('is-open', shouldOpen);
}

// --- BOOKMARKS ---

function loadBookmarks() {
    try {
        return new Set(JSON.parse(localStorage.getItem('bookmarks') || '[]'));
    } catch (e) {
        return new Set();
    }
}

function saveBookmarksToStorage() {
    try {
        localStorage.setItem('bookmarks', JSON.stringify([...bookmarksSet]));
    } catch (e) { /* storage unavailable, fail silently */ }
}

// --- VAULT ---

// Every word from every completed lesson, newest-completed lesson first.
function getCompletedWordsList() {
    const progress = loadLessonProgress();
    const lessonIds = Object.keys(progress)
        .map(Number)
        .filter(lid => courseData[lid])
        .sort((a, b) => (progress[b].completedAt || 0) - (progress[a].completedAt || 0));

    let words = [];
    lessonIds.forEach(lid => {
        courseData[lid].forEach((w, i) => {
            words.push({ ...w, wordId: lid * 10 + i, lessonId: lid });
        });
    });
    return words;
}

function renderVault(query = '') {
    const countBar = document.getElementById('vault-count-bar');
    const emptyEl = document.getElementById('vault-empty');
    const listEl = document.getElementById('vault-list');
    if (!countBar || !listEl) return;

    const allWords = getCompletedWordsList();

    if (allWords.length === 0) {
        countBar.innerText = '';
        emptyEl.style.display = 'block';
        listEl.innerHTML = '';
        return;
    }
    emptyEl.style.display = 'none';

    const q = query.toLowerCase().trim();
    const words = q
        ? allWords.filter(w => w.word.toLowerCase().includes(q) || w.meaning.toLowerCase().includes(q))
        : allWords;

    countBar.innerText = q
        ? `${words.length} of ${allWords.length} completed words`
        : `${allWords.length} completed word${allWords.length === 1 ? '' : 's'}`;

    if (words.length === 0) {
        listEl.innerHTML = `<p style="color:var(--text-muted); text-align:center; margin-top:20px;">No matches for "${query}".</p>`;
        return;
    }

    listEl.innerHTML = words.map(w => {
        const key = `${w.lessonId}-${w.word}`;
        const isBookmarked = bookmarksSet.has(key);
        const safeWord = w.word.replace(/'/g, "\\'");
        return `
            <div class="vault-row">
                <button class="vault-bookmark-btn" aria-label="${isBookmarked ? 'Remove bookmark' : 'Add bookmark'}" onclick="toggleVaultBookmark(${w.lessonId}, '${safeWord}', this)">${isBookmarked ? '⭐' : '☆'}</button>
                <div class="vault-row-text">
                    <span class="vault-row-word">${w.word}</span>
                    <span class="vault-row-meaning">${w.meaning}</span>
                </div>
                <button class="audio-btn-small vault-audio-btn" aria-label="Listen to pronunciation" onclick="speak('${safeWord}')">🔊</button>
            </div>
        `;
    }).join('');
}

function toggleVaultBookmark(lessonId, word, btn) {
    const key = `${lessonId}-${word}`;
    if (bookmarksSet.has(key)) {
        bookmarksSet.delete(key);
    } else {
        bookmarksSet.add(key);
    }
    saveBookmarksToStorage();
    const nowBookmarked = bookmarksSet.has(key);
    btn.innerText = nowBookmarked ? '⭐' : '☆';
    btn.setAttribute('aria-label', nowBookmarked ? 'Remove bookmark' : 'Add bookmark');
}

// --- PROFILE ---

function totalWordCount() {
    let total = 0;
    for (const lid in courseData) total += courseData[lid].length;
    return total;
}

function renderProfile() {
    const streak = loadStreak();
    const superStreak = loadSuperStreak();
    const xp = loadXP();
    const total = totalWordCount();
    const completed = getCompletedWordsList().length;
    const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

    document.getElementById('profile-streak-count').innerText = streak.count;
    document.getElementById('profile-super-streak-count').innerText = superStreak.count;
    document.getElementById('profile-xp-count').innerText = xp;
    document.getElementById('profile-pct-text').innerText = `${pct}%`;
    document.getElementById('profile-words-text').innerText = `${completed} / ${total} words completed`;

    const ring = document.getElementById('profile-ring-fill');
    const circumference = 2 * Math.PI * 52; // r=52, matches the SVG circle
    const offset = circumference * (1 - pct / 100);
    ring.style.strokeDasharray = `${circumference}`;
    ring.style.strokeDashoffset = `${offset}`;
}

// --- THEME ---

function loadTheme() {
    try {
        return localStorage.getItem('theme') || 'dark';
    } catch (e) {
        return 'dark';
    }
}

function applyTheme(theme) {
    if (theme === 'light') {
        document.documentElement.setAttribute('data-theme', 'light');
    } else {
        document.documentElement.removeAttribute('data-theme');
    }
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
        themeMeta.setAttribute('content', theme === 'light' ? '#faf6f0' : '#15171f');
    }
    const btn = document.getElementById('theme-toggle-btn');
    if (btn) {
        btn.innerText = theme === 'light' ? '🌙' : '☀️';
        btn.setAttribute('aria-label', theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme');
    }
}

function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    const next = current === 'light' ? 'dark' : 'light';
    try { localStorage.setItem('theme', next); } catch (e) { /* fail silently */ }
    applyTheme(next);
}

function shuffle(array) {
    // Fisher-Yates shuffle. (The old `array.sort(() => Math.random() - 0.5)`
    // approach is a well-known broken shuffle - it's statistically biased and,
    // worse, many browsers barely reorder short arrays with it, so small sets
    // like scrambled letters would often come out in or very close to their
    // original order.)
    const arr = array.slice();
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

// Shuffle a word's letters into bubbles, guaranteeing the result is never
// the same left-to-right order as the original word. Without this, a
// correctly-random shuffle can still land on the solved order by chance
// (especially for short words), letting the user just tap bubbles in the
// order shown and get the right answer without knowing the spelling.
function shuffleLetterBubbles(chars, idPrefix) {
    const toBubbles = () => shuffle(chars.map((ch, i) => ({ id: `${idPrefix}${i}`, char: ch })));
    const original = chars.join('');
    if (chars.length <= 1) return toBubbles();
    let bubbles = toBubbles();
    let tries = 0;
    while (bubbles.map(b => b.char).join('') === original && tries < 25) {
        bubbles = toBubbles();
        tries++;
    }
    return bubbles;
}

// --- SEARCH LOGIC ---
function performSearch() {
    const query = document.getElementById('search-input').value.toLowerCase();
    const clearBtn = document.getElementById('search-clear-btn');
    clearBtn.style.display = query.trim() === '' ? 'none' : 'block';

    if (currentMainTab === 'vault') {
        renderVault(query.trim());
        return;
    }

    const resultsContainer = document.getElementById('search-results');
    resultsContainer.innerHTML = '';

    if (query.trim() === '') { lastSearchResults = []; return; }

    let results = [];
        
    for (let lessonNumber in courseData) {
        courseData[lessonNumber].forEach((item, index) => {
            if (item.word.toLowerCase().includes(query) || item.meaning.toLowerCase().includes(query)) {
                results.push({
                    lesson: parseInt(lessonNumber),
                    index: index,
                    word: item.word,
                    meaning: item.meaning
                });
            }
        });
    }

    lastSearchResults = results;

    if (results.length === 0) {
        resultsContainer.innerHTML = '<p style="color: var(--text-muted); text-align: center;">No words found.</p>';
        return;
    }

    results.forEach(res => {
        const resCard = document.createElement('div');
        resCard.className = 'word-card search-result-item';
        resCard.innerHTML = `
            <div style="font-size: 20px; font-weight: bold; color: var(--primary-color);">${res.word}</div>
            <div>${res.meaning}</div>
            <div style="font-size: 14px; color: var(--success); margin-top: 10px;">
                👆 Tap to jump to Lesson ${res.lesson} (Word #${res.index + 1})
            </div>
        `;
        resCard.onclick = () => jumpToWord(res.lesson, res.index);
        resultsContainer.appendChild(resCard);
    });
}

function handleSearchKeydown(e) {
    if (currentMainTab === 'vault') return; // live-filtered already, no jump target
    if (e.key === 'Enter' && lastSearchResults && lastSearchResults.length > 0) {
        const first = lastSearchResults[0];
        jumpToWord(first.lesson, first.index);
    }
}

function clearSearch() {
    document.getElementById('search-input').value = '';
    document.getElementById('search-clear-btn').style.display = 'none';
    if (currentMainTab === 'vault') {
        renderVault('');
    } else {
        document.getElementById('search-results').innerHTML = '';
    }
    lastSearchResults = [];
}

function jumpToWord(targetLesson, wordIndex) {
    switchTab('learn');
    renderLessonsPage();
    if (activePage !== 'page-lessons') goToPage('page-lessons', 'forward');

    setTimeout(() => {
        toggleLessonPreview(targetLesson, null, true);
        const panel = document.getElementById(`lesson-preview-${targetLesson}`);
        const row = panel ? panel.closest('.lesson-row') : null;
        const wordEls = panel ? panel.querySelectorAll('.lesson-preview-word') : [];
        const targetEl = wordEls[wordIndex] || row;

        if (targetEl) {
            targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
            targetEl.classList.add('jump-highlight');
            setTimeout(() => targetEl.classList.remove('jump-highlight'), 2000);
        }
    }, 320); // wait for the page slide transition
}

// --- GAME LOGIC (with localStorage-backed report + mistake bank) ---

function loadMistakeBank() {
    try {
        return JSON.parse(localStorage.getItem('mistakeBank') || '{}');
    } catch (e) {
        return {};
    }
}

function saveMistakeBank(bank) {
    try {
        localStorage.setItem('mistakeBank', JSON.stringify(bank));
    } catch (e) { /* storage unavailable, fail silently */ }
}

function loadWordStats() {
    try {
        return JSON.parse(localStorage.getItem('wordStats') || '{}');
    } catch (e) {
        return {};
    }
}

function saveWordStats(stats) {
    try {
        localStorage.setItem('wordStats', JSON.stringify(stats));
    } catch (e) { /* storage unavailable, fail silently */ }
}

function loadGameHistory() {
    try {
        return JSON.parse(localStorage.getItem('gameHistory') || '[]');
    } catch (e) {
        return [];
    }
}

function saveGameHistory(history) {
    try {
        localStorage.setItem('gameHistory', JSON.stringify(history));
    } catch (e) { /* storage unavailable, fail silently */ }
}

function renderGameSetup() {
    document.getElementById('game-setup-view').style.display = 'block';
    document.getElementById('game-active-view').style.display = 'none';

    // Mistake Bank card
    const bank = loadMistakeBank();
    const bankWords = Object.values(bank);
    const card = document.getElementById('mistake-bank-card');
    if (bankWords.length > 0) {
        card.style.display = 'flex';
        document.getElementById('mistake-bank-count').innerText =
            `${bankWords.length} word${bankWords.length > 1 ? 's' : ''} need practice`;
    } else {
        card.style.display = 'none';
    }

    renderGameCategoryList();
    updateGameStartBtn();
}

// Accordion: groups of LESSONS_PER_STORY_BLOCK lessons (tap to expand/collapse
// + a "select all" chip) with individual lesson chips underneath. Purely a UI
// grouping for the Game tab - has no bearing on story unlocks.
function getGameLessonGroups() {
    const totalLessons = Object.keys(courseData).length;
    const groups = [];
    for (let start = 1; start <= totalLessons; start += LESSONS_PER_STORY_BLOCK) {
        const end = Math.min(start + LESSONS_PER_STORY_BLOCK - 1, totalLessons);
        const ids = [];
        for (let i = start; i <= end; i++) ids.push(i);
        groups.push({ id: `g${start}`, label: `Lessons ${start}-${end}`, lessons: ids });
    }
    return groups;
}

function renderGameCategoryList() {
    const listEl = document.getElementById('game-category-list');
    let html = '';
    getGameLessonGroups().forEach(group => {
        const selectedInGroup = group.lessons.filter(l => selectedGameLessons.has(l)).length;
        const allSelected = selectedInGroup === group.lessons.length;

        const chips = group.lessons.map(lnum => `
            <button class="game-lesson-chip ${selectedGameLessons.has(lnum) ? 'selected' : ''}"
                onclick="toggleLessonSelection(${lnum})" data-lesson="${lnum}">${lnum}</button>
        `).join('');

        html += `
            <div class="game-cat-row">
                <div class="game-cat-header">
                    <button class="game-cat-expand-btn" onclick="toggleGameCategoryPanel('${group.id}', this)" aria-label="Expand ${group.label}">
                        <span class="game-cat-title">${group.label}</span>
                        <span class="game-cat-count">${selectedInGroup}/${group.lessons.length}</span>
                        <span class="lesson-preview-toggle">▼</span>
                    </button>
                    <button class="game-cat-select-all ${allSelected ? 'selected' : ''}" onclick="toggleCategorySelection('${group.id}')">
                        ${allSelected ? '✓ All' : 'Select All'}
                    </button>
                </div>
                <div class="game-lesson-chip-wrap" id="game-cat-lessons-${group.id}" style="display:none;">${chips}</div>
            </div>
        `;
    });
    listEl.innerHTML = html;
}

function toggleGameCategoryPanel(groupId, btn) {
    const panel = document.getElementById(`game-cat-lessons-${groupId}`);
    if (!panel) return;
    const open = panel.style.display === 'none';
    panel.style.display = open ? 'flex' : 'none';
    const arrow = btn.querySelector('.lesson-preview-toggle');
    if (arrow) arrow.classList.toggle('is-open', open);
}

function toggleCategorySelection(groupId) {
    const group = getGameLessonGroups().find(g => g.id === groupId);
    if (!group) return;
    const allSelected = group.lessons.every(l => selectedGameLessons.has(l));
    group.lessons.forEach(l => allSelected ? selectedGameLessons.delete(l) : selectedGameLessons.add(l));
    renderGameCategoryList();
    updateGameStartBtn();
}

function toggleLessonSelection(lessonNum) {
    if (selectedGameLessons.has(lessonNum)) {
        selectedGameLessons.delete(lessonNum);
    } else {
        selectedGameLessons.add(lessonNum);
    }
    renderGameCategoryList();
    // Re-expand the panel this lesson belongs to, since renderGameCategoryList collapses all
    const group = getGameLessonGroups().find(g => g.lessons.includes(lessonNum));
    if (group) {
        const panel = document.getElementById(`game-cat-lessons-${group.id}`);
        const header = panel ? panel.previousElementSibling.querySelector('.game-cat-expand-btn') : null;
        if (panel) panel.style.display = 'flex';
        const arrow = header ? header.querySelector('.lesson-preview-toggle') : null;
        if (arrow) arrow.classList.add('is-open');
    }
    updateGameStartBtn();
}

function selectAllLessons() {
    selectedGameLessons = new Set(Object.keys(lessonMeta).map(Number));
    renderGameSetup();
}

function clearLessonSelection() {
    selectedGameLessons.clear();
    renderGameSetup();
}

function selectedWordCount() {
    let count = 0;
    selectedGameLessons.forEach(lid => { count += (courseData[lid] || []).length; });
    return count;
}

function updateGameStartBtn() {
    const btn = document.getElementById('game-start-btn');
    const wordCount = selectedWordCount();
    if (selectedGameLessons.size === 0) {
        btn.disabled = true;
        btn.innerText = 'Select Lessons to Start ▶';
    } else {
        btn.disabled = false;
        btn.innerText = `Start Game (${wordCount} word${wordCount > 1 ? 's' : ''}) ▶`;
    }
}

function setSessionLength(len, btn) {
    gameSessionLength = len;
    document.querySelectorAll('#game-length-options .choice-btn').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
}

function startGame() {
    if (selectedGameLessons.size === 0) return;

    let words = [];
    selectedGameLessons.forEach(lessonId => {
        (courseData[lessonId] || []).forEach((w, i) => {
            words.push({ ...w, wordId: lessonId * 10 + i, lessonId });
        });
    });

    const stats = loadWordStats();
    const weights = words.map(w => 1 + (stats[`${w.lessonId}-${w.word}`]?.wrong || 0) * 2);
    const sessionSize = gameSessionLength === 'all' ? words.length : Math.min(gameSessionLength, words.length);
    const selectedWords = weightedSample(words, weights, sessionSize);

    const label = `Lessons: ${[...selectedGameLessons].sort((a, b) => a - b).join(', ')}`;
    startGameSession(selectedWords, label);
}

function startMistakeGame() {
    const bank = loadMistakeBank();
    const entries = Object.values(bank);
    if (entries.length === 0) return;

    const words = entries.map(e => {
        const lid = e.lesson;
        const idx = courseData[lid] ? courseData[lid].findIndex(w => w.word === e.word) : -1;
        return {
            word: e.word, pron: e.pron, meaning: e.meaning, senEn: e.senEn, senHi: e.senHi, pos: (courseData[lid] && idx >= 0) ? courseData[lid][idx].pos : '',
            wordId: lid * 10 + Math.max(idx, 0), lessonId: lid
        };
    });

    startGameSession(words, 'Mistake Practice');
}

// Weighted random sampling without replacement - words missed more often
// are more likely to be picked (lightweight "spaced repetition")
function weightedSample(pool, weights, n) {
    let items = pool.map((item, i) => ({ item, weight: weights[i] }));
    let result = [];
    for (let k = 0; k < n && items.length > 0; k++) {
        const totalWeight = items.reduce((sum, x) => sum + x.weight, 0);
        let r = Math.random() * totalWeight;
        let idx = 0;
        for (let i = 0; i < items.length; i++) {
            r -= items[i].weight;
            if (r <= 0) { idx = i; break; }
        }
        result.push(items[idx].item);
        items.splice(idx, 1);
    }
    return result;
}

function toggleGameReport() {
    const el = document.getElementById('game-report-view');
    const showing = el.style.display === 'block';
    el.style.display = showing ? 'none' : 'block';
    if (!showing) renderGameHistory();
}

function renderGameHistory() {
    const history = loadGameHistory();
    const list = document.getElementById('game-history-list');

    if (history.length === 0) {
        list.innerHTML = `<p style="color:var(--text-muted); text-align:center;">No game sessions yet. Play a game to see your report here.</p>`;
        return;
    }

    list.innerHTML = history.map(h => {
        const d = new Date(h.date);
        const dateStr = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) +
            ' · ' + d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
        const pct = h.total > 0 ? Math.round((h.score / h.total) * 100) : 0;
        return `
            <div class="history-item">
                <div class="history-item-top">
                    <span class="history-mode">${h.mode}</span>
                    <span class="history-score">${h.score}/${h.total} (${pct}%)</span>
                </div>
                <div class="history-date">${dateStr}</div>
            </div>
        `;
    }).join('');
}

function clearGameHistory() {
    if (confirm('Clear all game history? This cannot be undone.')) {
        localStorage.removeItem('gameHistory');
        renderGameHistory();
    }
}

// --- ONBOARDING (first-time visitors only) ---
function maybeShowOnboarding() {
    let seen = false;
    try { seen = localStorage.getItem('hasSeenOnboarding') === 'true'; } catch (e) { /* ignore */ }
    if (seen) return;

    const overlay = document.createElement('div');
    overlay.className = 'onboarding-overlay';
    overlay.innerHTML = `
        <div class="onboarding-card">
            <h3>📚 Welcome!</h3>
            <p><strong>Learn</strong> tab: pick a category, then a lesson. Each lesson introduces 5 words one at a time, then quizzes you on them before marking it complete.</p>
            <p><strong>Game</strong> tab: free-play practice any time, picking whichever lessons you want. Wrong answers land in your Mistake Bank.</p>
            <p><strong>Vault</strong> tab: every word you've completed, with audio and bookmarking. <strong>Profile</strong> tab: your streak and overall progress.</p>
            <button class="nav-btn onboarding-dismiss" onclick="dismissOnboarding()">Got it, let's start ▶</button>
        </div>
    `;
    document.body.appendChild(overlay);
}

function dismissOnboarding() {
    try { localStorage.setItem('hasSeenOnboarding', 'true'); } catch (e) { /* ignore */ }
    const overlay = document.querySelector('.onboarding-overlay');
    if (overlay) overlay.remove();
}

// ============================================================
// LESSON FLOW ENGINE (merged from learn-flow.js)
// ============================================================
// ============================================================
// LESSON FLOW ENGINE
// 5-word intro -> 15 shuffled drills (3 types x 5 words) -> summary
// Slide count scales to the lesson's actual word count (short last
// lessons per category get fewer slides, not padded).
// ============================================================

// --- Lesson completion tracking ---
function loadLessonProgress() {
    try {
        return JSON.parse(localStorage.getItem('lessonProgress') || '{}');
    } catch (e) {
        return {};
    }
}

function saveLessonProgress(progress) {
    try {
        localStorage.setItem('lessonProgress', JSON.stringify(progress));
    } catch (e) { /* fail silently */ }
}

function isLessonComplete(lessonId) {
    const progress = loadLessonProgress();
    return !!progress[lessonId];
}

function markLessonComplete(lessonId) {
    const progress = loadLessonProgress();
    progress[lessonId] = { completedAt: Date.now() };
    saveLessonProgress(progress);
    bumpSuperStreak();
}

// --- Sentence Drill completion tracking (separate from, and not required for, lesson completion) ---
function loadSentenceDrillProgress() {
    try {
        return JSON.parse(localStorage.getItem('sentenceDrillProgress') || '{}');
    } catch (e) {
        return {};
    }
}

function saveSentenceDrillProgress(progress) {
    try {
        localStorage.setItem('sentenceDrillProgress', JSON.stringify(progress));
    } catch (e) { /* fail silently */ }
}

function isSentenceDrillComplete(lessonId) {
    const progress = loadSentenceDrillProgress();
    return !!progress[lessonId];
}

function markSentenceDrillComplete(lessonId) {
    const progress = loadSentenceDrillProgress();
    progress[lessonId] = { completedAt: Date.now() };
    saveSentenceDrillProgress(progress);
}

// --- Story checkpoint completion tracking (blocks of LESSONS_PER_STORY_BLOCK, plus 'final') ---
function loadStoryProgress() {
    try {
        return JSON.parse(localStorage.getItem('storyProgress') || '{}');
    } catch (e) {
        return {};
    }
}

function saveStoryProgress(progress) {
    try {
        localStorage.setItem('storyProgress', JSON.stringify(progress));
    } catch (e) { /* fail silently */ }
}

function isStoryBlockComplete(blockNum) {
    const progress = loadStoryProgress();
    return !!progress[blockNum];
}

function markStoryBlockComplete(blockNum) {
    const progress = loadStoryProgress();
    progress[blockNum] = { completedAt: Date.now() };
    saveStoryProgress(progress);
    bumpSuperStreak();
}

function isFinalStoryComplete() {
    const progress = loadStoryProgress();
    return !!progress['final'];
}

function markFinalStoryComplete() {
    const progress = loadStoryProgress();
    progress['final'] = { completedAt: Date.now() };
    saveStoryProgress(progress);
    bumpSuperStreak();
}

// --- Streak (attendance-based: counts any day you start a lesson, whether or not you finish it) ---
function loadStreak() {
    try {
        return JSON.parse(localStorage.getItem('attendanceStreak') || '{"count":0,"lastDate":null}');
    } catch (e) {
        return { count: 0, lastDate: null };
    }
}

function bumpStreak() {
    const streak = loadStreak();
    const today = new Date().toDateString();
    if (streak.lastDate === today) {
        return streak; // already counted today
    }
    const yesterday = new Date(Date.now() - 86400000).toDateString();
    streak.count = (streak.lastDate === yesterday) ? streak.count + 1 : 1;
    streak.lastDate = today;
    try { localStorage.setItem('attendanceStreak', JSON.stringify(streak)); } catch (e) { /* fail silently */ }
    return streak;
}

// --- Super Streak (completion-based: only counts days you finish what you started) ---
function loadSuperStreak() {
    try {
        return JSON.parse(localStorage.getItem('dailyStreak') || '{"count":0,"lastDate":null}');
    } catch (e) {
        return { count: 0, lastDate: null };
    }
}

function bumpSuperStreak() {
    const streak = loadSuperStreak();
    const today = new Date().toDateString();
    if (streak.lastDate === today) {
        return streak; // already counted today
    }
    const yesterday = new Date(Date.now() - 86400000).toDateString();
    streak.count = (streak.lastDate === yesterday) ? streak.count + 1 : 1;
    streak.lastDate = today;
    try { localStorage.setItem('dailyStreak', JSON.stringify(streak)); } catch (e) { /* fail silently */ }
    return streak;
}

// --- XP (5 per correct answer) ---
function loadXP() {
    try {
        return parseInt(localStorage.getItem('totalXP') || '0', 10) || 0;
    } catch (e) {
        return 0;
    }
}

function addXP(amount) {
    const current = loadXP();
    const updated = current + amount;
    try { localStorage.setItem('totalXP', String(updated)); } catch (e) { /* fail silently */ }
    return updated;
}

// --- Haptics (Android/Chrome only - iOS Safari has no Vibration API, this silently no-ops there) ---
function hapticSuccess() {
    if ('vibrate' in navigator) {
        try { navigator.vibrate(35); } catch (e) { /* fail silently */ }
    }
}

// --- Simple synthesized feedback tones (no external audio files) ---
let sharedAudioCtx = null;
function getAudioCtx() {
    if (!sharedAudioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        sharedAudioCtx = new AC();
    }
    return sharedAudioCtx;
}

function playTone(freq, duration, delay = 0, type = 'sine', gainPeak = 0.14) {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    osc.connect(gain);
    gain.connect(ctx.destination);
    const start = ctx.currentTime + delay;
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(gainPeak, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
    osc.start(start);
    osc.stop(start + duration + 0.02);
}

function playCorrectChime() {
    playTone(523.25, 0.14, 0);      // C5
    playTone(783.99, 0.18, 0.09);   // G5
}

function playWrongBuzz() {
    playTone(174.61, 0.22, 0, 'square', 0.08); // low F3, brief buzz
}

// --- Word helpers ---
function getWordById(wordId) {
    const lessonId = Math.floor(wordId / 10);
    const idx = wordId % 10;
    const w = courseData[lessonId] && courseData[lessonId][idx];
    if (!w) return null;
    return { ...w, wordId, lessonId };
}

// Pull distractor words from anywhere in the course, excluding the word itself
// and any duplicate words/meanings.
function getDistractors(word, count) {
    let pool = [];
    for (const lid in courseData) {
        courseData[lid].forEach((w, i) => {
            const candidateId = lid * 10 + i;
            if (candidateId !== word.wordId && w.word !== word.word && w.meaning !== word.meaning) {
                pool.push({ ...w, wordId: candidateId, lessonId: Number(lid) });
            }
        });
    }
    return shuffle(pool).slice(0, count);
}

// ============================================================
// FLOW STATE
// Shared by several contexts:
//  - 'lesson' mode (Learn tab): fixed 10-word intro + drills + match, marks
//    the lesson complete, returns to the flat lesson list.
//  - 'sentenceDrill' mode (Learn tab): the same 10 words' sentence-fill
//    practice, decoupled from lesson completion - started separately once
//    the lesson itself is done.
//  - 'storyBlock' / 'finalStory' mode: the reading + comprehension check
//    that unlocks after every LESSONS_PER_STORY_BLOCK lessons, and once
//    after the entire course.
//  - 'game' mode (Game tab): free-play, drills only (no intro cards),
//    words can span many lessons, returns to the Game setup screen.
// ============================================================
let flowState = null;

function flowPrefix() {
    return (flowState && flowState.mode === 'game') ? 'game-flow' : 'lesson-flow';
}

function setFlowMode(active) {
    document.body.classList.toggle('in-flow-mode', !!active);
    if (active) {
        const sr = document.getElementById('search-results');
        if (sr) sr.innerHTML = '';
    } else {
        const la = document.getElementById('lesson-flow-action');
        const ga = document.getElementById('game-flow-action');
        if (la) la.innerHTML = '';
        if (ga) ga.innerHTML = '';
    }
}

function startLessonFlow(lessonId) {
    const raw = courseData[lessonId];
    if (!raw) return;
    const words = raw.map((w, i) => ({ ...w, wordId: lessonId * 10 + i, lessonId }));

    // Split into two 5-word batches (second batch is empty for a lesson with fewer than 6 words)
    const batches = [words.slice(0, 5), words.slice(5, 10)].filter(b => b.length > 0);

    const totalSlides = words.length            // intro cards
        + words.length * 3                       // drills (3 per word)
        + words.length;                          // match-the-column (1 per word)

    flowState = {
        mode: 'lesson',
        lessonId,
        words,
        batches,
        batchIndex: 0,
        stage: 'intro',
        introIndex: 0,
        drillQueue: buildDrillQueue(batches[0]),
        drillIndex: 0,
        matchState: null,
        completedSteps: 0,
        correctCount: 0,
        totalAttempts: 0,
        wrongWordIds: new Set(),
        totalSlides,
        dictationBubbles: null,
        dictationSlots: null
    };

    saveLastLesson(lessonId);
    bumpStreak();
    setFlowMode(true);
    if (activePage !== 'page-lesson') {
        goToPage('page-lesson', 'forward');
    }
    window.scrollTo(0, 0);
    renderFlowStage();
}

// Sentence Drill: a separate, optional flow over the same 10 words, started
// on its own from the flat lesson list once the lesson itself is complete.
function startSentenceDrill(lessonId) {
    const raw = courseData[lessonId];
    if (!raw) return;
    const words = raw.map((w, i) => ({ ...w, wordId: lessonId * 10 + i, lessonId }));

    const queue = [];
    words.forEach(w => {
        queue.push({ type: 'sentence-mcq', wordId: w.wordId });
        queue.push({ type: 'sentence-scramble', wordId: w.wordId });
    });

    flowState = {
        mode: 'sentenceDrill',
        lessonId,
        words,
        stage: 'sentenceFill',
        sentenceQueue: shuffle(queue),
        sentenceIndex: 0,
        completedSteps: 0,
        correctCount: 0,
        totalAttempts: 0,
        wrongWordIds: new Set(),
        totalSlides: queue.length,
        dictationBubbles: null,
        dictationSlots: null
    };

    saveLastLesson(lessonId);
    setFlowMode(true);
    if (activePage !== 'page-lesson') {
        goToPage('page-lesson', 'forward');
    }
    window.scrollTo(0, 0);
    renderFlowStage();
}

// Free-play Game session: same 3-activity-per-word drill engine, but no
// intro cards and no per-lesson completion - just a scored run.
function startGameSession(words, label) {
    if (!words || words.length === 0) return;
    const drillQueue = buildDrillQueue(words);

    flowState = {
        mode: 'game',
        words,
        stage: 'drills',
        introIndex: 0,
        drillQueue,
        drillIndex: 0,
        correctCount: 0,
        wrongWordIds: new Set(),
        totalSlides: drillQueue.length,
        dictationBubbles: null,
        dictationSlots: null,
        gameLabel: label
    };

    setFlowMode(true);
    document.getElementById('game-setup-view').style.display = 'none';
    document.getElementById('game-active-view').style.display = 'block';
    window.scrollTo(0, 0);
    renderFlowStage();
}

function buildDrillQueue(words) {
    let queue = [];
    words.forEach(w => {
        queue.push({ type: 'meaning-mcq', wordId: w.wordId });
        queue.push({ type: 'reverse-mcq', wordId: w.wordId });
        queue.push({ type: 'dictation', wordId: w.wordId });
    });
    return shuffle(queue);
}

function currentSlideNumber() {
    if (!flowState) return 0;
    if (flowState.mode === 'game') return flowState.drillIndex + 1;
    if (flowState.mode === 'grammarLesson' || flowState.mode === 'grammarTest') {
        return flowState.slideIndex + 1;
    }
    if (flowState.mode === 'storyBlock' || flowState.mode === 'finalStory') {
        if (flowState.stage === 'story') {
            return flowState.resumeQuestionIndex != null ? (2 + flowState.resumeQuestionIndex) : 1;
        }
        return 2 + flowState.questionIndex;
    }
    return flowState.completedSteps + 1;
}

function updateFlowProgressBar() {
    const inner = document.getElementById(flowPrefix() + '-progress-inner');
    const counter = document.getElementById(flowPrefix() + '-counter');
    if (!flowState || flowState.stage === 'summary') {
        if (inner) inner.style.width = '100%';
        if (counter) counter.innerText = '';
        return;
    }
    const slideNum = currentSlideNumber();
    const pct = Math.round((slideNum / flowState.totalSlides) * 100);
    if (inner) inner.style.width = `${pct}%`;
    if (counter) counter.innerText = `${slideNum}/${flowState.totalSlides}`;
}

function quitFlow() {
    if (!flowState) return;
    if (flowState.stage !== 'summary') {
        if (!confirm('Leave now? Your progress on this session won\'t be saved.')) return;
    }
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    const mode = flowState.mode;
    flowState = null;
    setFlowMode(false);
    if (mode === 'game') {
        document.getElementById('game-active-view').style.display = 'none';
        renderGameSetup();
    } else if (mode === 'grammarLesson' || mode === 'grammarTest') {
        resetLessonPagesToList();
        switchLearnMode('grammar');
    } else {
        renderLessonsPage();
        goToPage('page-lessons', 'back');
    }
}

function renderFlowStage() {
    updateFlowProgressBar();
    if (!flowState) return;
    const stageEl = document.getElementById(flowPrefix() + '-stage');
    if (stageEl) stageEl.scrollTop = 0;
    if (flowState.mode === 'grammarLesson' || flowState.mode === 'grammarTest') {
        if (flowState.stage === 'summary') renderGrammarSummary();
        else renderGrammarSlide();
        return;
    }
    if (flowState.mode === 'storyBlock' || flowState.mode === 'finalStory') {
        if (flowState.stage === 'story') renderStorySlide();
        else if (flowState.stage === 'questions') renderStoryQuestionSlide();
        else if (flowState.stage === 'summary') renderStorySummary();
        return;
    }
    if (flowState.stage === 'intro') renderIntroSlide();
    else if (flowState.stage === 'drills') renderDrillSlide();
    else if (flowState.stage === 'match') renderMatchSlide();
    else if (flowState.stage === 'sentenceFill') renderSentenceFillSlide();
    else if (flowState.stage === 'summary') renderSummarySlide();
}

// ============================================================
// STAGE 1: WORD INTRO CARDS
// ============================================================
function renderIntroSlide() {
    const word = flowState.batches[flowState.batchIndex][flowState.introIndex];
    const stage = document.getElementById(flowPrefix() + '-stage');
    const action = document.getElementById(flowPrefix() + '-action');
    const safeWord = word.word.replace(/'/g, "\\'");

    stage.innerHTML = `
        <div class="intro-card">
            <div class="intro-card-top">
                <span class="english-word">${word.word}</span>
                <span class="pos-tag">${word.pos}</span>
            </div>
            <button class="audio-btn intro-audio-btn" aria-label="Play pronunciation" onclick="speak('${safeWord}')">🔊</button>
            <div class="pronunciation">🗣️ ${word.pron}</div>
            <div class="meaning">👉 ${word.meaning}</div>
            <div class="sentence-box">
                <div class="sentence-en">${word.senEn}</div>
                <div class="sentence-hi">${word.senHi}</div>
            </div>
        </div>
    `;

    action.innerHTML = `<button class="flow-primary-btn" onclick="nextIntroSlide()">Next ▶</button>`;

    // Auto-play on entry, then it's tap-to-replay via the 🔊 button
    setTimeout(() => speak(word.word), 250);
}

function nextIntroSlide() {
    flowState.completedSteps++;
    flowState.introIndex++;
    const batch = flowState.batches[flowState.batchIndex];
    if (flowState.introIndex >= batch.length) {
        flowState.stage = 'drills';
        flowState.drillIndex = 0;
        flowState.drillQueue = buildDrillQueue(batch);
    }
    renderFlowStage();
}

// ============================================================
// STAGE 2: DRILLS (3 types, shuffled)
// ============================================================
function renderDrillSlide() {
    const drill = flowState.drillQueue[flowState.drillIndex];
    const word = getWordById(drill.wordId);
    if (drill.type === 'meaning-mcq') renderMeaningMcq(word);
    else if (drill.type === 'reverse-mcq') renderReverseMcq(word);
    else if (drill.type === 'dictation') renderDictation(word);
}

function renderMeaningMcq(word) {
    const stage = document.getElementById(flowPrefix() + '-stage');
    const action = document.getElementById(flowPrefix() + '-action');
    const safeWord = word.word.replace(/'/g, "\\'");
    const distractors = getDistractors(word, 3);
    const options = shuffle([word.meaning, ...distractors.map(d => d.meaning)]);

    stage.innerHTML = `
        <div class="drill-card">
            <div class="drill-label">What does this mean?</div>
            <div class="drill-prompt-word">
                <span class="english-word">${word.word}</span>
                <button class="audio-btn" aria-label="Play pronunciation" onclick="speak('${safeWord}')">🔊</button>
            </div>
            <div class="pronunciation">🗣️ ${word.pron}</div>
            <div class="drill-options" id="drill-options"></div>
        </div>
    `;
    action.innerHTML = '';

    const optionsEl = document.getElementById('drill-options');
    options.forEach(opt => {
        const btn = document.createElement('button');
        btn.className = 'drill-option-btn';
        btn.innerText = opt;
        btn.onclick = () => checkDrillAnswer(btn, opt, word.meaning, word, optionsEl);
        optionsEl.appendChild(btn);
    });

    setTimeout(() => speak(word.word), 250);
}

function renderReverseMcq(word) {
    const stage = document.getElementById(flowPrefix() + '-stage');
    const action = document.getElementById(flowPrefix() + '-action');
    const distractors = getDistractors(word, 3);
    const options = shuffle([word.word, ...distractors.map(d => d.word)]);

    stage.innerHTML = `
        <div class="drill-card">
            <div class="drill-label">Which word means this?</div>
            <div class="meaning drill-prompt-meaning">👉 ${word.meaning}</div>
            <div class="drill-options" id="drill-options"></div>
            <div id="drill-reveal" class="drill-reveal"></div>
        </div>
    `;
    action.innerHTML = '';

    const optionsEl = document.getElementById('drill-options');
    options.forEach(opt => {
        const btn = document.createElement('button');
        btn.className = 'drill-option-btn';
        btn.innerText = opt;
        btn.onclick = () => checkDrillAnswer(btn, opt, word.word, word, optionsEl, true);
        optionsEl.appendChild(btn);
    });
}

function checkDrillAnswer(btn, selected, correct, word, optionsEl, revealAudio) {
    const allBtns = optionsEl.querySelectorAll('.drill-option-btn');
    allBtns.forEach(b => {
        b.disabled = true;
        if (b.innerText === correct) b.classList.add('correct');
    });

    const isCorrect = selected === correct;
    recordDrillResult(word, isCorrect);

    if (isCorrect) {
        playCorrectChime();
    } else {
        btn.classList.add('wrong');
        playWrongBuzz();
    }

    if (revealAudio) {
        const revealEl = document.getElementById('drill-reveal');
        if (revealEl) {
            const safeWord = word.word.replace(/'/g, "\\'");
            revealEl.innerHTML = `
                <span class="pronunciation">🗣️ ${word.pron}</span>
                <button class="audio-btn-small" aria-label="Listen to pronunciation" onclick="speak('${safeWord}')">🔊</button>
            `;
        }
        setTimeout(() => speak(word.word), 200);
    }

    showFlowContinueBtn();
}

function renderDictation(word) {
    const stage = document.getElementById(flowPrefix() + '-stage');
    const action = document.getElementById(flowPrefix() + '-action');
    const safeWord = word.word.replace(/'/g, "\\'");

    const chars = word.word.toUpperCase().split('');
    const bubbles = shuffleLetterBubbles(chars, 'b');
    flowState.dictationBubbles = bubbles;
    flowState.dictationSlots = new Array(chars.length).fill(null);

    stage.innerHTML = `
        <div class="drill-card">
            <div class="drill-label">Listen and spell the word</div>
            <button class="audio-btn dictation-audio-btn" aria-label="Play word audio" onclick="speak('${safeWord}')">🔊</button>
            <div class="bubble-slots" id="bubble-slots"></div>
            <div class="bubble-pool" id="bubble-pool"></div>
            <div id="drill-feedback" class="drill-feedback"></div>
        </div>
    `;
    action.innerHTML = '';

    renderBubbleUI(word);
    setTimeout(() => speak(word.word), 250);
}

function renderBubbleUI(word) {
    const slotsEl = document.getElementById('bubble-slots');
    const poolEl = document.getElementById('bubble-pool');
    if (!slotsEl || !poolEl) return;

    slotsEl.innerHTML = flowState.dictationSlots.map((bubbleId, i) => {
        const bubble = bubbleId ? flowState.dictationBubbles.find(b => b.id === bubbleId) : null;
        const label = bubble ? (bubble.char === ' ' ? '␣' : bubble.char) : '';
        return `<button class="bubble-slot ${bubble ? 'filled' : ''}" onclick="clearBubbleSlot(${i})" ${bubble ? '' : 'disabled'}>${label}</button>`;
    }).join('');

    poolEl.innerHTML = flowState.dictationBubbles.map(b => {
        const placed = flowState.dictationSlots.includes(b.id);
        const label = b.char === ' ' ? '␣' : b.char;
        return `<button class="letter-bubble ${placed ? 'placed' : ''}" ${placed ? 'disabled' : ''} onclick="placeBubble('${b.id}', '${word.wordId}')">${label}</button>`;
    }).join('');
}

function placeBubble(bubbleId, wordIdStr) {
    const emptyIdx = flowState.dictationSlots.indexOf(null);
    if (emptyIdx === -1) return;
    flowState.dictationSlots[emptyIdx] = bubbleId;
    const word = getWordById(Number(wordIdStr));
    renderBubbleUI(word);

    if (!flowState.dictationSlots.includes(null)) {
        checkDictation(word);
    }
}

function clearBubbleSlot(slotIdx) {
    const bubbleId = flowState.dictationSlots[slotIdx];
    if (!bubbleId) return;
    flowState.dictationSlots[slotIdx] = null;
    const drill = flowState.drillQueue[flowState.drillIndex];
    renderBubbleUI(getWordById(drill.wordId));
}

function checkDictation(word) {
    const attempt = flowState.dictationSlots
        .map(id => flowState.dictationBubbles.find(b => b.id === id).char)
        .join('');
    const isCorrect = attempt === word.word.toUpperCase();

    document.querySelectorAll('.bubble-slot, .letter-bubble').forEach(el => el.disabled = true);

    recordDrillResult(word, isCorrect);

    const feedback = document.getElementById('drill-feedback');
    if (isCorrect) {
        playCorrectChime();
        if (feedback) feedback.innerHTML = `<span class="feedback-correct">✅ Correct!</span>`;
    } else {
        playWrongBuzz();
        if (feedback) feedback.innerHTML = `<span class="feedback-wrong">❌ It was: <b>${word.word}</b></span>`;
        document.querySelectorAll('.bubble-slot').forEach(el => el.classList.add('wrong'));
    }

    showFlowContinueBtn();
}

// ============================================================
// STAGE 4: SENTENCE FILL-IN (after both batches - MCQ + scramble, all 10 words)
// ============================================================
function blankSentence(sentence, targetWord) {
    const escaped = targetWord.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(`\\b${escaped}\\b`, 'i');
    return sentence.replace(re, '_____');
}

function renderSentenceFillSlide() {
    const item = flowState.sentenceQueue[flowState.sentenceIndex];
    const word = getWordById(item.wordId);
    if (item.type === 'sentence-mcq') renderSentenceMcq(word);
    else renderSentenceScramble(word);
}

function renderSentenceMcq(word) {
    const stage = document.getElementById(flowPrefix() + '-stage');
    const action = document.getElementById(flowPrefix() + '-action');
    const blanked = blankSentence(word.senEn, word.word);
    const distractors = getDistractors(word, 3);
    const options = shuffle([word.word, ...distractors.map(d => d.word)]);

    stage.innerHTML = `
        <div class="drill-card">
            <div class="drill-label">Fill in the blank</div>
            <div class="sentence-fill-box">
                <div class="sentence-fill-en">${blanked}</div>
                <div class="sentence-fill-hi">${word.senHi}</div>
            </div>
            <div class="drill-options" id="drill-options"></div>
        </div>
    `;
    action.innerHTML = '';

    const optionsEl = document.getElementById('drill-options');
    options.forEach(opt => {
        const btn = document.createElement('button');
        btn.className = 'drill-option-btn';
        btn.innerText = opt;
        btn.onclick = () => checkSentenceMcqAnswer(btn, opt, word, optionsEl);
        optionsEl.appendChild(btn);
    });
}

function checkSentenceMcqAnswer(btn, selected, word, optionsEl) {
    const allBtns = optionsEl.querySelectorAll('.drill-option-btn');
    allBtns.forEach(b => {
        b.disabled = true;
        if (b.innerText === word.word) b.classList.add('correct');
    });
    const isCorrect = selected === word.word;
    recordDrillResult(word, isCorrect);
    if (isCorrect) {
        playCorrectChime();
    } else {
        btn.classList.add('wrong');
        playWrongBuzz();
    }
    showFlowContinueBtn();
}

function renderSentenceScramble(word) {
    const stage = document.getElementById(flowPrefix() + '-stage');
    const action = document.getElementById(flowPrefix() + '-action');
    const safeWord = word.word.replace(/'/g, "\\'");
    const blanked = blankSentence(word.senEn, word.word);

    const chars = word.word.toUpperCase().split('');
    const bubbles = shuffleLetterBubbles(chars, 'sb');
    flowState.dictationBubbles = bubbles;
    flowState.dictationSlots = new Array(chars.length).fill(null);

    stage.innerHTML = `
        <div class="drill-card">
            <div class="drill-label">Fill in the blank - spell the missing word</div>
            <div class="sentence-fill-box">
                <div class="sentence-fill-en">${blanked}</div>
                <div class="sentence-fill-hi">${word.senHi}</div>
            </div>
            <button class="audio-btn dictation-audio-btn" aria-label="Play word audio" onclick="speak('${safeWord}')">🔊</button>
            <div class="bubble-slots" id="bubble-slots"></div>
            <div class="bubble-pool" id="bubble-pool"></div>
            <div id="drill-feedback" class="drill-feedback"></div>
        </div>
    `;
    action.innerHTML = '';

    renderSentenceBubbleUI(word);
}

function renderSentenceBubbleUI(word) {
    const slotsEl = document.getElementById('bubble-slots');
    const poolEl = document.getElementById('bubble-pool');
    if (!slotsEl || !poolEl) return;

    slotsEl.innerHTML = flowState.dictationSlots.map((bubbleId, i) => {
        const bubble = bubbleId ? flowState.dictationBubbles.find(b => b.id === bubbleId) : null;
        const label = bubble ? (bubble.char === ' ' ? '␣' : bubble.char) : '';
        return `<button class="bubble-slot ${bubble ? 'filled' : ''}" onclick="clearSentenceBubbleSlot(${i})" ${bubble ? '' : 'disabled'}>${label}</button>`;
    }).join('');

    poolEl.innerHTML = flowState.dictationBubbles.map(b => {
        const placed = flowState.dictationSlots.includes(b.id);
        const label = b.char === ' ' ? '␣' : b.char;
        return `<button class="letter-bubble ${placed ? 'placed' : ''}" ${placed ? 'disabled' : ''} onclick="placeSentenceBubble('${b.id}', '${word.wordId}')">${label}</button>`;
    }).join('');
}

function placeSentenceBubble(bubbleId, wordIdStr) {
    const emptyIdx = flowState.dictationSlots.indexOf(null);
    if (emptyIdx === -1) return;
    flowState.dictationSlots[emptyIdx] = bubbleId;
    const word = getWordById(Number(wordIdStr));
    renderSentenceBubbleUI(word);

    if (!flowState.dictationSlots.includes(null)) {
        checkSentenceScrambleAnswer(word);
    }
}

function clearSentenceBubbleSlot(slotIdx) {
    const bubbleId = flowState.dictationSlots[slotIdx];
    if (!bubbleId) return;
    flowState.dictationSlots[slotIdx] = null;
    const item = flowState.sentenceQueue[flowState.sentenceIndex];
    renderSentenceBubbleUI(getWordById(item.wordId));
}

function checkSentenceScrambleAnswer(word) {
    const attempt = flowState.dictationSlots
        .map(id => flowState.dictationBubbles.find(b => b.id === id).char)
        .join('');
    const isCorrect = attempt === word.word.toUpperCase();

    document.querySelectorAll('.bubble-slot, .letter-bubble').forEach(el => el.disabled = true);

    recordDrillResult(word, isCorrect);

    const feedback = document.getElementById('drill-feedback');
    if (isCorrect) {
        playCorrectChime();
        if (feedback) feedback.innerHTML = `<span class="feedback-correct">✅ Correct!</span>`;
    } else {
        playWrongBuzz();
        if (feedback) feedback.innerHTML = `<span class="feedback-wrong">❌ It was: <b>${word.word}</b></span>`;
        document.querySelectorAll('.bubble-slot').forEach(el => el.classList.add('wrong'));
    }

    showFlowContinueBtn();
}

function nextSentenceSlide() {
    flowState.completedSteps++;
    flowState.sentenceIndex++;
    if (flowState.sentenceIndex >= flowState.sentenceQueue.length) {
        finishFlow();
    } else {
        renderFlowStage();
    }
}

function recordDrillResult(word, isCorrect) {
    flowState.correctCount += isCorrect ? 1 : 0;
    flowState.totalAttempts = (flowState.totalAttempts || 0) + 1;
    if (!isCorrect) flowState.wrongWordIds.add(word.wordId);

    if (isCorrect) {
        addXP(5);
        hapticSuccess();
    }

    // Feed the shared mistake bank / word stats so a future Game rework can reuse it
    const bank = loadMistakeBank();
    const stats = loadWordStats();
    const key = `${word.lessonId}-${word.word}`;
    if (!stats[key]) stats[key] = { wrong: 0 };

    if (isCorrect) {
        stats[key].wrong = Math.max(0, stats[key].wrong - 1);
        if (bank[key]) { delete bank[key]; saveMistakeBank(bank); }
    } else {
        stats[key].wrong += 1;
        bank[key] = {
            word: word.word, pron: word.pron, meaning: word.meaning,
            senEn: word.senEn, senHi: word.senHi, lesson: word.lessonId
        };
        saveMistakeBank(bank);
    }
    saveWordStats(stats);
}

function showFlowContinueBtn() {
    const action = document.getElementById(flowPrefix() + '-action');
    const handler = flowState.stage === 'sentenceFill' ? 'nextSentenceSlide' : 'nextDrillSlide';
    action.innerHTML = `<button class="flow-primary-btn" onclick="${handler}()">Continue ▶</button>`;
}

function nextDrillSlide() {
    flowState.completedSteps++;
    flowState.drillIndex++;
    if (flowState.drillIndex >= flowState.drillQueue.length) {
        if (flowState.mode === 'game') {
            finishFlow();
        } else {
            startMatchStage();
        }
    } else {
        renderFlowStage();
    }
}

// ============================================================
// STAGE 2b: MATCH THE COLUMN (after each 5-word batch)
// English words in column 1, Hinglish meanings in column 2, shuffled independently.
// Tap a word -> highlights green. Tap a meaning -> green if it's the right pair
// (both fade out and are removed), red flash + reset if wrong.
// ============================================================
function startMatchStage() {
    const batch = flowState.batches[flowState.batchIndex];
    flowState.stage = 'match';
    flowState.matchState = {
        words: shuffle(batch.map(w => ({ wordId: w.wordId, text: w.word }))),
        meanings: shuffle(batch.map(w => ({ wordId: w.wordId, text: w.meaning }))),
        matchedIds: new Set(),
        selectedWordId: null,
        selectedMeaningId: null
    };
    renderFlowStage();
}

function renderMatchSlide() {
    const stage = document.getElementById(flowPrefix() + '-stage');
    const action = document.getElementById(flowPrefix() + '-action');
    const m = flowState.matchState;

    const wordCol = m.words.map(w => {
        if (m.matchedIds.has(w.wordId)) return `<div class="match-item match-item-matched" aria-hidden="true"></div>`;
        const isSelected = m.selectedWordId === w.wordId;
        return `<button class="match-item ${isSelected ? 'match-selected' : ''}" onclick="handleMatchWordTap(${w.wordId})">${w.text}</button>`;
    }).join('');

    const meaningCol = m.meanings.map(w => {
        if (m.matchedIds.has(w.wordId)) return `<div class="match-item match-item-matched" aria-hidden="true"></div>`;
        const isSelected = m.selectedMeaningId === w.wordId;
        return `<button class="match-item ${isSelected ? 'match-selected' : ''}" onclick="handleMatchMeaningTap(${w.wordId})">${w.text}</button>`;
    }).join('');

    stage.innerHTML = `
        <div class="drill-card">
            <div class="drill-label">Match each word with its meaning</div>
            <div class="match-columns">
                <div class="match-col">${wordCol}</div>
                <div class="match-col">${meaningCol}</div>
            </div>
        </div>
    `;
    action.innerHTML = '';
}

function handleMatchWordTap(wordId) {
    const m = flowState.matchState;
    if (m.matchedIds.has(wordId)) return;
    m.selectedWordId = wordId;
    if (m.selectedMeaningId !== null) {
        resolveMatchAttempt();
    } else {
        renderMatchSlide();
    }
}

function handleMatchMeaningTap(wordId) {
    const m = flowState.matchState;
    if (m.matchedIds.has(wordId)) return;
    m.selectedMeaningId = wordId;
    if (m.selectedWordId !== null) {
        resolveMatchAttempt();
    } else {
        renderMatchSlide();
    }
}

function resolveMatchAttempt() {
    const m = flowState.matchState;
    const isCorrect = m.selectedWordId === m.selectedMeaningId;

    // Paint both selected buttons green/red before deciding what happens next
    const stage = document.getElementById(flowPrefix() + '-stage');
    const buttons = stage.querySelectorAll('.match-item.match-selected');
    buttons.forEach(b => b.classList.add(isCorrect ? 'match-correct' : 'match-wrong'));

    if (isCorrect) {
        flowState.completedSteps++;
        flowState.correctCount++;
        flowState.totalAttempts++;
        addXP(5);
        hapticSuccess();
        playCorrectChime();
        m.matchedIds.add(m.selectedWordId);
        m.selectedWordId = null;
        m.selectedMeaningId = null;
        setTimeout(() => {
            if (m.matchedIds.size >= flowState.batches[flowState.batchIndex].length) {
                finishMatchStage();
            } else {
                renderMatchSlide();
            }
        }, 450);
    } else {
        flowState.totalAttempts++;
        playWrongBuzz();
        setTimeout(() => {
            m.selectedWordId = null;
            m.selectedMeaningId = null;
            renderMatchSlide();
        }, 500);
    }
}

function finishMatchStage() {
    if (flowState.batchIndex === 0 && flowState.batches.length > 1) {
        // Move on to the second batch of 5 words
        flowState.batchIndex = 1;
        flowState.stage = 'intro';
        flowState.introIndex = 0;
        renderFlowStage();
    } else {
        // Words + drills + match done - the lesson is complete. Sentence
        // Drill is a separate, optional activity started from the list.
        finishFlow();
    }
}

// ============================================================
// STAGE 3 / GAME RESULTS: SUMMARY
// ============================================================
function finishFlow() {
    if (flowState.mode === 'lesson') {
        markLessonComplete(flowState.lessonId);
    } else if (flowState.mode === 'sentenceDrill') {
        markSentenceDrillComplete(flowState.lessonId);
    } else {
        saveGameSessionResult();
    }
    flowState.stage = 'summary';
    renderFlowStage();
}

function saveGameSessionResult() {
    const total = flowState.drillQueue.length;
    const history = loadGameHistory();
    history.unshift({
        date: new Date().toISOString(),
        mode: flowState.gameLabel,
        score: flowState.correctCount,
        total
    });
    saveGameHistory(history.slice(0, 30)); // keep the most recent 30 sessions
}

function renderSummarySlide() {
    if (flowState.mode === 'game') { renderGameSummary(); return; }

    const stage = document.getElementById(flowPrefix() + '-stage');
    const action = document.getElementById(flowPrefix() + '-action');
    const total = flowState.totalAttempts || 0;
    const accuracy = total > 0 ? Math.round((flowState.correctCount / total) * 100) : 100;
    const streak = loadSuperStreak();

    const wordRows = flowState.words.map(w => `
        <div class="summary-word-row">
            <span>${w.word}</span>
            <span class="text-muted">${w.meaning}</span>
        </div>
    `).join('');

    stage.innerHTML = `
        <div class="summary-card">
            <div class="summary-emoji">${accuracy >= 80 ? '🎉' : accuracy >= 50 ? '👍' : '💪'}</div>
            <h2 class="summary-accuracy">${accuracy}% Accuracy</h2>
            <p class="text-muted">${flowState.correctCount}/${total} correct</p>
            <div class="summary-streak">🔥 Streak: ${streak.count} day${streak.count === 1 ? '' : 's'}</div>
            <div class="summary-word-list">${wordRows}</div>
        </div>
    `;
    action.innerHTML = `<button class="flow-primary-btn" onclick="finishAndReturn()">Done</button>`;
}

function renderGameSummary() {
    const stage = document.getElementById('game-flow-stage');
    const action = document.getElementById('game-flow-action');
    const total = flowState.drillQueue.length;
    const score = flowState.correctCount;
    const pct = total > 0 ? Math.round((score / total) * 100) : 0;

    let emoji = '💪';
    if (pct === 100) emoji = '🏆';
    else if (pct >= 80) emoji = '🎉';
    else if (pct >= 50) emoji = '👍';

    const wrongWords = [...flowState.wrongWordIds].map(id => getWordById(id)).filter(Boolean);
    const wrongListHtml = wrongWords.length > 0
        ? `<h4 class="game-summary-missed-title">Missed words (saved to your Mistake Bank):</h4>` +
          wrongWords.map(w => `
                <div class="wrong-item">
                    <div class="wrong-item-word">${w.word} <span class="wrong-item-lesson">(Lesson ${w.lessonId})</span></div>
                    <div class="wrong-item-answer">Correct answer: <b>${w.meaning}</b></div>
                </div>
          `).join('')
        : `<h4 class="game-summary-perfect">Perfect score! 🎉</h4>`;

    stage.innerHTML = `
        <div class="summary-card">
            <div class="summary-emoji">${emoji}</div>
            <h2 class="summary-accuracy">${score} / ${total} (${pct}%)</h2>
            <p class="text-muted">${flowState.gameLabel}</p>
            <div class="summary-word-list game-summary-wrong-list">${wrongListHtml}</div>
        </div>
    `;
    action.innerHTML = `<button class="flow-primary-btn" onclick="finishAndReturn()">Done</button>`;
}

function finishAndReturn() {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    const mode = flowState.mode;
    flowState = null;
    setFlowMode(false);
    if (mode === 'game') {
        document.getElementById('game-active-view').style.display = 'none';
        renderGameSetup();
    } else if (mode === 'grammarLesson' || mode === 'grammarTest') {
        resetLessonPagesToList();
        switchLearnMode('grammar');
    } else {
        renderLessonsPage();
        goToPage('page-lessons', 'back');
    }
}

// ============================================================
// STORY CHECKPOINTS (every LESSONS_PER_STORY_BLOCK lessons, plus one final
// graduation story once the whole course is complete)
// Story slide (with tap-to-view vocab) -> 2 questions -> summary
// ============================================================
function getCurrentStory() {
    return flowState.mode === 'finalStory' ? finalStory : storyMeta[flowState.blockNum];
}

function getStoryLessonIds() {
    if (flowState.mode === 'finalStory') {
        return Object.keys(courseData).map(Number);
    }
    return storyBlockLessons(flowState.blockNum);
}

function getStoryWords() {
    const ids = getStoryLessonIds();
    let words = [];
    ids.forEach(lid => (courseData[lid] || []).forEach(w => words.push(w)));
    return words;
}

function startStoryBlock(blockNum) {
    if (!isStoryBlockUnlocked(blockNum)) return;
    const story = storyMeta[blockNum];
    if (!story) return;

    flowState = {
        mode: 'storyBlock',
        blockNum,
        stage: 'story',
        questionIndex: 0,
        resumeQuestionIndex: null,
        questionStates: {},
        correctCount: 0,
        totalSlides: 1 + story.questions.length
    };

    setFlowMode(true);
    if (activePage !== 'page-lesson') {
        goToPage('page-lesson', 'forward');
    }
    window.scrollTo(0, 0);
    renderFlowStage();
}

function startFinalStory() {
    if (!isFinalStoryUnlocked()) return;
    const story = (typeof finalStory !== 'undefined') ? finalStory : null;
    if (!story) return;

    flowState = {
        mode: 'finalStory',
        stage: 'story',
        questionIndex: 0,
        resumeQuestionIndex: null,
        questionStates: {},
        correctCount: 0,
        totalSlides: 1 + story.questions.length
    };

    setFlowMode(true);
    if (activePage !== 'page-lesson') {
        goToPage('page-lesson', 'forward');
    }
    window.scrollTo(0, 0);
    renderFlowStage();
}

function renderStorySlide() {
    const story = getCurrentStory();
    const stage = document.getElementById('lesson-flow-stage');
    const action = document.getElementById('lesson-flow-action');
    const storyWords = getStoryWords();
    const isFinal = flowState.mode === 'finalStory';

    const sentencesHtml = story.sentences.map(s => `
        <p class="story-sentence-en">${highlightStoryWords(s.en, storyWords)}</p>
        <p class="story-sentence-hi">${s.hi}</p>
    `).join('');

    stage.innerHTML = `
        <div class="story-card">
            <div class="story-card-top">
                <h3 class="story-title">${isFinal ? '🏆' : '📖'} ${story.title}</h3>
                <button class="audio-btn story-narrate-btn" aria-label="Read story aloud" onclick="narrateStory()">🔊</button>
            </div>
            <p class="story-hint">Tap any word for its meaning.</p>
            <div class="story-body">${sentencesHtml}</div>
            <div id="story-word-popover" class="story-word-popover" style="display:none;"></div>
        </div>
    `;
    const resumeIdx = flowState.resumeQuestionIndex;
    const btnLabel = resumeIdx != null ? `Continue to Question ${resumeIdx + 1} ▶` : 'Continue to Questions ▶';
    action.innerHTML = `<button class="flow-primary-btn" onclick="startStoryQuestions()">${btnLabel}</button>`;
}

// Wraps any word in the sentence that belongs to this story's vocabulary
// in a tappable span, so the learner can check its meaning inline.
function highlightStoryWords(sentence, storyWords) {
    const wordSet = new Map();
    storyWords.forEach(w => wordSet.set(w.word.toLowerCase(), w.word));

    return sentence.split(/(\s+)/).map(token => {
        const stripped = token.replace(/[.,!?]/g, '');
        const match = wordSet.get(stripped.toLowerCase());
        if (!match) return token;
        const trailingPunct = token.slice(stripped.length);
        const safeWord = match.replace(/'/g, "\\'");
        return `<span class="story-word" onclick="showStoryWordPopover('${safeWord}')">${stripped}</span>${trailingPunct}`;
    }).join('');
}

function showStoryWordPopover(wordText) {
    const storyWords = getStoryWords();
    const found = storyWords.find(w => w.word.toLowerCase() === wordText.toLowerCase());
    const popover = document.getElementById('story-word-popover');
    if (!popover || !found) return;

    const safeWord = found.word.replace(/'/g, "\\'");
    popover.style.display = 'block';
    popover.innerHTML = `
        <div class="story-popover-word">${found.word}</div>
        <div class="pronunciation">🗣️ ${found.pron}</div>
        <div class="meaning">👉 ${found.meaning}</div>
        <button class="audio-btn-small" aria-label="Play pronunciation" onclick="speak('${safeWord}')">🔊</button>
    `;
    speak(found.word);
}

function narrateStory() {
    if (audioSettings.muted) return;
    const story = getCurrentStory();
    if (!story || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    story.sentences.forEach((s, i) => {
        const utter = new SpeechSynthesisUtterance(s.en);
        utter.lang = 'en-IN';
        if (cachedIndianVoice) utter.voice = cachedIndianVoice;
        utter.rate = audioSettings.rate;
        window.speechSynthesis.speak(utter);
    });
}

function startStoryQuestions() {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    flowState.stage = 'questions';
    if (flowState.resumeQuestionIndex != null) {
        flowState.questionIndex = flowState.resumeQuestionIndex;
        flowState.resumeQuestionIndex = null;
    } else {
        flowState.questionIndex = 0;
    }
    renderFlowStage();
}

function backToStory() {
    if (!flowState || flowState.stage !== 'questions') return;
    flowState.resumeQuestionIndex = flowState.questionIndex;
    flowState.stage = 'story';
    renderFlowStage();
}

function renderStoryActionBar(showContinue) {
    const action = document.getElementById('lesson-flow-action');
    if (!action) return;
    if (showContinue) {
        action.innerHTML = `
            <div class="flow-action-row">
                <button class="flow-back-btn" onclick="backToStory()" aria-label="Back to story">◀ Story</button>
                <button class="flow-primary-btn" onclick="nextStoryQuestion()">Continue ▶</button>
            </div>
        `;
    } else {
        action.innerHTML = `
            <div class="flow-action-row">
                <button class="flow-back-btn" onclick="backToStory()" aria-label="Back to story">◀ Story</button>
            </div>
        `;
    }
}

function renderStoryQuestionSlide() {
    const story = getCurrentStory();
    const idx = flowState.questionIndex;
    const q = story.questions[idx];
    const qType = q.type || 'mcq';
    const stage = document.getElementById('lesson-flow-stage');

    if (!flowState.questionStates) flowState.questionStates = {};
    if (!flowState.questionStates[idx]) {
        const opts = qType === 'tf' ? ['True', 'False'] : shuffle([...q.options]);
        flowState.questionStates[idx] = { shuffledOptions: opts, selected: null, isCorrect: false };
    }
    const qState = flowState.questionStates[idx];

    const typeBadges = {
        mcq: 'Multiple Choice',
        fill: 'Fill in the Blank',
        translation: 'Translation',
        tf: 'True (✓) / False (✕)'
    };
    const badge = typeBadges[qType] || 'Question';

    let promptHtml = '';
    if (qType === 'fill') {
        promptHtml = `
            <div class="sentence-fill-box">
                <div class="sentence-fill-en">${q.q}</div>
                ${q.hi ? `<div class="sentence-fill-hi">${q.hi}</div>` : ''}
            </div>
        `;
    } else if (qType === 'translation') {
        promptHtml = `
            <div class="sentence-fill-box">
                <div class="sentence-fill-en">${q.q}</div>
                ${q.promptLabel ? `<div class="sentence-fill-hi">${q.promptLabel}</div>` : `<div class="sentence-fill-hi">Choose the matching English sentence</div>`}
            </div>
        `;
    } else if (qType === 'tf') {
        const cleanText = q.q.replace(/^True or False:\s*/i, '');
        promptHtml = `<p class="story-question-text">${cleanText}</p>`;
    } else {
        promptHtml = `<p class="story-question-text">${q.q}</p>`;
    }

    stage.innerHTML = `
        <div class="drill-card">
            <div class="drill-label">Question ${idx + 1} of ${story.questions.length} · ${badge}</div>
            ${promptHtml}
            <div class="drill-options ${qType === 'tf' ? 'drill-options-tf' : ''}" id="drill-options"></div>
        </div>
    `;

    const optionsEl = document.getElementById('drill-options');
    const alreadyAnswered = qState.selected !== null;

    qState.shuffledOptions.forEach(opt => {
        const btn = document.createElement('button');
        btn.className = 'drill-option-btn';
        btn.innerText = qType === 'tf'
            ? (opt === 'True' ? 'True (✓)' : 'False (✕)')
            : opt;
        btn.dataset.value = opt;
        if (alreadyAnswered) {
            btn.disabled = true;
            if (opt === q.correct) btn.classList.add('correct');
            else if (opt === qState.selected && !qState.isCorrect) btn.classList.add('wrong');
        } else {
            btn.onclick = () => checkStoryQuestionAnswer(btn, opt, q.correct, optionsEl);
        }
        optionsEl.appendChild(btn);
    });

    renderStoryActionBar(alreadyAnswered);
}

function checkStoryQuestionAnswer(btn, selected, correct, optionsEl) {
    const idx = flowState.questionIndex;
    const qState = flowState.questionStates && flowState.questionStates[idx];
    if (qState && qState.selected !== null) return;

    const allBtns = optionsEl.querySelectorAll('.drill-option-btn');
    allBtns.forEach(b => {
        b.disabled = true;
        if ((b.dataset.value || b.innerText) === correct) b.classList.add('correct');
    });

    const isCorrect = selected === correct;
    if (qState) {
        qState.selected = selected;
        qState.isCorrect = isCorrect;
    }

    if (isCorrect) {
        flowState.correctCount++;
        addXP(5);
        hapticSuccess();
        playCorrectChime();
    } else {
        btn.classList.add('wrong');
        playWrongBuzz();
    }

    renderStoryActionBar(true);
}

function nextStoryQuestion() {
    const story = getCurrentStory();
    flowState.questionIndex++;
    if (flowState.questionIndex >= story.questions.length) {
        finishStoryFlow();
    } else {
        renderFlowStage();
    }
}

function finishStoryFlow() {
    if (flowState.mode === 'finalStory') {
        markFinalStoryComplete();
    } else {
        markStoryBlockComplete(flowState.blockNum);
    }
    flowState.stage = 'summary';
    renderFlowStage();
}

function renderStorySummary() {
    const story = getCurrentStory();
    const stage = document.getElementById('lesson-flow-stage');
    const action = document.getElementById('lesson-flow-action');
    const total = story.questions.length;
    const accuracy = total > 0 ? Math.round((flowState.correctCount / total) * 100) : 100;

    if (flowState.mode === 'finalStory') {
        stage.innerHTML = `
            <div class="summary-card certificate-card">
                <div class="summary-emoji">🏆</div>
                <h2 class="summary-accuracy">${story.certificateTitle || 'A1 English Complete!'}</h2>
                <p class="text-muted">${story.certificateMessage || "You've completed the course."}</p>
                <p class="text-muted">${flowState.correctCount}/${total} correct</p>
            </div>
        `;
    } else {
        stage.innerHTML = `
            <div class="summary-card">
                <div class="summary-emoji">${accuracy === 100 ? '🏆' : accuracy >= 50 ? '🎉' : '💪'}</div>
                <h2 class="summary-accuracy">Story Complete!</h2>
                <p class="text-muted">${story.title} · ${flowState.correctCount}/${total} correct</p>
            </div>
        `;
    }
    action.innerHTML = `<button class="flow-primary-btn" onclick="finishAndReturn()">Done</button>`;
}

// ============================================================
// GRAMMAR TAB (A1 Hinglish Lessons + Concept Tests)
// ============================================================
let openGrammarConceptId = null;

function loadGrammarProgress() {
    try {
        return JSON.parse(localStorage.getItem('grammarLessonProgress') || '{}');
    } catch (e) {
        return {};
    }
}

function isGrammarLessonComplete(lessonId) {
    return !!loadGrammarProgress()[lessonId];
}

function markGrammarLessonComplete(lessonId) {
    const p = loadGrammarProgress();
    p[lessonId] = { completedAt: Date.now() };
    try { localStorage.setItem('grammarLessonProgress', JSON.stringify(p)); } catch (e) { /* fail silently */ }
}

function loadGrammarTestProgress() {
    try {
        return JSON.parse(localStorage.getItem('grammarTestProgress') || '{}');
    } catch (e) {
        return {};
    }
}

function isGrammarTestComplete(conceptId) {
    return !!loadGrammarTestProgress()[conceptId];
}

function markGrammarTestComplete(conceptId) {
    const p = loadGrammarTestProgress();
    p[conceptId] = { completedAt: Date.now() };
    try { localStorage.setItem('grammarTestProgress', JSON.stringify(p)); } catch (e) { /* fail silently */ }
}

function isGrammarConceptLessonsDone(concept) {
    return concept.lessons.every(l => isGrammarLessonComplete(l.id));
}

function escapeHtmlAttr(str) {
    return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/"/g, '&quot;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
}

function escapeHtmlText(str) {
    return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
}

function findNextGrammarAction() {
    if (typeof grammarCurriculum === 'undefined') return null;
    for (const c of grammarCurriculum) {
        for (const l of c.lessons) {
            if (!isGrammarLessonComplete(l.id)) {
                return { kind: 'lesson', concept: c, lesson: l };
            }
        }
        if (c.test && !isGrammarTestComplete(c.id)) {
            return { kind: 'test', concept: c };
        }
    }
    return null;
}

function renderGrammarPage() {
    const continueWrap = document.getElementById('grammar-continue-wrap');
    const listEl = document.getElementById('grammar-concept-list');
    if (!listEl || typeof grammarCurriculum === 'undefined') return;

    let totalLessons = 0;
    let doneLessons = 0;
    let totalTests = 0;
    let doneTests = 0;
    grammarCurriculum.forEach(c => {
        totalLessons += c.lessons.length;
        doneLessons += c.lessons.filter(l => isGrammarLessonComplete(l.id)).length;
        if (c.test) {
            totalTests++;
            if (isGrammarTestComplete(c.id)) doneTests++;
        }
    });

    const nextAction = findNextGrammarAction();
    if (openGrammarConceptId === null) {
        openGrammarConceptId = nextAction ? nextAction.concept.id : grammarCurriculum[0].id;
    }

    if (continueWrap) {
        let html = `<div class="grammar-overview-bar"><span>A1 Grammar Journey</span><span>${doneLessons}/${totalLessons} lessons · ${doneTests}/${totalTests} tests</span></div>`;
        if (nextAction) {
            if (nextAction.kind === 'lesson') {
                html += `
                    <div class="continue-card" onclick="startGrammarLesson('${nextAction.concept.id}', '${nextAction.lesson.id}')">
                        <div>
                            <div class="continue-card-label">Agla Grammar Lesson</div>
                            <div class="continue-card-title">${nextAction.concept.icon} ${escapeHtmlText(nextAction.lesson.title)}</div>
                        </div>
                        <span class="continue-card-arrow">▶</span>
                    </div>
                `;
            } else {
                html += `
                    <div class="continue-card" onclick="startGrammarTest('${nextAction.concept.id}')">
                        <div>
                            <div class="continue-card-label">Concept Test Ready!</div>
                            <div class="continue-card-title">🏆 ${escapeHtmlText(nextAction.concept.test.title)}</div>
                        </div>
                        <span class="continue-card-arrow">▶</span>
                    </div>
                `;
            }
        }
        continueWrap.innerHTML = html;
    }

    listEl.innerHTML = grammarCurriculum.map(c => {
        const conceptDoneLessons = c.lessons.filter(l => isGrammarLessonComplete(l.id)).length;
        const allLessonsDone = conceptDoneLessons === c.lessons.length;
        const testDone = c.test ? isGrammarTestComplete(c.id) : true;
        const conceptComplete = allLessonsDone && testDone;
        const isOpen = openGrammarConceptId === c.id;

        const lessonsHtml = c.lessons.map((l, idx) => {
            const done = isGrammarLessonComplete(l.id);
            return `
                <div class="grammar-lesson-row ${done ? 'is-complete' : ''}">
                    <div class="lesson-row-main">
                        <span class="lesson-row-status">${done ? '✅' : '📘'}</span>
                        <div class="lesson-row-info">
                            <div class="lesson-row-title">Lesson ${c.num}.${idx + 1}: ${escapeHtmlText(l.title)}</div>
                            <div class="lesson-row-sub">${escapeHtmlText(l.sub)}</div>
                        </div>
                    </div>
                    <button class="lesson-row-start-btn" onclick="startGrammarLesson('${c.id}', '${l.id}')">${done ? 'Review' : 'Start'} ▶</button>
                </div>
            `;
        }).join('');

        let testHtml = '';
        if (c.test) {
            const unlocked = allLessonsDone;
            testHtml = `
                <div class="story-row grammar-test-row ${testDone ? 'is-complete' : ''} ${!unlocked ? 'is-locked' : ''}">
                    <div class="lesson-row-main">
                        <span class="lesson-row-status">${testDone ? '✅' : unlocked ? '🏆' : '🔒'}</span>
                        <div class="lesson-row-info">
                            <div class="lesson-row-title">${escapeHtmlText(c.test.title)}</div>
                            <div class="lesson-row-sub">${unlocked ? escapeHtmlText(c.test.sub) : `Unlock karne ke liye is concept ke sabhi ${c.lessons.length} lessons complete karo`}</div>
                        </div>
                    </div>
                    <button class="lesson-row-start-btn story-start-btn" ${!unlocked ? 'disabled' : ''} onclick="startGrammarTest('${c.id}')">
                        ${!unlocked ? '🔒 Locked' : testDone ? 'Retake' : 'Start Test'} ▶
                    </button>
                </div>
            `;
        }

        return `
            <div class="grammar-concept-card ${conceptComplete ? 'is-complete' : ''}">
                <button class="grammar-concept-header" onclick="toggleGrammarConcept('${c.id}')" aria-expanded="${isOpen}">
                    <span class="grammar-concept-icon">${c.icon}</span>
                    <div class="grammar-concept-info">
                        <div class="grammar-concept-title">Concept ${c.num}: ${escapeHtmlText(c.title)}</div>
                        <div class="grammar-concept-sub">${escapeHtmlText(c.sub)}</div>
                    </div>
                    <div class="grammar-concept-meta">
                        <span class="grammar-concept-badge">${conceptDoneLessons}/${c.lessons.length}</span>
                        <span class="lesson-preview-toggle ${isOpen ? 'is-open' : ''}">▼</span>
                    </div>
                </button>
                <div class="grammar-concept-body" style="display:${isOpen ? 'flex' : 'none'};">
                    ${lessonsHtml}
                    ${testHtml}
                </div>
            </div>
        `;
    }).join('');
}

function toggleGrammarConcept(conceptId) {
    openGrammarConceptId = (openGrammarConceptId === conceptId) ? '' : conceptId;
    renderGrammarPage();
}

function launchGrammarFlow(stateObj) {
    flowState = stateObj;
    setFlowMode(true);
    const learnPages = document.getElementById('learn-pages');
    if (learnPages) learnPages.style.display = 'block';
    if (activePage !== 'page-lesson') {
        goToPage('page-lesson', 'forward');
    }
    window.scrollTo(0, 0);
    renderFlowStage();
}

function startGrammarLesson(conceptId, lessonId) {
    if (typeof grammarCurriculum === 'undefined') return;
    const concept = grammarCurriculum.find(c => c.id === conceptId);
    const lesson = concept && concept.lessons.find(l => l.id === lessonId);
    if (!concept || !lesson) return;

    const totalQuestions = lesson.slides.filter(s => s.type !== 'teach').length;
    launchGrammarFlow({
        mode: 'grammarLesson',
        conceptId,
        lessonId,
        title: lesson.title,
        slides: lesson.slides,
        slideIndex: 0,
        stage: 'active',
        totalSlides: lesson.slides.length,
        totalQuestions,
        correctCount: 0,
        slideStates: {}
    });
}

function startGrammarTest(conceptId) {
    if (typeof grammarCurriculum === 'undefined') return;
    const concept = grammarCurriculum.find(c => c.id === conceptId);
    if (!concept || !concept.test || !isGrammarConceptLessonsDone(concept)) return;

    launchGrammarFlow({
        mode: 'grammarTest',
        conceptId,
        title: concept.test.title,
        slides: concept.test.questions,
        slideIndex: 0,
        stage: 'active',
        totalSlides: concept.test.questions.length,
        totalQuestions: concept.test.questions.length,
        correctCount: 0,
        slideStates: {}
    });
}

function renderGrammarSlide() {
    const slide = flowState.slides[flowState.slideIndex];
    if (!slide) return;
    if (slide.type === 'teach') {
        renderGrammarTeachSlide(slide);
    } else {
        renderGrammarQuestionSlide(slide);
    }
}

function renderGrammarTeachSlide(slide) {
    const stage = document.getElementById('lesson-flow-stage');
    const action = document.getElementById('lesson-flow-action');

    let compareHtml = '';
    if (slide.compare) {
        const hiPills = slide.compare.hindiFormula.map(p => `<span class="grammar-formula-pill">${escapeHtmlText(p)}</span>`).join('');
        const enPills = slide.compare.englishFormula.map(p => `<span class="grammar-formula-pill">${escapeHtmlText(p)}</span>`).join('');
        compareHtml = `
            <div class="grammar-compare-box">
                <div class="grammar-compare-side">
                    <div class="grammar-compare-label">${escapeHtmlText(slide.compare.hindiLabel)}</div>
                    <div class="grammar-formula-row">${hiPills}</div>
                </div>
                <div class="grammar-compare-side is-english">
                    <div class="grammar-compare-label">${escapeHtmlText(slide.compare.englishLabel)}</div>
                    <div class="grammar-formula-row">${enPills}</div>
                </div>
            </div>
        `;
    }

    const examplesHtml = (slide.examples || []).map(ex => `
        <div class="grammar-example-item">
            <div class="grammar-example-top">
                <span class="grammar-example-en">${escapeHtmlText(ex.en)}</span>
                <button class="audio-btn-small" data-speak="${escapeHtmlAttr(ex.en)}" onclick="speak(this.dataset.speak)" aria-label="Listen example">🔊</button>
            </div>
            <div class="grammar-example-hi">${escapeHtmlText(ex.hi)}</div>
            ${ex.note ? `<div class="grammar-example-note">${escapeHtmlText(ex.note)}</div>` : ''}
        </div>
    `).join('');

    const tipHtml = slide.tip ? `<div class="grammar-tip-box">${escapeHtmlText(slide.tip)}</div>` : '';

    stage.innerHTML = `
        <div class="grammar-teach-card">
            <div class="grammar-teach-badge">${escapeHtmlText(slide.badge || 'Samjho')}</div>
            <h3 class="grammar-teach-title">${escapeHtmlText(slide.title)}</h3>
            <p class="grammar-teach-body">${escapeHtmlText(slide.body)}</p>
            ${compareHtml}
            <div class="grammar-examples-list">${examplesHtml}</div>
            ${tipHtml}
        </div>
    `;

    const nextSlide = flowState.slides[flowState.slideIndex + 1];
    const btnText = nextSlide && nextSlide.type !== 'teach'
        ? 'Samajh aa gaya! Test karein ▶'
        : 'Next ▶';
    action.innerHTML = `<button class="flow-primary-btn" onclick="nextGrammarSlide()">${btnText}</button>`;
}

function renderGrammarQuestionSlide(slide) {
    const idx = flowState.slideIndex;
    const stage = document.getElementById('lesson-flow-stage');
    const action = document.getElementById('lesson-flow-action');

    if (!flowState.slideStates[idx]) {
        if (slide.type === 'order') {
            const chips = shuffle(slide.words.map((w, i) => ({ id: `gw_${idx}_${i}`, word: w })));
            flowState.slideStates[idx] = {
                chips,
                slots: new Array(slide.words.length).fill(null),
                answered: false,
                isCorrect: false
            };
        } else {
            const opts = slide.type === 'tf' ? ['True', 'False'] : shuffle([...slide.options]);
            flowState.slideStates[idx] = {
                options: opts,
                selected: null,
                answered: false,
                isCorrect: false
            };
        }
    }
    const st = flowState.slideStates[idx];

    const labels = {
        order: 'Words ko sahi order mein lagao',
        fill: 'Khali jagah bharo (Fill in the blank)',
        mcq: 'Sahi jawab chuno',
        tf: 'Sahi ya Galat? True (✓) / False (✕)'
    };
    const labelText = labels[slide.type] || 'Practice';

    if (slide.type === 'order') {
        stage.innerHTML = `
            <div class="drill-card">
                <div class="drill-label">${labelText}</div>
                <div class="sentence-fill-box">
                    <div class="sentence-fill-en">${escapeHtmlText(slide.q)}</div>
                    ${slide.hint ? `<div class="sentence-fill-hi">${escapeHtmlText(slide.hint)}</div>` : ''}
                </div>
                <div class="word-order-slots" id="word-order-slots"></div>
                <div class="word-order-pool" id="word-order-pool"></div>
                <div id="grammar-explain-wrap"></div>
            </div>
        `;
        renderGrammarOrderUI(slide);
        action.innerHTML = st.answered ? `<button class="flow-primary-btn" onclick="nextGrammarSlide()">Continue ▶</button>` : '';
        return;
    }

    let promptHtml = '';
    if (slide.type === 'fill') {
        promptHtml = `
            <div class="sentence-fill-box">
                <div class="sentence-fill-en">${escapeHtmlText(slide.q)}</div>
                ${slide.hi ? `<div class="sentence-fill-hi">${escapeHtmlText(slide.hi)}</div>` : ''}
            </div>
        `;
    } else {
        promptHtml = `<p class="story-question-text" style="white-space: pre-line;">${escapeHtmlText(slide.q)}</p>`;
    }

    stage.innerHTML = `
        <div class="drill-card">
            <div class="drill-label">${labelText}</div>
            ${promptHtml}
            <div class="drill-options ${slide.type === 'tf' ? 'drill-options-tf' : ''}" id="drill-options"></div>
            <div id="grammar-explain-wrap"></div>
        </div>
    `;

    const optionsEl = document.getElementById('drill-options');
    st.options.forEach(opt => {
        const btn = document.createElement('button');
        btn.className = 'drill-option-btn';
        btn.innerText = slide.type === 'tf'
            ? (opt === 'True' ? 'True (✓)' : 'False (✕)')
            : opt;
        btn.dataset.value = opt;
        if (st.answered) {
            btn.disabled = true;
            if (opt === slide.correct) btn.classList.add('correct');
            else if (opt === st.selected && !st.isCorrect) btn.classList.add('wrong');
        } else {
            btn.onclick = () => checkGrammarOption(btn, opt, slide, optionsEl);
        }
        optionsEl.appendChild(btn);
    });

    if (st.answered) {
        renderGrammarExplainBox(slide, st.isCorrect);
        action.innerHTML = `<button class="flow-primary-btn" onclick="nextGrammarSlide()">Continue ▶</button>`;
    } else {
        action.innerHTML = '';
    }
}

function renderGrammarOrderUI(slide) {
    const idx = flowState.slideIndex;
    const st = flowState.slideStates[idx];
    const slotsEl = document.getElementById('word-order-slots');
    const poolEl = document.getElementById('word-order-pool');
    if (!slotsEl || !poolEl) return;

    const filledIds = st.slots.filter(Boolean);
    if (filledIds.length === 0) {
        slotsEl.innerHTML = `<span class="word-slot-placeholder">Neeche se words tap karke sentence banao</span>`;
    } else {
        slotsEl.innerHTML = st.slots.map((chipId, slotIdx) => {
            if (!chipId) return '';
            const chip = st.chips.find(c => c.id === chipId);
            const stateCls = st.answered ? (st.isCorrect ? 'is-correct' : 'is-wrong') : '';
            return `<button class="word-chip in-slot ${stateCls}" ${st.answered ? 'disabled' : ''} onclick="clearWordSlot(${slotIdx})">${escapeHtmlText(chip.word)}</button>`;
        }).join('');
    }

    poolEl.innerHTML = st.chips.map(c => {
        const placed = st.slots.includes(c.id);
        return `<button class="word-chip ${placed ? 'placed' : ''}" ${(placed || st.answered) ? 'disabled' : ''} onclick="placeWordChip('${c.id}')">${escapeHtmlText(c.word)}</button>`;
    }).join('');

    if (st.answered) {
        renderGrammarExplainBox(slide, st.isCorrect, slide.correct);
    }
}

function placeWordChip(chipId) {
    const idx = flowState.slideIndex;
    const st = flowState.slideStates[idx];
    const slide = flowState.slides[idx];
    if (!st || st.answered) return;
    const emptyIdx = st.slots.indexOf(null);
    if (emptyIdx === -1) return;
    st.slots[emptyIdx] = chipId;
    if (!st.slots.includes(null)) {
        checkGrammarOrder(slide);
    } else {
        renderGrammarOrderUI(slide);
    }
}

function clearWordSlot(slotIdx) {
    const idx = flowState.slideIndex;
    const st = flowState.slideStates[idx];
    const slide = flowState.slides[idx];
    if (!st || st.answered) return;
    if (!st.slots[slotIdx]) return;
    st.slots[slotIdx] = null;
    // Compact filled slots to the left so order stays intuitive
    const remaining = st.slots.filter(Boolean);
    st.slots = remaining.concat(new Array(slide.words.length - remaining.length).fill(null));
    renderGrammarOrderUI(slide);
}

function checkGrammarOrder(slide) {
    const idx = flowState.slideIndex;
    const st = flowState.slideStates[idx];
    if (!st || st.answered) return;

    const attempt = st.slots.map(id => st.chips.find(c => c.id === id).word).join(' ');
    const isCorrect = attempt === slide.correct;
    st.answered = true;
    st.isCorrect = isCorrect;

    if (isCorrect) {
        flowState.correctCount++;
        addXP(5);
        hapticSuccess();
        playCorrectChime();
    } else {
        playWrongBuzz();
    }

    renderGrammarOrderUI(slide);
    setTimeout(() => speak(slide.correct), 220);

    const action = document.getElementById('lesson-flow-action');
    if (action) action.innerHTML = `<button class="flow-primary-btn" onclick="nextGrammarSlide()">Continue ▶</button>`;
}

function checkGrammarOption(btn, selected, slide, optionsEl) {
    const idx = flowState.slideIndex;
    const st = flowState.slideStates[idx];
    if (!st || st.answered) return;

    const allBtns = optionsEl.querySelectorAll('.drill-option-btn');
    allBtns.forEach(b => {
        b.disabled = true;
        if ((b.dataset.value || b.innerText) === slide.correct) b.classList.add('correct');
    });

    const isCorrect = selected === slide.correct;
    st.selected = selected;
    st.answered = true;
    st.isCorrect = isCorrect;

    if (isCorrect) {
        flowState.correctCount++;
        addXP(5);
        hapticSuccess();
        playCorrectChime();
    } else {
        btn.classList.add('wrong');
        playWrongBuzz();
    }

    let audioSentence = null;
    if (slide.type === 'fill' && slide.q.includes('_____')) {
        audioSentence = slide.q.replace('_____', slide.correct);
    } else if (/^[A-Za-z0-9\s,'".!?-]+$/.test(slide.correct) && !['True', 'False'].includes(slide.correct)) {
        audioSentence = slide.correct;
    }

    renderGrammarExplainBox(slide, isCorrect, audioSentence);
    if (audioSentence) setTimeout(() => speak(audioSentence), 220);

    const action = document.getElementById('lesson-flow-action');
    if (action) action.innerHTML = `<button class="flow-primary-btn" onclick="nextGrammarSlide()">Continue ▶</button>`;
}

function renderGrammarExplainBox(slide, isCorrect, audioSentence) {
    const wrap = document.getElementById('grammar-explain-wrap');
    if (!wrap) return;
    const title = isCorrect ? '✅ Bilkul Sahi!' : `❌ Sahi jawab: ${slide.correct}`;
    const audioHtml = audioSentence
        ? `<div class="grammar-explain-audio"><span>${escapeHtmlText(audioSentence)}</span><button class="audio-btn-small" data-speak="${escapeHtmlAttr(audioSentence)}" onclick="speak(this.dataset.speak)" aria-label="Listen correct sentence">🔊</button></div>`
        : '';
    wrap.innerHTML = `
        <div class="grammar-explain-box ${isCorrect ? 'is-correct' : 'is-wrong'}">
            <div class="grammar-explain-title">${escapeHtmlText(title)}</div>
            <div>${escapeHtmlText(slide.explain || '')}</div>
            ${audioHtml}
        </div>
    `;
}

function nextGrammarSlide() {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    flowState.slideIndex++;
    if (flowState.slideIndex >= flowState.slides.length) {
        if (flowState.mode === 'grammarLesson') {
            markGrammarLessonComplete(flowState.lessonId);
            bumpStreak();
        } else if (flowState.mode === 'grammarTest') {
            markGrammarTestComplete(flowState.conceptId);
            bumpStreak();
        }
        flowState.stage = 'summary';
    }
    renderFlowStage();
}

function renderGrammarSummary() {
    const stage = document.getElementById('lesson-flow-stage');
    const action = document.getElementById('lesson-flow-action');
    const total = flowState.totalQuestions || 0;
    const score = flowState.correctCount || 0;
    const pct = total > 0 ? Math.round((score / total) * 100) : 100;
    const isTest = flowState.mode === 'grammarTest';

    stage.innerHTML = `
        <div class="summary-card ${isTest ? 'certificate-card' : ''}">
            <div class="summary-emoji">${pct === 100 ? '🏆' : pct >= 60 ? '🎉' : '💪'}</div>
            <h2 class="summary-accuracy">${isTest ? 'Concept Test Complete!' : 'Grammar Lesson Complete!'}</h2>
            <p class="text-muted">${escapeHtmlText(flowState.title)}</p>
            ${total > 0 ? `<p class="text-muted">${score} / ${total} sahi (${pct}%)</p>` : ''}
            <div class="summary-streak">✨ +${score * 5} XP earned</div>
        </div>
    `;
    action.innerHTML = `<button class="flow-primary-btn" onclick="finishAndReturn()">Done</button>`;
}

// ============================================================
// PROGRESS BACKUP: EXPORT & IMPORT (JSON)
// ============================================================
const BACKUP_JSON_KEYS = [
    'lessonProgress',
    'sentenceDrillProgress',
    'storyProgress',
    'attendanceStreak',
    'dailyStreak',
    'lastLesson',
    'bookmarks',
    'mistakeBank',
    'wordStats',
    'gameHistory',
    'audioSettings',
    'grammarLessonProgress',
    'grammarTestProgress'
];
const BACKUP_STRING_KEYS = ['totalXP', 'theme', 'hasSeenOnboarding'];

function buildProgressBackupPayload() {
    const data = {};
    BACKUP_JSON_KEYS.forEach(k => {
        try {
            const raw = localStorage.getItem(k);
            if (raw !== null) data[k] = JSON.parse(raw);
        } catch (e) { /* skip corrupt key */ }
    });
    BACKUP_STRING_KEYS.forEach(k => {
        try {
            const raw = localStorage.getItem(k);
            if (raw !== null) data[k] = raw;
        } catch (e) { /* skip */ }
    });
    return {
        app: 'english-learner',
        version: 1,
        exportedAt: new Date().toISOString(),
        data
    };
}

function setBackupStatus(message, isError = false) {
    const el = document.getElementById('backup-status-msg');
    if (el) {
        el.style.display = 'block';
        el.className = `backup-status-msg ${isError ? 'is-error' : 'is-success'}`;
        el.innerText = message;
    }
    showToast(message);
}

function exportProgressJSON() {
    try {
        const payload = buildProgressBackupPayload();
        const jsonStr = JSON.stringify(payload, null, 2);
        const blob = new Blob([jsonStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const dateTag = new Date().toISOString().slice(0, 10);
        const a = document.createElement('a');
        a.href = url;
        a.download = `english-learner-progress-${dateTag}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 1000);

        const lessonsCount = Object.keys(payload.data.lessonProgress || {}).length;
        const xpCount = parseInt(payload.data.totalXP || '0', 10) || 0;
        setBackupStatus(`✅ Exported! (${lessonsCount} lessons, ${xpCount} XP saved to JSON file)`);
    } catch (e) {
        setBackupStatus('❌ Export failed. Try "Copy" instead.', true);
    }
}

function copyProgressJSON() {
    const payload = buildProgressBackupPayload();
    const jsonStr = JSON.stringify(payload);
    const done = () => {
        const lessonsCount = Object.keys(payload.data.lessonProgress || {}).length;
        const xpCount = parseInt(payload.data.totalXP || '0', 10) || 0;
        setBackupStatus(`📋 Backup copied! (${lessonsCount} lessons, ${xpCount} XP)`);
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(jsonStr).then(done).catch(() => fallbackCopyText(jsonStr, done));
    } else {
        fallbackCopyText(jsonStr, done);
    }
}

function fallbackCopyText(text, onSuccess) {
    try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(ta);
        if (ok) onSuccess();
        else setBackupStatus('❌ Copy failed. Try Export JSON file instead.', true);
    } catch (e) {
        setBackupStatus('❌ Copy failed. Try Export JSON file instead.', true);
    }
}

function triggerImportJSON() {
    const input = document.getElementById('import-json-input');
    if (!input) return;
    input.value = '';
    input.click();
}

function togglePasteImportBox(forceOpen) {
    const wrap = document.getElementById('paste-import-wrap');
    if (!wrap) return;
    const open = (typeof forceOpen === 'boolean') ? forceOpen : (wrap.style.display === 'none');
    wrap.style.display = open ? 'block' : 'none';
    if (!open) {
        const ta = document.getElementById('paste-import-text');
        if (ta) ta.value = '';
    }
}

function handleImportJSONFile(event) {
    const file = event.target && event.target.files && event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
        applyProgressBackupText(String(reader.result || ''));
    };
    reader.onerror = () => {
        setBackupStatus('❌ Could not read that file.', true);
    };
    reader.readAsText(file);
}

function handlePasteImportJSON() {
    const ta = document.getElementById('paste-import-text');
    const raw = ta ? ta.value.trim() : '';
    if (!raw) {
        setBackupStatus('❌ Please paste your backup JSON first.', true);
        return;
    }
    if (applyProgressBackupText(raw)) {
        togglePasteImportBox(false);
    }
}

function applyProgressBackupText(rawText) {
    let parsed;
    try {
        parsed = JSON.parse(rawText);
    } catch (e) {
        setBackupStatus('❌ Invalid JSON file. Please pick a valid English Learner backup.', true);
        return false;
    }
    if (!parsed || typeof parsed !== 'object') {
        setBackupStatus('❌ Invalid backup format.', true);
        return false;
    }

    const data = (parsed.data && typeof parsed.data === 'object' && !Array.isArray(parsed.data))
        ? parsed.data
        : parsed;

    const allKnownKeys = [...BACKUP_JSON_KEYS, ...BACKUP_STRING_KEYS];
    const hasAnyKnownKey = allKnownKeys.some(k => Object.prototype.hasOwnProperty.call(data, k));
    if (!hasAnyKnownKey) {
        setBackupStatus('❌ No English Learner progress found in this file.', true);
        return false;
    }

    const hasExisting = Object.keys(loadLessonProgress()).length > 0
        || loadXP() > 0
        || Object.keys(loadGrammarProgress()).length > 0;
    if (hasExisting) {
        if (!confirm('Import backup? This will replace your current progress on this device.')) {
            return false;
        }
    }

    BACKUP_JSON_KEYS.forEach(k => {
        if (Object.prototype.hasOwnProperty.call(data, k) && data[k] !== undefined && data[k] !== null) {
            try {
                const val = typeof data[k] === 'string' ? data[k] : JSON.stringify(data[k]);
                localStorage.setItem(k, val);
            } catch (e) { /* ignore */ }
        }
    });
    BACKUP_STRING_KEYS.forEach(k => {
        if (Object.prototype.hasOwnProperty.call(data, k) && data[k] !== undefined && data[k] !== null) {
            try {
                localStorage.setItem(k, String(data[k]));
            } catch (e) { /* ignore */ }
        }
    });

    // Refresh all in-memory state and views
    bookmarksSet = loadBookmarks();
    audioSettings = loadAudioSettings();
    applyTheme(loadTheme());
    updateAudioControlUI();
    renderLessonsPage();
    renderGrammarPage();
    renderProfile();
    renderVault();
    renderGameSetup();

    const restoredLessons = Object.keys(loadLessonProgress()).length;
    const restoredStories = Object.keys(loadStoryProgress()).length;
    const restoredXP = loadXP();
    setBackupStatus(`✅ Progress imported! ${restoredLessons} lessons, ${restoredStories} stories, ${restoredXP} XP restored.`);
    return true;
}

// Initialize App
applyTheme(loadTheme());
updateAudioControlUI();
renderLessonsPage();
renderGrammarPage();
maybeShowOnboarding();

// ===== PREVIEW MODE OVERRIDES =====
    // Unlock all stories and sentence drills regardless of lesson completion,
    // for preview/testing purposes only.

    isStoryBlockUnlocked = function(blockNum) { return true; };
    isFinalStoryUnlocked = function() { return true; };

    renderLessonRow = function(n) {
        const words = courseData[n] || [];
        const complete = isLessonComplete(n);
        const drillDone = isSentenceDrillComplete(n);
        const meta = (typeof lessonMeta !== 'undefined' && lessonMeta[n]) || {};
        const previewRows = words.map(w => `
            <div class="lesson-preview-word">
                <span class="lpw-word">${w.word}</span>
                <span class="lpw-meaning">${w.meaning}</span>
            </div>
        `).join('');

        let rowHtml = `
            <div class="lesson-row ${complete ? 'is-complete' : ''}">
                <div class="lesson-row-main">
                    <span class="lesson-row-status">${complete ? '✅' : '⭕'}</span>
                    <div class="lesson-row-info">
                        <div class="lesson-row-title">Lesson ${n}${meta.title ? ': ' + meta.title : ''}</div>
                        <div class="lesson-row-sub">${words.length} word${words.length > 1 ? 's' : ''}</div>
                    </div>
                    <button class="lesson-preview-toggle" onclick="toggleLessonPreview(${n}, this)" aria-label="Preview words in this lesson">▼</button>
                </div>
                <div class="lesson-preview-panel" id="lesson-preview-${n}" style="display:none;">
                    ${previewRows}
                </div>
                <button class="lesson-row-start-btn" onclick='startLessonFlow(${n})'>${complete ? 'Review' : 'Start'} ▶</button>
            </div>
        `;

        rowHtml += `
        <div class="sentence-drill-row ${drillDone ? 'is-complete' : ''}">
            <div class="lesson-row-main">
                <span class="lesson-row-status">${drillDone ? '✅' : '📝'}</span>
                <div class="lesson-row-info">
                    <div class="lesson-row-title">Sentence Drill · Lesson ${n}</div>
                    <div class="lesson-row-sub">Optional practice (Preview: unlocked)</div>
                </div>
            </div>
            <button class="lesson-row-start-btn" onclick='startSentenceDrill(${n})'>${drillDone ? 'Review' : 'Start'} ▶</button>
        </div>
        `;

        return rowHtml;
    };

    document.addEventListener('DOMContentLoaded', function() {
        if (typeof renderLessonsPage === 'function') {
            try { renderLessonsPage(); } catch (e) { /* ignore if not ready yet */ }
        }
    });
