// ============================================================
// 말하기 수행: 학습지의 표·쓰기 칸을 화면에 직접 쓰고 저장 → 그 글로 말해서 발표
// 붙여넣기는 막고, 붙여넣기 시도 횟수와 작성 시간을 함께 저장해요.
// 필요: units.js(QNA_URL), common.js(esc, getMe), qna.js(qnaSend), speaking.js(SPEAKING)
// ============================================================

const PASTE_MSG = "붙여넣기는 할 수 없어요. 직접 써 보세요! ✍️";

// ── 붙여넣기 막기 + 작성 시간 재기 (질문방에서도 씀) ──
function guardWriting(root, onMsg) {
  root.dataset.paste = root.dataset.paste || "0";
  root.dataset.secs = root.dataset.secs || "0";
  const block = e => {
    if (!e.target.matches || !e.target.matches("input, textarea")) return;
    e.preventDefault();
    root.dataset.paste = String(Number(root.dataset.paste) + 1);
    onMsg && onMsg(PASTE_MSG);
  };
  root.addEventListener("paste", block, true);
  root.addEventListener("drop", block, true);
  root.addEventListener("beforeinput", e => {
    if (/^insertFrom(Paste|Drop|Yank)/.test(e.inputType || "")) block(e);
  }, true);
  let last = 0;
  root.addEventListener("input", () => {
    const now = Date.now();
    if (last) root.dataset.secs = String(Number(root.dataset.secs) + Math.min((now - last) / 1000, 30));
    last = now;
  }, true);
}

