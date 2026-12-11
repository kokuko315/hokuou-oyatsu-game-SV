const STORAGE_KEY = "hokuou_sv_v3";
let state = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {
  coins: 5,
  unlockedFull: false,
  answeredQuizIds: [],
  ownedMaterials: { flour: 1, butter: 1, cinnamon: 1 },
  ownedRecipes: ["sv_r1"],
  fridgeSnacks: {},
  givenCounts: {},
  realCooked: {}
};

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  document.getElementById("coin-count").textContent = state.coins;
  const totalSnacks = Object.values(state.fridgeSnacks).reduce((a, b) => a + b, 0);
  const badge = document.getElementById("fridge-badge");
  badge.textContent = totalSnacks;
  badge.classList.toggle("show", totalSnacks > 0);
}

// キャラの表情とセリフを更新
function setChara(mood, text) {
  const stand = document.getElementById("chara-stand");
  if (GAME_DATA.useImageFiles) {
    const src = GAME_DATA.images[mood] || GAME_DATA.images.normal;
    stand.innerHTML = `<img src="${src}" alt="${GAME_DATA.name}" />`;
  } else {
    stand.innerHTML = GAME_DATA.getPlaceholderSvg(mood);
  }
  if (text) {
    document.getElementById("speech").textContent = text;
  }
  stand.classList.remove("bounce");
  void stand.offsetWidth;
  stand.classList.add("bounce");
}

// ミニ吹き出し表示
let miniPopTimer = null;
function showMiniPop(text, duration = 3200) {
  const el = document.getElementById("mini-pop");
  el.textContent = text;
  el.classList.add("show");
  clearTimeout(miniPopTimer);
  miniPopTimer = setTimeout(() => {
    el.classList.remove("show");
  }, duration);
}

// 放置タイマー
let idleTimeout = null;
let idleInterval = null;
function resetIdleTimer() {
  clearTimeout(idleTimeout);
  clearInterval(idleInterval);
  idleTimeout = setTimeout(() => {
    triggerIdlePop();
    idleInterval = setInterval(triggerIdlePop, 7000);
  }, 8000);
}

function triggerIdlePop() {
  if (document.getElementById("modal-backdrop").classList.contains("open")) return;
  const totalSnacks = Object.values(state.fridgeSnacks).reduce((a, b) => a + b, 0);
  const pool = totalSnacks > 0 ? GAME_DATA.idleFridgePops : GAME_DATA.idlePops;
  const msg = pool[Math.floor(Math.random() * pool.length)];
  showMiniPop(msg, 3500);
  const stand = document.getElementById("chara-stand");
  stand.classList.remove("bounce");
  void stand.offsetWidth;
  stand.classList.add("bounce");
}

["pointerdown", "keydown"].forEach(evt => {
  window.addEventListener(evt, resetIdleTimer, { passive: true });
});

function tapChara() {
  const line = GAME_DATA.tapLines[Math.floor(Math.random() * GAME_DATA.tapLines.length)];
  setChara("normal", line);
  const pop = GAME_DATA.idlePops[Math.floor(Math.random() * GAME_DATA.idlePops.length)];
  showMiniPop(pop, 2500);
}

function closeModal() {
  document.getElementById("modal-backdrop").classList.remove("open");
  resetIdleTimer();
}

