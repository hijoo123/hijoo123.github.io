// ============================================================
// 질문방: 질문 올리기 + 친구 질문에 답변 달기
// renderQna(요소, { topic: 주제번호(없으면 전체), units: 주제 목록 })
// ============================================================

const QNA_ME_KEY = "qna_me";

function qnaMe() {
  try { return JSON.parse(sessionStorage.getItem(QNA_ME_KEY)) || {}; } catch (e) { return {}; }
}
function qnaSaveMe(sid, code) {
  sessionStorage.setItem(QNA_ME_KEY, JSON.stringify({ sid, code }));
}

async function qnaFetchList(topic) {
  const url = QNA_URL + (topic ? `?topic=${topic}` : "");
  const res = await fetch(url, { cache: "no-store" });
  return res.json();
}

async function qnaSend(data) {
  // text/plain 으로 보내야 앱스 스크립트가 추가 확인 없이 받아요
  const res = await fetch(QNA_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(data),
  });
  return res.json();
}

function renderQna(el, opts) {
  const topic = opts.topic || 0;
  const units = opts.units || UNITS;

  if (!QNA_URL) {
    el.innerHTML = `<div class="empty">질문방을 준비하고 있어요.</div>`;
    return;
  }

  const me = qnaMe();
  const topicSelect = topic ? "" : `
      <select id="qna-topic">
        <option value="">주제 고르기</option>
        ${units.map(u => `<option value="${u.id}">주제 ${pad(u.id)}. ${esc(u.title)}</option>`).join("")}
      </select>`;

  el.innerHTML = `
    <div class="qna">
      <div class="qna-me">
        <b>내 정보</b>
        <input id="qna-sid" inputmode="numeric" placeholder="학번 (예: 10203)" value="${esc(me.sid || "")}">
        <input id="qna-code" type="password" inputmode="numeric" placeholder="확인코드" value="${esc(me.code || "")}">
        <small>질문과 답변을 올릴 때 필요해요. 친구들에게는 이름이 김*수처럼 가려져 보여요.</small>
      </div>

      <div class="qna-ask">
        <b>${topic ? "이 주제에 대해 질문하기" : "질문하기"}</b>
        ${topicSelect}
        <textarea id="qna-text" maxlength="500" rows="3" placeholder="영상을 보고 궁금한 점을 질문으로 적어 보세요."></textarea>
        <div class="qna-row">
          <span class="qna-msg" id="qna-msg"></span>
          <button class="qna-btn" id="qna-ask-btn">질문 올리기</button>
        </div>
      </div>

      <div class="qna-head">
        <b>${topic ? "이 주제의 질문" : "전체 질문"}</b>
        <button class="qna-link" id="qna-reload">새로고침</button>
      </div>
      <div id="qna-list"><div class="empty">불러오는 중…</div></div>
    </div>`;

  const $ = s => el.querySelector(s);

  function who() {
    const sid = $("#qna-sid").value.trim();
    const code = $("#qna-code").value.trim();
    if (!sid || !code) return null;
    qnaSaveMe(sid, code);
    return { sid, code };
  }

  async function load() {
    const box = $("#qna-list");
    try {
      const data = await qnaFetchList(topic);
      if (!data.ok) throw new Error();
      if (!data.list.length) {
        box.innerHTML = `<div class="empty">아직 질문이 없어요. 첫 질문을 올려 보세요!</div>`;
        return;
      }
      box.innerHTML = data.list.map(q => `
        <article class="qna-q" data-id="${esc(q.id)}">
          <div class="qna-meta">
            ${topic ? "" : `<span class="tag ok">주제 ${pad(q.topic)}</span>`}
            <span>${esc(q.who)}</span><span>${esc(q.time)}</span>
          </div>
          <p class="qna-text">${esc(q.text)}</p>
          <div class="qna-answers">
            ${q.answers.map(a => `
              <div class="qna-a">
                <div class="qna-meta"><span>↳ ${esc(a.who)}</span><span>${esc(a.time)}</span></div>
                <p>${esc(a.text)}</p>
              </div>`).join("")}
          </div>
          <button class="qna-link qna-open">💬 답변 달기${q.answers.length ? ` (${q.answers.length})` : ""}</button>
          <div class="qna-reply" hidden>
            <textarea maxlength="500" rows="2" placeholder="친구의 질문에 답해 보세요."></textarea>
            <div class="qna-row">
              <span class="qna-msg"></span>
              <button class="qna-btn small">답변 올리기</button>
            </div>
          </div>
        </article>`).join("");
    } catch (e) {
      box.innerHTML = `<div class="empty">질문을 불러오지 못했어요. 잠시 뒤 새로고침해 주세요.</div>`;
    }
  }

  async function post(btn, msgEl, payload, onDone) {
    const me = who();
    if (!me) { msgEl.textContent = "학번과 확인코드를 먼저 적어 주세요."; return; }
    btn.disabled = true;
    msgEl.textContent = "올리는 중…";
    try {
      const r = await qnaSend({ ...payload, ...me });
      msgEl.textContent = r.ok ? "올렸어요!" : r.msg;
      if (r.ok) { onDone(); await load(); }
    } catch (e) {
      msgEl.textContent = "올리지 못했어요. 인터넷 연결을 확인해 주세요.";
    }
    btn.disabled = false;
  }

  $("#qna-ask-btn").onclick = () => {
    const t = topic || Number(($("#qna-topic") || {}).value);
    const msg = $("#qna-msg");
    if (!t) { msg.textContent = "주제를 골라 주세요."; return; }
    post($("#qna-ask-btn"), msg, { type: "ask", topic: t, text: $("#qna-text").value },
      () => { $("#qna-text").value = ""; });
  };

  $("#qna-reload").onclick = load;

  $("#qna-list").addEventListener("click", ev => {
    const card = ev.target.closest(".qna-q");
    if (!card) return;
    if (ev.target.closest(".qna-open")) {
      const box = card.querySelector(".qna-reply");
      box.hidden = !box.hidden;
      if (!box.hidden) box.querySelector("textarea").focus();
    }
    const btn = ev.target.closest(".qna-reply .qna-btn");
    if (btn) {
      const ta = card.querySelector(".qna-reply textarea");
      post(btn, card.querySelector(".qna-reply .qna-msg"),
        { type: "answer", qid: card.dataset.id, text: ta.value },
        () => { ta.value = ""; });
    }
  });

  load();
}
