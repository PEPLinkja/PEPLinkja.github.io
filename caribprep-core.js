/* =========================================================
   Carib Prep — Shared Core Engine (caribprep-core.js)
   Handles: Country Detection, Progress Saving, & WhatsApp Quiz Share
   ========================================================= */

const CARIB_COUNTRIES = {
  jm: { flag: "🇯🇲", brand: "Carib Prep Jamaica", exam: "PEP", defaultGrade: "Grade 6" },
  tt: { flag: "🇹🇹", brand: "Carib Prep Trinidad & Tobago", exam: "SEA", defaultGrade: "Standard 5" },
  bb: { flag: "🇧🇧", brand: "Carib Prep Barbados", exam: "Common Entrance (BSSEE)", defaultGrade: "Class 4" },
  gd: { flag: "🇬🇩", brand: "Carib Prep Grenada", exam: "CPEA", defaultGrade: "Grade 6" },
  lc: { flag: "🇱🇨", brand: "Carib Prep Saint Lucia", exam: "CPEA", defaultGrade: "Grade 6" }
};

function getCaribCountry() {
  const urlC = new URLSearchParams(window.location.search).get("c");
  const savedC = localStorage.getItem("caribprep_country");
  const code = (urlC || savedC || "jm").toLowerCase();
  if (urlC) localStorage.setItem("caribprep_country", code);
  return code;
}

function getCaribProfile() {
  const code = getCaribCountry();
  return { code, ...(CARIB_COUNTRIES[code] || CARIB_COUNTRIES.jm) };
}

function getSavedStudentName() {
  return localStorage.getItem("caribprep_last_child")
      || localStorage.getItem("peplink_last_child")
      || localStorage.getItem("peplink_student_name")
      || "";
}

function saveStudentName(name) {
  const clean = (name || "").trim().replace(/\s+/g, " ");
  if (clean) {
    localStorage.setItem("caribprep_last_child", clean);
    localStorage.setItem("peplink_last_child", clean);
    localStorage.setItem("peplink_student_name", clean);
  }
  return clean;
}

/* Save a completed quiz so child-progress.html reads it automatically */
function saveQuizResult({ name, grade, subject, test, score, total, minutes }) {
  const profile = getCaribProfile();
  const studentName = saveStudentName(name || getSavedStudentName() || "Student");
  const studentGrade = grade || localStorage.getItem("peplink_last_grade") || profile.defaultGrade;
  const today = new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

  const entry = {
    name: studentName,
    country: profile.code,
    grade: studentGrade,
    subject: subject || "Mathematics",
    test: test || "Practice Quiz",
    score: Number(score) || 0,
    total: Number(total) || 0,
    minutes: Number(minutes) || 5,
    date: today
  };

  let list = [];
  try {
    list = JSON.parse(localStorage.getItem("peplink_progress") || "[]");
    if (!Array.isArray(list)) list = [];
  } catch (e) {
    list = [];
  }
  list.push(entry);
  localStorage.setItem("peplink_progress", JSON.stringify(list));

  return entry;
}

/* Share quiz score directly to WhatsApp */
function shareQuizOnWhatsApp({ name, grade, subject, test, score, total, phone }) {
  const profile = getCaribProfile();
  const studentName = (name || getSavedStudentName() || "Student").trim();
  const studentGrade = grade || localStorage.getItem("peplink_last_grade") || profile.defaultGrade;
  const pct = total ? Math.round((score / total) * 100) : score;

  const lines = [
    `${profile.flag} *${profile.brand} — ${profile.exam} Quiz Result*`,
    `👤 Student: *${studentName}* (${studentGrade})`,
    `📚 Subject: ${subject}`,
    `📝 Test: ${test}`,
    `🎯 Score: *${score}/${total} (${pct}%)*`,
    `✅ Great job practicing today!`
  ];

  const encoded = encodeURIComponent(lines.join("\n"));
  const targetPhone = (phone || "").replace(/\D/g, "");
  const waUrl = targetPhone
    ? `https://wa.me{targetPhone}?text=${encoded}`
    : `https://wa.me{encoded}`;

  window.open(waUrl, "_blank");
}
