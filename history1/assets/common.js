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
  document.getElementById("header").innerHTML = `
    <header class="top"><div class="wrap">
      <a class="brand" href="index.html">${SITE.title.replace("한국사1", "<span>한국사1</span>")}</a>
      <nav class="menu">${nav}</nav>
    </div></header>`;
  document.getElementById("footer").innerHTML =
    `<footer>${SITE.teacher}의 ${SITE.title}</footer>`;
}

// 유튜브 주소/ID → 삽입용 주소
function youtubeEmbed(v) {
  if (!v) return "";
  const m = v.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
  const id = m ? m[1] : v.trim();
  return `https://www.youtube-nocookie.com/embed/${id}?rel=0`;
}

function pad(n) { return String(n).padStart(2, "0"); }
