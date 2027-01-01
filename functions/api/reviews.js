
function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8"
    }
  });
}

// 저장된 후기 불러오기
export async function onRequestGet({ env }) {
  try {
    const result = await env.DB.prepare(
      `SELECT id, seat_id, rating, review_text, created_at
       FROM reviews
       ORDER BY id ASC`
    ).all();

    return json({ reviews: result.results || [] });
  } catch (error) {
    return json({ error: "후기를 불러오지 못했습니다." }, 500);
  }
}

// 새 후기 저장하기
export async function onRequestPost({ request, env }) {
  try {
    const body = await request.json();

    const seatId = body.seatId;
    const rating = Number(body.rating);
    const reviewText = body.text;

    if (
      typeof seatId !== "string" ||
      !/^[A-I](0[1-9]|1[0-4])$/.test(seatId)
    ) {
      return json({ error: "올바르지 않은 좌석입니다." }, 400);
    }

    if (
      !Number.isInteger(rating) ||
      rating < 1 ||
      rating > 5
    ) {
      return json({ error: "별점을 확인해 주세요." }, 400);
    }

    if (
      typeof reviewText !== "string" ||
      !reviewText.trim() ||
      reviewText.length > 2000
    ) {
      return json({ error: "후기 내용을 확인해 주세요." }, 400);
    }

    await env.DB.prepare(
      `INSERT INTO reviews (seat_id, rating, review_text)
       VALUES (?, ?, ?)`
    )
      .bind(seatId, rating, reviewText.trim())
      .run();

    return json({ success: true });
  } catch (error) {
    return json({ error: "후기를 저장하지 못했습니다." }, 500);
  }
}

// Ripley deployment update
