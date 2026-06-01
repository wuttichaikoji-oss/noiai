const STORAGE_KEY = "noi_ai_work_hub_v1";

const sampleState = {
  settings: { assistantName: "NOI AI", language: "Thai" },
  tasks: [
    {
      id: crypto.randomUUID(),
      title: "แก้ระบบ Check-in หา Daily ไม่เจอ",
      project: "Breakfast Card",
      dept: "FO",
      status: "In Progress",
      priority: "Critical",
      due: "Today",
      note: "Scan/Check-in หา Daily ไม่เจอ แต่ Manual เจอข้อมูล กระทบช่วงอาหารเช้าโดยตรง",
      createdAt: new Date().toISOString(),
    },
    {
      id: crypto.randomUUID(),
      title: "ทำ Firestore Cleanup + Archive Log",
      project: "Breakfast Card",
      dept: "IT",
      status: "New",
      priority: "High",
      due: "This week",
      note: "ลดอาการหน่วงจากข้อมูลเก่า เช่น Daily/Logs เก่าเกิน 14 วัน",
      createdAt: new Date().toISOString(),
    },
    {
      id: crypto.randomUUID(),
      title: "สรุป P&L F&B สำหรับ GM",
      project: "F&B P&L",
      dept: "FB",
      status: "Waiting",
      priority: "High",
      due: "Tomorrow",
      note: "เตรียม Executive Summary, revenue, cost, expense และ variance สำคัญ",
      createdAt: new Date().toISOString(),
    },
    {
      id: crypto.randomUUID(),
      title: "ตรวจปุ่ม Submit Checklist ที่หาย",
      project: "MOD Checklist",
      dept: "IT",
      status: "New",
      priority: "High",
      due: "Today",
      note: "ปุ่มส่ง checklist หาย ทำให้หน้างานส่งงานไม่ได้",
      createdAt: new Date().toISOString(),
    },
    {
      id: crypto.randomUUID(),
      title: "จัดตาราง Training F&B เดือน 5-6",
      project: "F&B Training",
      dept: "FB",
      status: "Done",
      priority: "Medium",
      due: "Done",
      note: "Training: พับผ้า, ไวน์, Food explanation, Food allergy, POS",
      createdAt: new Date().toISOString(),
    },
  ],
  projects: [
    { id: crypto.randomUUID(), name: "Breakfast Card", risk: "Critical", open: 4, description: "Scan/Manual search logic, RO payment alert, archive old logs, Daily upload visibility" },
    { id: crypto.randomUUID(), name: "Elite Black Card", risk: "High", open: 6, description: "Bulk resident import, default password, member login, stay days, QR member card" },
    { id: crypto.randomUUID(), name: "MOD Checklist", risk: "High", open: 3, description: "Submit button, closed jobs report, before/after photos, mobile layout" },
    { id: crypto.randomUUID(), name: "Laya Voucher", risk: "Medium", open: 2, description: "Guest QR pool, reusable voucher, print layout, Front Desk flow" },
    { id: crypto.randomUUID(), name: "Laya Order", risk: "Medium", open: 3, description: "QR order gateway, OCR order board, hostess/kitchen workflow" },
    { id: crypto.randomUUID(), name: "F&B P&L", risk: "High", open: 2, description: "Monthly analysis, GM summary, Phase 1/Phase 2 comparison" },
  ],
  decisions: [
    { id: crypto.randomUUID(), project: "Breakfast Card", decision: "FO ต้อง assign card ได้แม้ Daily ยังไม่มีห้อง เพราะใช้ตอน check-in ก่อนข้อมูล INH ลงระบบ", createdAt: new Date().toISOString() },
    { id: crypto.randomUUID(), project: "Elite Black Card", decision: "Default password ของ resident bulk import = เลขห้อง + 00 แล้วให้ลูกค้าเปลี่ยนเองหลัง login", createdAt: new Date().toISOString() },
    { id: crypto.randomUUID(), project: "Resident Stay Days", decision: "ระบบใช้ห้อง D เป็นหลัก ไม่ใช้ G เพราะข้อมูล member ในระบบ canonical เป็น D room", createdAt: new Date().toISOString() },
    { id: crypto.randomUUID(), project: "NOI AI", decision: "AI ต้อง draft ก่อน งานสำคัญต้องให้คน approve ห้ามลบ/ส่ง/แก้ข้อมูลสำคัญเองใน v1", createdAt: new Date().toISOString() },
  ],
  meetings: [],
};

