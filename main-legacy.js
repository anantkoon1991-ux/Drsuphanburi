// Dr.Myland Angler Resort - Main JavaScript
// Initialize AOS
AOS.init({ duration: 800, once: true });

// ===== Navigation & Header =====
document.querySelector('.hamburger').addEventListener('click', () => {
    document.querySelector('.nav-menu').classList.toggle('open');
});

window.addEventListener('scroll', () => {
    document.querySelector('.header-premium').classList.toggle('scrolled', window.scrollY > 50);
});

// ===== Popup Functions =====
function openRulesPopup() {
    document.getElementById('rulesPopup').style.display = 'block';
}

function closeRulesPopup() {
    document.getElementById('rulesPopup').style.display = 'none';
}

function openActivityPopup() {
    document.getElementById('activityPopup').style.display = 'block';
}

function closeActivityPopup() {
    document.getElementById('activityPopup').style.display = 'none';
}

function openFishPricePopup() {
    document.getElementById('fishPricePopup').style.display = 'block';
}

function closeFishPricePopup() {
    document.getElementById('fishPricePopup').style.display = 'none';
}

function closePopupPremium() {
    document.getElementById('popupPremium').style.display = 'none';
    document.getElementById('popupOverlay').style.display = 'none';
}

// ===== Welcome Popup Logic =====
window.addEventListener('load', function() {
    if (!sessionStorage.getItem('welcomeShown')) {
        setTimeout(function() {
            document.getElementById('welcomePopup').style.display = 'block';
        }, 1000);
        sessionStorage.setItem('welcomeShown', 'true');
    }
});

function closeWelcomePopup() {
    document.getElementById('welcomePopup').style.display = 'none';
}

// ===== Package Popup Data & Logic =====
const packageData = {
    semi: { 
        title: 'Semi-Buffet', 
        img: 'assets/100.png', 
        desc: 'แพ็กเกจเริ่มต้นเหมาะสำหรับมือใหม่ ได้ทั้งบรรยากาศชิลๆ และจำนวนปลาที่พอดี', 
        features: [ 
            { icon: '🎣', text: 'ตกได้ไม่จำกัดจำนวนครั้ง' }, 
            { icon: '👶', text: 'เหมาะสำหรับมือใหม่' }, 
            { icon: '⭐', text: 'ราคาเข้าถึงง่าย' } 
        ], 
        link: 'https://line.me/R/ti/p/@DrMyland' 
    },
    full: { 
        title: 'Full Buffet', 
        img: 'assets/450.png', 
        desc: 'สำหรับสายล่า สายหนัก ตกได้เต็มที่ ไม่จำกัดเวลา ชอบขนปลาเยอะๆ ต้องแพ็กนี้', 
        features: [ 
            { icon: '🔥', text: 'ตกไม่อั้นไม่จำกัดเวลา' }, 
            { icon: '🏆', text: 'ลุ้นจับปลาใหญ่' }, 
            { icon: '💪', text: 'เหมาะสำหรับนักตกขั้นสูง' } 
        ], 
        link: 'https://line.me/R/ti/p/@DrMyland' 
    },
    match: { 
        title: 'จัดแมตช์แข่งขัน', 
        img: 'assets/500.png', 
        desc: 'พร้อมบริการจัดการแข่งขันครบรูปแบบ พร้อมกรรมการและของรางวัล', 
        features: [ 
            { icon: '🥇', text: 'ระบบให้คะแนนแข่งขัน' }, 
            { icon: '📊', text: 'บันทึกสถิติการจับปลา' }, 
            { icon: '🎁', text: 'ของรางวัลครบชุด' } 
        ], 
        link: 'https://line.me/R/ti/p/@DrMyland' 
    }
};

function openPopupPremium(type) {
    const data = packageData[type];
    if (!data) return;
    document.getElementById('popupTitle').textContent = data.title;
    document.getElementById('popupDesc').textContent = data.desc;
    document.getElementById('popupImg').src = data.img;
    document.getElementById('popupBookBtn').href = data.link;
    const featureList = document.getElementById('popupFeatureList');
    featureList.innerHTML = '';
    data.features.forEach(f => { 
        featureList.innerHTML += `<div style="padding:5px 0;"><span>${f.icon}</span> <strong>${f.text}</strong></div>`; 
    });
    document.getElementById('popupOverlay').style.display = 'block';
    document.getElementById('popupPremium').style.display = 'block';
}

