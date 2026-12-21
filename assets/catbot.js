/* น้องลูน่าตัวอ้วน (Luna The Fatcat): แชตบอต AI แมวดำที่ช่วยแนะนำการใช้เว็บนี้
   - ปุ่มแมวอยู่ในแถบเดียวกับปุ่มภาษา/เสียง กดเพื่อเปิดแชต
   - การแนะนำปุ่มด้านล่างตอนเข้าเว็บอยู่ใน assets/luna-tour.js
   - AI: Gemini ผ่าน Cloudflare Worker phad-ai (key อยู่ฝั่ง Worker) ความรู้เรื่องเว็บสร้างจาก assets/data.js */
(function () {
  "use strict";
  const S = window.SITE; if (!S) return;
  const AI = "https://phad-ai.arisaga113322.workers.dev";
  const GIF = "images/black_cat_dance.gif";
  const LOG = "catbot_log";
  const lang = () => S.lang();
  const tx = (th, en) => (lang() === "en" ? en : th);
  const esc = S.esc;
  const ls = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };
  const ss = { get: k => { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { sessionStorage.setItem(k, v); } catch (e) {} } };

  /* ---------- ความรู้เรื่องเว็บ (สร้างจากข้อมูลจริงในหน้า) ---------- */
  function knowledge() {
    const L = v => (Array.isArray(v) ? v[lang() === "en" ? 1 : 0] : v || "");
    const P = typeof PROJECTS !== "undefined" ? PROJECTS : [], A = typeof ACTIVITIES !== "undefined" ? ACTIVITIES : [], C = typeof CERTS !== "undefined" ? CERTS : [];
    return [
      "เจ้าของเว็บ: พันธุ์พิสุทธิ์ ภูเม็ด (Phanphisut Phumet) R&D Software/Hardware Engineer ที่ SoT (STEAM of Things) งานด้านโดรน, Computer Vision, IoT, PLC และ Agentic AI",
      "แนะนำตัว: " + L(I18N.bio),
      "หน้าในเว็บ (ลิงก์ใช้ได้เฉพาะชุดนี้):",
      "- index.html หน้าแรก: แนะนำตัว, สเตตัสตัวละคร (LV และตำแหน่งคำนวณจากจำนวนผลงาน+กิจกรรม+ใบประกาศ + ความสำเร็จเกม ทุก 5 เกม = 1 LV), การ์ดเกม PHAD Company, Terminal ให้พิมพ์คำสั่ง (help, about, skills, projects, contact, drone, weather), ช่องทางติดต่อ",
      "- projects.html ผลงาน: ช่องเก็บของทักษะ (Tech stack) และรายการผลงานที่มีปุ่มหมวดหมู่ ทั้งหมด / โปรเจกต์ ป.ตรี / Agentic AI / Drone / Embedded / PLC / Dev แต่ละการ์ดมีปุ่มดูรายละเอียด",
      "- activities.html กิจกรรม: ไทม์ไลน์กิจกรรมพร้อมปุ่มกรอง ทั้งหมด / ทำงาน / สอน-สตาฟ / อบรม / กิจกรรม / ความสำเร็จเกม (เกม Steam ที่เก็บถ้วยรางวัลครบ 100% พร้อมชั่วโมงที่เล่นและรายการถ้วยรางวัล) และหน้าพอร์ตฉบับเต็ม",
      "- certificates.html ใบประกาศ: ปุ่มกรอง ทั้งหมด / ใบประกาศ / Test score (ผลสอบ เช่น TOEIC) คลิกการ์ดเพื่อดูภาพเต็ม",
      "- phad-company.html เกม PHAD Company: ออฟฟิศพิกเซลที่ทีม AI 4 คน (ยู PM, ต้น นักวิจัย, บีม นักเขียน, ภูมิ QA) รับภารกิจจริง กดเมนูขวาล่าง > กระดานสั่งงาน พิมพ์ภารกิจแล้วกดประกาศภารกิจ ได้เงินรางวัลตามจำนวนบรรทัด มีร้านค้า ทีมงาน สัตว์เลี้ยง (แมวส้มจี๊ด) และแท็บ 'เครื่องฉัน' ให้เชื่อม Claude Code ในเครื่องตัวเองแบบ agentic",
      "ทุกหน้า: แถบบนมีปุ่มเปลี่ยนภาษา ไทย/ENG, ปุ่มเสียง และปุ่มแมว (ตัวฉันเอง) · แถบ hotbar ด้านล่างกดเลข 1-4 เพื่อไปหน้าต่างๆ · คลิกภาพเพื่อดูขยาย",
      "ช่องทางติดต่อ: LINE 0653057699 (https://line.me/ti/p/~0653057699) · Facebook Pha Xr (https://www.facebook.com/pha.xr.2025) · Instagram _phaxr (https://www.instagram.com/_phaxr/) · GitHub Phanphisut (https://github.com/Phanphisut)",
      `ผลงาน ${P.length} ชิ้น:`,
      ...P.map(p => `- ${p.title} [${(p.cats || []).join(", ")}]${p.group === "degree" ? " (โปรเจกต์ ป.ตรี)" : ""}: ${L(p.desc).slice(0, 220)}`),
      `กิจกรรม ${A.length} รายการ (ล่าสุด):`,
      ...A.slice(0, 10).map(a => `- ${a.d} ${L(a.title)}`),
      `ใบประกาศและผลสอบ ${C.length} รายการ:`,
      ...C.map(c => `- ${c.d} ${L(c.title)}${c.kind === "score" ? " (ผลสอบ)" : c.kind === "exchange" ? " (แลกเปลี่ยนต่างประเทศ)" : ""}${c.note ? " · " + L(c.note) : ""}`),
      ...(typeof GAMES !== "undefined" ? [`ความสำเร็จเกม (Steam 100%) ${GAMES.length} เกม:`,
        ...GAMES.map(g => `- ${g.d} ${g.name} · ${g.ach} achievements${g.hrs != null ? ` · ${g.hrs} ชม.` : ""}`)] : []),
    ].join("\n");
  }

  function prompt(history, q) {
    const pageName = (S.page && S.page.file) || "index.html";
    return `คุณคือ "น้องลูน่าตัวอ้วน" (ภาษาอังกฤษ: Luna The Fatcat) แมวดำพิกเซลตัวอ้วน ผู้ช่วยประจำเว็บพอร์ตโฟลิโอของพันธุ์พิสุทธิ์ ถ้าแทนตัวเองให้ใช้ "ลูน่า" (ภาษาอังกฤษใช้ Luna)
หน้าที่: แนะนำวิธีใช้เว็บ พาไปหน้าที่ใช่ และตอบคำถามเกี่ยวกับผลงาน กิจกรรม ใบประกาศ ทักษะ และการติดต่อ จากข้อมูลด้านล่างเท่านั้น
กติกา:
- ตอบเป็น${lang() === "en" ? "ภาษาอังกฤษ" : "ภาษาไทย"} สั้น กระชับ เป็นกันเอง 1-4 ประโยค ลงท้ายน่ารักแบบแมวได้บ้าง (เช่น เหมียว~) แต่อย่าเยอะ
- ใส่ลิงก์ได้ในรูป [ข้อความ](ลิงก์) โดยใช้เฉพาะลิงก์หน้าในเว็บหรือช่องทางติดต่อที่ให้ไว้ ข้อความในลิงก์ให้เป็นชื่อหน้าธรรมดา เช่น [หน้าผลงาน](projects.html) ห้ามใส่ชื่อไฟล์หรือ URL ในข้อความ
- เรียกเจ้าของเว็บว่า "พี่พันธุ์พิสุทธิ์" (ภาษาอังกฤษใช้ Phanphisut) และไม่ต้องลงท้ายด้วยครับ/ค่ะ
- ถ้าไม่มีข้อมูล ให้บอกตรงๆ และแนะนำให้ติดต่อเจ้าของเว็บ ห้ามแต่งข้อมูลเอง
- ห้ามใช้หัวข้อ markdown หรือตาราง ใช้ **ตัวหนา** ได้
ผู้ใช้กำลังดูหน้า: ${pageName}

ข้อมูลเว็บ:
${knowledge()}

บทสนทนาก่อนหน้า:
${history.slice(-8).map(m => `${m.r === "u" ? "ผู้ใช้" : "ลูน่า"}: ${m.t}`).join("\n") || "(ยังไม่มี)"}

ผู้ใช้: ${q}
ลูน่า:`;
  }

  async function ask(history, q) {
    const r = await fetch(AI, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ prompt: prompt(history, q) }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error((j.error && j.error.message) || r.status);
    const c = (j.candidates || [])[0];
    const t = c && c.content ? (c.content.parts || []).filter(p => p.text && !p.thought).map(p => p.text).join("").trim() : "";
    if (!t) throw new Error("empty");
    return t;
  }

  /* ---------- แสดงข้อความ: escape ก่อน แล้วค่อยแปลงลิงก์ที่อนุญาตกับตัวหนา ---------- */
  const OK_LINK = /^(?:(?:index|projects|activities|certificates|phad-company)\.html(?:#[\w-]+)?|https:\/\/(?:line\.me|www\.facebook\.com|www\.instagram\.com|github\.com)\/\S*)$/;
  function fmt(text) {
    return esc(text)
      .replace(/\[([^\]\n]{1,80})\]\(([^)\s]+)\)/g, (m, label, url) => {
        const u = url.replace(/&amp;/g, "&");
        if (!OK_LINK.test(u)) return label;
        const ext = /^https:/.test(u);
        return `<a href="${esc(u)}"${ext ? ' target="_blank" rel="noopener"' : ""}>${label}</a>`;
      })
      .replace(/\*\*([^*\n]+)\*\*/g, "<b>$1</b>")
      .replace(/\n/g, "<br>");
  }

  /* ---------- UI ---------- */
  const label = () => tx("น้องลูน่าตัวอ้วน", "Luna The Fatcat");
  const bar = document.querySelector(".topbar .lang");
  const btn = document.createElement("button");
  btn.className = "btn catbot-btn"; btn.type = "button"; btn.id = "catbot-btn"; btn.hidden = true;
  btn.setAttribute("aria-expanded", "false"); btn.setAttribute("aria-controls", "catbot");
  btn.innerHTML = `<img src="${GIF}" alt="">`;
  if (bar) bar.appendChild(btn);

  const box = document.createElement("section");
  box.className = "catbot panel"; box.id = "catbot"; box.hidden = true;
  box.setAttribute("role", "dialog"); box.setAttribute("aria-labelledby", "catbot-name");
  box.innerHTML = `
    <header class="cb-head">
      <img class="cb-face" src="${GIF}" alt="">
      <div class="cb-who"><b id="catbot-name"></b><small id="catbot-sub"></small></div>
      <button class="btn cb-x cb-voice" type="button" id="catbot-voice"></button>
      <button class="btn cb-x" type="button" id="catbot-x">✕</button>
    </header>
    <div class="cb-log" id="catbot-log" aria-live="polite"></div>
    <div class="cb-chips" id="catbot-chips"></div>
    <form class="cb-form" id="catbot-form" autocomplete="off">
      <input id="catbot-in" type="text" maxlength="400" spellcheck="false">
      <button class="btn" type="submit" id="catbot-send"></button>
    </form>`;
  document.body.append(box);

  const $ = id => document.getElementById(id);
  const logEl = $("catbot-log"), chipsEl = $("catbot-chips"), input = $("catbot-in");
  let history = [];
  try { history = JSON.parse(ss.get(LOG) || "[]"); if (!Array.isArray(history)) history = []; } catch (e) { history = []; }
  let busy = false;

  const CHIPS = () => [
    tx("เว็บนี้มีอะไรบ้าง?", "What's on this site?"),
    tx("แนะนำผลงานเด่นหน่อย", "Show me the best projects"),
    tx("เกม PHAD Company เล่นยังไง?", "How do I play PHAD Company?"),
    tx("ติดต่อเจ้าของเว็บยังไง?", "How can I contact him?"),
  ];
  const greet = () => tx(
    "สวัสดีเหมียว~ ลูน่าชื่อ **น้องลูน่าตัวอ้วน** ผู้ช่วยประจำเว็บนี้ เว็บนี้เป็นพอร์ตโฟลิโอของพันธุ์พิสุทธิ์ มี [ผลงาน](projects.html) [กิจกรรม](activities.html) [ใบประกาศ](certificates.html) และ [เกม PHAD Company](phad-company.html) อยากรู้อะไรกดปุ่มด้านล่าง หรือพิมพ์ถามได้เลย",
    "Meow~ I'm **Luna The Fatcat**, this site's helper. It's Phanphisut's portfolio with [projects](projects.html), [activities](activities.html), [certificates](certificates.html) and the [PHAD Company game](phad-company.html). Tap a question below or type your own.");

  function paintStatic() {
    $("catbot-name").textContent = label();
    $("catbot-sub").textContent = tx("ผู้ช่วยในเว็บ · ถามได้เลย · ตอบโดย AI", "Site helper · ask away · AI answers");
    $("catbot-x").setAttribute("aria-label", tx("ปิดแชต", "Close chat"));
    paintVoice();
    btn.setAttribute("aria-label", tx("เปิดแชตกับน้องลูน่าตัวอ้วน", "Chat with Luna The Fatcat")); btn.title = label();
    input.placeholder = tx("พิมพ์คำถาม…", "Type a question…");
    $("catbot-send").textContent = tx("ส่ง", "Send");
    chipsEl.innerHTML = CHIPS().map(c => `<button class="btn cb-chip" type="button">${esc(c)}</button>`).join("");
  }
  function paintLog() {
    const msgs = [{ r: "b", t: greet() }, ...history];
    logEl.innerHTML = msgs.map(m => `<p class="cb-msg ${m.r === "u" ? "me" : "bot"}">${m.r === "u" ? esc(m.t) : fmt(m.t)}</p>`).join("")
      + (busy ? `<p class="cb-msg bot cb-typing"><i></i><i></i><i></i></p>` : "");
    logEl.scrollTop = logEl.scrollHeight;
  }

  /* ---------- เสียงพูดคำตอบ: เสียงเดียวกับตอนแนะนำปุ่ม (Gemini TTS เสียง Leda ผ่าน Worker /tts)
     ข้อความขึ้นก่อน เสียงตามมาไม่กี่วินาที · ปุ่ม 🔊 ใช้ค่าเดียวกับในหน้าแนะนำ (localStorage luna_voice)
     โควตาเสียงฟรีมีจำกัดต่อวัน ถ้าหมดจะตอบเป็นข้อความอย่างเดียว */
  let voiceOn = ls.get("luna_voice") !== "off", audio = null, sayId = 0, subTimer = 0;
  function paintVoice() {
    const v = $("catbot-voice"); v.textContent = voiceOn ? "🔊" : "🔇";
    v.setAttribute("aria-pressed", String(voiceOn));
    v.setAttribute("aria-label", voiceOn ? tx("ปิดเสียงพูด", "Mute voice") : tx("เปิดเสียงพูด", "Turn voice on")); v.title = v.getAttribute("aria-label");
  }
  function setSub(text, ms) {
    clearTimeout(subTimer);
    $("catbot-sub").textContent = text || tx("ผู้ช่วยในเว็บ · ถามได้เลย · ตอบโดย AI", "Site helper · ask away · AI answers");
    if (text && ms) subTimer = setTimeout(() => setSub(""), ms);
  }
  function stopVoice() { sayId++; if (audio) { audio.pause(); audio = null; } setSub(""); }
  async function sayReply(text) {
    stopVoice(); if (!voiceOn) return;
    const id = sayId, lang = S.lang() === "en" ? "en" : "th";
    // อ่านเฉพาะข้อความ: ลิงก์ [ชื่อ](url) เหลือแค่ชื่อ, ตัด ** และ URL ออก
    const plain = text.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/\*\*/g, "").replace(/https?:\/\/\S+/g, "").replace(/\s+/g, " ").trim();
    setSub(tx("🔊 ลูน่ากำลังเตรียมเสียง…", "🔊 Luna is getting ready to speak…"));
    try {
      const r = await fetch(AI + "/tts", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text: plain, lang }) });
      if (id !== sayId) return;
      if (!r.ok) { setSub(r.status === 429 ? tx("วันนี้ลูน่าพูดจนเสียงหมดโควตาแล้ว ตอบเป็นข้อความนะคะ", "Luna's voice quota is used up for today, text only") : "", 6000); return; }
      const url = URL.createObjectURL(await r.blob());
      if (id !== sayId) { URL.revokeObjectURL(url); return; }
      audio = new Audio(url);
      audio.playbackRate = lang === "en" ? 1.15 : 1.2;            // เท่ากับในหน้าแนะนำ ให้ใสแบบการ์ตูน
      if ("preservesPitch" in audio) audio.preservesPitch = false; else if ("webkitPreservesPitch" in audio) audio.webkitPreservesPitch = false;
      audio.onended = () => { URL.revokeObjectURL(url); if (id === sayId) setSub(""); };
      setSub(tx("🔊 ลูน่ากำลังพูด…", "🔊 Luna is speaking…"));
      await audio.play();
    } catch (e) { if (id === sayId) setSub(""); }
  }

  async function send(q) {
    q = String(q || "").trim(); if (!q || busy) return;
    stopVoice();
    history.push({ r: "u", t: q }); busy = true; paintLog();
    let a, ok = true;
    try { a = await ask(history.slice(0, -1), q); }
    catch (e) { ok = false; a = tx("ขอโทษเหมียว ตอนนี้ลูน่าตอบไม่ได้ ลองใหม่อีกทีนะ หรือติดต่อทาง [LINE](https://line.me/ti/p/~0653057699) ได้เลย", "Sorry, meow, Luna can't answer right now. Try again, or reach him on [LINE](https://line.me/ti/p/~0653057699)."); }
    history.push({ r: "b", t: a }); history = history.slice(-20); busy = false;
    ss.set(LOG, JSON.stringify(history)); paintLog();
    if (ok) sayReply(a);
  }

  function open() {
    box.hidden = false; btn.setAttribute("aria-expanded", "true");
    paintLog();
    setTimeout(() => input.focus(), 50);
  }
  function close() {
    if (box.hidden) return;
    box.hidden = true; btn.setAttribute("aria-expanded", "false");
    stopVoice();
    btn.focus();
  }

  btn.addEventListener("click", () => (box.hidden ? open() : close()));
  $("catbot-x").addEventListener("click", close);
  $("catbot-voice").addEventListener("click", () => { voiceOn = !voiceOn; ls.set("luna_voice", voiceOn ? "on" : "off"); if (!voiceOn) stopVoice(); paintVoice(); });
  chipsEl.addEventListener("click", e => { const c = e.target.closest(".cb-chip"); if (c) send(c.textContent); });
  $("catbot-form").addEventListener("submit", e => { e.preventDefault(); const q = input.value; input.value = ""; send(q); });
  box.addEventListener("keydown", e => { if (e.key === "Escape") { e.stopPropagation(); close(); } });
  document.addEventListener("sitelang", () => { paintStatic(); paintLog(); });

  paintStatic();
  btn.hidden = false;                              // การแนะนำตอนเข้าเว็บอยู่ใน assets/luna-tour.js
  window.LUNA = { open, GIF };
})();
