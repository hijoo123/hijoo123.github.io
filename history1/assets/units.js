// ============================================================
// 수업 자료 목록
//
// ★ 평소에는 이 파일을 고칠 필요가 없습니다.
//   아래 구글 시트 「한국사1 공부방 자료 목록」에 유튜브 주소·PPT 주소를 적으면
//   공부방에 자동으로 나타납니다.
//   https://docs.google.com/spreadsheets/d/1ANIWeaxtnLs3GsI2sGdAfAAQu6P2DW8mUmOyDLOLuqc/edit
//
//   시트를 읽지 못할 때(인터넷 문제 등)에만 아래 UNITS 목록이 대신 쓰입니다.
// ============================================================

const SHEET_ID = "1ANIWeaxtnLs3GsI2sGdAfAAQu6P2DW8mUmOyDLOLuqc";
const SHEET_NAME = "자료목록";

// 질문방 주소 (앱스 스크립트 웹 앱 배포 후 받은 주소). 비어 있으면 "준비 중"으로 표시됩니다.
const QNA_URL = "https://script.google.com/macros/s/AKfycbzx2vTC1BVPyNHBrPbtnCxdReceA60KGyyWe6OX39fJDKDKDYmi3oxO94ChZfgKZHCXTA/exec";

const SITE = {
  title: "한국사1 공부방",
  teacher: "현주쌤",
  subtitle: "수업 영상 다시 보기 · PPT 보기 · 질문하기",
};

const UNITS = [
  { id: 1,  title: "선사 시대 ~ 삼국 시대", pages: "P8~17", video: "", ppt: "" },
  { id: 2,  title: "남북국 시대(통일 신라/발해)", pages: "P18~21", video: "", ppt: "" },
  { id: 3,  title: "고려의 건국과 발전", pages: "P22~25", video: "", ppt: "" },
  { id: 4,  title: "고려 전기의 대외 관계와 지배층 변화 1", pages: "P26~28", video: "", ppt: "" },
  { id: 5,  title: "고려 후기의 대외 관계와 지배층 변화 2", pages: "P28~33", video: "", ppt: "" },
  { id: 6,  title: "조선 전기(건국과 발전 ~ 붕당의 형성)", pages: "P34~37", video: "", ppt: "" },
  { id: 7,  title: "조선 후기(양난과 정치 변화)", pages: "P38~49", video: "", ppt: "" },
  { id: 8,  title: "흥선 대원군의 집권", pages: "P50~53, 109", video: "", ppt: "" },
  { id: 9,  title: "강화도 조약 ~ 갑신정변", pages: "P110~120", video: "", ppt: "" },
  { id: 10, title: "동학 농민 운동 ~ 갑오개혁", pages: "P122~131", video: "", ppt: "" },
  { id: 11, title: "독립 협회와 대한 제국", pages: "P132~135", video: "", ppt: "" },
  { id: 12, title: "일본의 대한 제국 강제 병합", pages: "P136~139", video: "", ppt: "" },
  { id: 13, title: "일본에 저항하다!", pages: "P140~147", video: "", ppt: "" },
  { id: 14, title: "주제 탐구(문화와 사상, 사회와 경제)", pages: "P60~105", video: "", ppt: "" },
];
