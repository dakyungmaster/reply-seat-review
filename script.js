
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
  const group = createSvgElement("g", {
    class: "seat",
    "data-seat": `${row}-${seatNumber}`,
    role: "button",
    tabindex: "0"
  });

  const rect = createSvgElement("rect", {
    x,
    y,
    width: seatWidth,
    height: seatHeight,
    rx: 7
  });

  const text = createSvgElement("text", {
    x: x + seatWidth / 2,
    y: y + seatHeight / 2 + 5,
    "text-anchor": "middle"
  });

  text.textContent = seatNumber;

  group.appendChild(rect);
  group.appendChild(text);

  group.addEventListener("click", () => {
    console.log(`${row}열 ${seatNumber}번 좌석 선택`);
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
    xmlns: svgNS,
    role: "img",
    "aria-label": "RE:PLY 좌석 배치도"
  });

  const stage = createSvgElement("text", {
    x: 510,
    y: 25,
    "text-anchor": "middle",
    class: "stage-label"
  });

  stage.textContent = "STAGE";
  svg.appendChild(stage);

  const entrance = createSvgElement("text", {
    x: 15,
    y: 300,
    class: "entrance-label"
  });

  entrance.textContent = "ENTRANCE";
  svg.appendChild(entrance);

  rows.forEach((row, index) => {
    const y = topStart + index * (seatHeight + rowGap);

    const rowLabel = createSvgElement("text", {
      x: 65,
      y: y + seatHeight / 2 + 5,
      "text-anchor": "middle",
      class: "row-label"
    });

    rowLabel.textContent = `${row}열`;
    svg.appendChild(rowLabel);

    const seatCount = index === 0 ? 6 : 7;

    // 왼쪽 블록: A열만 반 칸 오른쪽으로 이동해 중앙 정렬
    for (let i = 0; i < seatCount; i++) {
      const x =
        leftStart +
        (i + (index === 0 ? 0.5 : 0)) * (seatWidth + seatGap);

      const seatNumber = i + 1;

      svg.appendChild(createSeat(x, y, seatNumber, row));
    }

    // 오른쪽 블록: A열만 반 칸 오른쪽으로 이동해 중앙 정렬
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