// 冷蔵庫モーダル
function openFridge(tab = "snacks") {
  const title = document.getElementById("modal-title");
  const body = document.getElementById("modal-body");
  document.getElementById("modal-backdrop").classList.add("open");
  title.textContent = "❄️ 冷蔵庫";

  let html = `
    <div class="sub-tabs">
      <button class="sub-tab ${tab === 'snacks' ? 'active' : ''}" onclick="openFridge('snacks')">🍰 おやつをあげる</button>
      <button class="sub-tab ${tab === 'stock' ? 'active' : ''}" onclick="openFridge('stock')">🧺 材料・交換</button>
    </div>
  `;

  if (tab === "snacks") {
    let hasAny = false;
    GAME_DATA.recipes.forEach(r => {
      const stock = state.fridgeSnacks[r.id] || 0;
      if (stock > 0) {
        hasAny = true;
        html += `
          <div class="item-row">
            <div>
              <strong>${r.name}</strong><br>
              <small>冷蔵庫の在庫：${stock}個</small>
            </div>
            <button class="mini-btn give" onclick="giveSnack('${r.id}')">引っ張り出してあげる！</button>
          </div>`;
      }
    });
    if (!hasAny) {
      html += `
        <p style="text-align:center; color:#666; padding:20px 0;">
          冷蔵庫におやつが入っていません。<br>
          右下の雪の結晶「つくる」からおやつを作って冷蔵庫に入れよう！
        </p>`;
    }
  } else {
    html += `<p style="margin-top:0;">現在の所持コイン：<strong>🪙 ${state.coins}枚</strong></p>`;
    html += `<h4>🧺 所持中の材料＆交換</h4>`;
    GAME_DATA.materials.forEach(m => {
      const count = state.ownedMaterials[m.id] || 0;
      html += `
        <div class="item-row">
          <div><strong>${m.name}</strong>（所持：${count}個）<br><small>交換：コイン${m.cost}枚</small></div>
          <button class="mini-btn" ${state.coins < m.cost ? "disabled" : ""} onclick="buyMaterial('${m.id}', ${m.cost})">補充する</button>
        </div>`;
    });
    html += `<h4>📜 レシピの交換</h4>`;
    GAME_DATA.recipes.forEach(r => {
      const owned = state.ownedRecipes.includes(r.id);
      const lockedByPass = !r.isFree && !state.unlockedFull;
      let btnHtml = "";
      if (owned) {
        btnHtml = `<span style="color:var(--accent);font-weight:bold;font-size:12px;">所持済み</span>`;
      } else if (lockedByPass) {
        btnHtml = `<span style="color:#888;font-size:12px;">🔒 合言葉で解放</span>`;
      } else {
        btnHtml = `<button class="mini-btn" ${state.coins < r.recipeCost ? "disabled" : ""} onclick="buyRecipe('${r.id}', ${r.recipeCost})">交換(${r.recipeCost}枚)</button>`;
      }
      html += `
        <div class="item-row">
          <div><strong>${r.name}</strong></div>
          ${btnHtml}
        </div>`;
    });
  }

  body.innerHTML = html;
}