// ===== Fish Report System =====
const fishImages = {
    "ปลานิล": "https://img5.pic.in.th/file/secure-sv1/-Nile-Tilapia.png",
    "ปลาสวาย": "https://img2.pic.in.th/pic/-Iridescent-Shark.png",
    "ปลาชะโด": "https://img2.pic.in.th/pic/-Giant-Snakehead.png",
    "ปลากราย": "https://img5.pic.in.th/file/secure-sv1/-Snakehead.png",
    "ปลายี่สก": "https://img5.pic.in.th/file/secure-sv1/-Silver-Dollar.png",
    "ปลาช่อน": "https://img5.pic.in.th/file/secure-sv1/-Nile-Tilapia.png",
    "ปลาหมอ": "https://img2.pic.in.th/pic/-Iridescent-Shark.png",
    "ปลากด": "https://img2.pic.in.th/pic/-Giant-Snakehead.png",
    "ปลาบึก": "https://img5.pic.in.th/file/secure-sv1/-Snakehead.png"
};

const backendData = {
    stockIn: [
        { name: 'ปลานิล', qty: 500, weight: 400, time: '08:30 น.' },
        { name: 'ปลาสวาย', qty: 100, weight: 350, time: '09:00 น.' },
        { name: 'ปลาบึก', qty: 5, weight: 150, time: '10:15 น.' },
        { name: 'ปลาชะโด', qty: 20, weight: 50, time: '11:00 น.' },
        { name: 'ปลายี่สก', qty: 80, weight: 120, time: '11:30 น.' }
    ],
    stockOut: [
        { name: 'ปลานิล', qty: 120, weight: 90, time: '10:45 น.' },
        { name: 'ปลาช่อน', qty: 15, weight: 20, time: '12:20 น.' },
        { name: 'ปลาหมอ', qty: 30, weight: 10, time: '13:00 น.' },
        { name: 'ปลากด', qty: 8, weight: 12, time: '14:15 น.' }
    ]
};

window.renderFishList = function(data, containerId, type) {
    const list = document.getElementById(containerId);
    list.innerHTML = '';
    
    data.forEach(fish => {
        const borderClass = type === 'in' ? 'border-left: 4px solid #2e7d32;' : 'border-left: 4px solid #dc2626;';
        const badgeColor = type === 'in' ? '#2e7d32' : '#dc2626';
        const icon = type === 'in' ? '+' : '−';

        const fishImageUrl = fishImages[fish.name] || 'https://via.placeholder.com/45?text=Fish';
        const html = `
            <li style="padding:10px; border-bottom:1px solid #eee; display:flex; justify-content:space-between; align-items:center; ${borderClass}">
                <div style="display:flex; align-items:center;">
                    <img src="${fishImageUrl}" class="fish-icon" alt="${fish.name}">
                    <div>
                        <div class="fish-name">${fish.name}</div>
                        <small class="fish-time"><i class="far fa-clock"></i> ${fish.time}</small>
                    </div>
                </div>
                <div style="text-align:right;">
                    <span style="background:${badgeColor}; color:white; padding:5px 10px; border-radius:15px; font-weight:bold; font-size:0.9rem;">${icon}${fish.qty} ตัว</span>
                    <div class="fish-weight">${fish.weight} กก.</div>
                </div>
            </li>
        `;
        list.innerHTML += html;
    });
};

window.sortFish = function(side, order, event) {
    const dataArray = side === 'in' ? backendData.stockIn : backendData.stockOut;
    const container = side === 'in' ? 'stockInList' : 'stockOutList';

    dataArray.sort((a, b) => {
        return order === 'desc' ? b.qty - a.qty : a.qty - b.qty;
    });

    renderFishList(dataArray, container, side);
    
    // Update active button
    const parentDiv = event.target.parentElement;
    if (parentDiv) {
        parentDiv.querySelectorAll('.sort-btn').forEach(btn => btn.style.background = 'rgba(255,255,255,0.1)');
        event.target.style.background = side === 'in' ? 'rgba(26, 77, 46, 0.7)' : 'rgba(220, 38, 38, 0.7)';
    }
};