let state = loadState();
let lastMeetingDraftTasks = [];

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : structuredClone(sampleState);
  } catch (err) {
    console.warn("Cannot load state", err);
    return structuredClone(sampleState);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function $(id) { return document.getElementById(id); }
function qsa(selector) { return [...document.querySelectorAll(selector)]; }

function todayLabel() {
  return new Intl.DateTimeFormat("th-TH", { dateStyle: "full" }).format(new Date());
}

function priorityRank(priority) {
  return { Critical: 0, High: 1, Medium: 2, Low: 3 }[priority] ?? 4;
}

function priorityPill(priority) { return `<span class="pill ${priority}">${priority}</span>`; }
function statusClass(status) { return status.replaceAll(" ", ""); }
function statusPill(status) { return `<span class="pill ${statusClass(status)}">${status}</span>`; }
function escapeHtml(str = "") {
  return String(str).replace(/[&<>'"]/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", "'":"&#39;", '"':"&quot;" }[c]));
}

function setPage(page) {
  qsa(".nav-item").forEach(btn => btn.classList.toggle("active", btn.dataset.page === page));
  qsa(".page").forEach(el => el.classList.toggle("active", el.id === `page-${page}`));
  const titles = {
    dashboard: "Good morning, Noi",
    tasks: "Tasks",
    meetings: "Meetings",
    projects: "Projects",
    decisions: "Decision Log",
    ai: "NOI AI Brain",
    settings: "Settings",
  };
  $("pageTitle").textContent = titles[page] || "NOI AI Work Hub";
  $("sidebar").classList.remove("open");
  renderAll();
}

function renderDashboard() {
  const openTasks = state.tasks.filter(t => t.status !== "Done");
  const urgent = openTasks.filter(t => ["Critical", "High"].includes(t.priority));
  $("metricUrgent").textContent = urgent.length;
  $("metricOpen").textContent = openTasks.length;
  $("metricProjects").textContent = state.projects.length;
  $("metricDecisions").textContent = state.decisions.length;

  const focus = [...openTasks].sort((a,b) => priorityRank(a.priority) - priorityRank(b.priority)).slice(0,3);
  $("todayFocusList").innerHTML = focus.map((task, i) => `
    <div class="focus-item">
      <div class="focus-item-top">
        <div>
          <div class="priority-no">#${i + 1} Priority</div>
          <div class="item-title">${escapeHtml(task.title)}</div>
          <p class="item-note">${escapeHtml(task.note || "")}</p>
        </div>
        <div class="task-meta">${priorityPill(task.priority)}<span class="pill">${escapeHtml(task.project || "General")}</span></div>
      </div>
    </div>
  `).join("") || `<div class="list-item muted">ยังไม่มีงานค้าง</div>`;

  $("dashboardSuggestion").textContent = generateDailySuggestion();
}

function generateDailySuggestion() {
  const open = state.tasks.filter(t => t.status !== "Done").sort((a,b) => priorityRank(a.priority) - priorityRank(b.priority));
  if (!open.length) return "วันนี้ไม่มีงานค้างสำคัญในระบบ สามารถใช้เวลาตรวจโปรเจกต์และสรุป Decision Log ให้เรียบร้อย";
  const first = open[0];
  const second = open[1];
  let text = `วันนี้ควรเริ่มจาก “${first.title}” ก่อน เพราะเป็นงาน ${first.priority} ในโปรเจกต์ ${first.project || "General"}`;
  if (first.note) text += ` (${first.note})`;
  if (second) text += ` หลังจากนั้นค่อยต่อด้วย “${second.title}” เพื่อให้ flow งานไม่ค้างต่อเนื่อง`;
  return text;
}

function renderTasks() {
  const search = ($("taskSearch")?.value || "").toLowerCase();
  const filter = $("taskFilter")?.value || "all";
  const tasks = state.tasks.filter(t => {
    const matchSearch = [t.title,t.project,t.dept,t.note].join(" ").toLowerCase().includes(search);
    const matchFilter = filter === "all" || t.status === filter;
    return matchSearch && matchFilter;
  }).sort((a,b) => priorityRank(a.priority) - priorityRank(b.priority));

  $("taskList").innerHTML = tasks.map(task => `
    <article class="task-card">
      <h3>${escapeHtml(task.title)}</h3>
      <p class="item-note">${escapeHtml(task.note || "")}</p>
      <div class="task-meta">
        ${priorityPill(task.priority)}
        ${statusPill(task.status)}
        <span class="pill">${escapeHtml(task.project || "General")}</span>
        <span class="pill">${escapeHtml(task.dept || "-")}</span>
      </div>
      <div class="task-footer">
        <span>Due: ${escapeHtml(task.due || "No due")}</span>
        <div class="button-row">
          <button class="btn small ghost" onclick="markTaskDone('${task.id}')">Done</button>
          <button class="btn small" onclick="askAboutTask('${task.id}')">Ask AI</button>
          <button class="btn small danger" onclick="deleteTask('${task.id}')">Delete</button>
        </div>
      </div>
    </article>
  `).join("") || `<div class="card muted">ไม่พบงาน</div>`;
}

function renderProjects() {
  $("projectList").innerHTML = state.projects.map(p => `
    <article class="project-card">
      <div class="project-top">
        <div>
          <h3>${escapeHtml(p.name)}</h3>
          <p class="item-note">${escapeHtml(p.description)}</p>
        </div>
        ${priorityPill(p.risk || "Medium")}
      </div>
      <div class="task-footer">
        <span>Open issues: ${p.open ?? 0}</span>
        <button class="btn small" onclick="askAboutProject('${p.id}')">Ask AI</button>
      </div>
    </article>
  `).join("") || `<div class="card muted">ยังไม่มี Project</div>`;
}

function renderDecisions() {
  $("decisionList").innerHTML = state.decisions.map(d => `
    <article class="card list-item">
      <div class="task-meta"><span class="pill">${escapeHtml(d.project)}</span><span class="pill">${new Date(d.createdAt).toLocaleDateString("th-TH")}</span></div>
      <p style="margin:10px 0 0;line-height:1.7">${escapeHtml(d.decision)}</p>
    </article>
  `).join("") || `<div class="card muted">ยังไม่มี Decision Log</div>`;
}

function renderMeetings() {
  $("savedMeetings").innerHTML = state.meetings.map(m => `
    <div class="list-item">
      <div class="task-meta"><span class="pill">${escapeHtml(m.project)}</span><span class="pill">${new Date(m.createdAt).toLocaleString("th-TH")}</span></div>
      <div class="item-title">${escapeHtml(m.title)}</div>
      <p class="item-note">${escapeHtml((m.summary || "").slice(0,220))}${m.summary?.length > 220 ? "..." : ""}</p>
    </div>
  `).join("") || `<div class="muted">ยังไม่มี Meeting ที่บันทึก</div>`;
}

function renderContextStats() {
  const urgent = state.tasks.filter(t => t.status !== "Done" && ["Critical","High"].includes(t.priority)).length;
  $("contextStats").innerHTML = `
    <div>Tasks: ${state.tasks.length} รายการ</div>
    <div>Urgent open tasks: ${urgent} รายการ</div>
    <div>Projects: ${state.projects.length} โปรเจกต์</div>
    <div>Decision Logs: ${state.decisions.length} รายการ</div>
    <div>Saved Meetings: ${state.meetings.length} รายการ</div>
  `;
}

function renderSettings() {
  $("assistantName").value = state.settings.assistantName || "NOI AI";
  $("language").value = state.settings.language || "Thai";
}

function renderAll() {
  $("todayText").textContent = todayLabel();
  renderDashboard();
  renderTasks();
  renderProjects();
  renderDecisions();
  renderMeetings();
  renderContextStats();
  renderSettings();
}

function summarizeMeeting() {
  const title = $("meetingTitle").value.trim();
  const project = $("meetingProject").value.trim();
  const transcript = $("meetingTranscript").value.trim();
  if (!transcript) return alert("กรุณาใส่ transcript ก่อน");

  const lower = transcript.toLowerCase();
  const actionItems = [];
  const decisions = [];
  const risks = [];

  if (lower.includes("scan") || lower.includes("check-in") || lower.includes("เชคอิน")) {
    actionItems.push("ตรวจ logic Scan/Check-in ให้ค้นข้อมูล Daily ได้เหมือน Manual");
    risks.push("กระทบ operation ช่วงอาหารเช้าและทำให้ FO ต้องแก้ด้วยมือ");
  }
  if (lower.includes("manual")) {
    decisions.push("Scan/Check-in ควรใช้แหล่งข้อมูลหรือ normalization เดียวกับ Manual search");
  }
  if (lower.includes("ro")) {
    actionItems.push("เพิ่ม RO payment alert ให้เด้งใส่จำนวนเงินเมื่อห้องเป็น Room Only");
  }
  if (lower.includes("หน่วง") || lower.includes("cleanup") || lower.includes("ล้าง") || lower.includes("archive")) {
    actionItems.push("ทำ Firestore Cleanup + Archive Log เก่าเกิน 14 วันเพื่อลดโหลดหน้าใช้งาน");
    decisions.push("Log/Daily เก่าไม่ควรโหลดในหน้าทำงานปกติ");
  }
  if (lower.includes("ไม่เจอห้อง")) {
    actionItems.push("เพิ่มข้อความแจ้งชัดเจน: ไม่เจอห้องในระบบ กรุณาตรวจสอบ");
  }
  if (!actionItems.length) actionItems.push("สรุปประเด็นจากประชุมและสร้าง task ที่ต้อง follow-up");
  if (!decisions.length) decisions.push("บันทึกประเด็นที่ตกลงไว้ใน Decision Log เพื่อใช้เป็น memory ของระบบ");
  if (!risks.length) risks.push("ถ้าไม่มี owner/due date ชัดเจน งานอาจค้างและตามต่อยาก");

  lastMeetingDraftTasks = actionItems.map(item => ({
    id: crypto.randomUUID(),
    title: item,
    project: project || "General",
    dept: project.toLowerCase().includes("breakfast") ? "FO/IT" : "General",
    status: "New",
    priority: item.includes("Scan") || item.includes("RO") ? "High" : "Medium",
    due: "This week",
    note: `สร้างจากประชุม: ${title}`,
    createdAt: new Date().toISOString(),
  }));

  const summary = [
    `Summary:\nประชุม “${title || "Untitled"}” ของโปรเจกต์ ${project || "General"} มีประเด็นหลักเกี่ยวกับการแก้ปัญหาหน้างาน การลดความหน่วง และการแปลงเรื่องที่คุยเป็น action items ที่ตามต่อได้`,
    `\nDecisions:\n- ${decisions.join("\n- ")}`,
    `\nAction Items:\n- ${actionItems.join("\n- ")}`,
    `\nRisks:\n- ${risks.join("\n- ")}`,
    `\nFollow-up Message:\nทีมที่เกี่ยวข้องรบกวนตรวจสอบและอัปเดตสถานะตาม Action Items ด้านบน โดยเฉพาะงานที่กระทบ operation และแขกโดยตรง หากดำเนินการเสร็จแล้วรบกวนแจ้งผลพร้อมรายละเอียดเพื่อปิดงานในระบบ NOI AI Work Hub ครับ`,
  ].join("\n");

  $("meetingSummary").textContent = summary;
}

function saveMeeting() {
  const summary = $("meetingSummary").textContent;
  const meeting = {
    id: crypto.randomUUID(),
    title: $("meetingTitle").value.trim() || "Untitled Meeting",
    project: $("meetingProject").value.trim() || "General",
    transcript: $("meetingTranscript").value.trim(),
    summary: summary === "ยังไม่มี Summary" ? "" : summary,
    createdAt: new Date().toISOString(),
  };
  state.meetings.unshift(meeting);
  saveState();
  renderAll();
  alert("บันทึก Meeting แล้ว");
}

function createTasksFromMeeting() {
  if (!lastMeetingDraftTasks.length) return alert("กรุณากด Summarize Meeting ก่อน");
  state.tasks.unshift(...lastMeetingDraftTasks);
  saveState();
  renderAll();
  alert(`สร้าง ${lastMeetingDraftTasks.length} tasks จาก Meeting แล้ว`);
  lastMeetingDraftTasks = [];
}

function answerQuestion(question) {
  const q = question.toLowerCase();
  const open = state.tasks.filter(t => t.status !== "Done").sort((a,b) => priorityRank(a.priority) - priorityRank(b.priority));
  const critical = open.filter(t => t.priority === "Critical");
  const high = open.filter(t => t.priority === "High");
  const projectNames = state.projects.map(p => p.name.toLowerCase());

  if (q.includes("วันนี้") || q.includes("ทำอะไรก่อน") || q.includes("priority")) {
    const top = open.slice(0,3);
    return `วันนี้ควรจัดลำดับแบบนี้:\n\n${top.map((t,i)=>`${i+1}. ${t.title}\n   เหตุผล: ${t.priority} / Project: ${t.project} / ${t.note || "ไม่มี note"}`).join("\n\n")}\n\nข้อแนะนำ: เริ่มจากงานที่กระทบแขกหรือ operation ก่อน แล้วค่อยตามงานระบบ/เอกสารที่ไม่ block หน้างาน`;
  }
  const matchedProject = projectNames.find(name => q.includes(name.toLowerCase()));
  if (matchedProject) {
    const project = state.projects.find(p => p.name.toLowerCase() === matchedProject);
    const related = state.tasks.filter(t => (t.project || "").toLowerCase().includes(matchedProject) && t.status !== "Done");
    return `Project: ${project.name}\nRisk: ${project.risk}\nOpen issues: ${project.open}\n\nContext:\n${project.description}\n\nงานที่ค้าง:\n${related.map((t,i)=>`${i+1}. ${t.title} (${t.priority}, ${t.status})`).join("\n") || "ยังไม่มี task ค้างในระบบ"}`;
  }
  if (q.includes("decision") || q.includes("ตัดสินใจ")) {
    return `Decision Log ล่าสุด:\n\n${state.decisions.slice(0,5).map((d,i)=>`${i+1}. [${d.project}] ${d.decision}`).join("\n")}`;
  }
  if (q.includes("งานค้าง") || q.includes("ค้าง")) {
    return `งานค้างทั้งหมด ${open.length} รายการ\nCritical: ${critical.length}\nHigh: ${high.length}\n\n${open.map((t,i)=>`${i+1}. ${t.title} - ${t.priority} / ${t.status}`).join("\n")}`;
  }
  return `จากข้อมูลใน NOI AI Work Hub ตอนนี้มีงานทั้งหมด ${state.tasks.length} รายการ, งานค้าง ${open.length} รายการ, โปรเจกต์ ${state.projects.length} โปรเจกต์ และ Decision Log ${state.decisions.length} รายการ\n\nคำถามนี้ยังไม่มี rule เฉพาะใน demo AI แต่ถ้าต่อ OpenAI API จริง ระบบจะส่ง context เหล่านี้ให้โมเดลวิเคราะห์และตอบได้ลึกกว่านี้`;
}

function askAi() {
  const question = $("aiQuestion").value.trim();
  if (!question) return;
  $("aiAnswer").textContent = answerQuestion(question);
}

window.markTaskDone = function(id) {
  const task = state.tasks.find(t => t.id === id);
  if (!task) return;
  task.status = "Done";
  task.due = "Done";
  task.completedAt = new Date().toISOString();
  saveState(); renderAll();
};

window.deleteTask = function(id) {
  if (!confirm("ลบ task นี้?")) return;
  state.tasks = state.tasks.filter(t => t.id !== id);
  saveState(); renderAll();
};

window.askAboutTask = function(id) {
  const task = state.tasks.find(t => t.id === id);
  setPage("ai");
  $("aiQuestion").value = `ช่วยวิเคราะห์งานนี้ให้หน่อย: ${task.title}`;
  $("aiAnswer").textContent = `Task: ${task.title}\nPriority: ${task.priority}\nStatus: ${task.status}\nProject: ${task.project}\n\nคำแนะนำ: ${task.priority === "Critical" ? "ควรทำก่อนงานอื่น เพราะเป็น Critical และอาจกระทบ operation" : "ควรกำหนด owner/due date ให้ชัด แล้วตามสถานะจนปิดงาน"}\n\nNote: ${task.note || "-"}`;
};

window.askAboutProject = function(id) {
  const project = state.projects.find(p => p.id === id);
  setPage("ai");
  $("aiQuestion").value = `${project.name} ค้างอะไรบ้าง?`;
  $("aiAnswer").textContent = answerQuestion(project.name);
};

function addTaskFromDialog(event) {
  event.preventDefault();
  const title = $("newTaskTitle").value.trim();
  if (!title) return;
  state.tasks.unshift({
    id: crypto.randomUUID(),
    title,
    project: $("newTaskProject").value.trim() || "General",
    dept: $("newTaskDept").value.trim() || "-",
    status: $("newTaskStatus").value,
    priority: $("newTaskPriority").value,
    due: "No due",
    note: $("newTaskNote").value.trim(),
    createdAt: new Date().toISOString(),
  });
  saveState();
  $("taskDialog").close();
  $("taskForm").reset();
  renderAll();
}

function exportJson() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `noi-ai-work-hub-export-${new Date().toISOString().slice(0,10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

function bindEvents() {
  qsa(".nav-item").forEach(btn => btn.addEventListener("click", () => setPage(btn.dataset.page)));
  $("mobileMenu").addEventListener("click", () => $("sidebar").classList.toggle("open"));
  $("quickAddBtn").addEventListener("click", () => $("taskDialog").showModal());
  $("saveTaskBtn").addEventListener("click", addTaskFromDialog);
  $("taskForm").addEventListener("submit", addTaskFromDialog);
  $("taskSearch").addEventListener("input", renderTasks);
  $("taskFilter").addEventListener("change", renderTasks);
  $("summarizeMeetingBtn").addEventListener("click", summarizeMeeting);
  $("saveMeetingBtn").addEventListener("click", saveMeeting);
  $("createTasksFromMeetingBtn").addEventListener("click", createTasksFromMeeting);
  $("regenBriefBtn").addEventListener("click", () => { $("dashboardSuggestion").textContent = generateDailySuggestion(); });
  $("askAiBtn").addEventListener("click", askAi);
  $("sampleQuestionBtn").addEventListener("click", () => {
    const samples = ["วันนี้ฉันควรทำอะไรก่อน?", "Breakfast Card ค้างอะไรบ้าง?", "งานค้างทั้งหมดมีอะไรบ้าง?", "Decision Log ล่าสุดมีอะไรบ้าง?"];
    $("aiQuestion").value = samples[Math.floor(Math.random() * samples.length)];
  });
  $("addDecisionBtn").addEventListener("click", () => {
    const decision = $("decisionText").value.trim();
    if (!decision) return alert("กรุณาใส่ Decision");
    state.decisions.unshift({ id: crypto.randomUUID(), project: $("decisionProject").value.trim() || "General", decision, createdAt: new Date().toISOString() });
    saveState(); renderAll();
  });
  $("addProjectBtn").addEventListener("click", () => {
    const name = prompt("Project name");
    if (!name) return;
    state.projects.unshift({ id: crypto.randomUUID(), name, risk: "Medium", open: 0, description: "New project" });
    saveState(); renderAll();
  });
  $("seedProjectsBtn").addEventListener("click", () => {
    state.projects = structuredClone(sampleState.projects);
    saveState(); renderAll();
  });
  $("saveSettingsBtn").addEventListener("click", () => {
    state.settings.assistantName = $("assistantName").value.trim() || "NOI AI";
    state.settings.language = $("language").value;
    saveState(); alert("บันทึก Settings แล้ว");
  });
  $("resetDataBtn").addEventListener("click", () => {
    if (!confirm("Reset demo data ทั้งหมด?")) return;
    state = structuredClone(sampleState);
    saveState(); renderAll();
  });
  $("exportBtn").addEventListener("click", exportJson);
}

bindEvents();
renderAll();
