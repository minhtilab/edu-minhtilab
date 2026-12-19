// 55-Inch Classroom TV Controller v7.3.0: 4 Sub-Tabs, Giant Board Directions, Focus Music, 12 SGK Packs & TV 4-Team Star Board
import { getActiveClass, getTodayIso, isAbsentOnDate, mutateRoster } from '../../core/roster-db.js';
import { createCalmMicController, isFocusMusicPlaying, playTvChime, readTvSoundMuted, stopAllTvAudio, toggleFocusMusic, writeTvSoundMuted } from './tv-audio.js';
import { BOARD_DIRECTION_TEMPLATES, CLASS_SIGNALS, parseCustomQuizBoxes, renderBoardLinesHtml, renderTvModeBodyHtml, renderTvTopChromeHtml } from './tv-games.js';
import { pickFairDuckRacers, resolveQuizKey, shuffleBoxOrder } from './tv-quiz-bank.js';
import { applyTvStarAward, bindTvStarBoardEvents, TV_STAR_REASONS } from './tv-star-board.js';

const TV_SESSION_BY_CLASS = new Map(), TV_SUBMODE_KEY = 'edu_tv_submode', TV_MODES = ['duck', 'gift', 'signal', 'stars'];
const formatClock = (sec) => `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
const findCurCls = (st) => st.classes.find((x) => x.id === st.activeClassId);
const readStoredSubMode = () => { try { const v = sessionStorage.getItem(TV_SUBMODE_KEY) || ''; return TV_MODES.includes(v) ? v : ''; } catch { return ''; } };
const writeStoredSubMode = (m) => { try { if (TV_MODES.includes(m)) sessionStorage.setItem(TV_SUBMODE_KEY, m); } catch { /* noop */ } };

export function mount(container, { showToast }) {
  let mounted = true;
  const bootCls = getActiveClass(), cached = TV_SESSION_BY_CLASS.get(bootCls.id) || {};
  const sameLevel = !cached.level || cached.level === bootCls.level, initMode = cached.tvMode || readStoredSubMode();
  let tvMode = TV_MODES.includes(initMode) ? initMode : 'duck';
  let soundMuted = readTvSoundMuted(), showCustomEditor = false, editingDirections = Boolean(cached.editingDirections);
  let calledIds = new Set(bootCls.calledIds || []), previewRacers = [], racing = false, raceWinner = null, duckProgress = [], raceRaf = null;
  let quizKey = resolveQuizKey(sameLevel ? (cached.quizKey || '') : '', bootCls.level);
  const defFallbackKey = (cls) => (cls.level === 'mamnon' ? 'mamnon_do' : 'g2_toan_cong100');
  let boxOrder = Array.isArray(cached.boxOrder) && cached.boxOrder.length === 6 ? cached.boxOrder : shuffleBoxOrder([0, 1, 2, 3, 4, 5], parseCustomQuizBoxes('', quizKey));
  let openedBoxes = new Set(), activeBoxIdx = null, revealAns = false;
  let sigIdx = Number.isInteger(cached.sigIdx) ? cached.sigIdx : 0;
  let remainSec = Number.isFinite(cached.remainSec) && cached.remainSec > 0 ? cached.remainSec : CLASS_SIGNALS[sigIdx].mins * 60;
  let timerId = null;
  const starState = { selectedReason: cached.selectedReason || TV_STAR_REASONS[0], groupFilter: cached.groupFilter || 0, spotlight: null };
  const mic = createCalmMicController({ container, isKeepAlive: () => mounted && document.body.contains(container) && tvMode === 'signal', getMuted: () => soundMuted, onStateChange: () => render(), showToast });
  const onFsChange = () => document.documentElement.classList.toggle('is-tv-fullscreen', Boolean(document.fullscreenElement));

  const syncSession = () => {
    const cur = getActiveClass();
    writeStoredSubMode(tvMode);
    TV_SESSION_BY_CLASS.set(cur.id, { level: cur.level, tvMode, quizKey, boxOrder, sigIdx, remainSec, editingDirections, selectedReason: starState.selectedReason, groupFilter: starState.groupFilter });
  };

  function stopTimersMicAndAudio() {
    stopAllTvAudio(); mic.stopMic();
    if (raceRaf) { cancelAnimationFrame(raceRaf); raceRaf = null; }
    if (timerId) { clearInterval(timerId); timerId = null; }
  }

  function refreshDuckPreview(presentList) {
    const { racers, didResetPool } = pickFairDuckRacers(presentList, calledIds, 6);
    if (didResetPool && calledIds.size) { calledIds.clear(); mutateRoster((st) => { findCurCls(st).calledIds = []; }); }
    previewRacers = racers; duckProgress = [];
  }

  function addTeamPts(teamIdx, delta) {
    if (!(teamIdx >= 0 && teamIdx < 4)) return;
    mutateRoster((st) => {
      const c = findCurCls(st);
      c.teamScores = Array.isArray(c.teamScores) && c.teamScores.length >= 4 ? c.teamScores.slice(0, 4) : [0, 0, 0, 0];
      c.teamScores[teamIdx] = Math.min(9999, Math.max(0, (Number(c.teamScores[teamIdx]) || 0) + delta));
    });
    if (delta > 0) playTvChime('tick', soundMuted);
    render();
  }

  function startDuckRace(presentList) {
    if (racing) return;
    if (!presentList.length) { showToast('Lớp chưa có học sinh có mặt hôm nay — Cô điểm danh ở Lớp Của Cô trước nhé!'); return; }
    if (raceWinner || !previewRacers.length || previewRacers.some((r) => calledIds.has(r.id) || !presentList.some((p) => p.id === r.id))) refreshDuckPreview(presentList);
    const racers = [...previewRacers], winIdx = Math.floor(Math.random() * racers.length);
    racing = true; raceWinner = null;
    duckProgress = racers.map((s, idx) => ({ st: s, pos: 4, speed: idx === winIdx ? 0.88 : 0.56 + Math.random() * 0.25 }));
    render();
    const tStart = performance.now();
    const step = (now) => {
      if (!mounted || !document.body.contains(container)) { stopTimersMicAndAudio(); racing = false; return; }
      const elapsed = now - tStart;
      duckProgress.forEach((d, idx) => { d.pos = Math.min(72, d.pos + d.speed + (idx === winIdx && elapsed > 1400 ? 0.55 : Math.random() * 0.35)); });
      container.querySelectorAll('[data-duck-lane]').forEach((el, idx) => { if (duckProgress[idx]) el.style.left = `${duckProgress[idx].pos}%`; });
      if (duckProgress[winIdx].pos >= 72 || elapsed > 2600) {
        racing = false; raceWinner = racers[winIdx]; calledIds.add(raceWinner.id);
        mutateRoster((st) => { findCurCls(st).calledIds = [...calledIds]; });
        playTvChime('win', soundMuted); render();
        return;
      }
      raceRaf = requestAnimationFrame(step);
    };
    raceRaf = requestAnimationFrame(step);
  }

  function render() {
    const cls = getActiveClass(), today = getTodayIso();
    quizKey = resolveQuizKey(quizKey, cls.level);
    const teams = Array.isArray(cls.teamScores) && cls.teamScores.length === 4 ? cls.teamScores : [0, 0, 0, 0];
    const present = cls.students.filter((s) => !isAbsentOnDate(cls, s.id, today));
    if (!previewRacers.length && present.length && !racing) refreshDuckPreview(present);
    const getLiveBaseBoxes = () => parseCustomQuizBoxes(quizKey === 'custom' ? getActiveClass().quizCustomRaw : '', quizKey === 'custom' ? defFallbackKey(getActiveClass()) : quizKey);
    const baseBoxes = getLiveBaseBoxes(), boxes = boxOrder.map((idx) => baseBoxes[idx] || baseBoxes[0]);
    const { micOn, noiseDb, quietStars } = mic.getState();
    syncSession();

    container.innerHTML = `${renderTvTopChromeHtml({ tvMode, presentCount: present.length, totalCount: cls.students.length, soundMuted, teams })}${renderTvModeBodyHtml({ tvMode, cls, present, calledIds, previewRacers, racing, raceWinner, duckProgress, quizKey, showCustomEditor, boxes, openedBoxes, activeBoxIdx, revealAns, sigIdx, remainSec, timerOn: Boolean(timerId), focusMusicOn: isFocusMusicPlaying(), editingDirections, micOn, noiseDb, quietStars, starState, todayIso: today })}`;

    container.querySelectorAll('[data-tvm]').forEach((b) => b.addEventListener('click', () => { stopTimersMicAndAudio(); racing = false; raceWinner = null; duckProgress = []; tvMode = b.dataset.tvm; render(); }));
    container.querySelector('#tv-mute-btn').addEventListener('click', () => { soundMuted = writeTvSoundMuted(!soundMuted); render(); });
    container.querySelector('#tv-fs-btn').addEventListener('click', () => {
      if (!document.fullscreenElement) (document.documentElement.requestFullscreen ? document.documentElement : container).requestFullscreen?.().catch(() => {}); else document.exitFullscreen?.().catch(() => {});
    });
    container.querySelectorAll('[data-team-inc]').forEach((b) => b.addEventListener('click', () => addTeamPts(Number(b.dataset.teamInc), 1)));
    container.querySelectorAll('[data-team-dec]').forEach((b) => b.addEventListener('click', () => addTeamPts(Number(b.dataset.teamDec), -1)));
    container.querySelector('#duck-go-btn')?.addEventListener('click', () => startDuckRace(present));
    container.querySelector('#duck-reroll-btn')?.addEventListener('click', () => { raceWinner = null; refreshDuckPreview(present); playTvChime('tick', soundMuted); render(); });
    container.querySelector('#duck-reset-btn')?.addEventListener('click', () => {
      if (!present.length) { showToast('Lớp chưa có học sinh có mặt hôm nay — Cô thêm học sinh ở Lớp Của Cô trước nhé!'); return; }
      calledIds.clear(); mutateRoster((st) => { findCurCls(st).calledIds = []; });
      raceWinner = null; refreshDuckPreview(present); render(); showToast('Đã làm mới lượt gọi Đua Vịt công bằng cho cả lớp!');
    });
    container.querySelector('#duck-star-btn')?.addEventListener('click', () => {
      if (!raceWinner) return;
      mutateRoster((st) => { applyTvStarAward(findCurCls(st).students.find((x) => x.id === raceWinner.id), 'Phát biểu giỏi'); }, { undoLabel: `Đã thưởng +1 sao cho ${raceWinner.name}` });
      playTvChime('ting', soundMuted); showToast(`Đã thưởng +1 Sao "Phát biểu giỏi" cho ${raceWinner.name}!`); render();
    });

    container.querySelector('#tv-quiz-sel')?.addEventListener('change', (e) => {
      quizKey = e.target.value; openedBoxes.clear(); activeBoxIdx = null; revealAns = false; showCustomEditor = quizKey === 'custom';
      boxOrder = shuffleBoxOrder(boxOrder, getLiveBaseBoxes()); render();
    });
    container.querySelector('#tv-shuffle-gift-btn')?.addEventListener('click', () => {
      boxOrder = shuffleBoxOrder(boxOrder, getLiveBaseBoxes()); openedBoxes.clear(); activeBoxIdx = null; revealAns = false;
      playTvChime('tick', soundMuted); render(); showToast('Đã trộn ngẫu nhiên vị trí 6 hộp quà & Ô Quà May Mắn!');
    });
    container.querySelector('#tv-edit-quiz-btn')?.addEventListener('click', () => {
      showCustomEditor = !showCustomEditor;
      if (showCustomEditor) { quizKey = 'custom'; openedBoxes.clear(); activeBoxIdx = null; revealAns = false; boxOrder = shuffleBoxOrder(boxOrder, getLiveBaseBoxes()); }
      render();
    });
    container.querySelector('#tv-custom-raw')?.addEventListener('input', (e) => mutateRoster((st) => { findCurCls(st).quizCustomRaw = String(e.target.value).slice(0, 4000); }));
    container.querySelector('#tv-reset-gift-btn')?.addEventListener('click', () => { openedBoxes.clear(); activeBoxIdx = null; revealAns = false; render(); });
    container.querySelectorAll('[data-open-box]').forEach((b) => b.addEventListener('click', () => {
      activeBoxIdx = Number(b.dataset.openBox); openedBoxes.add(activeBoxIdx);
      const liveBase = getLiveBaseBoxes(), liveBox = liveBase[boxOrder[activeBoxIdx]] || liveBase[0];
      revealAns = Boolean(liveBox?.lucky); playTvChime('tick', soundMuted); render();
    }));
    container.querySelector('#tv-show-ans')?.addEventListener('click', () => { revealAns = true; playTvChime('win', soundMuted); render(); });
    container.querySelector('#tv-close-box')?.addEventListener('click', () => { activeBoxIdx = null; render(); });
    container.querySelectorAll('[data-gift-award]').forEach((b) => b.addEventListener('click', () => {
      const pts = boxes[activeBoxIdx]?.lucky ? 2 : 1, tIdx = Number(b.dataset.giftAward);
      addTeamPts(tIdx, pts); showToast(`Đã cộng +${pts} điểm cho Tổ ${tIdx + 1}!`);
    }));

    container.querySelectorAll('[data-sig-idx]').forEach((b) => b.addEventListener('click', () => {
      if (timerId) { clearInterval(timerId); timerId = null; }
      sigIdx = Number(b.dataset.sigIdx); remainSec = CLASS_SIGNALS[sigIdx].mins * 60;
      if (CLASS_SIGNALS[sigIdx]?.id === 'listen') stopAllTvAudio();
      render();
    }));
    container.querySelector('#tv-edit-dir-btn')?.addEventListener('click', () => { editingDirections = !editingDirections; render(); });
    container.querySelector('#tv-reset-dir-btn')?.addEventListener('click', () => {
      mutateRoster((st) => { findCurCls(st).tvDirections = ''; }, { undoLabel: 'Đã khôi phục câu mặc định trên bảng TV' });
      render(); showToast('Đã khôi phục câu hướng dẫn mặc định của thẻ tín hiệu!');
    });
    container.querySelectorAll('[data-dir-tpl]').forEach((b) => b.addEventListener('click', () => {
      const tpl = BOARD_DIRECTION_TEMPLATES[Number(b.dataset.dirTpl)];
      if (tpl) { mutateRoster((st) => { findCurCls(st).tvDirections = tpl.text; }); render(); }
    }));
    container.querySelector('#tv-dir-inp')?.addEventListener('input', (e) => {
      const val = String(e.target.value).slice(0, 600);
      mutateRoster((st) => { findCurCls(st).tvDirections = val; });
      const linesEl = container.querySelector('#tv-board-lines'), resetBtn = container.querySelector('#tv-reset-dir-btn');
      if (linesEl) linesEl.innerHTML = renderBoardLinesHtml(val, (CLASS_SIGNALS[sigIdx] || CLASS_SIGNALS[0]).rule);
      if (resetBtn) resetBtn.disabled = !val.trim();
    });

    const bumpTimerSec = (delta) => {
      remainSec = Math.min(5999, Math.max(0, remainSec + delta)); syncSession();
      const clk = container.querySelector('#tv-clock-readout');
      if (clk) clk.textContent = formatClock(remainSec);
    };
    container.querySelector('#tv-add-1m')?.addEventListener('click', () => { bumpTimerSec(60); playTvChime('tick', soundMuted); });
    container.querySelector('#tv-add-30s')?.addEventListener('click', () => { bumpTimerSec(30); playTvChime('tick', soundMuted); });
    container.querySelectorAll('[data-set-min]').forEach((b) => b.addEventListener('click', () => {
      if (timerId) { clearInterval(timerId); timerId = null; }
      remainSec = Number(b.dataset.setMin) * 60; render();
    }));
    container.querySelector('#tv-timer-toggle')?.addEventListener('click', () => {
      if (timerId) { clearInterval(timerId); timerId = null; render(); return; }
      if (remainSec <= 0) remainSec = (CLASS_SIGNALS[sigIdx]?.mins || 5) * 60;
      timerId = setInterval(() => {
        if (!mounted || !document.body.contains(container)) { stopTimersMicAndAudio(); return; }
        remainSec = Math.max(0, remainSec - 1); syncSession();
        const clk = container.querySelector('#tv-clock-readout');
        if (clk) clk.textContent = formatClock(remainSec);
        if (remainSec === 0) { clearInterval(timerId); timerId = null; stopAllTvAudio(); playTvChime('alarm', soundMuted); render(); }
      }, 1000);
      render();
    });
    container.querySelector('#tv-focus-music-btn')?.addEventListener('click', () => {
      if (soundMuted) { showToast('TV đang tắt tiếng — Cô bấm bật "Chuông vui" góc trên để phát Nhạc nền Tập trung nhé!'); return; }
      const on = toggleFocusMusic(false, () => mounted && document.body.contains(container) && tvMode === 'signal' && !soundMuted);
      render();
      if (on) showToast('Đang phát nhạc hộp nhạc tập trung êm dịu (100% xử lý tại máy)!');
    });
    container.querySelector('#tv-mic-btn')?.addEventListener('click', () => mic.toggleMic());
    bindTvStarBoardEvents(container, { today, starState, getMuted: () => soundMuted, onSyncSession: syncSession, render });
  }

  document.addEventListener('fullscreenchange', onFsChange);
  window.addEventListener('pagehide', stopTimersMicAndAudio);
  render();
  return () => {
    mounted = false; document.removeEventListener('fullscreenchange', onFsChange);
    document.documentElement.classList.remove('is-tv-fullscreen');
    window.removeEventListener('pagehide', stopTimersMicAndAudio); stopTimersMicAndAudio();
  };
}
