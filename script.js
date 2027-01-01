
// ===================================
// RE:PLY
// Musical Seat Review
// ===================================

console.log("RE:PLY is ready!");

// 좌석 배치도 영역 가져오기
const seatMap = document.getElementById("seat-map");

// 사이트 초기화
function initializeSite() {
  if (!seatMap) {
    console.error("좌석 배치도 영역을 찾을 수 없습니다.");
    return;
  }

  console.log("좌석 배치도 영역 연결 완료!");

  seatMap.textContent = "좌석 배치도를 준비하고 있습니다.";
}

// 사이트 실행
initializeSite();
