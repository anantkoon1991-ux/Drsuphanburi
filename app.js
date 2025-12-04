// Main site JS consolidated into assets/app.js
(function(){
  'use strict';

  // Utilities
  const $ = (sel, ctx=document) => ctx.querySelector(sel);
  const $$ = (sel, ctx=document) => Array.from(ctx.querySelectorAll(sel));
  const nowFmt = () => new Date().toLocaleString('th-TH', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' });

  // --- Slider auto-scroll ---
  function initSliders(){
    const tracks = $$('.slider-track');
    tracks.forEach(track => {
      const speed = 30000; // ms per full loop
      let start = null;
      function step(ts){
        if(!start) start = ts;
        const elapsed = ts - start;
        const totalWidth = track.scrollWidth || track.getBoundingClientRect().width;
        if(totalWidth){
          const x = (elapsed / speed) * totalWidth;
          track.style.transform = `translateX(-${x % totalWidth}px)`;
        }
        requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }

  // --- Weather / fishing condition ---
  function initWeather(){
    const lat=14.5936, lon=99.8879;
    const url=`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&hourly=temperature_2m,windspeed_10m,precipitation&daily=sunrise,sunset&timezone=auto`;
    const map={0:'ท้องฟ้าแจ่มใส',1:'มีเมฆบางส่วน',2:'เมฆครึ้ม',3:'เมฆมาก',45:'หมอก',48:'หมอกน้ำแข็ง',51:'ฝนปรอยเล็กน้อย',53:'ฝนปรอยปานกลาง',55:'ฝนปรอยมาก',61:'ฝนเล็กน้อย',63:'ฝนปานกลาง',65:'ฝนหนัก',71:'หิมะเล็กน้อย',73:'หิมะปานกลาง',75:'หิมะหนัก',80:'ฝนฟ้าคะนองเล็กน้อย',81:'ฝนฟ้าคะนองปานกลาง',82:'ฝนฟ้าคะนองหนัก'};
    function clamp(v,min,max){return Math.max(min,Math.min(max,v));}
    function pct(v,scale){return clamp((v/scale)*100,0,100);}

    fetch(url).then(r=>r.json()).then(d=>{
      const cw=d.current_weather||{};
      const hourly=d.hourly||{};
      const time=cw.time;
      let idx=0;
      if(hourly.time&&Array.isArray(hourly.time)){idx=hourly.time.indexOf(time); if(idx<0)idx=0;}
      const temp=cw.temperature||29;
      const wind=cw.windspeed||12;
      const code=cw.weathercode;
      const precip=(hourly.precipitation && hourly.precipitation[idx])?hourly.precipitation[idx]:0;
      const weatherText=map[code]||'สภาพอากาศ';
      if($('#weatherText')) $('#weatherText').textContent=weatherText;
      if($('#tempNow')) $('#tempNow').textContent=Math.round(temp);
      if($('#windNow')) $('#windNow').textContent=Math.round(wind);
      const tempPct=pct(temp,40);
      const windPct=pct(wind,30);
      const clarityPct=clamp(100-(clamp(precip,0,20)/20)*50-(windPct*0.5),0,100);
      if($('#bar-temp')) $('#bar-temp').style.width=`${tempPct}%`;
      if($('#bar-wind')) $('#bar-wind').style.width=`${windPct}%`;
      if($('#bar-clarity')) $('#bar-clarity').style.width=`${clarityPct}%`;
      let waterCondition='ใสปานกลาง';
      if(clarityPct>=70) waterCondition='ใสปานกลาง'; else if(clarityPct>=40) waterCondition='ขุ่นเล็กน้อย'; else waterCondition='ค่อนข้างขุ่น';
      if($('#waterCondition')) $('#waterCondition').textContent=waterCondition;
      function mapPercent(v,min,max){return clamp(((v-min)/(max-min))*100,0,100);}
      const tempScore = mapPercent(temp,15,35)*0.35;
      const weatherScore = (weatherText.includes('ครึ้ม') ? 60 : 80) * 0.2;
      const waterScore = (waterCondition.includes('ใส') ? 90 : 60) * 0.45;
      const score = Math.round(tempScore + weatherScore + waterScore);
      const elScore = $('#fc-score'); if(elScore){ elScore.textContent = `${score}%`; elScore.classList.remove('score-good','score-medium','score-bad'); if(score>80) elScore.classList.add('score-good'); else if(score>60) elScore.classList.add('score-medium'); else elScore.classList.add('score-bad'); }
      let summary = 'ปานกลาง (ต้องเลือกช่วงเวลา)'; if(score>80) summary='ดีมาก (เหมาะแก่การตก)'; else if(score>60) summary='ดี (ตกได้ดี)';
      const elSummary = $('#fc-summary'); if(elSummary){ elSummary.textContent = summary; }
      const daily=d.daily||{}; const sunrise=daily.sunrise&&daily.sunrise[0]; const sunset=daily.sunset&&daily.sunset[0];
      let best='07:00 - 10:00 และ 15:00 - 17:00';
      try{
        if(sunrise&&sunset){ const s1=new Date(sunrise); const s2=new Date(sunset); const m1=new Date(s1.getTime()+3*3600000); const m2=new Date(s2.getTime()-3*3600000); function fmt(t){return t.toTimeString().substring(0,5);} best=`${fmt(s1)} - ${fmt(m1)} และ ${fmt(m2)} - ${fmt(s2)}`; }
      }catch(e){}
      if($('#bestTime')) $('#bestTime').textContent=best;
      const tipEl = $('#fc-tip'); if (tipEl) { const tip = wind >= 20 ? 'ลมค่อนข้างแรง แนะนำใช้เหยื่อหนักและเลือกช่วงเย็น' : 'ใช้เหยื่อสดในช่วงเช้า – เย็น และตั้งความลึก 1.2–1.5 ม.'; tipEl.textContent = tip; }
      const el=document.getElementById('fc-updated'); if(el){ el.textContent=nowFmt() + ' น.'; }
    }).catch(()=>{
      // fallback values
      if($('#weatherText')) $('#weatherText').textContent='ครึ้ม ไม่มีฝน';
      if($('#tempNow')) $('#tempNow').textContent=29;
      if($('#windNow')) $('#windNow').textContent=12;
      if($('#waterCondition')) $('#waterCondition').textContent='ใสปานกลาง';
      if($('#waterClarity')) $('#waterClarity').textContent='ดี (ปานกลาง)';
      if($('#bestTime')) $('#bestTime').textContent='07:00 - 10:00 และ 15:00 - 17:00';
      if($('#bar-temp')) $('#bar-temp').style.width='72%';
      if($('#bar-wind')) $('#bar-wind').style.width='30%';
      if($('#bar-clarity')) $('#bar-clarity').style.width='60%';
      const tipEl = $('#fc-tip'); if (tipEl) tipEl.textContent = 'ใช้เหยื่อสดในช่วงเช้า – เย็น และตั้งความลึก 1.2–1.5 ม.';
      const el=document.getElementById('fc-updated'); if(el){ el.textContent=nowFmt() + ' น.'; }
    });
  }

  // --- UI: mobile menu, FAQ, header shrink, hero slideshow ---
  function initUI(){
    const ham = document.querySelector('.hamburger');
    const nav = document.querySelector('.nav-menu');
    if(ham && nav) {
      ham.addEventListener('click', () => { nav.classList.toggle('open'); });
      nav.querySelectorAll('a').forEach(l => l.addEventListener('click', () => nav.classList.remove('open')));
    }

    // hide mobile-sticky on desktop via CSS insertion (non-blocking)
    const style = document.createElement('style'); style.innerHTML = `@media(min-width: 769px) { .mobile-sticky { display: none !important; } }`; document.head.appendChild(style);

    // FAQ accordion
    const acc = document.getElementsByClassName('faq-question');
    for (let i = 0; i < acc.length; i++) {
      acc[i].addEventListener('click', function() {
        this.parentElement.classList.toggle('active');
        const panel = this.nextElementSibling;
        if (panel.style.maxHeight) { panel.style.maxHeight = null; } else { panel.style.maxHeight = panel.scrollHeight + 'px'; }
      });
    }

    // hero slideshow
    const heroImages = ['รีวิว2.png','Review1.png','Review2.png'];
    let hIdx = 0; const heroBg = document.querySelector('.hero-bg');
    if (heroBg) {
      heroBg.style.backgroundImage = `url('${heroImages[hIdx]}')`;
      setInterval(() => {
        heroBg.classList.add('fade-out');
        setTimeout(() => {
          hIdx = (hIdx + 1) % heroImages.length;
          heroBg.style.backgroundImage = `url('${heroImages[hIdx]}')`;
          heroBg.classList.remove('fade-out');
        }, 1500);
      }, 6000);
    }

    // header shrink on scroll
    window.addEventListener('scroll', () => { document.querySelector('header')?.classList.toggle('shrink', window.scrollY > 50); });
  }

  // --- Popup packages ---
  const packageData = {
    semi: { title: 'Semi-Buffet', img: 'Semi-Buffet.jpg', desc: 'แพ็กเกจเริ่มต้นเหมาะสำหรับมือใหม่ ได้ทั้งบรรยากาศชิลๆ และจำนวนปลาที่พอดี', features:[{icon:'🎣',text:'ตกได้ไม่จำกัดจำนวนครั้ง'},{icon:'👶',text:'เหมาะสำหรับมือใหม่'},{icon:'⭐',text:'ราคาเข้าถึงง่าย'}], link:'https://line.me/R/ti/p/@DrMyland' },
    full: { title: 'Full Buffet', img: 'Full Buffet.jpg', desc: 'สำหรับสายล่า...', features:[{icon:'🔥',text:'ตกไม่อั้น'}], link:'https://line.me/R/ti/p/@DrMyland' },
    match: { title: 'จัดแมตช์แข่งขัน', img: 'FISH TOURNAMENT.jpg', desc: 'พร้อมบริการจัด...', features:[{icon:'🥇',text:'ระบบให้คะแนน'}], link:'https://m.me/Dr.MyLand' }
  };
  function openPopupPremium(type){
    const data = packageData[type]; if(!data) return;
    $('#popupTitle').textContent = data.title;
    $('#popupDesc').textContent = data.desc;
    $('#popupImg').src = data.img;
    $('#popupBookBtn').href = data.link;
    const featureList = $('#popupFeatureList'); featureList.innerHTML=''; data.features.forEach(f=>{ featureList.innerHTML += `<div><span>${f.icon}</span> ${f.text}</div>`; });
    $('#popupOverlay').style.display='block'; $('#popupPremium').classList.add('show'); $('#popupPremium').setAttribute('aria-hidden','false'); $('#popupBookBtn').focus();
  }
  window.openPopupPremium = openPopupPremium;
  function closePopupPremium(){ $('#popupPremium').classList.remove('show'); $('#popupOverlay').style.display='none'; $('#popupPremium').setAttribute('aria-hidden','true'); }
  window.closePopupPremium = closePopupPremium;
  function sharePackage(){ const title = $('#popupTitle').textContent||document.title; if(navigator.share){ navigator.share({title, text:'ดูรายละเอียดแพ็กเกจนี้:', url:window.location.href}).catch(()=>{});} else { alert('คุณสามารถคัดลอกลิงก์หน้าเว็บนี้เพื่อแชร์ได้'); } }
  window.sharePackage = sharePackage;

  // --- share condition ---
  window.shareCondition = function(){ const weather = ($('#weatherText')?.textContent||'--').trim(); const temp = ($('#tempNow')?.textContent||'--').trim(); const wind = ($('#windNow')?.textContent||'--').trim(); const water = ($('#waterCondition')?.textContent||'--').trim(); const clarity = ($('#waterClarity')?.textContent||'--').trim(); const bestTime = ($('#bestTime')?.textContent||'--').trim(); const txt = `สภาพอากาศ: ${weather}\nอุณหภูมิ: ${temp}°C\nลม: ${wind} กม./ชม.\nน้ำ: ${water}\nขุ่น: ${clarity}\nช่วงตกดีที่สุด: ${bestTime}`; if(navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(txt).then(()=>alert('คัดลอกข้อมูลเรียบร้อย!')).catch(()=>alert('ไม่สามารถคัดลอกได้')); } else alert(txt); };

  // --- Time updater ---
  function initTimeUpdater(){ if($('#fc-updated')){ function update(){ $('#fc-updated').textContent = nowFmt() + ' น.'; } update(); setInterval(update, 60000); } }

  // --- Toast for live catches ---
  function showToast(data){ const toast = $('#liveToast'); if(!toast) return; $('#toastTitle').innerText = `🎣 ${data.angler_name || 'นักตกปลา'} เย่อได้แล้ว!`; $('#toastDesc').innerText = `${data.fish_name || 'ปลา'} ไซส์ ${data.weight || '-'} กก.`; $('#toastTime').innerText = `เวลา ${data.time || new Date().toLocaleTimeString()}`; toast.classList.add('show'); setTimeout(()=>toast.classList.remove('show'), 5000); }

  // --- Socket loader ---
  let socketApp = null;
  function tryLoadSocket(){
    // load socket.io client dynamically (non-blocking)
    const s = document.createElement('script');
    s.src = 'http://localhost:3000/socket.io/socket.io.js';
    s.async = true; s.defer = true;
    s.onload = () => {
      try{ socketApp = io('http://localhost:3000'); setupSocketHandlers(); } catch(e) { console.warn('socket load OK but connect failed', e); }
    };
    s.onerror = () => { console.info('socket.io client not available (server likely offline)'); };
    document.head.appendChild(s);
  }
  function setupSocketHandlers(){ if(!socketApp) return; socketApp.on('stats-updated', stats => { const statusDiv = document.querySelector('.status.open'); if(statusDiv) statusDiv.innerHTML = `วันนี้เปิดให้บริการปกติ | 👥 <b>ลูกค้าขณะนี้: ${stats.people} ท่าน</b>`; }); socketApp.on('new-catch', data => { showToast(data); }); }

  // --- Live stock loader & auto-release system (localStorage-backed fallback) ---
  const DEFAULT_STOCK = [ { name:'นิล', current_stock: 120 }, { name:'ดุก', current_stock: 80 }, { name:'ปลาตะเพียน', current_stock: 200 } ];

  function fetchStockFromServer(){ return fetch('http://localhost:3000/api/fish').then(r=>r.json()).catch(()=>null); }

  function getLocalReleases(){ try{ return JSON.parse(localStorage.getItem('releasedFish')||'[]'); }catch(e){ return []; } }
  function saveLocalReleases(arr){ localStorage.setItem('releasedFish', JSON.stringify(arr)); }

  function renderLiveStockArea(serverData){
    const area = $('#liveStockArea'); if(!area) return;
    area.innerHTML = '';
    const local = getLocalReleases();
    // Aggregate counts: start with serverData if available, else DEFAULT_STOCK
    const source = (serverData && serverData.length)? serverData.slice() : DEFAULT_STOCK.slice();
    // convert to map
    const map = {};
    source.forEach(f => { map[f.name] = (map[f.name] || 0) + (f.current_stock || 0); });
    // apply recent releases (they are additions)
    local.forEach(r => { map[r.name] = (map[r.name] || 0) + (r.count || 0); });
    // build cards
    Object.keys(map).forEach(name => {
      const count = map[name];
      const div = document.createElement('div'); div.className = 'rule-card glass-panel'; div.setAttribute('data-aos','fade-up');
      div.innerHTML = `<h3><i class="fas fa-fish"></i> ${name}</h3><p style="font-size:1.5rem;font-weight:bold;color:var(--primary-green);">${count} <span style="font-size:1rem;font-weight:normal;color:#333;">ตัว</span></p>`;
      area.appendChild(div);
    });
  }

  // Add a release entry
  function addRelease(entry){ const arr = getLocalReleases(); arr.unshift(entry); if(arr.length>200) arr.length = 200; saveLocalReleases(arr); renderLiveStockArea(null); // notify other tabs
    try{ localStorage.setItem('releasedFishUpdatedAt', Date.now()); } catch(e){}
    // emit socket event if connected
    if(socketApp && socketApp.emit){ socketApp.emit('new-catch', entry); }
    // show toast
    showToast({ angler_name: entry.releasedBy || 'ระบบ', fish_name: entry.name, weight: entry.weight || entry.count || '-' , time: entry.time });
  }

  // Auto-release scheduler
  let autoReleaseId = null;
  let autoReleaseRunning = false;
  function randomItem(arr){ return arr[Math.floor(Math.random()*arr.length)]; }
  const SPECIES = ['นิล','ดุก','ปลาตะเพียน','ปลาบึก','ปลาเทโพ'];
  function autoReleaseTick(){ const name = randomItem(SPECIES); const count = Math.floor(Math.random()*5)+1; const time = new Date().toLocaleString(); const entry = { name, count, weight:null, releasedBy: 'AutoSystem', time }; addRelease(entry); }
  function startAutoRelease(freqMs=60000){ if(autoReleaseRunning) return; autoReleaseRunning = true; autoReleaseId = setInterval(autoReleaseTick, freqMs); localStorage.setItem('autoReleaseCommand', JSON.stringify({ cmd:'start', freq: freqMs, t: Date.now() })); }
  function stopAutoRelease(){ if(!autoReleaseRunning) return; autoReleaseRunning = false; clearInterval(autoReleaseId); autoReleaseId = null; localStorage.setItem('autoReleaseCommand', JSON.stringify({ cmd:'stop', t: Date.now() })); }
  function manualRelease(name,count){ const entry = { name: name || randomItem(SPECIES), count: count || 1, releasedBy: 'Manual', time: new Date().toLocaleString() }; addRelease(entry); }

  // React to storage events so dashboard can control this page
  window.addEventListener('storage', (e) => {
    if(e.key === 'autoReleaseCommand' && e.newValue){ try{ const v = JSON.parse(e.newValue); if(v.cmd==='start') startAutoRelease(v.freq || 60000); else if(v.cmd==='stop') stopAutoRelease(); else if(v.cmd==='manual'){ manualRelease(v.name, v.count); } }catch(err){} }
    if(e.key === 'releasedFish' ) { renderLiveStockArea(null); }
  });

  // Expose control for console / other scripts
  window.autoReleaseControl = { start:startAutoRelease, stop:stopAutoRelease, manual:manualRelease, isRunning:() => autoReleaseRunning };

  // init sequence
  document.addEventListener('DOMContentLoaded', () => {
    initSliders(); initWeather(); initUI(); initTimeUpdater();
    // try load stock from server and render
    fetchStockFromServer().then(s => renderLiveStockArea(s)).catch(()=>renderLiveStockArea(null));
    // try socket
    tryLoadSocket();
    // AOS init (safe if AOS available later)
    if(window.AOS) { AOS.init({ duration:800, once:true }); }
    // small delay render to allow AOS attr to be present
    setTimeout(()=>{ if(window.AOS && AOS.refresh) AOS.refresh(); }, 1200);
  });

})();
