// 공통 상단 메뉴와 유틸리티
function renderHeader(active) {
  const items = [
    ["../", "← 작업실", "hub"],
    ["index.html", "공부방", "home"],
    ["ask.html", "질문 올리기", "ask"],
    ["submit.html", "과제 제출", "submit"],
    ["chat.html", "AI 질문", "chat"],
  ];
  const nav = items
    .map(([href, label, key]) =>
      `<a href="${href}" class="${key === active ? "on" : ""}">${label}</a>`)
    .join("");
  const me = getMe();
  document.getElementById("header").innerHTML = `
    <header class="top"><div class="wrap">
      <a class="brand" href="index.html">${SITE.title.replace("한국사1", "<span>한국사1</span>")}</a>
      <nav class="menu">${nav}</nav>
      ${me ? `<div class="whoami">${esc(me.sid)} <button type="button" id="logout">나가기</button></div>` : ""}
    </div></header>`;
  document.getElementById("footer").innerHTML =
    `<footer>${SITE.teacher}의 ${SITE.title}</footer>`;
  const out = document.getElementById("logout");
  if (out) out.onclick = () => {
    if (confirm("이 기기에서 나갈까요? 다음에 들어올 때 학번과 확인코드를 다시 적어야 해요.")) {
      localStorage.removeItem(ME_KEY); location.reload();
    }
  };
  if (!me) showLogin(active);
}

// ── 처음 한 번만 학번·확인코드로 들어오기 (이 기기에 기억) ──
const ME_KEY = "hist1_me";
function getMe() {
  try {
    const m = JSON.parse(localStorage.getItem(ME_KEY));
    return m && m.sid && m.code ? m : null;
  } catch (e) { return null; }
}

function showLogin(active) {
  if (typeof QNA_URL === "undefined" || !QNA_URL) return; // 질문방 서버가 없으면 그냥 들어감
  const box = document.createElement("div");
  box.className = "login";
  box.innerHTML = `
    <form class="login-card">
      <h2><span>한국사1</span> 공부방</h2>
      <p>처음 한 번만 학번과 확인코드를 적어 주세요.<br>다음부터는 바로 들어와요.</p>
      <input name="sid" inputmode="numeric" autocomplete="off" placeholder="학번 (예: 20301)" required>
      <input name="code" type="password" inputmode="numeric" autocomplete="off" placeholder="확인코드" required>
      <button type="submit">들어가기</button>
      <div class="login-msg"></div>
      <small>확인코드를 모르면 선생님께 물어보세요.<br>학교 컴퓨터처럼 여럿이 쓰는 기기에서는 다 쓰고 위쪽 <b>나가기</b>를 눌러 주세요.</small>
    </form>`;
  document.body.appendChild(box);
  document.body.classList.add("locked");
  const f = box.querySelector("form"), msg = box.querySelector(".login-msg");
  f.sid.focus();
  f.onsubmit = async ev => {
    ev.preventDefault();
    const sid = f.sid.value.trim(), code = f.code.value.trim();
    const btn = f.querySelector("button");
    btn.disabled = true; msg.textContent = "확인하는 중…";
    try {
      const res = await fetch(QNA_URL, {
        method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ type: "login", sid, code }),
      });
      const r = await res.json();
      if (r.ok) {
        localStorage.setItem(ME_KEY, JSON.stringify({ sid, code }));
        box.remove(); document.body.classList.remove("locked");
        renderHeader(active);
        document.dispatchEvent(new Event("me-ready"));
        return;
      }
      msg.textContent = r.msg || "학번 또는 확인코드가 맞지 않아요.";
    } catch (e) {
      msg.textContent = "연결하지 못했어요. 인터넷 연결을 확인해 주세요.";
    }
    btn.disabled = false;
  };
}

// 유튜브 주소/ID → 삽입용 주소
function youtubeEmbed(v) {
  if (!v) return "";
  const m = v.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
  const id = m ? m[1] : v.trim();
  return `https://www.youtube-nocookie.com/embed/${id}?rel=0`;
}

function pad(n) { return String(n).padStart(2, "0"); }

// 글자를 화면에 안전하게 넣기 (< > " 등 처리)
function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, c =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

// PPT 주소 → 화면에 넣을 수 있는 주소
//  · 구글 슬라이드 공유 링크(/edit, /pub) → /embed
//  · 구글 드라이브 파일 링크(/view)        → /preview
//  · 그 밖의 주소(PDF 등)는 그대로
function pptEmbed(u) {
  if (!u) return "";
  u = u.trim();
  if (u.includes("docs.google.com/presentation")) {
    if (u.includes("/embed")) return u;
    return u.replace(/\/(edit|pub|view)[^]*$/, "/embed?start=false&loop=false");
  }
  if (u.includes("drive.google.com/file/")) {
    return u.replace(/\/(view|edit)[^]*$/, "/preview");
  }
  return u;
}

// 따옴표가 들어간 CSV 한 덩어리 → 2차원 배열
function parseCSV(text) {
  const rows = []; let row = [], cell = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; }
    else if (c !== "\r") cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

// 구글 시트에서 자료 목록을 읽어 옴. 실패하면 units.js의 UNITS를 그대로 사용.
async function loadUnits() {
  if (typeof SHEET_ID === "undefined" || !SHEET_ID) return UNITS;
  const url = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&headers=1&sheet=${encodeURIComponent(SHEET_NAME)}`;
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 6000);
    const res = await fetch(url, { signal: ctrl.signal, cache: "no-store" });
    clearTimeout(timer);
    if (!res.ok) throw new Error(res.status);
    const text = await res.text();
    if (text.trim().startsWith("<")) throw new Error("not csv"); // 로그인 화면 등
    const list = parseCSV(text).slice(1)
      .map(r => ({
        id: Number(r[0]),
        title: (r[1] || "").trim(),
        pages: (r[2] || "").trim(),
        video: (r[3] || "").trim(),
        ppt: (r[4] || "").trim(),
      }))
      .filter(u => u.id && u.title);
    return list.length ? list : UNITS;
  } catch (e) {
    console.warn("구글 시트를 읽지 못해 기본 목록을 사용합니다:", e);
    return UNITS;
  }
}