function openModal(type) {
  const title = document.getElementById("modal-title");
  const body = document.getElementById("modal-body");
  document.getElementById("modal-backdrop").classList.add("open");

  if (type === "cook") {
    title.textContent = "🍳 おやつをつくる（冷蔵庫へ保存）";
    let html = `<p style="margin-top:0;">作ったおやつは<strong>冷蔵庫</strong>に入ります！</p>`;
    GAME_DATA.recipes.forEach(r => {
      if (!state.ownedRecipes.includes(r.id)) return;
      const needList = Object.entries(r.need).map(([mid, num]) => {
        const mat = GAME_DATA.materials.find(x => x.id === mid);
        const have = state.ownedMaterials[mid] || 0;
        return `${mat.name} ${have}/${num}`;
      }).join("・");
      const canCook = Object.entries(r.need).every(([mid, num]) => (state.ownedMaterials[mid] || 0) >= num);
      html += `
        <div class="item-row" style="flex-direction:column; align-items:stretch;">
          <div><strong>${r.name}</strong>（冷蔵庫在庫：${state.fridgeSnacks[r.id] || 0}個）</div>
          <div style="font-size:12px; color:#555; margin:4px 0;">必要材料：${needList}</div>
          <button class="btn" ${canCook ? "" : "disabled"} onclick="cookToFridge('${r.id}')">作って冷蔵庫に入れる！</button>
        </div>`;
    });
    body.innerHTML = html;
  }

  if (type === "recipe") {
    title.textContent = "📖 レシピ帳（現実でも使えるメモ）";
    let html = "";
    GAME_DATA.recipes.forEach(r => {
      if (!state.ownedRecipes.includes(r.id)) return;
      const given = state.givenCounts[r.id] || 0;
      const madeOrStock = (state.fridgeSnacks[r.id] || 0) + given;
      const isReal = state.realCooked[r.id];
      if (madeOrStock === 0) {
        html += `<div class="item-row"><div><strong>${r.name}</strong><br><small>※おやつを作ると詳しいレシピが解放されます！</small></div></div>`;
      } else {
        let extraMemos = "";
        Object.entries(r.memos).forEach(([reqCount, memoText]) => {
          if (given >= Number(reqCount)) {
            extraMemos += `<div style="background:#f0f7ff; padding:8px; border-radius:8px; margin-top:6px; font-size:13px;">${memoText}</div>`;
          } else {
            extraMemos += `<div style="color:#888; font-size:12px; margin-top:4px;">🔒 冷蔵庫から${reqCount}回あげるとメモ解放（現在 ${given}回）</div>`;
          }
        });
        html += `
          <div class="item-row" style="flex-direction:column; align-items:stretch;">
            <div><strong>${r.name}</strong>（あげた回数：${given}回）</div>
            <div style="font-size:13px; margin-top:6px;"><strong>【材料】</strong>${r.ingredients}</div>
            <div style="font-size:13px; margin-top:4px; white-space:pre-line;"><strong>【作り方】</strong>\n${r.steps}</div>
            ${extraMemos}
            <button class="btn sub" onclick="markRealCooked('${r.id}')">
              ${isReal ? "✨ 現実で作ったよ報告済み！" : "👩‍🍳 現実のキッチンで作った！"}
            </button>
          </div>`;
      }
    });
    body.innerHTML = html || "<p>まだ解放されたレシピがありません。</p>";
  }

  if (type === "menu") {
    title.textContent = "☰ メニュー・合言葉入力";
    body.innerHTML = `
      <p style="margin-top:0;">100円お賽銭版の「合言葉」を入力すると、追加レシピと隠し要素が解放されます。</p>
      <input type="text" id="pass-input" class="input-box" placeholder="合言葉を入力（テスト用: FIKA2027）" value="${state.unlockedFull ? GAME_DATA.passcode : ""}" />
      <button class="btn" onclick="checkPasscode()">合言葉を伝える</button>
      <p style="font-size:12px; color:#666; margin-top:12px;">
        状態：${state.unlockedFull ? "✅ フル版解放済み！" : "体験版モード"}<br>
        ※6個目「北欧ユールボード」用の合言葉は、冷蔵庫からおやつを5回あげるとレシピ帳に現れます。
      </p>
    `;
  }
}

function buyMaterial(id, cost) {
  if (state.coins < cost) return;
  state.coins -= cost;
  state.ownedMaterials[id] = (state.ownedMaterials[id] || 0) + 1;
  save();
  openFridge("stock");
}

function buyRecipe(id, cost) {
  if (state.coins < cost) return;
  state.coins -= cost;
  state.ownedRecipes.push(id);
  save();
  openFridge("stock");
}

function cookToFridge(id) {
  const r = GAME_DATA.recipes.find(x => x.id === id);
  Object.entries(r.need).forEach(([mid, num]) => {
    state.ownedMaterials[mid] -= num;
  });
  state.fridgeSnacks[id] = (state.fridgeSnacks[id] || 0) + 1;
  save();
  closeModal();
  setChara("happy", `いい匂いだ…！『${r.name}』を冷蔵庫にしまったんだな。食べさせてくれるのか？`);
  showMiniPop("いい匂い…！", 3500);
}

function giveSnack(id) {
  if ((state.fridgeSnacks[id] || 0) <= 0) return;
  const r = GAME_DATA.recipes.find(x => x.id === id);
  state.fridgeSnacks[id] -= 1;
  state.givenCounts[id] = (state.givenCounts[id] || 0) + 1;
  const c = state.givenCounts[id];
  save();
  closeModal();
  burstParticles();

  const popMsg = GAME_DATA.givePops[Math.floor(Math.random() * GAME_DATA.givePops.length)];
  showMiniPop(popMsg, 4000);

  if (c === 1) {
    setChara("eat", `うまい…！『${r.name}』、すごく丁寧な味だ。ありがとう。`);
  } else if (c >= 5) {
    setChara("happy", `もう${c}回目か。レシピ帳に特別な合言葉を書いておいたから見てくれ。`);
  } else {
    setChara("eat", `冷蔵庫から出してくれたのか！やっぱりうまいな。（あげた回数：${c}回）`);
  }
}

