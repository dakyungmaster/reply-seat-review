
const seatMap = document.getElementById("seat-map");

const modal = document.getElementById("seat-modal");
const closeModalButton = document.getElementById("close-modal");
const modalSeatTitle = document.getElementById("modal-seat-title");
const writeReviewButton = document.getElementById("write-review-button");
const reviewForm = document.getElementById("review-form");
const reviewText = document.getElementById("review-text");
const reviewList = document.getElementById("review-list");
const reviewCount = document.getElementById("review-count");
const ratingNumber = document.querySelector(".rating-number");
const ratingSelect = document.getElementById("rating-select");
const selectedRatingText = document.getElementById("selected-rating-text");

const rows = ["A", "B", "C", "D", "E", "F", "G", "H", "I"];

const seatWidth = 48;
const seatHeight = 40;
const seatGap = 5;
const rowGap = 18;

const leftStart = 130;
const rightStart = 550;
const topStart = 48;

const svgNS = "http://www.w3.org/2000/svg";

let selectedSeat = null;
let selectedRating = 0;

// 데이터베이스에서 불러온 좌석별 후기
const reviews = {};

// 서버 API 주소
const API_URL = "/api/reviews";

const ratingColors = [
  { score: 1, color: "#EEE2D4" },
  { score: 1.5, color: "#E2D0BE" },
  { score: 2, color: "#D5BDA7" },
  { score: 2.5, color: "#C5A58B" },
  { score: 3, color: "#B18C6E" },
  { score: 3.5, color: "#9A7054" },
  { score: 4, color: "#80563D" },
  { score: 4.5, color: "#64412F" },
  { score: 5, color: "#493022" }
];

function createSvgElement(tag, attributes = {}) {
  const element = document.createElementNS(svgNS, tag);

  Object.entries(attributes).forEach(([key, value]) => {
    element.setAttribute(key, value);
  });

  return element;
}

// 평점에 따른 좌석 색상 계산
function getSeatColor(score) {
  if (score <= 1) return ratingColors[0].color;
  if (score >= 5) return ratingColors[8].color;

  for (let i = 0; i < ratingColors.length - 1; i++) {
    const lower = ratingColors[i];
    const upper = ratingColors[i + 1];

    if (score >= lower.score && score <= upper.score) {
      const ratio =
        (score - lower.score) /
        (upper.score - lower.score);

      const lowerColor = lower.color;
      const upperColor = upper.color;

      const channels = [1, 3, 5].map((position) => {
        const a = parseInt(lowerColor.slice(position, position + 2), 16);
        const b = parseInt(upperColor.slice(position, position + 2), 16);

        return Math.round(a + (b - a) * ratio);
      });

      return "#" + channels
        .map(value => value.toString(16).padStart(2, "0"))
        .join("");
    }
  }

  return "#F5F2EC";
}

// 좌석의 평점과 색상 업데이트
function updateSeatAppearance(seatId) {
  const seatGroup = seatMap.querySelector(
    `[data-seat="${seatId}"]`
  );

  if (!seatGroup) return;

  const seatRect = seatGroup.querySelector(".seat");
  const seatText = seatGroup.querySelector(".seat-number");

  const seatReviews = reviews[seatId] || [];

  if (seatReviews.length === 0) {
    seatRect.style.fill = "#F5F2EC";
    seatText.style.fill = "#51483f";
    return;
  }

  const average =
    seatReviews.reduce((sum, review) => sum + review.rating, 0) /
    seatReviews.length;

  seatRect.style.fill = getSeatColor(average);
  seatText.style.fill = average >= 4 ? "#FFFFFF" : "#51483f";
}

// 후기 목록과 평균 평점 표시
function renderReviews(seatId) {
  const seatReviews = reviews[seatId] || [];

  if (seatReviews.length === 0) {
    ratingNumber.textContent = "-";
    reviewCount.textContent = "아직 등록된 후기가 없습니다.";

    reviewList.innerHTML = `
      <p class="empty-review">
        아직 등록된 후기가 없습니다.
      </p>
    `;

    return;
  }

  const average =
    seatReviews.reduce((sum, review) => sum + review.rating, 0) /
    seatReviews.length;

  ratingNumber.textContent = average.toFixed(1);
  reviewCount.textContent = `총 ${seatReviews.length}개의 후기`;

  reviewList.innerHTML = "";

  seatReviews.forEach((review) => {
    const item = document.createElement("div");
    item.className = "review-item";

    const stars = document.createElement("div");
    stars.className = "review-stars";
    stars.textContent =
      "★".repeat(review.rating) +
      "☆".repeat(5 - review.rating);

    const content = document.createElement("p");
    content.textContent = review.text;

    item.appendChild(stars);
    item.appendChild(content);

    reviewList.appendChild(item);
  });
}

