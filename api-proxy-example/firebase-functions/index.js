const { onRequest } = require("firebase-functions/v2/https");
const { defineSecret } = require("firebase-functions/params");
const OpenAI = require("openai");

const OPENAI_API_KEY = defineSecret("OPENAI_API_KEY");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

function sendJson(res, status, data) {
  Object.entries(corsHeaders).forEach(([key, value]) => res.set(key, value));
  res.status(status).json(data);
}

exports.noiAiSummarizeMeeting = onRequest({ secrets: [OPENAI_API_KEY], region: "asia-southeast1" }, async (req, res) => {
  if (req.method === "OPTIONS") return sendJson(res, 204, {});
  if (req.method !== "POST") return sendJson(res, 405, { error: "Method not allowed" });

  try {
    const { title = "Untitled Meeting", project = "General", transcript = "", context = {} } = req.body || {};
    if (!transcript.trim()) return sendJson(res, 400, { error: "Missing transcript" });

    const client = new OpenAI({ apiKey: OPENAI_API_KEY.value() });

    const response = await client.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0.2,
      messages: [
        {
          role: "system",
          content: [
            "คุณคือ NOI AI Work Assistant ผู้ช่วยงานส่วนตัวของคุณหน่อย",
            "หน้าที่คือสรุปประชุม แยก Decision, Action Items, Owner, Due Date, Risks และ Follow-up Message",
            "ตอบภาษาไทยแบบมืออาชีพ ใช้งานจริง กระชับ แต่ไม่ขาดรายละเอียด",
            "งานที่กระทบแขกหรือ operation ให้จัด priority สูง",
            "ห้ามสั่งลบ/ส่ง/แก้ข้อมูลสำคัญเอง ให้สร้างเป็น draft ก่อน"
          ].join("\n")
        },
        {
          role: "user",
          content: JSON.stringify({ title, project, transcript, context }, null, 2)
        }
      ]
    });

    const text = response.choices?.[0]?.message?.content || "";
    return sendJson(res, 200, { summary: text });
  } catch (error) {
    console.error(error);
    return sendJson(res, 500, { error: error.message || "OpenAI request failed" });
  }
});

exports.noiAiAskWorkHub = onRequest({ secrets: [OPENAI_API_KEY], region: "asia-southeast1" }, async (req, res) => {
  if (req.method === "OPTIONS") return sendJson(res, 204, {});
  if (req.method !== "POST") return sendJson(res, 405, { error: "Method not allowed" });

  try {
    const { question = "", context = {} } = req.body || {};
    if (!question.trim()) return sendJson(res, 400, { error: "Missing question" });

    const client = new OpenAI({ apiKey: OPENAI_API_KEY.value() });

    const response = await client.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0.3,
      messages: [
        {
          role: "system",
          content: [
            "คุณคือ NOI AI Work Assistant ผู้ช่วยงานส่วนตัวของคุณหน่อย",
            "ให้ตอบจาก context ของ Tasks, Projects, Meetings และ Decision Logs ก่อนเสมอ",
            "ถ้าข้อมูลไม่พอ ให้บอกว่าข้อมูลไม่พอ ห้ามเดาเกินจริง",
            "งาน Critical/overdue/กระทบแขก ต้องจัดลำดับก่อน",
            "ตอบภาษาไทยแบบใช้งานจริง"
          ].join("\n")
        },
        {
          role: "user",
          content: JSON.stringify({ question, context }, null, 2)
        }
      ]
    });

    const answer = response.choices?.[0]?.message?.content || "";
    return sendJson(res, 200, { answer });
  } catch (error) {
    console.error(error);
    return sendJson(res, 500, { error: error.message || "OpenAI request failed" });
  }
});
