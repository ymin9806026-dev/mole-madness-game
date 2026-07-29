const field = document.querySelector('#field');
const scoreEl = document.querySelector('#score');
const timeEl = document.querySelector('#time');
const comboEl = document.querySelector('#combo');
const startBtn = document.querySelector('#startBtn');
const message = document.querySelector('#message');
const playerName = document.querySelector('#playerName');
const rankingList = document.querySelector('#rankingList');
const rankingKey = 'mole-madness-ranking';

let score = 0, combo = 0, time = 30, activeHoles = [], playing = false;
let moleTimer, clockTimer;
const moleHideTimers = new Map();

for (let i = 0; i < 9; i++) {
  const hole = document.createElement('button');
  hole.className = 'hole'; hole.type = 'button'; hole.setAttribute('aria-label', '두더지 구멍');
  hole.innerHTML = `<div class="mole"><span class="ear left"></span><span class="ear right"></span><div class="body"></div><span class="tuft"></span><div class="face"><span class="eye"></span><span class="eye"></span><span class="cheek left"></span><span class="cheek right"></span><span class="nose"></span><span class="tooth"></span></div><span class="paw left"></span><span class="paw right"></span></div>`;
  hole.addEventListener('click', () => whack(hole)); field.appendChild(hole);
}
const holes = [...document.querySelectorAll('.hole')];

function showMoles() {
  if (!playing) return;
  moleHideTimers.forEach(timer => clearTimeout(timer));
  moleHideTimers.clear();
  activeHoles.forEach(hole => hole.classList.remove('active'));
  const moleCount = 1 + Math.floor(Math.random() * 4);
  holes.forEach(hole => hole.classList.remove('orange', 'rainbow'));
  activeHoles = [...holes].sort(() => Math.random() - .5).slice(0, moleCount);
  activeHoles.forEach(hole => {
    const roll = Math.random();
    if (roll < .07) hole.classList.add('rainbow');
    else if (roll < .27) hole.classList.add('orange');
  });
  activeHoles.forEach(hole => hole.classList.add('active'));
  // 기본 시간은 매 라운드마다 불규칙하고, 두더지 색마다 별도로 사라집니다.
  const baseSpeed = Math.max(720, 980 + Math.random() * 850 - (30 - time) * 7);
  activeHoles.forEach(hole => {
    const duration = baseSpeed * (hole.classList.contains('rainbow') ? .52 : hole.classList.contains('orange') ? .76 : 1.28);
    const timer = setTimeout(() => { hole.classList.remove('active'); activeHoles = activeHoles.filter(active => active !== hole); moleHideTimers.delete(hole); combo = 0; update(); }, duration);
    moleHideTimers.set(hole, timer);
  });
  const longestDuration = Math.max(...activeHoles.map(hole => baseSpeed * (hole.classList.contains('rainbow') ? .52 : hole.classList.contains('orange') ? .76 : 1.28)));
  moleTimer = setTimeout(showMoles, longestDuration + 120);
}
function whack(hole) {
  if (!playing || !activeHoles.includes(hole) || !hole.classList.contains('active')) return;
  clearTimeout(moleHideTimers.get(hole)); moleHideTimers.delete(hole);
  hole.classList.remove('active'); hole.classList.add('hit');
  activeHoles = activeHoles.filter(active => active !== hole);
  combo++;
  const basePoints = 10 + Math.min(combo - 1, 5) * 2;
  const multiplier = hole.classList.contains('rainbow') ? 2 : hole.classList.contains('orange') ? 1.5 : 1;
  const gained = basePoints * multiplier;
  score += gained; update(); pop(hole, `+${gained}${multiplier > 1 ? ` (${multiplier}배)` : combo > 1 ? ' 콤보!' : ''}`);
  if (hole.classList.contains('rainbow')) awesome();
  hole.classList.remove('orange', 'rainbow');
  setTimeout(() => hole.classList.remove('hit'), 290);
}
function awesome() { const el = document.createElement('div'); el.className = 'awesome'; el.textContent = 'AWESOME!'; document.body.appendChild(el); setTimeout(() => el.remove(), 900); }
function pop(hole, text) { const el = document.createElement('span'); el.className = 'pop'; el.textContent = text; const r = hole.getBoundingClientRect(), f = field.getBoundingClientRect(); el.style.left = `${r.left-f.left+r.width/2-30}px`; el.style.top=`${r.top-f.top+20}px`; field.appendChild(el); setTimeout(()=>el.remove(),550); }
function update() { scoreEl.textContent = String(score).padStart(3,'0'); timeEl.textContent = time; comboEl.textContent = `x${combo}`; }
function getRanking() { try { return JSON.parse(localStorage.getItem(rankingKey)) || []; } catch { return []; } }
function renderRanking() { const ranking = getRanking(); rankingList.innerHTML = ranking.length ? ranking.map(entry => `<li><span>${escapeHtml(entry.name)}</span><strong>${entry.score}점</strong></li>`).join('') : '<li class="empty">아직 기록이 없어요. 첫 번째 주인공이 되어보세요!</li>'; }
function saveScore() { const ranking = getRanking(); ranking.push({ name: playerName.value.trim() || '익명 두더지꾼', score }); ranking.sort((a,b) => b.score - a.score); localStorage.setItem(rankingKey, JSON.stringify(ranking.slice(0, 5))); renderRanking(); }
function escapeHtml(text) { const div = document.createElement('div'); div.textContent = text; return div.innerHTML; }
function endGame() { playing = false; clearTimeout(moleTimer); clearInterval(clockTimer); moleHideTimers.forEach(timer => clearTimeout(timer)); moleHideTimers.clear(); activeHoles=[]; holes.forEach(h=>h.classList.remove('active')); saveScore(); message.className='game-message final'; message.innerHTML=`<span class="message-icon">🏆</span><b>게임 종료!</b><small>최종 점수 <strong>${score}점</strong> · 랭킹에 기록됐어요!</small>`; startBtn.disabled=false; startBtn.innerHTML='다시 하기 <span>↻</span>'; }
function startGame() { score=0; combo=0; time=30; activeHoles=[]; playing=true; update(); message.className='game-message hidden'; startBtn.disabled=true; startBtn.textContent='게임 진행 중'; showMoles(); clockTimer=setInterval(()=>{time--;update();if(time<=0)endGame()},1000); }
startBtn.addEventListener('click', startGame);
renderRanking();