function markRealCooked(id) {
  state.realCooked[id] = true;
  save();
  closeModal();
  burstParticles();
  showMiniPop("Tack!!", 4000);
  setChara("happy", "本当に家で作ってみたのか！？すごいな、お疲れさま！");
}

function checkPasscode() {
  const val = document.getElementById("pass-input").value.trim().toUpperCase();
  if (val === GAME_DATA.passcode) {
    state.unlockedFull = true;
    save();
    closeModal();
    burstParticles();
    showMiniPop("Tack!", 3500);
    setChara("happy", "合言葉を確認したぞ。冷蔵庫の新しいレシピも見てみてくれ。");
  } else {
    alert("合言葉が違うようです！");
  }
}

// 10問1セット・未出題優先クイズ
let quizQueue = [];
let quizIndex = 0;
let sessionCorrect = 0;

function startQuizSession() {
  let unasked = GAME_DATA.quizzes.filter(q => !state.answeredQuizIds.includes(q.id));
  let asked = GAME_DATA.quizzes.filter(q => state.answeredQuizIds.includes(q.id));
  unasked.sort(() => Math.random() - 0.5);
  asked.sort(() => Math.random() - 0.5);
  quizQueue = [...unasked, ...asked].slice(0, 10);
  quizIndex = 0;
  sessionCorrect = 0;
  document.getElementById("modal-backdrop").classList.add("open");
  renderQuizQuestion();
}

function renderQuizQuestion() {
  const title = document.getElementById("modal-title");
  const body = document.getElementById("modal-body");

  if (quizIndex >= quizQueue.length) {
    state.coins += sessionCorrect;
    save();
    title.textContent = "🎉 クイズ結果発表！";
    body.innerHTML = `
      <p style="font-size:16px; text-align:center;">
        10問中 <strong>${sessionCorrect}問</strong> 正解！<br>
        コインを <strong>🪙 ${sessionCorrect}枚</strong> 手に入れた！
      </p>
      <button class="btn" onclick="closeModal(); setChara('happy', '${sessionCorrect}枚も集まったのか。すごいな！'); showMiniPop('Bra!', 3000);">やったー！</button>
    `;
    if (sessionCorrect > 0) burstParticles();
    return;
  }

  const qObj = quizQueue[quizIndex];
  title.textContent = `❄️ クイズ（${quizIndex + 1} / ${quizQueue.length}問目）`;
  let choicesHtml = qObj.choices.map((c, idx) =>
    `<button class="btn sub" onclick="submitQuizAnswer(${idx})">${c}</button>`
  ).join("");
  body.innerHTML = `
    <p style="font-weight:bold; font-size:15px;">Q. ${qObj.q}</p>
    ${choicesHtml}
    <p style="font-size:12px; color:#666; margin-top:12px;">現在の正解数：${sessionCorrect}問</p>
  `;
}

function submitQuizAnswer(idx) {
  const qObj = quizQueue[quizIndex];
  if (!state.answeredQuizIds.includes(qObj.id)) {
    state.answeredQuizIds.push(qObj.id);
    if (state.answeredQuizIds.length >= GAME_DATA.quizzes.length) {
      state.answeredQuizIds = [];
    }
  }
  if (idx === qObj.a) {
    sessionCorrect++;
  }
  quizIndex++;
  renderQuizQuestion();
}

// パーティクル演出
const canvas = document.getElementById("fx-canvas");
const ctx = canvas.getContext("2d");
let particles = [];
function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener("resize", resize);
resize();

function burstParticles() {
  const colors = ["#63b3ed", "#ffd166", "#90cdf4", "#f6ad55", "#ffffff"];
  for (let i = 0; i < 45; i++) {
    particles.push({
      x: canvas.width / 2,
      y: canvas.height * 0.4,
      vx: (Math.random() - 0.5) * 10,
      vy: (Math.random() - 0.7) * 10,
      size: Math.random() * 6 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      life: 60
    });
  }
}

function loop() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles = particles.filter(p => p.life > 0);
  for (const p of particles) {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.22;
    p.life--;
    ctx.globalAlpha = p.life / 60;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  requestAnimationFrame(loop);
}

// 初期表示
setChara("normal");
loop();
save();
resetIdleTimer();
