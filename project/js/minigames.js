/* ============================================
   17 MİNİ-OYUN İMPLEMENTASYONU
   ============================================ */

const MiniGames = {

  // ===== 1. SORTING — Kartları kategorilere sürükle =====
  sorting(area, task, onComplete) {
    const c = task.content;
    const items = [...c.items].sort(() => Math.random() - 0.5);
    let placed = {};
    c.categories.forEach(cat => placed[cat] = []);

    let html = '<div class="sorting-container">';
    html += '<div class="sorting-items" id="sort-source">';
    items.forEach((item, i) => {
      html += `<div class="drag-card" draggable="true" data-idx="${i}" data-cat="${item.cat}">${item.text}</div>`;
    });
    html += '</div><div class="sorting-zones">';
    c.categories.forEach(cat => {
      html += `<div class="sort-zone" data-cat="${cat}"><div class="zone-title">${cat}</div><div class="zone-items"></div></div>`;
    });
    html += '</div>';
    html += '<button class="pixel-btn success" id="sort-check" style="margin:12px auto;display:none">✓ Kontrol Et</button>';
    html += '</div>';
    area.innerHTML += html;

    // Drag & Drop
    let dragEl = null;
    area.querySelectorAll('.drag-card').forEach(card => {
      card.addEventListener('dragstart', e => { dragEl = card; card.classList.add('dragging'); });
      card.addEventListener('dragend', () => { if(dragEl) dragEl.classList.remove('dragging'); dragEl = null; });
    });
    area.querySelectorAll('.sort-zone').forEach(zone => {
      zone.addEventListener('dragover', e => { e.preventDefault(); zone.classList.add('dragover'); });
      zone.addEventListener('dragleave', () => zone.classList.remove('dragover'));
      zone.addEventListener('drop', e => {
        e.preventDefault(); zone.classList.remove('dragover');
        if (dragEl) {
          zone.querySelector('.zone-items').appendChild(dragEl);
          dragEl.classList.remove('dragging'); dragEl = null;
          checkAllPlaced();
        }
      });
    });
    // Source zone da drop kabul etsin (geri alma)
    const src = area.querySelector('#sort-source');
    src.addEventListener('dragover', e => e.preventDefault());
    src.addEventListener('drop', e => { e.preventDefault(); if(dragEl) { src.appendChild(dragEl); dragEl.classList.remove('dragging'); dragEl=null; checkAllPlaced(); } });

    function checkAllPlaced() {
      const remaining = area.querySelector('#sort-source').querySelectorAll('.drag-card').length;
      area.querySelector('#sort-check').style.display = remaining === 0 ? 'block' : 'none';
    }

    area.querySelector('#sort-check').onclick = () => {
      let correct = 0, total = items.length;
      area.querySelectorAll('.sort-zone').forEach(zone => {
        const cat = zone.dataset.cat;
        zone.querySelectorAll('.drag-card').forEach(card => {
          if (card.dataset.cat === cat) { card.classList.add('correct'); correct++; }
          else { card.classList.add('wrong'); }
        });
      });
      setTimeout(() => onComplete(correct >= total * 0.7, Math.round((correct/total)*100)), 1200);
    };
  },

  // ===== 2. ORDERING — Doğru sıraya diz =====
  ordering(area, task, onComplete) {
    const c = task.content;
    const shuffled = [...c.correctOrder].sort(() => Math.random() - 0.5);
    let slots = new Array(c.correctOrder.length).fill(null);

    let html = '<div class="sorting-container">';
    html += '<div class="sorting-items" id="order-source">';
    shuffled.forEach((item, i) => {
      html += `<div class="drag-card" draggable="true" data-text="${item}">${item}</div>`;
    });
    html += '</div><div class="ordering-slots">';
    c.correctOrder.forEach((_, i) => {
      html += `<div class="order-slot"><span class="order-num">${i+1}.</span><div class="order-drop" data-idx="${i}">Buraya sürükle</div></div>`;
    });
    html += '</div>';
    html += '<button class="pixel-btn success" id="order-check" style="margin:12px auto;display:none">✓ Kontrol Et</button>';
    html += '</div>';
    area.innerHTML += html;

    let dragEl = null;
    area.querySelectorAll('.drag-card').forEach(card => {
      card.addEventListener('dragstart', () => { dragEl = card; card.classList.add('dragging'); });
      card.addEventListener('dragend', () => { if(dragEl) dragEl.classList.remove('dragging'); dragEl = null; });
    });
    area.querySelectorAll('.order-drop').forEach(drop => {
      drop.addEventListener('dragover', e => { e.preventDefault(); drop.classList.add('dragover'); });
      drop.addEventListener('dragleave', () => drop.classList.remove('dragover'));
      drop.addEventListener('drop', e => {
        e.preventDefault(); drop.classList.remove('dragover');
        if (dragEl) {
          // Eğer slot doluysa, eski kartı source'a geri gönder
          if (drop.querySelector('.drag-card')) {
            area.querySelector('#order-source').appendChild(drop.querySelector('.drag-card'));
          }
          drop.textContent = '';
          drop.appendChild(dragEl);
          drop.classList.add('filled');
          dragEl.classList.remove('dragging'); dragEl = null;
          checkAllFilled();
        }
      });
    });
    const src = area.querySelector('#order-source');
    src.addEventListener('dragover', e => e.preventDefault());
    src.addEventListener('drop', e => { e.preventDefault(); if(dragEl) { src.appendChild(dragEl); dragEl.classList.remove('dragging'); dragEl=null; checkAllFilled(); } });

    function checkAllFilled() {
      const empty = area.querySelectorAll('.order-drop:not(.filled)').length;
      area.querySelector('#order-check').style.display = empty === 0 ? 'block' : 'none';
    }

    area.querySelector('#order-check').onclick = () => {
      let correct = 0;
      area.querySelectorAll('.order-drop').forEach((drop, i) => {
        const card = drop.querySelector('.drag-card');
        if (card && card.dataset.text === c.correctOrder[i]) {
          card.classList.add('correct'); correct++;
        } else if (card) {
          card.classList.add('wrong');
        }
      });
      setTimeout(() => onComplete(correct >= c.correctOrder.length * 0.7, Math.round((correct/c.correctOrder.length)*100)), 1200);
    };
  },

  // ===== 3. WIRING — Sol-sağ bağlantı =====
  wiring(area, task, onComplete) {
    const c = task.content;
    const rightShuffled = [...c.right].sort(() => Math.random() - 0.5);
    let connections = [];
    let selectedLeft = null;

    let html = '<div class="wiring-container" style="position:relative">';
    html += '<div class="wiring-column" id="wire-left">';
    c.left.forEach((item, i) => { html += `<div class="wire-node" data-side="left" data-idx="${i}">${item}</div>`; });
    html += '</div>';
    html += '<svg class="wiring-svg" id="wire-svg"></svg>';
    html += '<div class="wiring-column" id="wire-right">';
    rightShuffled.forEach((item, i) => {
      const origIdx = c.right.indexOf(item);
      html += `<div class="wire-node" data-side="right" data-idx="${origIdx}">${item}</div>`;
    });
    html += '</div></div>';
    html += '<button class="pixel-btn success" id="wire-check" style="margin:12px auto;display:block">✓ Kontrol Et</button>';
    area.innerHTML += html;

    area.querySelectorAll('.wire-node').forEach(node => {
      node.onclick = () => {
        if (node.dataset.side === 'left') {
          area.querySelectorAll('.wire-node[data-side="left"]').forEach(n => n.classList.remove('selected'));
          node.classList.add('selected');
          selectedLeft = parseInt(node.dataset.idx);
        } else if (selectedLeft !== null) {
          const rightIdx = parseInt(node.dataset.idx);
          // Bağlantı ekle (eski bağlantıyı sil)
          connections = connections.filter(c => c[0] !== selectedLeft && c[1] !== rightIdx);
          connections.push([selectedLeft, rightIdx]);
          node.classList.add('connected');
          area.querySelectorAll('.wire-node[data-side="left"]').forEach(n => n.classList.remove('selected'));
          selectedLeft = null;
          drawLines();
        }
      };
    });

    function drawLines() {
      const svg = area.querySelector('#wire-svg');
      const container = area.querySelector('.wiring-container');
      svg.setAttribute('width', container.offsetWidth);
      svg.setAttribute('height', container.offsetHeight);
      svg.innerHTML = '';
      connections.forEach(([li, ri]) => {
        const leftNode = area.querySelector(`.wire-node[data-side="left"][data-idx="${li}"]`);
        const rightNode = area.querySelector(`.wire-node[data-side="right"][data-idx="${ri}"]`);
        if (leftNode && rightNode) {
          const cr = container.getBoundingClientRect();
          const lr = leftNode.getBoundingClientRect();
          const rr = rightNode.getBoundingClientRect();
          const line = document.createElementNS('http://www.w3.org/2000/svg','line');
          line.setAttribute('x1', lr.right - cr.left);
          line.setAttribute('y1', lr.top + lr.height/2 - cr.top);
          line.setAttribute('x2', rr.left - cr.left);
          line.setAttribute('y2', rr.top + rr.height/2 - cr.top);
          svg.appendChild(line);
        }
      });
    }

    area.querySelector('#wire-check').onclick = () => {
      let correct = 0;
      c.connections.forEach(([cl, cr]) => {
        if (connections.find(([l,r]) => l === cl && r === cr)) correct++;
      });
      const total = c.connections.length;
      onComplete(correct >= total * 0.7, Math.round((correct/total)*100));
    };
  },

  // ===== 4. BUG_SMASHER — Hatalıları bul =====
  bug_smasher(area, task, onComplete) {
    const c = task.content;
    const shuffled = [...c.items].sort(() => Math.random() - 0.5);
    let smashed = new Set();
    const totalBugs = c.items.filter(i => i.bug).length;

    let html = '<p class="mg-instruction">🔨 Hatalı ifadelere tıklayarak çekiçle! Doğru olanları bırak.</p>';
    html += '<div class="bug-grid">';
    shuffled.forEach((item, i) => {
      html += `<div class="bug-item" data-idx="${i}" data-bug="${item.bug}">${item.text}</div>`;
    });
    html += '</div>';
    html += `<p style="font-size:7px;color:var(--text-dim);text-align:center;margin-top:10px">Toplam ${totalBugs} hatalı ifade var</p>`;
    html += '<button class="pixel-btn success" id="bug-check" style="margin:12px auto;display:block">✓ Kontrol Et</button>';
    area.innerHTML += html;

    area.querySelectorAll('.bug-item').forEach(item => {
      item.onclick = () => {
        const idx = item.dataset.idx;
        if (smashed.has(idx)) {
          smashed.delete(idx);
          item.classList.remove('smashed-correct','smashed-wrong');
          item.style.opacity = '1';
        } else {
          smashed.add(idx);
          item.style.opacity = '0.7';
          item.classList.add(item.dataset.bug === 'true' ? 'smashed-correct' : 'smashed-wrong');
        }
      };
    });

    area.querySelector('#bug-check').onclick = () => {
      let correct = 0;
      shuffled.forEach((item, i) => {
        const el = area.querySelector(`.bug-item[data-idx="${i}"]`);
        if (item.bug && smashed.has(String(i))) { correct++; el.classList.add('smashed-correct'); }
        else if (item.bug) { el.style.border = '2px solid var(--warning)'; }
        else if (!item.bug && !smashed.has(String(i))) { correct++; }
        else { el.classList.add('smashed-wrong'); }
      });
      const pct = Math.round((correct / shuffled.length) * 100);
      setTimeout(() => onComplete(pct >= 70, pct), 1000);
    };
  },

  // ===== 5. MINESWEEPER — Mayın Tarlası =====
  minesweeper(area, task, onComplete) {
    const c = task.content;
    const {rows, cols, mines: mineCount} = c;
    let grid = [], revealed = [], flagged = [], gameOver = false;

    // Grid oluştur
    for (let r=0; r<rows; r++) { grid[r]=[]; revealed[r]=[]; flagged[r]=[]; for(let cl=0;cl<cols;cl++) { grid[r][cl]=0; revealed[r][cl]=false; flagged[r][cl]=false; } }
    // Mayınları yerleştir
    let placed = 0;
    while (placed < mineCount) {
      const r = Math.floor(Math.random()*rows), cl = Math.floor(Math.random()*cols);
      if (grid[r][cl] !== -1) { grid[r][cl] = -1; placed++; }
    }
    // Sayıları hesapla
    for (let r=0;r<rows;r++) for(let cl=0;cl<cols;cl++) {
      if (grid[r][cl]===-1) continue;
      let count=0;
      for(let dr=-1;dr<=1;dr++) for(let dc=-1;dc<=1;dc++) {
        const nr=r+dr,nc=cl+dc;
        if(nr>=0&&nr<rows&&nc>=0&&nc<cols&&grid[nr][nc]===-1) count++;
      }
      grid[r][cl]=count;
    }

    function render() {
      let html = `<div class="mines-grid" style="grid-template-columns:repeat(${cols},34px)">`;
      for(let r=0;r<rows;r++) for(let cl=0;cl<cols;cl++) {
        let cls = 'mine-cell', content='';
        if (revealed[r][cl]) {
          cls += ' revealed';
          if (grid[r][cl]===-1) { cls += ' mine'; content='💥'; }
          else if (grid[r][cl]>0) content = grid[r][cl];
        } else if (flagged[r][cl]) {
          cls += ' flagged';
        }
        html += `<div class="${cls}" data-r="${r}" data-c="${cl}">${content}</div>`;
      }
      html += '</div>';
      html += '<p style="font-size:7px;color:var(--text-dim);text-align:center;margin-top:8px">Sol tık: Aç | Sağ tık: 🚩 İşaretle</p>';
      area.innerHTML = '<div class="mg-instruction">' + task.description + '</div>' + html;

      area.querySelectorAll('.mine-cell').forEach(cell => {
        const r=parseInt(cell.dataset.r), cl=parseInt(cell.dataset.c);
        cell.onclick = () => { if(!gameOver) revealCell(r,cl); };
        cell.oncontextmenu = (e) => { e.preventDefault(); if(!gameOver&&!revealed[r][cl]) { flagged[r][cl]=!flagged[r][cl]; render(); } };
      });
    }

    function revealCell(r,cl) {
      if(r<0||r>=rows||cl<0||cl>=cols||revealed[r][cl]||flagged[r][cl]) return;
      revealed[r][cl]=true;
      if(grid[r][cl]===-1) { gameOver=true; revealAll(); setTimeout(()=>onComplete(false,0),1500); return; }
      if(grid[r][cl]===0) { for(let dr=-1;dr<=1;dr++) for(let dc=-1;dc<=1;dc++) revealCell(r+dr,cl+dc); }
      render();
      checkWin();
    }
    function revealAll() { for(let r=0;r<rows;r++) for(let cl=0;cl<cols;cl++) revealed[r][cl]=true; render(); }
    function checkWin() {
      let unrevealed=0;
      for(let r=0;r<rows;r++) for(let cl=0;cl<cols;cl++) if(!revealed[r][cl]) unrevealed++;
      if(unrevealed===mineCount) { gameOver=true; setTimeout(()=>onComplete(true,100),500); }
    }
    render();
  },

  // ===== 6. TOWER — Kule İnşa =====
  tower(area, task, onComplete) {
    const c = task.content;
    const shuffled = [...c.correctOrder].sort(() => Math.random() - 0.5);
    let stack = [];
    let currentIdx = 0;

    function render() {
      let html = '<div class="tower-area">';
      // Kule
      html += '<div class="tower-stack">';
      stack.forEach(item => {
        html += `<div class="tower-block placed">${item}</div>`;
      });
      if (stack.length < c.correctOrder.length) {
        html += `<div style="font-size:7px;color:var(--text-dim);text-align:center;margin-top:8px">↑ Sonraki katmanı seç</div>`;
      }
      html += '</div>';
      // Seçenekler
      html += '<div class="tower-options">';
      html += '<p style="font-size:8px;color:var(--accent2);margin-bottom:8px">Katman seç (alttan yukarı):</p>';
      shuffled.forEach((item, i) => {
        const used = stack.includes(item);
        html += `<div class="tower-block${used?' placed':''}" data-item="${item}" ${used?'':''}>${item}</div>`;
      });
      html += '</div></div>';
      area.innerHTML = '<div class="mg-instruction">' + task.description + '</div>' + html;

      area.querySelectorAll('.tower-block:not(.placed)').forEach(block => {
        block.onclick = () => {
          const item = block.dataset.item;
          if (item === c.correctOrder[currentIdx]) {
            stack.push(item);
            currentIdx++;
            if (currentIdx >= c.correctOrder.length) {
              render();
              setTimeout(() => onComplete(true, 100), 800);
            } else { render(); }
          } else {
            block.classList.add('wrong');
            block.style.borderColor = 'var(--danger)';
            setTimeout(() => { block.classList.remove('wrong'); block.style.borderColor=''; }, 500);
          }
        };
      });
    }
    render();
  },

  // ===== 7. MEMORY — Hafıza Kartları =====
  memory(area, task, onComplete) {
    const c = task.content;
    let cards = [];
    c.pairs.forEach((pair, i) => {
      cards.push({id:i, type:'a', text:pair.a, pairId:i});
      cards.push({id:i, type:'b', text:pair.b, pairId:i});
    });
    cards.sort(() => Math.random() - 0.5);
    let flipped = [], matched = new Set(), attempts = 0;
    const cols = Math.min(4, Math.ceil(Math.sqrt(cards.length)));

    function render() {
      let html = `<div class="memory-grid" style="grid-template-columns:repeat(${cols},110px)">`;
      cards.forEach((card, i) => {
        let cls = 'memory-card';
        if (matched.has(card.pairId)) cls += ' matched face-up';
        else if (flipped.includes(i)) cls += ' face-up';
        else cls += ' face-down';
        html += `<div class="${cls}" data-i="${i}">${matched.has(card.pairId)||flipped.includes(i)?card.text:''}</div>`;
      });
      html += '</div>';
      html += `<p style="font-size:7px;color:var(--text-dim);text-align:center;margin-top:8px">Eşleşen: ${matched.size}/${c.pairs.length} | Deneme: ${attempts}</p>`;
      area.innerHTML = '<div class="mg-instruction">' + task.description + '</div>' + html;

      area.querySelectorAll('.memory-card.face-down').forEach(card => {
        card.onclick = () => flipCard(parseInt(card.dataset.i));
      });
    }

    function flipCard(i) {
      if (flipped.length >= 2 || flipped.includes(i) || matched.has(cards[i].pairId)) return;
      flipped.push(i);
      render();
      if (flipped.length === 2) {
        attempts++;
        const [a, b] = flipped;
        if (cards[a].pairId === cards[b].pairId && cards[a].type !== cards[b].type) {
          matched.add(cards[a].pairId);
          flipped = [];
          render();
          if (matched.size === c.pairs.length) {
            setTimeout(() => onComplete(true, Math.max(50, 100 - attempts * 3)), 800);
          }
        } else {
          setTimeout(() => { flipped = []; render(); }, 1000);
        }
      }
    }
    render();
  },

  // ===== 8. CROSSWORD — Çapraz Bulmaca =====
  crossword(area, task, onComplete) {
    const c = task.content;
    // Basit crossword: kelime listesi + ipuçları
    let answers = {};
    let hintsUsed = {};
    c.words.forEach(w => { 
      answers[w.word] = w.word[0].toUpperCase(); 
      hintsUsed[w.word] = 0; 
    });

    let html = '<div class="crossword-container">';
    // İpuçları ve input'lar
    html += '<div style="display:flex;flex-direction:column;gap:12px;width:100%">';
    c.words.forEach((w, i) => {
      html += `<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">`;
      html += `<span style="font-size:8px;color:var(--accent);min-width:20px">${i+1}.</span>`;
      html += `<span style="font-size:7px;color:var(--text-dim);flex:1;min-width:200px">${w.clue}</span>`;
      html += `<input type="text" class="cw-input" data-word="${w.word}" maxlength="${w.word.length}" value="${answers[w.word]}" placeholder="${w.word.substring(0, Math.min(2, w.word.length)).toUpperCase()}${'_'.repeat(Math.max(0, w.word.length - 2))}" autocomplete="off" style="width:${Math.max(120,w.word.length*24)}px;font-size:14px;padding:8px;letter-spacing:4px;text-align:center">`;
      html += `<span style="font-size:6px;color:var(--text-dim)">(${w.word.length} harf)</span>`;
      html += `<button class="pixel-btn cw-hint-btn" data-hint-word="${w.word}" style="font-size:6px;padding:4px 8px">💡 Harf İste (2)</button>`;
      html += `</div>`;
    });
    html += '</div>';
    html += '<button class="pixel-btn success" id="cw-check" style="margin:16px auto;display:block">✓ Kontrol Et</button>';
    html += '</div>';
    area.innerHTML += html;

    // Harf İste butonları
    area.querySelectorAll('.cw-hint-btn').forEach(btn => {
      btn.onclick = () => {
        const word = btn.dataset.hintWord;
        const used = hintsUsed[word] || 0;
        if (used >= 2) return;

        const input = area.querySelector(`.cw-input[data-word="${word}"]`);
        const targetWord = word.toUpperCase();
        const currentVal = (input.value || '').toUpperCase().padEnd(word.length, ' ');

        const chars = [...currentVal];
        if (used === 0) {
          chars[0] = targetWord[0];
          chars[1] = targetWord[1];
        } else {
          chars[0] = targetWord[0];
          chars[1] = targetWord[1];
          chars[2] = targetWord[2];
        }
        input.value = chars.join('').trimEnd();

        hintsUsed[word] = used + 1;
        const remaining = 2 - hintsUsed[word];
        btn.textContent = remaining > 0 ? `💡 Harf İste (${remaining})` : '🚫 Limit Doldu';
        if (remaining <= 0) {
          btn.disabled = true;
          btn.style.opacity = '0.5';
          btn.style.cursor = 'not-allowed';
        }
      };
    });

    area.querySelector('#cw-check').onclick = () => {
      let correct = 0;
      area.querySelectorAll('.cw-input').forEach(input => {
        const word = input.dataset.word;
        const val = input.value.toUpperCase().replace(/İ/g,'I').replace(/Ş/g,'S').replace(/Ğ/g,'G').replace(/Ü/g,'U').replace(/Ö/g,'O').replace(/Ç/g,'C');
        const target = word.toUpperCase().replace(/İ/g,'I').replace(/Ş/g,'S').replace(/Ğ/g,'G').replace(/Ü/g,'U').replace(/Ö/g,'O').replace(/Ç/g,'C');
        if (val === target) {
          input.style.borderColor = 'var(--success)';
          input.style.color = 'var(--success)';
          correct++;
        } else {
          input.style.borderColor = 'var(--danger)';
          input.style.color = 'var(--danger)';
        }
      });
      const pct = Math.round((correct / c.words.length) * 100);
      setTimeout(() => onComplete(pct >= 60, pct), 1200);
    };
  },

  // ===== 9. BALANCE_BEAM — Iron Triangle Dengesi =====
  balance_beam(area, task, onComplete) {
    const c = task.content;
    let bars = { scope: 30, time: 30, cost: 30 };
    let scenarioIdx = 0;
    let satisfaction = 100;

    function render() {
      if (scenarioIdx >= c.scenarios.length) {
        const avg = (100 - Math.max(bars.scope, bars.time, bars.cost)) + satisfaction/2;
        const success = bars.scope < 80 && bars.time < 80 && bars.cost < 80;
        setTimeout(() => onComplete(success, Math.max(0, Math.round(avg))), 500);
        return;
      }
      const sc = c.scenarios[scenarioIdx];
      let html = '<div class="balance-container">';
      // Barlar
      html += '<div class="balance-bars">';
      [['scope','Kapsam','var(--accent2)'],['time','Süre','var(--accent)'],['cost','Maliyet','var(--gold)']].forEach(([key,label,color]) => {
        const danger = bars[key] >= 70;
        html += `<div class="balance-bar-item"><div class="bar-label">${label}</div>`;
        html += `<div class="balance-bar-outer"><div class="balance-bar-inner" style="width:${bars[key]}%;background:${danger?'var(--danger)':color}"></div></div>`;
        html += `<div class="bar-value" style="color:${danger?'var(--danger)':'var(--text-dim)'}">${bars[key]}%</div></div>`;
      });
      html += `<div class="balance-bar-item"><div class="bar-label">😊 Memnuniyet</div>`;
      html += `<div class="balance-bar-outer"><div class="balance-bar-inner" style="width:${satisfaction}%;background:var(--success)"></div></div>`;
      html += `<div class="bar-value">${satisfaction}%</div></div>`;
      html += '</div>';
      // Senaryo kartı
      html += `<div class="scenario-card">`;
      html += `<div class="sc-title">📋 Senaryo ${scenarioIdx+1}/${c.scenarios.length}: ${sc.title}</div>`;
      html += `<div class="sc-desc">${sc.desc}</div>`;
      html += `<div class="scenario-choices">`;
      sc.choices.forEach((ch, i) => {
        html += `<button class="pixel-btn" data-choice="${i}">${ch.text}</button>`;
      });
      html += '</div></div>';
      // Uyarı
      if (bars.scope >= 70 || bars.time >= 70 || bars.cost >= 70) {
        html += '<p style="font-size:7px;color:var(--danger);text-align:center">⚠️ Dikkat! Bir bar %80\'i geçerse proje çöker!</p>';
      }
      html += '</div>';
      area.innerHTML = '<div class="mg-instruction">' + task.description + '</div>' + html;

      area.querySelectorAll('[data-choice]').forEach(btn => {
        btn.onclick = () => {
          const choice = sc.choices[parseInt(btn.dataset.choice)];
          if (choice.effect.scope) bars.scope = Math.min(100, bars.scope + choice.effect.scope);
          if (choice.effect.time) bars.time = Math.min(100, bars.time + choice.effect.time);
          if (choice.effect.cost) bars.cost = Math.min(100, bars.cost + choice.effect.cost);
          if (choice.effect.satisfaction) satisfaction = Math.max(0, Math.min(100, satisfaction + choice.effect.satisfaction));
          // Çöküş kontrolü
          if (bars.scope >= 80 || bars.time >= 80 || bars.cost >= 80) {
            scenarioIdx = c.scenarios.length; // Oyun biter
            area.innerHTML = '<div style="text-align:center;padding:40px"><h2 style="color:var(--danger);font-size:14px">💥 Proje Çöktü!</h2><p style="font-size:8px;color:var(--text-dim);margin-top:10px">Iron Triangle dengesini koruyamadınız.</p></div>';
            setTimeout(() => onComplete(false, 20), 2000);
            return;
          }
          scenarioIdx++;
          render();
        };
      });
    }
    render();
  },

  // ===== 10. AUCTION — Kaynak Müzayedesi =====
  auction(area, task, onComplete) {
    const c = task.content;
    let budget = c.budget;
    let inventory = [];
    let resIdx = 0;

    function render() {
      if (resIdx >= c.resources.length) {
        // Değerlendirme
        const totalValue = inventory.reduce((s,r) => s + r.value, 0);
        const essentialMissing = c.resources.filter(r => r.essential && !inventory.find(i => i.name === r.name));
        const success = essentialMissing.length === 0 && totalValue >= 40;
        const score = Math.min(100, Math.round(totalValue / c.resources.reduce((s,r)=>s+r.value,0) * 100));
        area.innerHTML = `<div style="text-align:center;padding:20px">
          <h3 style="color:var(--accent);font-size:11px;margin-bottom:12px">Müzayede Bitti!</h3>
          <p style="font-size:8px;color:var(--text-dim);margin-bottom:6px">Kalan bütçe: ${budget} birim</p>
          <p style="font-size:8px;color:var(--text-dim);margin-bottom:12px">Toplam değer: ${totalValue} puan</p>
          ${essentialMissing.length > 0 ? `<p style="font-size:8px;color:var(--danger)">⚠️ Zorunlu kaynak eksik: ${essentialMissing.map(r=>r.name).join(', ')}</p>` : ''}
          <div style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:12px 0">
            ${inventory.map(r => `<span class="inv-item">${r.name}</span>`).join('')}
          </div>
        </div>`;
        setTimeout(() => onComplete(success, score), 2000);
        return;
      }

      const res = c.resources[resIdx];
      const npcBid = res.minBid + Math.floor(Math.random() * (res.minBid * 0.5));

      let html = '<div class="auction-container">';
      html += `<p style="font-size:8px;color:var(--text-dim)">Kaynak ${resIdx+1}/${c.resources.length} | 💰 Bütçe: ${budget} birim</p>`;
      html += `<div class="auction-resource"><div class="res-name">${res.name}</div><div class="res-desc">${res.desc}${res.essential?' (ZORUNLU!)':''}</div><div style="font-size:7px;color:var(--gold);margin-top:4px">Değer: ${res.value} puan | Min teklif: ${res.minBid}</div></div>`;
      html += `<div class="auction-bids"><div class="bid-display npc">🤖 Rakip: ${npcBid} birim</div></div>`;
      html += `<div class="auction-controls">`;
      html += `<input type="number" id="bid-input" min="${res.minBid}" max="${budget}" value="${Math.min(npcBid + 2, budget)}" style="width:120px;font-size:20px;font-weight:bold;padding:8px;text-align:center;border:2px solid var(--gold);background:var(--bg-dark);color:#fff;border-radius:4px" />`;
      html += `<button class="pixel-btn success" id="bid-btn">Teklif Ver</button>`;
      html += `<button class="pixel-btn danger" id="pass-btn">Pas Geç</button>`;
      html += `</div>`;
      // Envanter
      html += `<div class="auction-inventory"><h4 style="width:100%;font-size:8px;color:var(--success)">📦 Envanter:</h4>`;
      inventory.forEach(r => { html += `<span class="inv-item">${r.name}</span>`; });
      if (inventory.length === 0) html += `<span style="font-size:7px;color:var(--text-dim)">Henüz kaynak yok</span>`;
      html += `</div></div>`;
      area.innerHTML = '<div class="mg-instruction">' + task.description + '</div>' + html;

      area.querySelector('#bid-btn').onclick = () => {
        const bid = parseInt(area.querySelector('#bid-input').value);
        if (isNaN(bid) || bid < res.minBid || bid > budget) return;
        if (bid > npcBid) {
          budget -= bid;
          inventory.push(res);
        }
        resIdx++;
        render();
      };
      area.querySelector('#pass-btn').onclick = () => { resIdx++; render(); };
    }
    render();
  },

  // ===== 11. DETECTIVE — Kanıt Toplama =====
  detective(area, task, onComplete) {
    const c = task.content;
    let collectedClues = [];
    let activeTab = Object.keys(c.sources)[0];

    function render() {
      let html = '<div class="detective-container">';
      // Sol: Kanıt kaynakları
      html += '<div class="evidence-tabs">';
      Object.keys(c.sources).forEach(tab => {
        html += `<div class="ev-tab${activeTab===tab?' active':''}" data-tab="${tab}">${tab}</div>`;
      });
      html += '</div>';
      // Orta: İçerik
      html += '<div class="evidence-content">';
      c.sources[activeTab].forEach(line => {
        const isCollected = collectedClues.includes(line);
        html += `<div style="padding:4px;margin-bottom:4px;cursor:pointer;border:1px solid ${isCollected?'var(--success)':'transparent'};background:${isCollected?'rgba(0,230,118,0.05)':'transparent'}" class="ev-line" data-line="${line.replace(/"/g,'&quot;')}">${isCollected?'✅ ':'📌 '}${line}</div>`;
      });
      html += '</div>';
      // Sağ: Kanıt panosu
      html += '<div class="evidence-board"><h4>📋 Kanıt Panosu (${collectedClues.length})</h4>';
      collectedClues.forEach((clue, i) => {
        html += `<div class="clue-item">${clue.substring(0,40)}... <span style="color:var(--danger);cursor:pointer" data-remove="${i}">✕</span></div>`;
      });
      if (collectedClues.length >= 2) {
        html += '<hr style="border-color:var(--border);margin:6px 0">';
        html += '<h4 style="font-size:7px;color:var(--accent2)">Sonuç:</h4>';
        c.hypotheses.forEach((h, i) => {
          html += `<button class="pixel-btn" style="font-size:6px;padding:6px;margin:3px 0;width:100%" data-hyp="${i}">${h.text}</button>`;
        });
      }
      html += '</div></div>';
      area.innerHTML = '<div class="mg-instruction">' + task.description + '</div>' + html;

      // Event listeners
      area.querySelectorAll('.ev-tab').forEach(tab => {
        tab.onclick = () => { activeTab = tab.dataset.tab; render(); };
      });
      area.querySelectorAll('.ev-line').forEach(line => {
        line.onclick = () => {
          const text = line.dataset.line;
          if (!collectedClues.includes(text) && collectedClues.length < 6) {
            collectedClues.push(text);
          } else if (collectedClues.includes(text)) {
            collectedClues = collectedClues.filter(c => c !== text);
          }
          render();
        };
      });
      area.querySelectorAll('[data-remove]').forEach(btn => {
        btn.onclick = (e) => { e.stopPropagation(); collectedClues.splice(parseInt(btn.dataset.remove),1); render(); };
      });
      area.querySelectorAll('[data-hyp]').forEach(btn => {
        btn.onclick = () => {
          const h = c.hypotheses[parseInt(btn.dataset.hyp)];
          const hasCorrectClues = c.correctClues.some(cc => collectedClues.some(uc => uc.includes(cc)));
          const success = h.correct && hasCorrectClues;
          const score = h.correct ? (hasCorrectClues ? 100 : 60) : 20;
          onComplete(success, score);
        };
      });
    }
    render();
  },

  // ===== 12. CONVEYOR — Konveyör Bandı =====
  conveyor(area, task, onComplete) {
    const c = task.content;
    let items = [...c.items].sort(() => Math.random() - 0.5);
    let currentIdx = 0, correct = 0, wrong = 0, missed = 0;
    let currentItem = null, animFrame = null, pos = -200;

    function render() {
      let html = '<div class="conveyor-container">';
      html += `<p style="font-size:8px;color:var(--text-dim)">✅ ${correct} | ❌ ${wrong} | ⏭ ${missed} | Kalan: ${items.length - currentIdx}</p>`;
      html += '<div class="conveyor-belt" id="conv-belt"></div>';
      html += '<div class="conveyor-stations">';
      c.stations.forEach(st => {
        html += `<button class="station-btn" data-station="${st}">${st}</button>`;
      });
      html += '</div></div>';
      area.innerHTML = '<div class="mg-instruction">' + task.description + '</div>' + html;

      area.querySelectorAll('.station-btn').forEach(btn => {
        btn.onclick = () => {
          if (!currentItem) return;
          const chosen = btn.dataset.station;
          if (chosen === currentItem.station) {
            correct++;
            btn.classList.add('flash-correct');
          } else {
            wrong++;
            btn.classList.add('flash-wrong');
          }
          setTimeout(() => btn.classList.remove('flash-correct','flash-wrong'), 300);
          nextItem();
        };
      });
      nextItem();
    }

    function nextItem() {
      if (animFrame) cancelAnimationFrame(animFrame);
      if (currentIdx >= items.length) {
        const total = correct + wrong + missed;
        const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
        setTimeout(() => onComplete(pct >= 60, pct), 500);
        return;
      }
      currentItem = items[currentIdx];
      currentIdx++;
      pos = -250;
      const belt = document.getElementById('conv-belt');
      if (!belt) return;
      belt.innerHTML = '';
      const el = document.createElement('div');
      el.className = 'conveyor-item';
      el.textContent = currentItem.text;
      belt.appendChild(el);

      const beltWidth = belt.offsetWidth;
      const speed = beltWidth / (c.speedMs / 16);

      function animate() {
        pos += speed;
        el.style.left = pos + 'px';
        if (pos > beltWidth + 50) {
          missed++;
          updateStats();
          nextItem();
          return;
        }
        animFrame = requestAnimationFrame(animate);
      }
      animate();
    }

    function updateStats() {
      const statsEl = area.querySelector('.conveyor-container > p');
      if (statsEl) statsEl.textContent = `✅ ${correct} | ❌ ${wrong} | ⏭ ${missed} | Kalan: ${items.length - currentIdx}`;
    }
    render();
  },

  // ===== 13. MAZE — Karar Labirenti =====
  maze(area, task, onComplete) {
    const c = task.content;
    let questionIdx = 0, correctAnswers = 0, wrongAnswers = 0;

    function showQuestion() {
      if (questionIdx >= c.questions.length) {
        const pct = Math.round((correctAnswers / c.questions.length) * 100);
        onComplete(pct >= 60, pct);
        return;
      }
      const q = c.questions[questionIdx];
      let html = '<div class="maze-container fade-in">';
      // Labirent görsel (basitleştirilmiş — kavşak noktası)
      html += `<div style="text-align:center;margin-bottom:12px">`;
      html += `<span style="font-size:16px">🧑‍💻</span>`;
      html += `<span style="font-size:8px;color:var(--text-dim);margin:0 8px">→ Kavşak ${questionIdx+1}/${c.questions.length}</span>`;
      html += `<span style="font-size:16px">🚪</span>`;
      html += `</div>`;
      // Soru
      html += `<div class="maze-question">`;
      html += `<h4 style="margin-bottom:8px">${q.q}</h4>`;
      html += `<div style="display:flex;gap:8px;flex-wrap:wrap">`;
      q.options.forEach((opt, i) => {
        html += `<button class="pixel-btn${i===0?' accent2':''}" data-opt="${i}" style="flex:1;min-width:120px">${opt}</button>`;
      });
      html += `</div></div>`;
      // Skor
      html += `<p style="font-size:7px;color:var(--text-dim);margin-top:8px">✅ ${correctAnswers} doğru | ❌ ${wrongAnswers} yanlış</p>`;
      html += '</div>';
      area.innerHTML = '<div class="mg-instruction">' + task.description + '</div>' + html;

      area.querySelectorAll('[data-opt]').forEach(btn => {
        btn.onclick = () => {
          const chosen = parseInt(btn.dataset.opt);
          if (chosen === q.correct) {
            correctAnswers++;
            btn.style.borderColor = 'var(--success)';
            btn.style.color = 'var(--success)';
          } else {
            wrongAnswers++;
            btn.style.borderColor = 'var(--danger)';
            btn.style.color = 'var(--danger)';
            // Doğru cevabı göster
            area.querySelector(`[data-opt="${q.correct}"]`).style.borderColor = 'var(--success)';
            area.querySelector(`[data-opt="${q.correct}"]`).style.color = 'var(--success)';
          }
          area.querySelectorAll('[data-opt]').forEach(b => b.disabled = true);
          setTimeout(() => { questionIdx++; showQuestion(); }, 1200);
        };
      });
    }
    showQuestion();
  },

  // ===== 14. RECIPE — Teknoloji Tarifi =====
  recipe(area, task, onComplete) {
    const c = task.content;
    let cauldron = [];
    let explosionCount = 0;

    function render() {
      let html = '<div class="recipe-container">';
      // Raf
      html += '<div class="recipe-shelf"><h4>🧪 Bileşenler</h4>';
      c.ingredients.forEach((ing, i) => {
        const used = cauldron.find(c => c.name === ing.name);
        html += `<div class="ingredient${used?' used':''}" data-idx="${i}">${ing.name}</div>`;
      });
      html += '</div>';
      // Kazan
      html += `<div class="cauldron"><h4>🔮 Kazan — "${c.target}"</h4>`;
      // Slotlar
      c.requiredSlots.forEach(slot => {
        const item = cauldron.find(c => c.slot === slot);
        html += `<div style="display:flex;justify-content:space-between;align-items:center;padding:4px;border:1px dashed ${item?'var(--success)':'var(--border)'}">`;
        html += `<span style="font-size:6px;color:var(--text-dim)">${slot}:</span>`;
        if (item) {
          html += `<span style="font-size:7px;color:var(--success)">${item.name}</span>`;
          html += `<span style="cursor:pointer;color:var(--danger);font-size:8px" data-remove="${item.name}">✕</span>`;
        } else {
          html += `<span style="font-size:6px;color:var(--text-dim)">boş</span>`;
        }
        html += `</div>`;
      });
      if (explosionCount > 0) html += `<p style="font-size:6px;color:var(--danger);text-align:center">💥 Patlama: ${explosionCount}</p>`;
      html += '</div>';
      html += '</div>';
      // Kontrol butonu
      const allFilled = c.requiredSlots.every(s => cauldron.find(c => c.slot === s));
      if (allFilled) {
        html += '<button class="pixel-btn success" id="recipe-check" style="margin:12px auto;display:block">🧪 Sistemi Kur!</button>';
      }
      area.innerHTML = '<div class="mg-instruction">' + task.description + '</div>' + html;

      // Events
      area.querySelectorAll('.ingredient:not(.used)').forEach(el => {
        el.onclick = () => {
          const ing = c.ingredients[parseInt(el.dataset.idx)];
          // Uyumluluk kontrolü
          const incomp = c.incompatible.find(pair =>
            (pair[0] === ing.name && cauldron.find(c => c.name === pair[1])) ||
            (pair[1] === ing.name && cauldron.find(c => c.name === pair[0]))
          );
          if (incomp) {
            explosionCount++;
            el.classList.add('incompatible');
            setTimeout(() => el.classList.remove('incompatible'), 500);
            if (explosionCount >= 3) {
              area.innerHTML = '<div style="text-align:center;padding:40px"><h2 style="color:var(--danger);font-size:16px">💥 KAZAN PATLADI!</h2><p style="font-size:8px;color:var(--text-dim);margin:10px 0">3 uyumsuz bileşen — baştan başla!</p></div>';
              setTimeout(() => { cauldron = []; explosionCount = 0; render(); }, 2000);
            }
            return;
          }
          // Aynı slot'a zaten bileşen varsa değiştir
          cauldron = cauldron.filter(c => c.slot !== ing.slot);
          cauldron.push(ing);
          render();
        };
      });
      area.querySelectorAll('[data-remove]').forEach(btn => {
        btn.onclick = () => { cauldron = cauldron.filter(c => c.name !== btn.dataset.remove); render(); };
      });
      const checkBtn = area.querySelector('#recipe-check');
      if (checkBtn) {
        checkBtn.onclick = () => {
          onComplete(true, Math.max(50, 100 - explosionCount * 15));
        };
      }
    }
    render();
  },

  // ===== 15. TIMELINE — Sprint Planlama =====
  timeline(area, task, onComplete) {
    const c = task.content;
    let sprints = [];
    for (let i = 0; i < c.sprintCount; i++) sprints.push([]);
    let backlog = [...c.stories];

    function render() {
      let html = '<div class="timeline-container">';
      // Backlog
      html += '<div class="backlog-area" id="tl-backlog"><h4>📋 Product Backlog</h4>';
      backlog.forEach((story, i) => {
        html += `<div class="story-card" draggable="true" data-src="backlog" data-idx="${i}">${story.name} <span class="sp-badge">${story.sp} SP</span></div>`;
      });
      html += '</div>';
      // Sprintler
      sprints.forEach((sprint, si) => {
        const totalSP = sprint.reduce((s, st) => s + st.sp, 0);
        const over = totalSP > c.sprintCapacity;
        html += `<div class="sprint-row"><div class="sprint-label">Sprint ${si+1}</div>`;
        html += `<div class="sprint-box${over?' over-capacity':''}" data-sprint="${si}">`;
        sprint.forEach((story, i) => {
          html += `<div class="story-card" draggable="true" data-src="sprint" data-sprint="${si}" data-idx="${i}">${story.name} <span class="sp-badge">${story.sp} SP</span></div>`;
        });
        html += `<div class="capacity">${totalSP}/${c.sprintCapacity} SP${over?' ⚠️ AŞILDI!':''}</div>`;
        html += '</div></div>';
      });
      html += '<button class="pixel-btn success" id="tl-check" style="margin:12px auto;display:block">✓ Planı Onayla</button>';
      html += '</div>';
      area.innerHTML = '<div class="mg-instruction">' + task.description + '</div>' + html;

      // Drag & Drop
      let dragData = null;
      area.querySelectorAll('.story-card').forEach(card => {
        card.addEventListener('dragstart', () => {
          dragData = { src: card.dataset.src, sprint: parseInt(card.dataset.sprint), idx: parseInt(card.dataset.idx) };
          card.classList.add('dragging');
        });
        card.addEventListener('dragend', () => card.classList.remove('dragging'));
      });
      area.querySelectorAll('.sprint-box').forEach(box => {
        box.addEventListener('dragover', e => { e.preventDefault(); box.classList.add('dragover'); });
        box.addEventListener('dragleave', () => box.classList.remove('dragover'));
        box.addEventListener('drop', e => {
          e.preventDefault(); box.classList.remove('dragover');
          if (!dragData) return;
          const targetSprint = parseInt(box.dataset.sprint);
          let story;
          if (dragData.src === 'backlog') {
            story = backlog.splice(dragData.idx, 1)[0];
          } else {
            story = sprints[dragData.sprint].splice(dragData.idx, 1)[0];
          }
          if (story) sprints[targetSprint].push(story);
          dragData = null;
          render();
        });
      });
      const bl = area.querySelector('#tl-backlog');
      bl.addEventListener('dragover', e => e.preventDefault());
      bl.addEventListener('drop', e => {
        e.preventDefault();
        if (!dragData || dragData.src !== 'sprint') return;
        const story = sprints[dragData.sprint].splice(dragData.idx, 1)[0];
        if (story) backlog.push(story);
        dragData = null;
        render();
      });

      area.querySelector('#tl-check').onclick = () => {
        const allPlaced = backlog.length === 0;
        const noOverflow = sprints.every(s => s.reduce((sum, st) => sum + st.sp, 0) <= c.sprintCapacity);
        const success = allPlaced && noOverflow;
        let score = 0;
        if (allPlaced) score += 50;
        if (noOverflow) score += 50;
        onComplete(success, score);
      };
    }
    render();
  },

  // ===== 16. TETRIS_LAYERS — Mimari Tetris =====
  tetris_layers(area, task, onComplete) {
    const c = task.content;
    let blocks = [...c.blocks].sort(() => Math.random() - 0.5);
    let currentIdx = 0;
    let placedCorrect = 0, placedWrong = 0;
    let layerContents = {};
    c.layers.forEach(l => layerContents[l] = []);

    function render() {
      if (currentIdx >= blocks.length) {
        const pct = Math.round((placedCorrect / blocks.length) * 100);
        setTimeout(() => onComplete(pct >= 60, pct), 500);
        return;
      }
      const current = blocks[currentIdx];

      let html = '<div class="tetris-container">';
      // Düşen blok
      html += `<div class="tetris-falling"><div class="falling-block">📦 ${current.name}</div></div>`;
      html += `<p style="font-size:7px;color:var(--text-dim);margin-bottom:8px">${currentIdx+1}/${blocks.length} | ✅ ${placedCorrect} | ❌ ${placedWrong}</p>`;
      // Katmanlar
      html += '<div class="tetris-board">';
      c.layers.forEach(layer => {
        html += `<div class="tetris-layer">`;
        html += `<div class="layer-label">${layer}</div>`;
        html += `<div class="layer-content">`;
        layerContents[layer].forEach(b => {
          html += `<span class="placed-block">${b}</span>`;
        });
        html += `</div>`;
        html += `<button class="layer-btn" data-layer="${layer}">← Yerleştir</button>`;
        html += `</div>`;
      });
      html += '</div></div>';
      area.innerHTML = '<div class="mg-instruction">' + task.description + '</div>' + html;

      area.querySelectorAll('.layer-btn').forEach(btn => {
        btn.onclick = () => {
          const chosenLayer = btn.dataset.layer;
          if (chosenLayer === current.layer) {
            placedCorrect++;
            layerContents[chosenLayer].push(current.name);
            btn.style.borderColor = 'var(--success)';
          } else {
            placedWrong++;
            btn.style.borderColor = 'var(--danger)';
            // Doğru katmanı göster
            const correctBtn = area.querySelector(`[data-layer="${current.layer}"]`);
            if (correctBtn) correctBtn.style.borderColor = 'var(--success)';
            layerContents[current.layer].push(current.name);
          }
          currentIdx++;
          setTimeout(render, 600);
        };
      });
    }
    render();
  }
};