// ===== Chart Initialization =====
function initChart() {
    const ctx = document.getElementById('fishChart');
    if(!ctx) return;
    
    const labels = backendData.stockIn.map(f => f.name);
    const dataQty = backendData.stockIn.map(f => f.qty);

    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'จำนวนปลาเข้า (ตัว)',
                data: dataQty,
                backgroundColor: [
                    'rgba(0, 255, 157, 0.3)',
                    'rgba(212, 175, 55, 0.3)',
                    'rgba(255, 77, 77, 0.3)',
                    'rgba(0, 212, 255, 0.3)',
                    'rgba(147, 51, 234, 0.3)'
                ],
                borderColor: [
                    '#00ff9d', '#d4af37', '#ff4d4d', '#00d4ff', '#9333ea'
                ],
                borderWidth: 2,
                borderRadius: 8
            }]
        },
        options: {
            animation: false,
            responsive: true,
            maintainAspectRatio: false,
            elements: {
                line: { tension: 0.3 }
            },
            plugins: {
                legend: { 
                    display: false,
                    labels: { color: '#fff' }
                }
            },
            scales: {
                x: {
                    ticks: { color: '#fff' },
                    grid: { color: 'rgba(255,255,255,0.1)' }
                },
                y: {
                    beginAtZero: true,
                    ticks: { color: '#00ff9d' },
                    grid: { color: 'rgba(0,255,157,0.1)' }
                }
            }
        }
    });
}

// ===== Initialize Fish Report =====
document.addEventListener("DOMContentLoaded", () => {
    // Set current date
    const now = new Date();
    const dateOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const reportDateEl = document.getElementById('reportDate');
    if (reportDateEl) {
        reportDateEl.textContent = now.toLocaleDateString('th-TH', dateOptions);
    }

    // Render fish lists
    renderFishList(backendData.stockIn, 'stockInList', 'in');
    renderFishList(backendData.stockOut, 'stockOutList', 'out');
    
    // Initialize chart
    initChart();
    
    // Initialize weather simulator
    updateWeatherSimulator();
    setInterval(updateWeatherSimulator, 300000); // Update every 5 minutes
});

// ===== Weather Simulator =====
function updateWeatherSimulator() {
    // Random temperature (28 - 35°C)
    const temp = Math.floor(Math.random() * (35 - 28 + 1)) + 28;
    document.getElementById('tempNow').innerText = temp;
    document.getElementById('bar-temp').style.width = ((temp / 40) * 100) + '%';

    // Random wind speed
    const wind = Math.floor(Math.random() * 15) + 5;
    document.getElementById('windNow').innerText = wind;
    
    // Calculate fishing score
    let score = 70; 
    if(temp >= 29 && temp <= 32) score += 15;
    if(wind < 10) score += 10;
    
    document.getElementById('fc-score').innerText = score + '%';
    document.getElementById('fc-summary').innerText = score > 80 ? "🔥 ปลากัดจัดจ้าน!" : "🐟 ปลากัดเรื่อยๆ";
    
    // Update timestamp
    const now = new Date();
    const timeStr = now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0');
    document.getElementById('fc-updated').innerText = timeStr;
    
    // Random weather text
    const weathers = ['☁️ เมฆมาก', '⛅ แดดรำไร', '☀️ แดดจัด', '🌧️ ฝนปรอย'];
    document.getElementById('weatherText').innerText = weathers[Math.floor(Math.random() * weathers.length)];
}

// ===== GAMIFICATION DATA & FUNCTIONS =====

