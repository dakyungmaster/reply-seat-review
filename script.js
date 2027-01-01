
const seatMap = document.getElementById("seat-map");

const modal = document.getElementById("seat-modal");
const closeModalButton = document.getElementById("close-modal");
const modalSeatTitle = document.getElementById("modal-seat-title");
const writeReviewButton = document.getElementById("write-review-button");

const rows = ["A", "B", "C", "D", "E", "F", "G", "H", "I"];

const seatWidth = 48;
const seatHeight = 40;
const seatGap = 5;
const rowGap = 18;

// 좌석 블록 위치 조정
const leftStart = 130;
const rightStart = 550;
const topStart = 48;

const svgNS = "http://www.w3.org/2000/svg";

let selectedSeat = null;

function createSvgElement(tag, attributes = {}) {
  const element = document.createElementNS(svgNS, tag);

  Object.entries(attributes).forEach(([key, value]) => {
    element.setAttribute(key, value);
  });

  return element;
}

function openSeatModal(seatId) {
  selectedSeat = seatId;

  modalSeatTitle.textContent = `${seatId} 좌석`;

  modal.hidden = false;
  closeModalButton.focus();
}

function closeSeatModal() {
  modal.hidden = true;

  if (selectedSeat) {
    const selectedGroup = seatMap.querySelector(
      `[data-seat="${selectedSeat}"]`
    );

    if (selectedGroup) {
      selectedGroup.focus();
    }
  }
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
    openSeatModal(seatId);
  });

  group.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openSeatModal(seatId);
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

  // 객석 입구
  const entrance = createSvgElement("rect", {
    x: 5,
    y: 48,
    width: 48,
    height: 156,
    rx: 4,
    class: "entrance"
  });

  svg.appendChild(entrance);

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

// 상세창 닫기
closeModalButton.addEventListener("click", closeSeatModal);

// 상세창 바깥을 눌러도 닫기
modal.addEventListener("click", (event) => {
  if (event.target === modal) {
    closeSeatModal();
  }
});

// ESC 키로 닫기
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !modal.hidden) {
    closeSeatModal();
  }
});

// 후기 작성 버튼은 다음 단계에서 연결
writeReviewButton.addEventListener("click", () => {
  alert("후기 작성 기능은 다음 단계에서 추가할 예정이에요!");
});

drawSeatMap();
