// "Don't Group Together" ("Tách cặp hay nói chuyện riêng") Bounded Solver & Modal UI v7.2.0 (<=220 lines)
import { svgIcon } from '../../core/icons.js';
import { getActiveClass, mutateRoster } from '../../core/roster-db.js';
import { rsSanitizeSeparatePairs } from '../../core/roster-sanitize.js';
import { escHtml, wireDialogModal } from '../../core/safe-dom.js';

function buildAdjMap(students, rawPairs) {
  const validIds = new Set(students.map((s) => s.id));
  const pairs = rsSanitizeSeparatePairs(rawPairs, validIds), adj = new Map();
  for (const s of students) adj.set(s.id, new Set());
  for (const [a, b] of pairs) { adj.get(a)?.add(b); adj.get(b)?.add(a); }
  return { pairs, adj };
}

function shuffleArr(arr, rng = Math.random) {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1)), tmp = out[i];
    out[i] = out[j]; out[j] = tmp;
  }
  return out;
}

export function getActiveSeparatePairs(cls) {
  return rsSanitizeSeparatePairs(cls?.separatePairs, new Set((cls?.students || []).map((s) => s.id)));
}

export function areStudentsSeparated(cls, idA, idB) {
  if (!idA || !idB || idA === idB) return false;
  const [p1, p2] = idA < idB ? [idA, idB] : [idB, idA];
  return getActiveSeparatePairs(cls).some(([a, b]) => a === p1 && b === p2);
}

export function addSeparatePairToClass(cls, idA, idB) {
  if (!cls || !idA || !idB || idA === idB) return { ok: false, reason: 'same' };
  const validIds = new Set(cls.students.map((s) => s.id));
  if (!validIds.has(idA) || !validIds.has(idB)) return { ok: false, reason: 'missing' };
  const before = rsSanitizeSeparatePairs(cls.separatePairs, validIds);
  const next = rsSanitizeSeparatePairs([...before, [idA, idB]], validIds);
  cls.separatePairs = next;
  return { ok: next.length > before.length, reason: next.length > before.length ? '' : 'exists' };
}

export function removeSeparatePairFromClass(cls, pairKey) {
  if (cls) cls.separatePairs = getActiveSeparatePairs(cls).filter(([a, b]) => `${a}|${b}` !== pairKey);
}

export function assignGroupsRespectingPairs(cls, numGroups = 4, { shuffle = true, rng = Math.random } = {}) {
  const students = cls?.students || [];
  if (!students.length) return { unresolvedCount: 0 };
  const gCount = Math.max(1, Math.min(8, numGroups)), { pairs, adj } = buildAdjMap(students, cls.separatePairs);
  const maxCap = Math.ceil(students.length / gCount), attempts = pairs.length ? 32 : 1;
  let bestGroups = null, bestConflicts = Infinity;

  for (let round = 0; round < attempts; round++) {
    const baseIdx = students.map((_, i) => i);
    const ordered = (shuffle || round > 0 ? shuffleArr(baseIdx, rng) : baseIdx)
      .sort((iA, iB) => (adj.get(students[iB].id)?.size || 0) - (adj.get(students[iA].id)?.size || 0));
    const buckets = Array.from({ length: gCount }, () => []), assigned = new Array(students.length).fill(1);
    let totalConflicts = 0;
    for (const sIdx of ordered) {
      const sid = students[sIdx].id, foes = adj.get(sid);
      let bestG = 0, bestScore = Infinity;
      for (let g = 0; g < gCount; g++) {
        if (buckets[g].length >= maxCap) continue;
        const cCnt = foes.size ? buckets[g].filter((otherId) => foes.has(otherId)).length : 0;
        const score = cCnt * 1000 + buckets[g].length + ((sIdx + round + g) % gCount) * 0.01;
        if (score < bestScore) { bestScore = score; bestG = g; }
      }
      totalConflicts += foes.size ? buckets[bestG].filter((otherId) => foes.has(otherId)).length : 0;
      buckets[bestG].push(sid); assigned[sIdx] = bestG + 1;
    }
    if (totalConflicts < bestConflicts) {
      bestConflicts = totalConflicts; bestGroups = assigned;
      if (totalConflicts === 0) break;
    }
  }
  bestGroups.forEach((gNo, idx) => { students[idx].groupNo = gNo; });
  return { unresolvedCount: bestConflicts };
}