// ความยากของปลา
const fishDifficultyData = [
    {id:1, name:"ปลานิล", img:"https://img2.pic.in.th/pic/-Nile-Tilapia.png", diff:"⭐ ง่าย", diffLevel:1, color:"#00ff9d", reason:"กินเหยื่อเก่ง มีความหนาว", weight:"0.2 – 1.5 kg"},
    {id:2, name:"ปลาหมอ", img:"https://img2.pic.in.th/pic/Pla-Kot.png", diff:"⭐ ง่าย", diffLevel:1, color:"#00ff9d", reason:"ตกง่าย อยู่ตื้น", weight:"0.2 – 0.6 kg"},
    {id:3, name:"ปลาทับทิม", img:"https://img5.pic.in.th/file/secure-sv1/-Red-Tilapia.png", diff:"⭐ ง่าย", diffLevel:1, color:"#00ff9d", reason:"นิสัยเหมือนปลานิล", weight:"0.35 – 2 kg"},
    {id:4, name:"ปลาดุก", img:"https://img2.pic.in.th/pic/-Walking-Catfish2f1370b6ab009af4.png", diff:"⭐⭐ ปานกลาง", diffLevel:2, color:"#ffd700", reason:"ชอบเหยื่อคาว ต้องเลือกเวลา", weight:"0.5 – 4 kg"},
    {id:5, name:"ปลาช่อน", img:"https://img2.pic.in.th/pic/-Snakehead.png", diff:"⭐⭐ ปานกลาง", diffLevel:2, color:"#ffd700", reason:"ต้องล่อเหยื่อปลอม", weight:"0.3 – 3 kg"},
    {id:13, name:"ปลาบึก", img:"https://img5.pic.in.th/file/secure-sv1/Pangasianodon-gigas.png", diff:"⭐⭐⭐⭐ ยากมาก", diffLevel:5, color:"#ff4d4d", reason:"ต้องใช้อุปกรณ์เฉพาะ หนัก", weight:"20+ kg"}
];

function renderFishDifficulty(){
    const tbody = document.getElementById("fishDiffBody");
    if(!tbody) return;
    tbody.innerHTML = "";
    fishDifficultyData.forEach(f=>{
        const diffClass = `difficulty-${f.diffLevel}`;
        const starCount = f.diffLevel;
        const stars = Array(5).fill('☆').map((s, i) => i < starCount ? '★' : s).join('');
        const diffColor = f.diffLevel === 1 ? "#7CFC00" : f.diffLevel === 2 ? "#ADFF2F" : f.diffLevel === 3 ? "#FFD700" : f.diffLevel === 4 ? "#FF8C00" : "#FF1493";
        
        tbody.innerHTML += `
            <tr style="transition:0.2s;">
                <td style="font-weight:bold; color:#ffd700;">${f.id}</td>
                <td><img src="${f.img}" style="width:45px; border-radius:5px; filter:brightness(1.1);"></td>
                <td style="font-weight:500;">${f.name}</td>
                <td class="${diffClass}" style="color:${diffColor}; font-weight:bold;">${stars}</td>
                <td style="color:#ddd; font-size:0.9rem;">${f.reason}</td>
                <td style="color:#00ff9d; font-weight:bold;">${f.weight}</td>
            </tr>
        `;
    });
}

// Fishing King Leaderboard
const fishingKingData = [
    {rank:1, player:"คุณแบงค์", fish:"ปลาบึก", weight:"38.2 kg", date:"4 ธ.ค. 2025"},
    {rank:2, player:"คุณต้น", fish:"ปลาสวาย", weight:"15.5 kg", date:"3 ธ.ค. 2025"},
    {rank:3, player:"คุณเจ", fish:"ปลานิล", weight:"3.8 kg", date:"2 ธ.ค. 2025"},
    {rank:4, player:"คุณศักดิ์", fish:"ปลาหมอ", weight:"2.1 kg", date:"1 ธ.ค. 2025"},
    {rank:5, player:"คุณอิน", fish:"ปลาทับทิม", weight:"1.9 kg", date:"1 ธ.ค. 2025"}
];

function renderFishingKing(){
    const tbody = document.getElementById("fishingKingList");
    if(!tbody) return;
    tbody.innerHTML = "";
    fishingKingData.forEach(p=>{
        const rankColor = p.rank === 1 ? "#ffd700" : p.rank === 2 ? "#c0c0c0" : p.rank === 3 ? "#cd7f32" : p.rank === 4 ? "#4169e1" : "#00ff9d";
        const rankClass = `lb-rank-${Math.min(p.rank, 5)}`;
        const playerGlow = p.rank === 1 ? "text-shadow: 0 0 10px rgba(212, 175, 55, 0.6);" : p.rank === 2 ? "text-shadow: 0 0 8px rgba(192, 192, 192, 0.4);" : "text-shadow: 0 0 6px rgba(212, 175, 55, 0.3);";
        
        tbody.innerHTML += `
            <tr style="transition:0.3s; ${p.rank === 1 ? "background: rgba(212, 175, 55, 0.08);" : ""}">
                <td style="text-align:center; font-weight:bold; color:${rankColor}; font-size:1.1rem; ${playerGlow}" class="${rankClass}">
                    ${p.rank === 1 ? "🥇" : p.rank === 2 ? "🥈" : p.rank === 3 ? "🥉" : p.rank === 4 ? "4️⃣" : "5️⃣"}
                </td>
                <td style="font-weight:600; color:#fff; ${p.rank === 1 ? 'color:#ffd700;' : ''}">${p.player}</td>
                <td style="color:#ddd;">${p.fish}</td>
                <td style="color:#d4af37; font-weight:bold; font-size:1.05rem;">${p.weight}</td>
                <td style="color:#00ff9d; font-size:0.9rem;">${p.date}</td>
            </tr>
        `;
    });
}