// 데이터베이스에서 모든 후기 불러오기
async function loadReviews() {
  try {
    const response = await fetch(API_URL);

    if (!response.ok) {
      throw new Error("후기를 불러오지 못했습니다.");
    }

    const data = await response.json();

    Object.keys(reviews).forEach((key) => {
      delete reviews[key];
    });

    (data.reviews || []).forEach((review) => {
      const seatId = review.seat_id;

      if (!reviews[seatId]) {
        reviews[seatId] = [];
      }

      reviews[seatId].push({
        rating: Number(review.rating),
        text: review.review_text
      });
    });

    // 모든 좌석 색상 갱신
    rows.forEach((row, index) => {
      const seatCount = index === 0 ? 6 : 7;

      for (let i = 1; i <= seatCount; i++) {
        updateSeatAppearance(`${row}${String(i).padStart(2, "0")}`);
      }

      for (let i = index === 0 ? 7 : 8; i <= (index === 0 ? 12 : 14); i++) {
        updateSeatAppearance(`${row}${String(i).padStart(2, "0")}`);
      }
    });

    if (selectedSeat) {
      renderReviews(selectedSeat);
    }

  } catch (error) {
    console.error("후기 불러오기 오류:", error);
    alert("후기를 불러오지 못했어요. 잠시 후 새로고침해 주세요.");
  }
}

// 별점 선택 상태 초기화
function resetReviewForm() {
  selectedRating = 0;
  reviewText.value = "";
  selectedRatingText.textContent = "별점을 선택해 주세요.";

  ratingSelect.querySelectorAll("button").forEach((button) => {
    button.classList.remove("active");
  });

  reviewForm.hidden = true;
  writeReviewButton.hidden = false;
}

// 좌석 상세창 열기
function openSeatModal(seatId) {
  selectedSeat = seatId;

  modalSeatTitle.textContent = `${seatId} 좌석`;

  resetReviewForm();
  renderReviews(seatId);

  modal.hidden = false;
  closeModalButton.focus();
}

// 좌석 상세창 닫기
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

// 후기 작성 화면 열기
writeReviewButton.addEventListener("click", () => {
  reviewForm.hidden = false;
  writeReviewButton.hidden = true;
  reviewText.focus();
});

// 별점 선택
ratingSelect.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-rating]");

  if (!button) return;

  selectedRating = Number(button.dataset.rating);

  ratingSelect.querySelectorAll("button").forEach((item) => {
    const value = Number(item.dataset.rating);
    item.classList.toggle("active", value <= selectedRating);
  });

  selectedRatingText.textContent =
    `${selectedRating}점 / 5점`;
});

// 후기 등록 및 데이터베이스 저장
reviewForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const text = reviewText.value.trim();

  if (selectedRating === 0) {
    alert("별점을 먼저 선택해 주세요.");
    return;
  }

  if (!text) {
    alert("시야 후기를 작성해 주세요.");
    return;
  }

  const submitButton = reviewForm.querySelector(
    'button[type="submit"]'
  );

  if (submitButton) {
    submitButton.disabled = true;
  }

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        seatId: selectedSeat,
        rating: selectedRating,
        text: text
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "후기 저장에 실패했습니다.");
    }

    // 서버에 저장된 후 다시 전체 후기 불러오기
    await loadReviews();

    resetReviewForm();

    alert("후기가 등록되었어요!");

  } catch (error) {
    console.error("후기 저장 오류:", error);
    alert("후기를 저장하지 못했어요. 잠시 후 다시 시도해 주세요.");
  } finally {
    if (submitButton) {
      submitButton.disabled = false;
    }
  }
});

// 좌석 생성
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

// 좌석 배치도 그리기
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
      x: 95,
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

// 상세창 닫기 버튼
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

// 좌석 배치도 생성 후 저장된 후기 불러오기
drawSeatMap();
loadReviews();
