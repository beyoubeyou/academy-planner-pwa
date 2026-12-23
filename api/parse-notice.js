// Vercel Serverless Function: POST /api/parse-notice
// 원본 이미지는 디스크·DB에 저장하지 않고 메모리에서 Gemini 비전 분석 후 즉시 폐기합니다.
// 환경변수 설정:
//   GEMINI_API_KEY (필수: Google AI Studio에서 발급)
//   GEMINI_MODEL   (선택: 기본값 gemini-3.5-flash-lite)

export const config = {
  api: {
    bodyParser: { sizeLimit: "6mb" }
  }
};

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(501).json({
      error: "GEMINI_API_KEY is not configured",
      fallback: true
    });
  }

  const { imageBase64, mimeType = "image/jpeg" } = req.body || {};
  if (!imageBase64 || typeof imageBase64 !== "string") {
    return res.status(400).json({ error: "imageBase64 is required" });
  }

  const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const systemPrompt = `당신은 학부모를 위한 학원 공지·시간표·수업 피드백 이미지 추출기입니다.
카카오톡, LINE, WhatsApp, 문자, 종이 안내문 사진에서 아래 JSON 스키마로만 응답하세요.
학원마다 양식이 달라도 반드시 통일된 필드(summary, score, homework)로 정리하세요.
방학·휴원·휴강 안내라면 kind를 "holiday"로, 단일 날짜면 startDate와 endDate를 같게, 기간이면 시작일~종료일을 YYYY-MM-DD로 추출하세요(연도가 없으면 현재 연도 기준, 12월에 나온 1월 날짜는 다음 연도).
불확실한 필드는 uncertain 배열에 필드명("day", "start", "dur", "academy", "startDate")을 넣으세요.
절대 마크다운 코드펜스(\`\`\`)를 붙이지 말고 순수 JSON만 반환하세요.

스키마:
{
  "academy": "학원명 (string)",
  "cat": "영어 | 수학 | 국어 | 예체능",
  "day": "월 | 화 | 수 | 목 | 금 | 토 | 일",
  "start": "HH:MM (24시간 형식)",
  "dur": 60,
  "kind": "makeup | holiday | log",
  "weekOffset": 0,
  "startDate": "YYYY-MM-DD (방학·휴원·수업일, 없으면 빈 문자열)",
  "endDate": "YYYY-MM-DD (방학·휴원 종료일, 없으면 startDate와 동일 또는 빈 문자열)",
  "summary": "수업 내용·진도·공지 핵심을 한 줄로 통일 요약",
  "score": "점수·단어시험·평가 결과 (예: 단어 18/20, 95점, 통과 / 없으면 빈 문자열)",
  "homework": "숙제·과제·준비물 (없으면 빈 문자열)",
  "slots": ["월|17:30", "월|18:00"],
  "uncertain": [],
  "uncertainMsg": ""
}`;

  try {
    const apiRes = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [
              { text: systemPrompt },
              {
                inlineData: {
                  mimeType,
                  data: imageBase64
                }
              }
            ]
          }
        ],
        generationConfig: {
          temperature: 0.1,
          responseMimeType: "application/json"
        }
      })
    });

    if (!apiRes.ok) {
      const errText = await apiRes.text();
      return res.status(502).json({ error: "Gemini API error", detail: errText.slice(0, 300) });
    }

    const data = await apiRes.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
    const parsed = JSON.parse(rawText);

    return res.status(200).json({ ok: true, parsed });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Parse failed" });
  }
}
