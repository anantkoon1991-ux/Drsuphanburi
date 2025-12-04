/* main.js (v1.5) — Optimized Gamification Module
 * Features: localStorage cache + TTL, IntersectionObserver lazyload, light tilt
 * Patch 1.1-1.4: Hall of Fame, Fish Difficulty, Leaderboard, Tournament
 */

/* -------------------------
   Configuration
   ------------------------- */
const GAME_DATA_URL = './data/game-data.v1.json'; // versioned filename for cache-busting
const LOCAL_CACHE_KEY = 'gm_game_data_v1';
const CACHE_TTL_MS = 1000 * 60 * 60 * 6; // 6 hours cache TTL

/* -------------------------
   Utility: fetch with smart caching
   ------------------------- */
async function fetchGameData() {
  // 1) try localStorage cached copy and check TTL
  try {
    const raw = localStorage.getItem(LOCAL_CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed._fetchedAt && (Date.now() - parsed._fetchedAt) < CACHE_TTL_MS) {
        // valid cached data, return it
        return parsed.data;
      }
    }
  } catch (e) {
    console.warn('gm: cache read error', e);
  }

  // 2) network fetch with cache: no-store to prefer fresh server data
  try {
    const res = await fetch(GAME_DATA_URL, { cache: 'no-store' });
    if (!res.ok) throw new Error('Network response not ok');
    const data = await res.json();
    
    // store in localStorage with timestamp
    try {
      localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify({ _fetchedAt: Date.now(), data }));
    } catch (e) {
      console.warn('gm: cache store failed (quota?)', e);
    }
    return data;
  } catch (err) {
    console.warn('gm: fetch failed, falling back to stale cache if any', err);
    
    // fallback to whatever local cache exists (even stale)
    try {
      const raw = localStorage.getItem(LOCAL_CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return parsed.data;
      }
    } catch (e) { /* ignore */ }
    
    return null;
  }
}

/* -------------------------
   Lazyload helper (IntersectionObserver)
   ------------------------- */
const lazyObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const img = entry.target;
    const src = img.dataset.src;
    
    if (src) {
      img.src = src;
      if (img.dataset.srcset) img.srcset = img.dataset.srcset;
      // remove data- attributes after loading
      img.removeAttribute('data-src');
      img.removeAttribute('data-srcset');
    }
    
    lazyObserver.unobserve(img);
  });
}, { rootMargin: '200px 0px', threshold: 0.01 });

function observeLazyImage(img) {
  if (!img) return;
  if ('IntersectionObserver' in window) {
    lazyObserver.observe(img);
  } else {
    // fallback: set src immediately on old browsers
    const s = img.dataset.src;
    if (s) img.src = s;
  }
}

/* -------------------------
   Light tilt (performant mousemove)
   ------------------------- */
function applyLightTilt(el) {
  const strength = 8;
  
  el.addEventListener('mousemove', (e) => {
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const tiltY = (x - 0.5) * strength * -1;
    const tiltX = (y - 0.5) * strength;
    el.style.transform = `perspective(800px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale(1.02)`;
  });
  
  el.addEventListener('mouseleave', () => {
    el.style.transform = '';
  });
}

/* -------------------------
   PATCH 1.1: Hall of Fame Factory
   ------------------------- */
function createHofCard(item) {
  const el = document.createElement('article');
  el.className = 'gm-hof-card';
  el.setAttribute('role', 'listitem');
  
  const imgPath = item.img || '';
  el.innerHTML = `
    <div class="gm-hof-badge rank-${item.rank}">#${item.rank}</div>
    <img class="gm-hof-img" data-src="${imgPath}" loading="lazy" alt="${item.fish || 'fish'}">
    <div>
      <div class="gm-hof-name"><strong>${item.fish}</strong></div>
      <div class="gm-hof-sub">${item.weight} kg • ${item.player} • ${item.date || ''}</div>
    </div>
  `;
  
  const img = el.querySelector('img.gm-hof-img');
  if (img) {
    img.classList.add('float');
    observeLazyImage(img);
  }
  
  applyLightTilt(el);
  return el;
}

function loadHallOfFame(list) {
  const container = document.querySelector('.gm-hof-list');
  if (!container) return;
  container.innerHTML = '';
  (list || []).forEach(it => container.appendChild(createHofCard(it)));
}