// ── 말하기 수행 화면 ──
function renderTalkWork(el, u) {
  const s = (typeof SPEAKING !== "undefined") && SPEAKING[u.id];
  if (!s) { el.innerHTML = `<div class="empty">말하기 수행을 준비하고 있어요.</div>`; return; }
  const a = s.act;
  const draftKey = `talk_${u.id}`;
  const labels = {}; // 입력 칸 이름 → 세특 요약에 쓸 이름

  const area = (k, label, rows, ph) => {
    labels[k] = label;
    return `<textarea class="work-in" data-k="${k}" rows="${rows}" maxlength="2000" placeholder="${esc(ph || "여기에 직접 써 보세요.")}"></textarea>`;
  };

  function blockHtml(b, bi) {
    if (b.note) return `<p class="work-note">${esc(b.note)}</p>`;
    if (b.input) {
      labels["i" + bi] = b.input;
      return `<label class="work-label">${esc(b.input)}</label><input class="work-in" data-k="i${bi}" maxlength="100">`;
    }
    if (b.write) return `<div class="work-q"><p>${esc(b.write)}</p>${area("w" + bi, b.write.replace(/\].*$/, "]"), b.lines || 4)}</div>`;
    if (b.quote) return `
      <div class="table-wrap"><table class="work-table quote">
        ${b.quote.map(([who, text]) => `<tr><th>${esc(who)}</th><td>${esc(text)}</td></tr>`).join("")}
      </table></div>`;
    if (b.table) {
      const t = b.table;
      const head = t.cols.some(c => c) ? `<tr>${t.cols.map(c => `<th>${esc(c)}</th>`).join("")}</tr>` : "";
      const body = t.rows.map((row, ri) => `<tr>${row.map((cell, ci) => {
        const k = `t${bi}_${ri}_${ci}`;
        const rowName = typeof row[0] === "string" ? row[0] : "";
        const name = [rowName, t.cols[ci]].filter(Boolean).join(" · ");
        if (typeof cell === "string" && cell !== "★") return ci === 0 ? `<th>${esc(cell)}</th>` : `<td class="fixed">${esc(cell)}</td>`;
        if (cell === "★") {
          labels[k] = name;
          return `<td><select class="work-in" data-k="${k}"><option value="">-</option>${[1,2,3,4,5].map(n => `<option value="${n}">${"★".repeat(n)}</option>`).join("")}</select></td>`;
        }
        labels[k] = name;
        return `<td><textarea class="work-in cell" data-k="${k}" rows="2" maxlength="500" placeholder="${esc((cell && cell.ph) || "")}"></textarea></td>`;
      }).join("")}</tr>`).join("");
      return `<div class="table-wrap"><table class="work-table">${head}${body}</table></div>`;
    }
    return "";
  }

  el.innerHTML = `
    <p class="talk-note">🎤 화면에 내 생각을 직접 쓰고, 그 글을 바탕으로 친구들 앞에서 <b>말로 발표</b>해요.
      붙여넣기는 할 수 없어요. 인상적인 발표는 선생님이 기록해 두어요.</p>
    <div class="work">
      ${s.quick.length ? `
        <section class="work-card">
          <h3>수업 중 짧게 말하기</h3>
          ${s.quick.map((q, i) => `<div class="work-q"><p><b>${i + 1}.</b> ${esc(q)}</p>${area("q" + i, "짧은 말하기 " + (i + 1), 4, "내 생각을 적어 보세요.")}</div>`).join("")}
        </section>` : ""}
      <section class="work-card main">
        <div class="talk-label">말하기 수행 <span>${esc(a.pages)}</span></div>
        <h3>${esc(a.title)}</h3>
        <p><b>[활동개요]</b> ${esc(a.overview)}</p>
        ${a.ai ? `<div class="talk-ai">🤖 ${esc(a.ai)}</div>` : ""}
        ${a.blocks.map(blockHtml).join("")}
      </section>
    </div>
    <div class="work-save">
      <span class="qna-msg work-msg"></span>
      <button class="qna-btn work-btn">저장하기</button>
    </div>`;

  const msg = el.querySelector(".work-msg");
  const say = t => { msg.textContent = t; };
  guardWriting(el, say);
  const fields = () => el.querySelectorAll("[data-k]");
  const collect = () => { const f = {}; fields().forEach(x => { f[x.dataset.k] = x.value.trim(); }); return f; };
  const fill = f => fields().forEach(x => { if (f[x.dataset.k] != null) x.value = f[x.dataset.k]; });
  const keep = dirty => localStorage.setItem(draftKey, JSON.stringify({ f: collect(), dirty }));

  // 저장하지 않은 글은 이 기기에 임시로 보관
  let draft = null;
  try { draft = JSON.parse(localStorage.getItem(draftKey)); } catch (e) {}
  if (draft && draft.f) fill(draft.f);
  el.addEventListener("input", () => keep(true));
  el.addEventListener("change", () => keep(true));

  // 저장해 둔 글 불러오기
  (async () => {
    const me = getMe();
    if (!QNA_URL || !me) return;
    try {
      const r = await qnaSend({ type: "load", kind: "말하기수행", topic: u.id, sid: me.sid, code: me.code });
      if (!r.ok) return;
      const local = JSON.parse(localStorage.getItem(draftKey) || "null");
      if (local && local.dirty) { say("아직 저장하지 않은 글이 있어요. 다 쓰면 저장하기를 눌러 주세요."); return; }
      if (r.data && r.data.f) { fill(r.data.f); say(`${r.time}에 저장한 글을 불러왔어요.`); }
    } catch (e) { /* 연결 문제는 저장할 때 알려 줌 */ }
  })();

  el.querySelector(".work-btn").onclick = async () => {
    const me = getMe();
    if (!QNA_URL) { say("저장 기능을 준비하고 있어요."); return; }
    if (!me) { say("공부방에 다시 들어와 학번과 확인코드를 적어 주세요."); return; }
    const f = collect();
    const summary = [`${a.title}`].concat(
      Object.keys(f).filter(k => f[k]).map(k => `(${labels[k] || k}) ${f[k]}`)).join(" / ");
    const btn = el.querySelector(".work-btn");
    btn.disabled = true; say("저장하는 중…");
    try {
      const r = await qnaSend({
        type: "save", kind: "말하기수행", topic: u.id, data: { f }, summary,
        paste: Number(el.dataset.paste), mins: Math.round(Number(el.dataset.secs) / 6) / 10,
        sid: me.sid, code: me.code,
      });
      if (r.ok) { keep(false); say("✅ 저장했어요! 이 글로 발표해 봐요."); }
      else say(r.msg);
    } catch (e) { say("저장하지 못했어요. 인터넷 연결을 확인해 주세요."); }
    btn.disabled = false;
  };
}
