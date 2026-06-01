# NOI AI Work Hub

NOI AI Work Hub คือเว็บตัวอย่างแบบ Static Web App สำหรับใช้เป็นศูนย์กลางงานของคุณหน่อย:

- Dashboard งานวันนี้
- Task Board
- Meeting Notes + Local AI Summary Demo
- Project Memory
- Decision Log
- NOI AI Brain แบบ demo จากข้อมูลใน localStorage
- Export JSON
- เตรียมตัวอย่าง Firebase Functions สำหรับต่อ OpenAI API ภายหลัง

> เวอร์ชันนี้อัปโหลดขึ้น GitHub Pages ได้ทันที โดยยังไม่ต้อง build และยังไม่ต้องใช้ API Key

---

## วิธีอัปโหลดขึ้น GitHub Pages

1. แตกไฟล์ ZIP นี้
2. สร้าง Repository ใหม่ใน GitHub เช่น `noi-ai-work-hub`
3. อัปโหลดไฟล์ทั้งหมดในโฟลเดอร์นี้ขึ้น GitHub
4. ไปที่ `Settings` → `Pages`
5. Source เลือก `Deploy from a branch`
6. Branch เลือก `main` และ folder เลือก `/root`
7. กด Save
8. รอ GitHub สร้างลิงก์ Pages

ไฟล์เปิดหลักคือ:

```text
index.html
```

---

## ข้อสำคัญเรื่อง OpenAI API Key

ห้ามใส่ OpenAI API Key ในไฟล์หน้าเว็บ เช่น `index.html` หรือ `assets/js/app.js`

เพราะ GitHub Pages เป็น static hosting ทุกคนสามารถเปิดดู source code ได้ ถ้าใส่ key ในหน้าเว็บ key จะรั่วทันที

แนวทางที่ถูกต้องคือ:

```text
NOI AI Work Hub บน GitHub Pages
  ↓ HTTPS request
Firebase Functions หรือ Backend Proxy
  ↓ เก็บ OPENAI_API_KEY เป็น Secret
OpenAI API
```

ผมใส่ตัวอย่างไว้ใน:

```text
api-proxy-example/firebase-functions/
```

ตัวอย่างนี้ยังไม่ถูกเปิดใช้งานใน GitHub Pages ต้อง deploy ผ่าน Firebase Functions แยกต่างหาก

---

## โครงสร้างไฟล์

```text
noi-ai-work-hub/
  index.html
  manifest.webmanifest
  .nojekyll
  assets/
    css/styles.css
    js/app.js
    img/noi-ai-icon.svg
  api-proxy-example/
    firebase-functions/
      index.js
      package.json
      README.md
```

---

## ฟีเจอร์ในเวอร์ชันนี้

### Dashboard

แสดง Urgent Tasks, Open Tasks, Active Projects, Decisions และ Today Focus

### Tasks

เพิ่ม/ค้นหา/กรอง/ปิดงาน/ลบงานได้ ข้อมูลเก็บใน localStorage ของ browser

### Meetings

ใส่ transcript แล้วกด Summarize with NOI AI ระบบจะทำ local summary demo และสร้าง draft tasks ได้

### Projects

แสดง Project Memory เริ่มต้น เช่น Breakfast Card, Elite Black Card, MOD Checklist, F&B P&L

### Decision Log

เก็บสิ่งที่ตัดสินใจแล้ว เพื่อใช้เป็น memory ของงาน

### AI Brain

ถามคำถาม demo ได้ เช่น:

- วันนี้ฉันควรทำอะไรก่อน?
- Breakfast Card ค้างอะไรบ้าง?
- งานค้างทั้งหมดมีอะไรบ้าง?
- Decision Log ล่าสุดมีอะไรบ้าง?

---

## หมายเหตุ

เวอร์ชันนี้เป็น GitHub Pages Ready Demo ยังไม่ใช่ OpenAI API จริง ถ้าจะต่อ AI จริงให้ใช้ backend proxy ตามตัวอย่างในโฟลเดอร์ `api-proxy-example` และห้ามฝัง API Key ใน frontend
