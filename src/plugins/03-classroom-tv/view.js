// 55-Inch Classroom TV Interactive View: Duck Race Caller, 6 Mystery Gift Boxes, Signal Timer & 4-Team Scoreboard
import { getActiveClass, getTodayIso, isAbsentOnDate, mutateRoster } from '../../core/roster-db.js';
import { CLASS_SIGNALS, parseCustomQuizBoxes, playTvChime, renderTvModeBodyHtml } from './tv-games.js';

export function mount(container, { showToast }) {
  let tvMode = 'duck', soundMuted = false, showCustomEditor = false;
  let calledIds = new Set(), racing = false, raceWinner = null, duckProgress = [], raceRaf = null;
  let quizKey = getActiveClass().level === 'mamnon' ? 'mamnon_do' : 'tieuhoc_toan';
  let openedBoxes = new Set(), activeBoxIdx = null, revealAns = false;
  let sigIdx = 0, remainSec = CLASS_SIGNALS[0].mins * 60, timerId = null;
  let micStream = null, micCtx = null, micRaf = null, noiseDb = 0, calmTicks = 0, quietStars = 0;

  function stopTimersAndMic() {
    if (raceRaf) { cancelAnimationFrame(raceRaf); raceRaf = null; }
    if (timerId) { clearInterval(timerId); timerId = null; }
    if (micRaf) { cancelAnimationFrame(micRaf); micRaf = null; }
    if (micStream) { micStream.getTracks().forEach((t) => t.stop()); micStream = null; }
    if (micCtx) { try { micCtx.close(); } catch (_) {} micCtx = null; }
  }

  function addTeamPts(teamIdx, delta) {
    mutateRoster((st) => {
      const c = st.classes.find((x) => x.id === st.activeClassId);
      if (!Array.isArray(c.teamScores) || c.teamScores.length < 4) c.teamScores = [0, 0, 0, 0];
      c.teamScores[teamIdx] = Math.max(0, (Number(c.teamScores[teamIdx]) || 0) + delta);
    });
    if (delta > 0) playTvChime('tick', soundMuted);
    render();
  }

  function startDuckRace(presentList) {
    if (racing || !presentList.length) return;
    let pool = presentList.filter((s) => !calledIds.has(s.id));
    if (!pool.length) { calledIds.clear(); pool = presentList; }
    const racers = [...pool].sort(() => Math.random() - 0.5).slice(0, Math.min(7, pool.length));
    const winIdx = Math.floor(Math.random() * racers.length);
    racing = true; raceWinner = null;
    duckProgress = racers.map((s, idx) => ({ st: s, pos: 4, speed: idx === winIdx ? 0.88 : 0.56 + Math.random() * 0.25 }));
    render();
    const tStart = performance.now();
    const step = (now) => {
      if (!document.body.contains(container)) { stopTimersAndMic(); racing = false; return; }
      const elapsed = now - tStart;
      duckProgress.forEach((d, idx) => {
        const burst = idx === winIdx && elapsed > 1400 ? 0.55 : Math.random() * 0.35;
        d.pos = Math.min(72, d.pos + d.speed + burst);
      });
      container.querySelectorAll('[data-duck-lane]').forEach((el, idx) => {
        if (duckProgress[idx]) el.style.left = `${duckProgress[idx].pos}%`;
      });
      if (duckProgress[winIdx].pos >= 72 || elapsed > 2600) {
        racing = false; raceWinner = racers[winIdx]; calledIds.add(raceWinner.id);
        playTvChime('win', soundMuted); render();
        return;
      }
      raceRaf = requestAnimationFrame(step);
    };
    raceRaf = requestAnimationFrame(step);
  }

  async function toggleMicMeter() {
    if (micStream) { stopTimersAndMic(); render(); return; }
    try {
      micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AC = window.AudioContext || window.webkitAudioContext;
      micCtx = new AC();
      const src = micCtx.createMediaStreamSource(micStream), analyser = micCtx.createAnalyser();
      analyser.fftSize = 256; src.connect(analyser);
      const buf = new Uint8Array(analyser.frequencyBinCount);
      const loop = () => {
        if (!micStream || !document.body.contains(container)) { stopTimersAndMic(); return; }
        analyser.getByteTimeDomainData(buf);
        let sum = 0;
        for (let i = 0; i < buf.length; i++) { const v = (buf[i] - 128) / 128; sum += v * v; }
        noiseDb = Math.min(100, Math.round(Math.sqrt(sum / buf.length) * 320));
        if (noiseDb < 35) {
          calmTicks++;
          if (calmTicks > 0 && calmTicks % 600 === 0) { quietStars++; playTvChime('win', soundMuted); }
        }
        const bar = container.querySelector('#tv-noise-bar'), badge = container.querySelector('#tv-noise-lbl');
        if (bar && badge) {
          bar.style.width = `${noiseDb}%`;
          bar.style.background = noiseDb < 38 ? '#16a34a' : noiseDb < 68 ? '#f59e0b' : '#e11d48';
          badge.textContent = noiseDb < 38 ? `🌟 Lớp rất trật tự (${quietStars} Sao yên lặng)` : noiseDb < 68 ? '🌼 Hơi rì rầm rồi nhé...' : '🔔 Cô mời cả lớp giữ trật tự nào!';
        }
        micRaf = requestAnimationFrame(loop);
      };
      render();
      micRaf = requestAnimationFrame(loop);
    } catch (_) {
      showToast('Trình duyệt chưa cấp quyền Micro — Cô vẫn dùng Đồng hồ tín hiệu & Tháp điểm 4 Tổ bình thường nhé!');
    }
  }

  function render() {
    const cls = getActiveClass(), today = getTodayIso();
    const teams = Array.isArray(cls.teamScores) && cls.teamScores.length === 4 ? cls.teamScores : [0, 0, 0, 0];
    const present = cls.students.filter((s) => !isAbsentOnDate(cls, s.id, today));
    const boxes = parseCustomQuizBoxes(quizKey === 'custom' ? cls.quizCustomRaw : '', quizKey === 'custom' ? 'tieuhoc_toan' : quizKey);

    container.innerHTML = `
      <section class="zaui-card" data-webmcp-tool="run_classroom_tv_interactive_tools" style="background:linear-gradient(135deg,#eff6ff 0%,#fdf2f8 100%);border-color:#93c5fd;">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;">
          <div class="zaui-seg-row">
            <button type="button" class="zaui-seg-pill ${tvMode === 'duck' ? 'is-active' : ''}" data-tvm="duck">🦆 1. Đua Vịt Gọi Tên (${present.length} bé có mặt)</button>
            <button type="button" class="zaui-seg-pill ${tvMode === 'gift' ? 'is-active' : ''}" data-tvm="gift">🎁 2. Hộp Quà Bí Mật (6 ô)</button>
            <button type="button" class="zaui-seg-pill ${tvMode === 'signal' ? 'is-active' : ''}" data-tvm="signal">🤫 3. Đèn Trật Tự & Đồng Hồ TV</button>
          </div>
          <div style="display:flex;gap:6px;">
            <button type="button" class="zaui-btn zaui-btn-sm" id="tv-mute-btn">${soundMuted ? '🔇 Đang tắt tiếng' : '🔊 Chuông vui'}</button>
            <button type="button" class="zaui-btn zaui-btn-sm" id="tv-fs-btn">⛶ Toàn màn hình TV</button>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;">
          ${teams.map((sc, i) => `
            <div style="background:#fff;border:1.5px solid #bfdbfe;border-radius:12px;padding:8px 10px;display:flex;align-items:center;justify-content:space-between;gap:6px;">
              <div>
                <div style="font-size:11.5px;font-weight:700;color:#1d4ed8;">🏆 TỔ ${i + 1}</div>
                <div style="font-size:21px;font-weight:800;color:#0f172a;">${sc} <span style="font-size:12px;font-weight:600;color:#64748b;">điểm</span></div>
              </div>
              <div style="display:flex;gap:4px;">
                <button type="button" class="zaui-btn zaui-btn-sm" style="min-height:32px;padding:2px 8px;" data-team-dec="${i}">−</button>
                <button type="button" class="zaui-btn zaui-btn-sm zaui-btn-primary" style="min-height:32px;padding:2px 9px;" data-team-inc="${i}">+1</button>
              </div>
            </div>`).join('')}
        </div>
      </section>
      ${renderTvModeBodyHtml({ tvMode, cls, present, calledIds, racing, raceWinner, duckProgress, quizKey, showCustomEditor, boxes, openedBoxes, activeBoxIdx, revealAns, sigIdx, remainSec, timerOn: Boolean(timerId), micOn: Boolean(micStream), noiseDb, quietStars })}`;

    container.querySelectorAll('[data-tvm]').forEach((b) => b.addEventListener('click', () => { stopTimersAndMic(); racing = false; tvMode = b.dataset.tvm; render(); }));
    container.querySelector('#tv-mute-btn').addEventListener('click', () => { soundMuted = !soundMuted; render(); });
    container.querySelector('#tv-fs-btn').addEventListener('click', () => {
      if (!document.fullscreenElement) container.requestFullscreen?.().catch(() => {});
      else document.exitFullscreen?.().catch(() => {});
    });
    container.querySelectorAll('[data-team-inc]').forEach((b) => b.addEventListener('click', () => addTeamPts(Number(b.dataset.teamInc), 1)));
    container.querySelectorAll('[data-team-dec]').forEach((b) => b.addEventListener('click', () => addTeamPts(Number(b.dataset.teamDec), -1)));

    const goBtn = container.querySelector('#duck-go-btn');
    if (goBtn) goBtn.addEventListener('click', () => startDuckRace(present));
    const rstBtn = container.querySelector('#duck-reset-btn');
    if (rstBtn) rstBtn.addEventListener('click', () => { calledIds.clear(); raceWinner = null; duckProgress = []; render(); });
    const starBtn = container.querySelector('#duck-star-btn');
    if (starBtn && raceWinner) starBtn.addEventListener('click', () => {
      mutateRoster((st) => {
        const s = st.classes.find((x) => x.id === st.activeClassId).students.find((x) => x.id === raceWinner.id);
        if (s) s.stars = (s.stars || 0) + 1;
      });
      playTvChime('win', soundMuted); showToast(`Đã thưởng +1 Sao cho ${raceWinner.name}!`); render();
    });

    const qSel = container.querySelector('#tv-quiz-sel');
    if (qSel) qSel.addEventListener('change', (e) => { quizKey = e.target.value; openedBoxes.clear(); activeBoxIdx = null; showCustomEditor = quizKey === 'custom'; render(); });
    const edBtn = container.querySelector('#tv-edit-quiz-btn');
    if (edBtn) edBtn.addEventListener('click', () => { showCustomEditor = !showCustomEditor; quizKey = 'custom'; render(); });
    const rawInp = container.querySelector('#tv-custom-raw');
    if (rawInp) rawInp.addEventListener('input', (e) => mutateRoster((st) => { st.classes.find((x) => x.id === st.activeClassId).quizCustomRaw = e.target.value; }));
    const rstGift = container.querySelector('#tv-reset-gift-btn');
    if (rstGift) rstGift.addEventListener('click', () => { openedBoxes.clear(); activeBoxIdx = null; revealAns = false; render(); });
    container.querySelectorAll('[data-open-box]').forEach((b) => b.addEventListener('click', () => {
      activeBoxIdx = Number(b.dataset.openBox); openedBoxes.add(activeBoxIdx); revealAns = Boolean(boxes[activeBoxIdx]?.lucky);
      playTvChime('tick', soundMuted); render();
    }));
    const ansBtn = container.querySelector('#tv-show-ans');
    if (ansBtn) ansBtn.addEventListener('click', () => { revealAns = true; playTvChime('win', soundMuted); render(); });
    const clsBox = container.querySelector('#tv-close-box');
    if (clsBox) clsBox.addEventListener('click', () => { activeBoxIdx = null; render(); });
    container.querySelectorAll('[data-gift-award]').forEach((b) => b.addEventListener('click', () => {
      const pts = boxes[activeBoxIdx]?.lucky ? 2 : 1;
      addTeamPts(Number(b.dataset.giftAward), pts);
      showToast(`Đã cộng +${pts} điểm cho Tổ ${Number(b.dataset.giftAward) + 1}!`);
    }));

    container.querySelectorAll('[data-sig-idx]').forEach((b) => b.addEventListener('click', () => {
      stopTimersAndMic(); sigIdx = Number(b.dataset.sigIdx); remainSec = CLASS_SIGNALS[sigIdx].mins * 60; render();
    }));
    container.querySelectorAll('[data-set-min]').forEach((b) => b.addEventListener('click', () => {
      if (timerId) { clearInterval(timerId); timerId = null; }
      remainSec = Number(b.dataset.setMin) * 60; render();
    }));
    const tglBtn = container.querySelector('#tv-timer-toggle');
    if (tglBtn) tglBtn.addEventListener('click', () => {
      if (timerId) { clearInterval(timerId); timerId = null; render(); return; }
      timerId = setInterval(() => {
        if (!document.body.contains(container)) { stopTimersAndMic(); return; }
        remainSec = Math.max(0, remainSec - 1);
        const clk = container.querySelector('#tv-clock-readout');
        if (clk) clk.textContent = `${String(Math.floor(remainSec / 60)).padStart(2, '0')}:${String(remainSec % 60).padStart(2, '0')}`;
        if (remainSec === 0) { clearInterval(timerId); timerId = null; playTvChime('alarm', soundMuted); render(); }
      }, 1000);
      render();
    });
    const micBtn = container.querySelector('#tv-mic-btn');
    if (micBtn) micBtn.addEventListener('click', toggleMicMeter);
  }

  window.addEventListener('pagehide', stopTimersAndMic, { once: true });
  render();
  return stopTimersAndMic;
}