export function arrangeDoubleDesksRespectingPairs(cls, { alternateGender = true, rng = Math.random } = {}) {
  const students = cls?.students || [];
  if (!students.length) return { unresolvedDeskCount: 0, unresolvedGroupCount: 0 };
  const { pairs, adj } = buildAdjMap(students, cls.separatePairs);
  const numDesks = Math.ceil(students.length / 2), attempts = pairs.length ? 36 : 1;
  let bestPlan = null, bestPenalty = Infinity;

  for (let round = 0; round < attempts; round++) {
    const pool = (round === 0 && !pairs.length ? [...students] : shuffleArr(students, rng))
      .sort((a, b) => (adj.get(b.id)?.size || 0) - (adj.get(a.id)?.size || 0));
    const used = new Set(), desks = [], groupMembers = [new Set(), new Set(), new Set(), new Set()];
    let deskConflicts = 0, groupConflicts = 0;

    for (let d = 0; d < numDesks; d++) {
      const gIdx = d % 4;
      let first = null;
      for (const cand of pool) {
        if (used.has(cand.id)) continue;
        if (!first || (adj.get(cand.id)?.size && ![...groupMembers[gIdx]].some((id) => adj.get(cand.id).has(id)))) {
          first = cand;
          if (![...groupMembers[gIdx]].some((id) => adj.get(cand.id)?.has(id))) break;
        }
      }
      if (!first) break;
      used.add(first.id);
      for (const id of groupMembers[gIdx]) if (adj.get(first.id)?.has(id)) groupConflicts++;
      groupMembers[gIdx].add(first.id);

      let second = null, bestSecScore = Infinity;
      for (const cand of pool) {
        if (used.has(cand.id)) continue;
        const dConf = adj.get(first.id)?.has(cand.id) ? 1 : 0;
        const gConf = [...groupMembers[gIdx]].filter((id) => id !== first.id && adj.get(cand.id)?.has(id)).length;
        const score = dConf * 10000 + gConf * 100 + (alternateGender && cand.gender === first.gender ? 1 : 0);
        if (score < bestSecScore) { bestSecScore = score; second = cand; if (score === 0) break; }
      }
      if (second) {
        used.add(second.id);
        if (adj.get(first.id)?.has(second.id)) deskConflicts++;
        for (const id of groupMembers[gIdx]) if (id !== first.id && adj.get(second.id)?.has(id)) groupConflicts++;
        groupMembers[gIdx].add(second.id);
        desks.push({ gNo: gIdx + 1, seats: [first, second] });
      } else desks.push({ gNo: gIdx + 1, seats: [first] });
    }
    const penalty = deskConflicts * 1000 + groupConflicts;
    if (penalty < bestPenalty) {
      bestPenalty = penalty; bestPlan = { desks, deskConflicts, groupConflicts };
      if (penalty === 0) break;
    }
  }
  const ordered = [];
  bestPlan.desks.forEach(({ gNo, seats }) => seats.forEach((st) => { st.groupNo = gNo; ordered.push(st); }));
  cls.students = ordered;
  return { unresolvedDeskCount: bestPlan.deskConflicts, unresolvedGroupCount: bestPlan.groupConflicts };
}

export function renderPairRuleBarHtml(cls) {
  const pairs = getActiveSeparatePairs(cls), byId = new Map(cls.students.map((s) => [s.id, s]));
  const chips = pairs.map(([a, b]) => {
    const nA = byId.get(a)?.name.split(' ').slice(-2).join(' ') || a, nB = byId.get(b)?.name.split(' ').slice(-2).join(' ') || b;
    return `<button type="button" class="edu-chip edu-chip-rose" data-del-pair="${escHtml(`${a}|${b}`)}" title="Bấm để bỏ luật tách cặp này" aria-label="Bỏ tách cặp ${escHtml(nA)} và ${escHtml(nB)}">${escHtml(nA)} ≠ ${escHtml(nB)} ${svgIcon('close', 12)}</button>`;
  }).join('');
  return `<div class="u-flex-wrap u-mb-12"><button type="button" class="zaui-btn zaui-btn-sm zaui-btn-amber" data-open-pair-modal="1">${svgIcon('users', 14)} Tách cặp nói chuyện (${pairs.length})</button>${chips}</div>`;
}

export function bindPairRuleBarEvents(container, onUpdated, showToast) {
  container.querySelectorAll('[data-open-pair-modal]').forEach((b) => b.addEventListener('click', () => openPairRulesModal(onUpdated, showToast)));
  container.querySelectorAll('[data-del-pair]').forEach((b) => b.addEventListener('click', () => {
    mutateRoster((st) => removeSeparatePairFromClass(st.classes.find((x) => x.id === st.activeClassId), b.dataset.delPair), { undoLabel: 'Đã bỏ 1 cặp tách chỗ' });
    onUpdated?.(); showToast('Đã gỡ cặp học sinh khỏi danh sách tách chỗ!');
  }));
}