// Initialize gamification on page load
document.addEventListener('DOMContentLoaded', () => {
    renderFishDifficulty();
    renderFishingKing();
    // Load gamification data from JSON
    fetch('data/game-data.json')
        .then(response => response.json())
        .then(data => {
            // Load Hall of Fame
            if (data.hallOfFame) {
                loadHallOfFame(data.hallOfFame);
            }
            // Load Fish Difficulty
            if (data.fishDifficulty) {
                loadFishDifficulty(data.fishDifficulty);
            }
            // Load Leaderboard
            if (data.leaderboard) {
                loadLeaderboard(data.leaderboard);
            }
            // Load Tournament
            if (data.tournament) {
                loadTournament(data.tournament);
            }
        })
        .catch(err => console.warn('Gamification data not loaded:', err));
});

/* ===== Patch 1.1: Dynamic Hall of Fame =====
   Dynamic rendering with tilt effect, floating fish, particle shimmer
*/

/**
 * Apply 3D tilt effect to HOF card based on mouse position
 * @param {HTMLElement} card - The card element
 */
function applyCardTilt(card) {
    const strength = 8;
    
    card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        
        const tiltY = (x - 0.5) * strength * -1;
        const tiltX = (y - 0.5) * strength;
        
        card.style.transform = `perspective(900px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale(1.02)`;
    });
    
    card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(900px) rotateX(0) rotateY(0) scale(1)';
    });
}

/**
 * Create a Hall of Fame card DOM element from data item
 * @param {Object} item - Data object with rank, fish, weight, player, date, img
 * @returns {HTMLElement} The created card article
 */
function createHallCard(item) {
    const card = document.createElement('article');
    card.className = 'hof-card';
    
    const badgeClass = `hof-rank-badge rank-${item.rank}`;
    const floatClass = item.rank === 1 ? ' float' : ''; // Add float animation to rank 1
    
    card.innerHTML = `
        <div class="${badgeClass}">#${item.rank}</div>
        <img src="${item.img}" alt="${item.fish} - Rank ${item.rank}" 
             class="hof-fish-img${floatClass}" loading="lazy" />
        <div class="hof-card-body">
            <div class="hof-fish-name">${item.fish}</div>
            <div class="hof-fish-meta">
                <div><strong>${item.player}</strong></div>
                <div>⚖️ ${item.weight} kg</div>
                <div style="color:#00ff9d; font-size:0.75rem; margin-top:0.3rem;">${item.date}</div>
            </div>
        </div>
    `;
    
    // Apply tilt effect
    applyCardTilt(card);
    
    return card;
}

/**
 * Load and render Hall of Fame cards from data array
 * @param {Array} list - Array of HOF item objects
 */
function loadHallOfFame(list) {
    const container = document.querySelector('#hall-of-fame .hof-list');
    if (!container) return;
    
    container.innerHTML = '';
    
    if (!list || list.length === 0) {
        container.innerHTML = '<p style="color:#ddd; text-align:center; grid-column:1/-1;">No Hall of Fame data available</p>';
        return;
    }
    
    list.forEach(item => {
        const card = createHallCard(item);
        container.appendChild(card);
    });
}

// Export for global access
window.loadHallOfFame = loadHallOfFame;

/* ===== Patch 1.2: Enhanced Fish Difficulty Table =====
   Card-based difficulty rendering with color-coded difficulty levels and star ratings
*/

