
// ===================================
// RE:PLY
// Musical Seat Review
// ===================================

console.log("RE:PLY is ready!");

// 좌석 배치도 영역 가져오기
const seatMap = document.getElementById("seat-map");

// SVG 네임스페이스
const SVG_NS = "http://www.w3.org/2000/svg";

// SVG 요소 생성 함수
function createSVGElement(tag, attributes = {}) {
  const element = document.createElementNS(SVG_NS, tag);

  Object.entries(attributes).forEach(([key, value]) => {
    element.setAttribute(key, value);
  });

  return element;
}

// 좌석 하나 생성
function createSeat(svg, row, number, x, y) {

  const group = createSVGElement("g");

  const seatId = `${row}${String(number).padStart(2, "0")}`;

  const rect = createSVGElement("rect", {
    x: x,
    y: y,
    width: 48,
    height: 40,
    rx: 2,
    class: "seat"
  });

  const text = createSVGElement("text", {
    x: x + 24,
    y: y + 20,
    class: "seat-number"
  });

  text.textContent = seatId;

  group.appendChild(rect);
  group.appendChild(text);

  svg.appendChild(group);
}

// 좌석 배치도 생성
function createSeatMap() {

  if (!seatMap) {
    console.error("좌석 배치도 영역을 찾을 수 없습니다.");
    return;
  }

  const svg = createSVGElement("svg", {
    viewBox: "0 0 1020 590",
    class: "seat-map-svg",
    role: "img",
    "aria-label": "RE:PLY 공연장 A열부터 I열까지 좌석 배치도"
  });

  // 입구
  const entrance = createSVGElement("rect", {
    x: 15,
    y: 100,
    width: 70,
    height: 110,
    rx: 3,
    class: "entrance"
  });

  svg.appendChild(entrance);

  // 입구 글자
  const entranceText = createSVGElement("text", {
    x: 50,
    y: 145,
    class: "entrance-label"
  });

  const entranceLine1 = createSVGElement("tspan", {
    x: 50,
    dy: 0
  });

  entranceLine1.textContent = "객석";

  const entranceLine2 = createSVGElement("tspan", {
    x: 50,
    dy: 22
  });

  entranceLine2.textContent = "입구";

  entranceText.appendChild(entranceLine1);
  entranceText.appendChild(entranceLine2);

  svg.appendChild(entranceText);

  // 좌석 배치
  const rows = ["A", "B", "C", "D", "E", "F", "G", "H", "I"];

  const leftStart = 110;
  const rightStart = 570;

  const seatWidth = 48;
  const seatGap = 5;

  const startY = 48;
  const rowGap = 58;

  rows.forEach((row, index) => {

    const y = startY + index * rowGap;

    // A열은 각 블록 6석
    // B~I열은 각 블록 7석
    const seatsPerBlock = index === 0 ? 6 : 7;

    // 왼쪽 블록
    for (let i = 0; i < seatsPerBlock; i++) {

      const x = leftStart + i * (seatWidth + seatGap);

      createSeat(svg, row, i + 1, x, y);
    }

    // 오른쪽 블록
    for (let i = 0; i < seatsPerBlock; i++) {

      const x = rightStart + i * (seatWidth + seatGap);

      createSeat(
        svg,
        row,
        seatsPerBlock + i + 1,
        x,
        y
      );
    }

    // 열 이름
    const rowLabel = createSVGElement("text", {
      x: 985,
      y: y + 20,
      class: "row-label"
    });

    rowLabel.textContent = `${row}열`;

    svg.appendChild(rowLabel);

  });

  // 기존 내용 제거 후 SVG 삽입
  seatMap.innerHTML = "";

  seatMap.appendChild(svg);

  console.log("SVG 좌석 배치도 생성 완료!");
  console.log("총 좌석 수: 124석");
}

// 사이트 실행
function initializeSite() {

  createSeatMap();

}

initializeSite();