/* -------------------------
   PATCH 1.2: Fish Difficulty Factory
   ------------------------- */
function makeStarsHtml(n) {
  const max = 5;
  let out = '';
  for (let i = 0; i < max; i++) out += i < n ? '★' : '☆';
  return out;
}

function createDiffCard(item) {
  const el = document.createElement('article');
  el.className = 'gm-diff-card';
  
  const imgPath = item.img || '';
  const diffClass = {
    easy: 'gm-diff-easy',
    medium: 'gm-diff-medium',
    hard: 'gm-diff-hard',
    veryhard: 'gm-diff-veryhard',
    legendary: 'gm-diff-legendary'
  }[item.difficulty] || 'gm-diff-medium';
  
  el.innerHTML = `
    <div class="gm-diff-tag ${diffClass}">${item.difficulty}</div>
    <img class="gm-diff-img" data-src="${imgPath}" loading="lazy" alt="${item.fish}">
    <div class="gm-diff-name"><strong>${item.fish}</strong></div>
    <div class="gm-diff-stars" aria-hidden="true">${makeStarsHtml(item.stars || 0)}</div>
  `;
  
  observeLazyImage(el.querySelector('img.gm-diff-img'));
  return el;
}

function loadFishDifficulty(list) {
  const container = document.querySelector('.gm-difficulty-list');
  if (!container) return;
  container.innerHTML = '';
  (list || []).forEach(it => container.appendChild(createDiffCard(it)));
}

/* -------------------------
   PATCH 1.3: Leaderboard Factory
   ------------------------- */
function createLbItem(row) {
  const el = document.createElement('article');
  el.className = `gm-lb-item gm-rank-${row.rank || row.position || 0}`;
  el.setAttribute('role', 'listitem');
  
  el.innerHTML = `
    <div class="gm-lb-bar" aria-hidden="true"></div>
    <div class="gm-lb-rank">${row.rank}</div>
    <div class="gm-lb-player">${row.player}</div>
    <div class="gm-lb-weight">${row.weight} kg</div>
  `;
  
  // animate bar width (optional)
  requestAnimationFrame(() => {
    const bar = el.querySelector('.gm-lb-bar');
    const pct = Math.min(100, (row.weight || 0));
    bar.style.width = pct + '%';
  });
  
  return el;
}

function loadLeaderboard(list) {
  const container = document.querySelector('.gm-leaderboard-list');
  if (!container) return;
  container.innerHTML = '';
  (list || []).forEach(row => container.appendChild(createLbItem(row)));
}

/* -------------------------
   PATCH 1.4: Tournament Factory
   ------------------------- */
function renderBadge(item) {
  const bwrap = document.createElement('div');
  bwrap.className = 'gm-badge';
  bwrap.setAttribute('role', 'listitem');
  
  const iconPath = item.icon || '';
  bwrap.innerHTML = `
    <img data-src="${iconPath}" loading="lazy" alt="${item.name}">
    <div>
      <div class="gm-badge-name"><strong>${item.name}</strong></div>
      <div class="gm-badge-desc">${item.description || ''}</div>
    </div>
  `;
  
  observeLazyImage(bwrap.querySelector('img'));
  return bwrap;
}

function startTournamentCountdown(endDateStr, el) {
  if (!el) return;
  const end = new Date(endDateStr).getTime();
  
  function tick() {
    const now = Date.now();
    let diff = end - now;
    
    if (diff <= 0) {
      el.textContent = 'การแข่งขันสิ้นสุดแล้ว';
      return;
    }
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    diff -= days * (1000 * 60 * 60 * 24);
    const hours = Math.floor(diff / (1000 * 60 * 60));
    diff -= hours * (1000 * 60 * 60);
    const mins = Math.floor(diff / (1000 * 60));
    diff -= mins * (1000 * 60);
    const secs = Math.floor(diff / 1000);
    
    el.textContent = `เหลือเวลาอีก ${String(days).padStart(2, '0')} วัน ${String(hours).padStart(2, '0')} ชั่วโมง ${String(mins).padStart(2, '0')} นาที ${String(secs).padStart(2, '0')} วินาที`;
  }
  
  tick();
  const id = setInterval(() => {
    tick();
    if (Date.now() >= end) clearInterval(id);
  }, 1000);
}

function openTournamentSignupModal() {
  const modal = document.getElementById('gm-tournament-signup-modal');
  if (!modal) return;
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  const firstInput = modal.querySelector('input');
  if (firstInput) firstInput.focus();
}