/**
 * MAP of color classes based on difficulty level
 */
const DIFF_COLOR_CLASS = {
    easy: "diff-easy",
    medium: "diff-medium",
    hard: "diff-hard",
    veryhard: "diff-veryhard",
    legendary: "diff-legendary"
};

/**
 * Convert numeric level to star representation (★★★☆☆)
 * @param {number} level - Star level (1-5)
 * @returns {string} Star HTML spans
 */
function makeStars(level) {
    const max = 5;
    let stars = "";
    for (let i = 0; i < max; i++) {
        stars += i < level ? "★" : "☆";
    }
    return stars;
}

/**
 * Create a Difficulty Card DOM element from data item
 * @param {Object} item - Data object with fish, difficulty, stars, img
 * @returns {HTMLElement} The created card article
 */
function createDifficultyCard(item) {
    const card = document.createElement("article");
    card.className = "diff-card";
    
    const diffClass = DIFF_COLOR_CLASS[item.difficulty] || "diff-medium";
    const starsHTML = makeStars(item.stars)
        .split("")
        .map(c => `<span>${c}</span>`)
        .join("");
    
    card.innerHTML = `
        <div class="diff-tag ${diffClass}">${item.difficulty}</div>
        <img class="diff-fish-img" loading="lazy" src="${item.img}" alt="${item.fish}">
        <div class="diff-info">
            <strong>${item.fish}</strong>
        </div>
        <div class="diff-stars">${starsHTML}</div>
    `;
    
    return card;
}

/**
 * Load and render Fish Difficulty cards from data array
 * @param {Array} list - Array of difficulty item objects
 */
function loadFishDifficulty(list) {
    const container = document.querySelector("#fish-difficulty .difficulty-list");
    if (!container) return;
    
    container.innerHTML = "";
    
    if (!list || list.length === 0) {
        container.innerHTML = '<p style="color:#ddd; text-align:center; grid-column:1/-1;">No difficulty data available</p>';
        return;
    }
    
    list.forEach(item => {
        const card = createDifficultyCard(item);
        container.appendChild(card);
    });
}

// Export for global access
window.loadFishDifficulty = loadFishDifficulty;

/* ===== Patch 1.3: Leaderboard Premium Upgrade =====
   Dynamic leaderboard rendering with crown, glow effects, and hover animations
*/

/**
 * Create a Leaderboard Row from data
 * @param {Object} data - Data object with rank, player, weight
 * @returns {HTMLElement} The created leaderboard item
 */
function createLeaderboardItem(data) {
    const item = document.createElement("article");
    item.className = `lb-item rank-${data.rank}`;
    item.setAttribute("role", "listitem");
    
    const crown = data.rank === 1
        ? `<img class="lb-crown" src="/images/ui/crown-gold.png" alt="Crown for rank 1" loading="lazy">`
        : "";
    
    item.innerHTML = `
        ${crown}
        <div class="lb-bar"></div>
        <div class="lb-rank">${data.rank}</div>
        <div class="lb-player">${data.player}</div>
        <div class="lb-weight">${data.weight} kg</div>
    `;
    
    return item;
}

/**
 * Load and render Leaderboard from data array
 * @param {Array} list - Array of leaderboard item objects
 */
function loadLeaderboard(list) {
    const container = document.querySelector("#leaderboard .leaderboard-list");
    if (!container) return;
    
    container.innerHTML = "";
    
    if (!list || list.length === 0) {
        container.innerHTML = '<p style="color:#ddd; text-align:center;">No leaderboard data available</p>';
        return;
    }
    
    list.forEach(row => {
        const item = createLeaderboardItem(row);
        container.appendChild(item);
    });
}

// Export for global access
window.loadLeaderboard = loadLeaderboard;

/* ===== Patch 1.4: Tournament Premium Upgrade =====
   Dynamic tournament with countdown, badges, and signup modal
*/

/**
 * Render a single badge from tournament data
 * @param {Object} item - Badge object with id, name, description, icon, minWeight
 * @returns {HTMLElement} The created badge element
 */
