
const seatMap = document.getElementById("seat-map");

const rows = ["A", "B", "C", "D", "E", "F", "G", "H", "I"];

const seatWidth = 48;
const seatHeight = 40;
const seatGap = 5;
const rowGap = 18;

const leftStart = 110;
const rightStart = 570;
const topStart = 48;

const svgNS = "http://www.w3.org/2000/svg";

function createSvgElement(tag, attributes = {}) {
  const element = document.createElementNS(svgNS, tag);

  Object.entries(attributes).forEach(([key, value]) => {
    element.setAttribute(key, value);
  });

  return element;
}

function createSeat(x, y, seatNumber, row) {
  const seatId = `${row}${String(seatNumber).padStart(2, "0")}`;

  const group = createSvgElement("g", {
    "data-seat": seatId,
    role: "button",
    tabindex: "0",
    "aria-label": `${seatId} 좌석`
  });

  const rect = createSvgElement("rect", {
    x,
    y,
    width: seatWidth,
    height: seatHeight,
    rx: 7,
    class: "seat"
  });

  const text = createSvgElement("text", {
    x: x + seatWidth / 2,
    y: y + seatHeight / 2,
    class: "seat-number"
  });

  text.textContent = seatId;

  group.appendChild(rect);
  group.appendChild(text);

  group.addEventListener("click", () => {
    console.log(`${seatId} 좌석 선택`);
  });

  group.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      group.click();
    }
  });

  return group;
}

function drawSeatMap() {
  const svg = createSvgElement("svg", {
    viewBox: "0 0 1020 590",
    class: "seat-map-svg",
    role: "img",
    "aria-label": "Ripley 좌석 배치도"
  });

  // 객석 입구: A열부터 C열까지
  const entrance = createSvgElement("rect", {
    x: 5,
    y: 48,
    width: 48,
    height: 156,
    rx: 4,
    class: "entrance"
  });

  svg.appendChild(entrance);

  // 객석 입구 글자: 두 줄로 가로 배치
  const entranceText1 = createSvgElement("text", {
    x: 29,
    y: 119,
    class: "entrance-label"
  });

  entranceText1.textContent = "객석";
  svg.appendChild(entranceText1);

  const entranceText2 = createSvgElement("text", {
    x: 29,
    y: 139,
    class: "entrance-label"
  });

  entranceText2.textContent = "입구";
  svg.appendChild(entranceText2);

  rows.forEach((row, index) => {
    const y = topStart + index * (seatHeight + rowGap);

    // 열 이름 위치 조정
    const rowLabel = createSvgElement("text", {
      x: 78,
      y: y + seatHeight / 2,
      class: "row-label"
    });

    rowLabel.textContent = `${row}열`;
    svg.appendChild(rowLabel);

    const seatCount = index === 0 ? 6 : 7;

    // 왼쪽 블록
    for (let i = 0; i < seatCount; i++) {
      const x =
        leftStart +
        (i + (index === 0 ? 0.5 : 0)) * (seatWidth + seatGap);

      svg.appendChild(createSeat(x, y, i + 1, row));
    }

    // 오른쪽 블록
    for (let i = 0; i < seatCount; i++) {
      const x =
        rightStart +
        (i + (index === 0 ? 0.5 : 0)) * (seatWidth + seatGap);

      const seatNumber = i + (index === 0 ? 7 : 8);

      svg.appendChild(createSeat(x, y, seatNumber, row));
    }
  });

  seatMap.innerHTML = "";
  seatMap.appendChild(svg);
}

drawSeatMap();
