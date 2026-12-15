// Universal PEPLink JA Progress & WhatsApp Fixer
(function () {
  // 1. Auto-save score whenever a result banner or popup appears
  window.peplinkSaveResult = function (grade, subject, testName, score, total, weakList) {
    let name = localStorage.getItem('peplink_student_name') || localStorage.getItem('peplink_last_child') || '';
    if (!name) {
      name = prompt('Enter student full name for Progress Report:') || 'Student';
      localStorage.setItem('peplink_student_name', name);
      localStorage.setItem('peplink_last_child', name);
    }
    const all = JSON.parse(localStorage.getItem('peplink_progress') || '[]');
    all.push({
      name: name.toLowerCase(),
      displayName: name,
      grade: grade || 'PEP',
      subject: subject || document.title,
      test: testName || document.title,
      score: Number(score),
      total: Number(total),
      weak: weakList || [],
      date: new Date().toLocaleDateString()
    });
    localStorage.setItem('peplink_progress', JSON.stringify(all));
  };

  // 2. Standardize WhatsApp sender across all pages
  window.peplinkSendWA = function (rawNumber, role, testName, score, total) {
    let n = String(rawNumber || '').replace(/\D/g, '');
    if (!n) {
      alert('Please enter ' + (role || 'Parent') + "'s WhatsApp number first (e.g. 876...)");
      return;
    }
    if (n.length === 10 && n.startsWith('876')) n = '1' + n;
    const student = localStorage.getItem('peplink_student_name') || 'Student';
    const msg = `Hello ${role || 'Parent'}! PEPLink JA Result for ${student}\n${testName}: ${score} / ${total}`;
    window.open('https://wa.me' + n + '?text=' + encodeURIComponent(msg), '_blank');
  };
})();