function renderBadge(item) {
    const wrapper = document.createElement('div');
    wrapper.className = 'badge';
    wrapper.setAttribute('role', 'listitem');
    
    wrapper.innerHTML = `
        <img src="${item.icon}" alt="${item.name} icon" loading="lazy">
        <div class="badge-meta">
            <div class="badge-name">${item.name}</div>
            <div class="badge-desc">${item.description || ''}</div>
        </div>
    `;
    return wrapper;
}

/**
 * Start and update tournament countdown timer
 * @param {string} endDateStr - ISO format end date string
 * @param {string} selector - CSS selector for countdown element
 */
function startTournamentCountdown(endDateStr, selector = '.tournament-countdown') {
    const el = document.querySelector(selector);
    if (!el || !endDateStr) return;
    
    const end = new Date(endDateStr).getTime();
    
    function updateOnce() {
        const now = Date.now();
        let diff = end - now;
        
        if (diff <= 0) {
            el.textContent = 'การแข่งขันสิ้นสุดแล้ว';
            return; // stop updating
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
    
    updateOnce(); // initial
    const tid = setInterval(() => {
        updateOnce();
        if (Date.now() >= end) clearInterval(tid);
    }, 1000);
}

/**
 * Open tournament signup modal
 */
function openTournamentSignupModal() {
    const modal = document.getElementById('tournament-signup-modal');
    if (!modal) return;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    // focus first input
    const first = modal.querySelector('input');
    if (first) first.focus();
}

/**
 * Close tournament signup modal
 */
function closeTournamentSignupModal() {
    const modal = document.getElementById('tournament-signup-modal');
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
}

/**
 * Handle tournament signup form submission
 * Demo: saves to localStorage; replace with API call in production
 */
async function handleTournamentSignup(ev) {
    ev.preventDefault();
    const form = ev.target;
    const player = form.player.value.trim();
    const uid = form.uid.value.trim();
    const feedback = document.getElementById('signup-feedback');
    
    feedback.textContent = '';
    
    if (!player || !uid) {
        feedback.textContent = 'กรุณากรอกข้อมูลให้ครบ';
        return;
    }
    
    // Show submitting state
    feedback.textContent = 'กำลังส่ง...';
    
    try {
        // Demo: push to localStorage array
        // Replace with fetch('/api/tournament/signup', {method:'POST', body:JSON.stringify({player, uid})}) in production
        const key = 'tournamentSignups';
        const cur = JSON.parse(localStorage.getItem(key) || '[]');
        cur.push({ player, uid, ts: new Date().toISOString() });
        localStorage.setItem(key, JSON.stringify(cur));
        
        // Success
        feedback.textContent = 'สมัครเรียบร้อยแล้ว! คุณจะได้รับการยืนยันทางเมนูผู้เล่น';
        form.reset();
        
        setTimeout(() => {
            feedback.textContent = '';
            closeTournamentSignupModal();
        }, 1400);
    } catch (err) {
        console.error(err);
        feedback.textContent = 'เกิดข้อผิดพลาด ลองใหม่อีกครั้ง';
    }
}

/**
 * Load and render tournament data
 * @param {Object} tournamentObj - Tournament object with name, endDate, badges array
 */
function loadTournament(tournamentObj) {
    if (!tournamentObj) return;
    
    // Update countdown
    if (tournamentObj.endDate) {
        startTournamentCountdown(tournamentObj.endDate);
    }
    
    // Render badges
    const badgeList = document.querySelector('#tournament .badge-list');
    if (badgeList && Array.isArray(tournamentObj.badges)) {
        badgeList.innerHTML = '';
        tournamentObj.badges.forEach(b => badgeList.appendChild(renderBadge(b)));
    }
    
    // Wire join button
    const joinBtn = document.getElementById('btn-join-tournament');
    if (joinBtn) {
        joinBtn.addEventListener('click', openTournamentSignupModal);
    }
    
    // Wire form submit
    const form = document.getElementById('tournament-signup-form');
    if (form) {
        form.removeEventListener('submit', handleTournamentSignup);
        form.addEventListener('submit', handleTournamentSignup);
    }
}

/**
 * Attach global modal close listeners (backdrop, close button, Escape key)
 */
document.addEventListener('click', function (e) {
    const t = e.target;
    if (t && t.dataset && t.dataset.close === "true") {
        closeTournamentSignupModal();
    }
});

document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        closeTournamentSignupModal();
    }
});

// Export for global access
window.loadTournament = loadTournament;