/* ============================================
   OYUN MOTORU — Hub, NPC, Metrikler, Kayıt
   ============================================ */

const GameEngine = (() => {
  // Oyun durumu
  let state = {
    currentWeek: 1,
    completedTasks: [],
    metrics: { time: 60, budget: 100, score: 0, satisfaction: 50 },
    started: false
  };

  const SAVE_KEY = 'sistem_analizi_save';

  // Kaydet / Yükle
  function save() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch(e) {}
  }
  function load() {
    try {
      const s = localStorage.getItem(SAVE_KEY);
      if (s) { state = JSON.parse(s); return true; }
    } catch(e) {}
    return false;
  }
  function resetGame() {
    state = { currentWeek:1, completedTasks:[], metrics:{time:60,budget:100,score:0,satisfaction:50}, started:true };
    save();
  }

  // Ekran yönetimi
  function showScreen(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(id).classList.add('active');
  }

  // Başlangıç ekranı
  function initStartScreen() {
    const hasSave = load();
    const cont = document.getElementById('continue-btn');
    if (hasSave && state.started) {
      cont.style.display = 'inline-block';
    } else {
      cont.style.display = 'none';
    }
    document.getElementById('new-game-btn').onclick = () => { resetGame(); renderHub(); };
    cont.onclick = () => { renderHub(); };
    showScreen('start-screen');
  }

  // Hub ekranını render et
  function renderHub() {
    showScreen('hub-screen');
    const week = GAME_DATA.weeks[state.currentWeek - 1];
    if (!week) { showEndScreen(); return; }

    // Header
    document.getElementById('hub-week-title').textContent = `Hafta ${week.week}`;
    document.getElementById('hub-week-theme').textContent = week.theme;
    document.getElementById('hub-week-msg').textContent = week.msg;

    // Metrikler
    updateMetricsUI();

    // NPC listesi — bu haftada görev veren NPC'ler
    renderNPCPanel(week);

    // Görev listesi
    renderTaskPanel(week);
  }

  function updateMetricsUI() {
    const m = state.metrics;
    setBar('time', Math.max(0, (m.time / 60) * 100), `${m.time} gün`);
    setBar('budget', Math.max(0, m.budget), `%${m.budget}`);
    setBar('score', Math.min(100, (m.score / 500) * 100), `${m.score} puan`);
    setBar('satisfaction', Math.max(0, m.satisfaction), `%${m.satisfaction}`);
  }
  function setBar(id, pct, text) {
    const fill = document.querySelector(`.metric-bar-fill.${id}`);
    const val = document.querySelector(`.metric-value.${id}`);
    if (fill) fill.style.width = pct + '%';
    if (val) val.textContent = text;
  }

  // NPC paneli
  function renderNPCPanel(week) {
    const panel = document.getElementById('npc-list');
    panel.innerHTML = '';
    const npcsWithQuests = new Set();
    week.tasks.forEach(tid => {
      const t = GAME_DATA.tasks[tid];
      if (t && !state.completedTasks.includes(tid)) npcsWithQuests.add(t.npc);
    });

    Object.entries(GAME_DATA.npcs).forEach(([key, npc]) => {
      const div = document.createElement('div');
      div.className = 'npc-item' + (npcsWithQuests.has(key) ? ' has-quest' : '');
      div.innerHTML = `<span class="npc-avatar">${npc.avatar}</span><span class="npc-name">${npc.name}</span>`;
      div.onclick = () => openNPCDialog(key, week);
      panel.appendChild(div);
    });
  }

  // Görev paneli
  function renderTaskPanel(week) {
    const grid = document.getElementById('task-grid');
    grid.innerHTML = '';
    week.tasks.forEach(tid => {
      const t = GAME_DATA.tasks[tid];
      if (!t) return;
      const completed = state.completedTasks.includes(tid);
      const card = document.createElement('div');
      card.className = 'task-card fade-in' + (completed ? ' completed' : '');
      card.innerHTML = `
        <div class="task-title">${completed ? '✅ ' : ''}${t.title}</div>
        <div class="task-desc">${t.description}</div>
        <div class="task-meta">
          <span>⏱ ${t.duration_days} gün</span>
          <span>⭐ +${t.outcome.score}</span>
          <span>💰 ${t.outcome.budget}%</span>
        </div>
        <div class="task-ui-badge">${t.ui}</div>
      `;
      if (!completed) {
        card.onclick = () => startMinigame(tid);
      }
      grid.appendChild(card);
    });

    // Haftayı geçme butonu
    const allDone = week.tasks.every(tid => state.completedTasks.includes(tid) || !GAME_DATA.tasks[tid]);
    if (allDone || week.tasks.filter(tid => !state.completedTasks.includes(tid) && GAME_DATA.tasks[tid]).length === 0) {
      // Tüm görevler yapıldı veya bu haftada görev yok
    }
    // Her zaman sonraki haftaya geçebilsin
    let nextBtn = document.getElementById('next-week-btn');
    if (!nextBtn) {
      nextBtn = document.createElement('button');
      nextBtn.id = 'next-week-btn';
      nextBtn.className = 'pixel-btn success';
      nextBtn.style.margin = '12px auto';
      nextBtn.style.display = 'block';
      document.getElementById('task-panel-area').appendChild(nextBtn);
    }
    if (state.currentWeek < GAME_DATA.weeks.length) {
      nextBtn.textContent = `Hafta ${state.currentWeek + 1}'e Geç →`;
      nextBtn.style.display = 'block';
      nextBtn.onclick = () => {
        state.currentWeek++;
        save();
        renderHub();
      };
    } else {
      nextBtn.textContent = '🏆 Oyunu Bitir';
      nextBtn.style.display = 'block';
      nextBtn.onclick = () => showEndScreen();
    }
  }

  // NPC Diyalog
  function openNPCDialog(npcKey, week) {
    const npc = GAME_DATA.npcs[npcKey];
    const dialogues = GAME_DATA.dialogues[npcKey] || [];
    const overlay = document.getElementById('dialog-overlay');

    // Bu NPC'nin bu haftadaki tamamlanmamış görevlerini bul
    const availableTasks = [];
    dialogues.forEach(d => {
      d.tasks.forEach(tid => {
        if (week.tasks.includes(tid) && !state.completedTasks.includes(tid) && GAME_DATA.tasks[tid]) {
          availableTasks.push({ dialogue: d, taskId: tid });
        }
      });
    });

    if (availableTasks.length === 0) {
      // Görev yok — genel konuşma
      showDialog(npc, "Şu an sana verebileceğim bir görev yok. İyi çalışmalar! 💪", []);
      return;
    }

    // İlk mevcut görevi göster
    const item = availableTasks[0];
    const task = GAME_DATA.tasks[item.taskId];
    showDialog(npc, item.dialogue.text, [
      { text: `▶ ${task.title}`, action: () => { closeDialog(); startMinigame(item.taskId); } },
      ...(availableTasks.length > 1 ? availableTasks.slice(1).map(a => ({
        text: `▶ ${GAME_DATA.tasks[a.taskId].title}`,
        action: () => { closeDialog(); startMinigame(a.taskId); }
      })) : []),
      { text: "Belki sonra.", action: closeDialog }
    ]);
  }

  function showDialog(npc, text, options) {
    const overlay = document.getElementById('dialog-overlay');
    overlay.querySelector('.npc-avatar').textContent = npc.avatar;
    overlay.querySelector('.npc-name').textContent = npc.name;
    overlay.querySelector('.dialog-text').textContent = text;
    const optionsDiv = overlay.querySelector('.dialog-options');
    optionsDiv.innerHTML = '';
    options.forEach(opt => {
      const btn = document.createElement('button');
      btn.className = 'pixel-btn';
      btn.textContent = opt.text;
      btn.onclick = opt.action;
      optionsDiv.appendChild(btn);
    });
    if (options.length === 0) {
      const btn = document.createElement('button');
      btn.className = 'pixel-btn';
      btn.textContent = 'Tamam';
      btn.onclick = closeDialog;
      optionsDiv.appendChild(btn);
    }
    overlay.classList.add('active');
  }
  function closeDialog() {
    document.getElementById('dialog-overlay').classList.remove('active');
  }

  // Mini-oyun başlat
  function startMinigame(taskId) {
    const task = GAME_DATA.tasks[taskId];
    if (!task) return;
    showScreen('minigame-screen');
    document.getElementById('mg-title').textContent = task.title;
    document.getElementById('mg-timer').textContent = '';
    document.getElementById('mg-score-display').textContent = '';

    const area = document.getElementById('minigame-content');
    area.innerHTML = '<div class="mg-instruction">' + task.description + '</div>';

    // Mini-oyun motorunu çağır
    if (MiniGames[task.ui]) {
      MiniGames[task.ui](area, task, (success, score) => {
        onMinigameComplete(taskId, success, score);
      });
    } else {
      area.innerHTML += `<p style="color:var(--warning);text-align:center">Bu mini-oyun henüz yüklenmedi: ${task.ui}</p>`;
      const btn = document.createElement('button');
      btn.className = 'pixel-btn';
      btn.textContent = '← Hub\'a Dön';
      btn.onclick = () => renderHub();
      area.appendChild(btn);
    }
  }

  // Mini-oyun tamamlandı
  function onMinigameComplete(taskId, success, score) {
    const task = GAME_DATA.tasks[taskId];
    if (!task) return;

    if (success && !state.completedTasks.includes(taskId)) {
      state.completedTasks.push(taskId);
      state.metrics.time = Math.max(0, state.metrics.time - task.outcome.time);
      state.metrics.budget = Math.max(0, state.metrics.budget + task.outcome.budget);
      state.metrics.score += task.outcome.score;
      save();
    }

    // Sonuç ekranı
    showScreen('result-screen');
    const box = document.getElementById('result-box');
    const tooltip = GAME_DATA.tooltips[taskId] || '';
    const stars = success ? (score >= 90 ? '⭐⭐⭐' : score >= 60 ? '⭐⭐' : '⭐') : '💀';

    box.innerHTML = `
      <div class="stars">${stars}</div>
      <h2 class="${success ? 'win' : 'lose'}">${success ? '✅ Görev Tamamlandı!' : '❌ Başarısız!'}</h2>
      <div class="result-tooltip">${tooltip}</div>
      <div class="result-metrics">
        <div class="result-metric">
          <div class="rm-label">⏱ Süre</div>
          <div class="rm-value negative">-${task.outcome.time} gün</div>
        </div>
        <div class="result-metric">
          <div class="rm-label">⭐ Skor</div>
          <div class="rm-value positive">+${task.outcome.score}</div>
        </div>
        <div class="result-metric">
          <div class="rm-label">💰 Bütçe</div>
          <div class="rm-value negative">${task.outcome.budget}%</div>
        </div>
      </div>
      <button class="pixel-btn success" onclick="GameEngine.renderHub()">← Hub'a Dön</button>
      ${!success ? `<button class="pixel-btn accent2" style="margin-left:8px" onclick="GameEngine.startMinigame('${taskId}')">🔄 Tekrar Dene</button>` : ''}
    `;
  }

  // Oyun sonu ekranı
  function showEndScreen() {
    showScreen('result-screen');
    const box = document.getElementById('result-box');
    const m = state.metrics;
    const totalTasks = Object.keys(GAME_DATA.tasks).length;
    const completed = state.completedTasks.length;
    const pct = Math.round((completed / totalTasks) * 100);

    box.innerHTML = `
      <div class="stars">🏆</div>
      <h2 class="win">PROJE TAMAMLANDI!</h2>
      <p style="font-size:8px;color:var(--text-dim);margin-bottom:16px;line-height:2">
        7 haftalık Sistem Analizi & Tasarım projesini tamamladınız!
      </p>
      <div class="result-metrics">
        <div class="result-metric">
          <div class="rm-label">📝 Görevler</div>
          <div class="rm-value positive">${completed}/${totalTasks} (%${pct})</div>
        </div>
        <div class="result-metric">
          <div class="rm-label">⭐ Toplam Skor</div>
          <div class="rm-value positive">${m.score}</div>
        </div>
        <div class="result-metric">
          <div class="rm-label">⏱ Kalan Süre</div>
          <div class="rm-value">${m.time} gün</div>
        </div>
        <div class="result-metric">
          <div class="rm-label">💰 Bütçe</div>
          <div class="rm-value">%${m.budget}</div>
        </div>
      </div>
      <button class="pixel-btn gold" onclick="GameEngine.init()">🔄 Yeni Oyun</button>
    `;
  }

  // Başlat
  function init() {
    initStartScreen();
  }

  return { init, renderHub, startMinigame, showScreen };
})();

// Sayfa yüklenince başlat
window.addEventListener('DOMContentLoaded', () => GameEngine.init());