export function openPairRulesModal(onUpdated, showToast) {
  const initCls = getActiveClass();
  if (initCls.students.length < 2) { showToast('Lớp cần có từ 2 học sinh trở lên để đặt luật tách cặp!'); return; }
  document.querySelector('.edu-modal-backdrop')?.remove();
  const wrap = document.createElement('div');
  wrap.className = 'edu-modal-backdrop';
  const close = wireDialogModal(wrap);
  let selA = initCls.students[0].id, selB = initCls.students[1].id;

  function renderModal() {
    const cls = getActiveClass(), pairs = getActiveSeparatePairs(cls), byId = new Map(cls.students.map((s) => [s.id, s]));
    const opts = (sel) => cls.students.map((s, i) => `<option value="${escHtml(s.id)}" ${s.id === sel ? 'selected' : ''}>${String(i + 1).padStart(2, '0')}. ${escHtml(s.name)}</option>`).join('');
    wrap.innerHTML = `
      <div class="edu-modal-box">
        <div class="zaui-card-title"><span>${svgIcon('users', 18)} Luật Tách Cặp Hay Nói Chuyện Riêng</span><button type="button" class="zaui-btn zaui-btn-sm zaui-btn-icon" data-close-modal="1" aria-label="Đóng cửa sổ tách cặp">${svgIcon('close', 16)}</button></div>
        <div class="edu-st-meta u-mb-12">Các cặp bên dưới sẽ tự động được tách khác bàn đôi (khi Xếp chỗ) và khác nhóm (khi Chia 4 Tổ / Xáo nhóm thảo luận).</div>
        <div class="u-grid-2 u-mb-12">
          <label class="zaui-field"><span class="zaui-label">Học sinh 1</span><select id="pr-stu-a" class="zaui-select">${opts(selA)}</select></label>
          <label class="zaui-field"><span class="zaui-label">Học sinh 2</span><select id="pr-stu-b" class="zaui-select">${opts(selB)}</select></label>
        </div>
        <div class="u-flex-between u-mb-12">
          <button type="button" class="zaui-btn zaui-btn-sm zaui-btn-amber" id="pr-add-btn">${svgIcon('plus', 14)} Thêm cặp cần tách</button>
          ${pairs.length ? `<button type="button" class="zaui-btn zaui-btn-sm zaui-btn-primary" id="pr-apply-now">${svgIcon('shuffle', 14)} Xếp tách bàn & tổ ngay</button>` : ''}
        </div>
        <div class="edu-chip-row">${!pairs.length ? `<div class="u-empty-state u-grow">Chưa có cặp học sinh nào cần tách riêng.</div>` : pairs.map(([a, b]) => { const nA = byId.get(a)?.name || a, nB = byId.get(b)?.name || b; return `<button type="button" class="edu-chip edu-chip-rose" data-pr-del="${escHtml(`${a}|${b}`)}" aria-label="Bỏ tách cặp ${escHtml(nA)} và ${escHtml(nB)}">${escHtml(nA)} ≠ ${escHtml(nB)} ${svgIcon('close', 13)}</button>`; }).join('')}</div>
      </div>`;
    wrap.querySelector('[data-close-modal]')?.addEventListener('click', close);
    wrap.querySelector('#pr-stu-a')?.addEventListener('change', (e) => { selA = e.target.value; });
    wrap.querySelector('#pr-stu-b')?.addEventListener('change', (e) => { selB = e.target.value; });
    wrap.querySelector('#pr-add-btn')?.addEventListener('click', () => {
      if (selA === selB) { showToast('Cô hãy chọn 2 học sinh khác nhau để tách cặp nhé!'); return; }
      let res = { ok: false };
      mutateRoster((st) => { res = addSeparatePairToClass(st.classes.find((x) => x.id === st.activeClassId), selA, selB); });
      if (!res.ok) { showToast('Cặp học sinh này đã có trong danh sách tách chỗ rồi!'); return; }
      onUpdated?.(); renderModal(); showToast('Đã thêm cặp học sinh vào danh sách tách chỗ & tách nhóm!');
    });
    wrap.querySelectorAll('[data-pr-del]').forEach((b) => b.addEventListener('click', () => { mutateRoster((st) => removeSeparatePairFromClass(st.classes.find((x) => x.id === st.activeClassId), b.dataset.prDel)); onUpdated?.(); renderModal(); }));
    wrap.querySelector('#pr-apply-now')?.addEventListener('click', () => {
      let info = { unresolvedDeskCount: 0 };
      mutateRoster((st) => { info = arrangeDoubleDesksRespectingPairs(st.classes.find((x) => x.id === st.activeClassId), { alternateGender: true }); }, { undoLabel: 'Đã xếp lại bàn đôi & 4 Tổ tách cặp' });
      close(); onUpdated?.(); showToast(info.unresolvedDeskCount ? `Đã tách tối đa — còn ${info.unresolvedDeskCount} cặp chưa thể tách bàn do sĩ số ít!` : 'Đã tự động xếp lại bàn đôi & 4 Tổ tách sạch các cặp nói chuyện riêng!');
    });
  }
  document.body.appendChild(wrap);
  wrap.addEventListener('click', (e) => { if (e.target === wrap) close(); });
  renderModal();
}
