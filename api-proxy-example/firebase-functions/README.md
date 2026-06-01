# Firebase Functions Example for NOI AI Work Hub

โฟลเดอร์นี้เป็นตัวอย่าง backend proxy สำหรับเรียก OpenAI API อย่างปลอดภัย

## ทำไมต้องมี backend proxy

GitHub Pages เป็น static hosting จึงห้ามใส่ OpenAI API Key ใน frontend เด็ดขาด

ให้ deploy Firebase Functions แล้วเก็บ key เป็น Secret แทน

## ตัวอย่างการตั้งค่า Secret

```bash
firebase functions:secrets:set OPENAI_API_KEY
```

จากนั้น deploy:

```bash
firebase deploy --only functions
```

## Endpoint ตัวอย่าง

- `noiAiSummarizeMeeting`
- `noiAiAskWorkHub`

หลัง deploy แล้ว ค่อยนำ URL ของ functions ไปเชื่อมใน frontend