function closeTournamentSignupModal() {
  const modal = document.getElementById('gm-tournament-signup-modal');
  if (!modal) return;
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
}

function handleTournamentSignup(ev) {
  ev.preventDefault();
  const form = ev.target;
  const player = form.player.value.trim();
  const uid = form.uid.value.trim();
  const feedback = document.getElementById('gm-signup-feedback');
  
  if (!feedback) return;
  feedback.textContent = '';
  
  if (!player || !uid) {
    feedback.textContent = 'กรุณากรอกข้อมูลให้ครบ';
    return;
  }
  
  feedback.textContent = 'กำลังส่ง...';
  
  try {
    const key = 'tournamentSignups';
    const cur = JSON.parse(localStorage.getItem(key) || '[]');
    cur.push({ player, uid, ts: new Date().toISOString() });
    localStorage.setItem(key, JSON.stringify(cur));
    
    feedback.textContent = 'สมัครเรียบร้อยแล้ว! 🎉';
    form.reset();
    
    setTimeout(() => {
      closeTournamentSignupModal();
    }, 1400);
  } catch (err) {
    console.error(err);
    feedback.textContent = 'เกิดข้อผิดพลาด ลองใหม่';
  }
}

function renderTournament(t) {
  const mount = document.getElementById('gm-tournament-mount');
  if (!mount) return;
  
  mount.innerHTML = `
    <div class="gm-tournament-card">
      <div class="gm-tournament-left">
        <h3 class="gm-tournament-name">${t.name || 'Tournament'}</h3>
        <p class="gm-tournament-sub">${t.sub || 'แข่งจับปลาชิงรางวัลรายเดือน — เข้าร่วมได้ฟรี'}</p>
        <div class="gm-tournament-countdown" aria-live="polite"></div>
        <div class="gm-tournament-cta">
          <button id="gm-join-btn" class="gm-btn-primary">เข้าร่วมทัวร์นาเม้น</button>
        </div>
      </div>
      <aside class="gm-tournament-right">
        <h4>รางวัล</h4>
        <div class="gm-badge-list" role="list"></div>
      </aside>
    </div>
  `;
  
  // Render badges
  const bl = mount.querySelector('.gm-badge-list');
  if (bl && Array.isArray(t.badges)) {
    bl.innerHTML = '';
    t.badges.forEach(b => bl.appendChild(renderBadge(b)));
  }
  
  // Start countdown
  if (t.endDate) {
    startTournamentCountdown(t.endDate, mount.querySelector('.gm-tournament-countdown'));
  }
  
  // Wire button
  const btn = document.getElementById('gm-join-btn');
  if (btn) btn.addEventListener('click', openTournamentSignupModal);
}

function loadTournament(tournamentObj) {
  renderTournament(tournamentObj || {});
}

/* -------------------------
   Modal Interactions
   ------------------------- */
document.addEventListener('click', function (e) {
  if (e.target && e.target.dataset && e.target.dataset.close === 'true') {
    closeTournamentSignupModal();
  }
});

document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape') {
    closeTournamentSignupModal();
  }
});

// Form submit
document.addEventListener('submit', function (e) {
  if (e.target && e.target.id === 'gm-tournament-signup-form') {
    handleTournamentSignup(e);
  }
});

/* -------------------------
   Init Gamification (main entrypoint)
   ------------------------- */
async function initGamification() {
  const data = await fetchGameData();
  if (!data) {
    console.warn('gm: no data to render');
    return;
  }

  // Load all modules
  if (data.hallOfFame) loadHallOfFame(data.hallOfFame);
  if (data.fishDifficulty) loadFishDifficulty(data.fishDifficulty);
  if (data.leaderboard) loadLeaderboard(data.leaderboard);
  if (data.tournament) loadTournament(data.tournament);

  // Dispatch custom event for other scripts to know we're done
  document.dispatchEvent(new CustomEvent('gm:initComplete', { detail: { timestamp: Date.now() } }));
}

// Entrypoint
document.addEventListener('DOMContentLoaded', initGamification);

// Also expose globally for debugging/other patches
window.loadHallOfFame = loadHallOfFame;
window.loadFishDifficulty = loadFishDifficulty;
window.loadLeaderboard = loadLeaderboard;
window.loadTournament = loadTournament;
