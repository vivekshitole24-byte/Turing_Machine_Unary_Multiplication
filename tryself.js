// ---- Try Yourself Quiz ----
const quizBank = {
  easy: {
    label: '1 × 1', tape: '1*1=',
    finalTape: ['B','B','B','B','1','B','B'], finalHead: 4,
    qs: [
      { step:1,  tapeBefore:['1','*','1','=','B','B'], head:0, state:'q0',   reads:'1', ans:'X', explain:'State q0 marks the first unprocessed 1 in the first number with X, then moves right.' },
      { step:3,  tapeBefore:['X','*','1','=','B','B'], head:2, state:'q1_n', reads:'1', ans:'Y', explain:'State q1_n marks each 1 in the second number with Y to track which digits have been copied.' },
      { step:5,  tapeBefore:['X','*','Y','=','B','B'], head:4, state:'q2',   reads:'B', ans:'1', explain:'State q2 reached the first blank — it writes result digit 1 and moves left to q3.' },
    ]
  },
  medium: {
    label: '1 × 2', tape: '1*11=',
    finalTape: ['B','B','B','B','B','1','1','B','B'], finalHead: 5,
    qs: [
      { step:1,  tapeBefore:['1','*','1','1','=','B','B'], head:0, state:'q0',   reads:'1', ans:'X', explain:'q0 marks the single 1 in the first number with X.' },
      { step:3,  tapeBefore:['X','*','1','1','=','B','B'], head:2, state:'q1_n', reads:'1', ans:'Y', explain:'q1_n marks the first 1 of the second number (2) with Y.' },
      { step:6,  tapeBefore:['X','*','Y','1','=','B','B'], head:5, state:'q2',   reads:'B', ans:'1', explain:'q2 writes the 1st result digit — one copy of the second number is done.' },
      { step:10, tapeBefore:['X','*','Y','1','=','1','B'], head:3, state:'q1_n', reads:'1', ans:'Y', explain:'Second inner loop: q1_n marks the next unprocessed 1 in the second number.' },
      { step:13, tapeBefore:['X','*','Y','Y','=','1','B'], head:6, state:'q2',   reads:'B', ans:'1', explain:'q2 writes the 2nd result digit — 1×2 = 2 ones total on the tape.' },
    ]
  },
  hard: {
    label: '2 × 2', tape: '11*11=',
    finalTape: ['B','B','B','B','B','B','1','1','1','1','B','B'], finalHead: 6,
    qs: [
      { step:1,  tapeBefore:['1','1','*','1','1','=','B','B'], head:0, state:'q0',   reads:'1', ans:'X', explain:'q0 marks the first 1 of the first number (2) with X.' },
      { step:4,  tapeBefore:['X','1','*','1','1','=','B','B'], head:3, state:'q1_n', reads:'1', ans:'Y', explain:'q1_n marks the first 1 of the second number (2) with Y.' },
      { step:7,  tapeBefore:['X','1','*','Y','1','=','B','B'], head:6, state:'q2',   reads:'B', ans:'1', explain:'q2 writes the 1st result digit for the first outer-loop iteration.' },
      { step:11, tapeBefore:['X','1','*','Y','1','=','1','B'], head:4, state:'q1_n', reads:'1', ans:'Y', explain:'Second inner loop pass: q1_n marks the second 1 of the second number.' },
      { step:14, tapeBefore:['X','1','*','Y','Y','=','1','B'], head:7, state:'q2',   reads:'B', ans:'1', explain:'q2 writes the 2nd result digit — first outer iteration done (1st 1 × 2 = 2 ones).' },
    ]
  }
};

let currentLevel = 'easy';
let currentQIndex = 0;
let score = 0;
let answered = false;
const SYMS = ['X','Y','1','B','*','='];

function loadLevel(level) {
  currentLevel = level;
  currentQIndex = 0;
  score = 0;
  answered = false;
  const info = quizBank[level];
  document.getElementById('scoreLvl').textContent = info.label;
  document.getElementById('scoreVal').textContent = '0';
  document.getElementById('scoreQ').textContent = '1 / ' + info.qs.length;
  document.querySelectorAll('.level-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('btn-' + level).classList.add('active');
  renderQuestion();
}

function tapeHTML(cells, head) {
  let h = '<div style="display:flex;gap:5px;justify-content:center;flex-wrap:wrap;margin:1rem 0 0.5rem;">';
  cells.forEach((c, i) => {
    const isHead = i === head;
    const disp = c === 'B' ? '□' : c;
    const bg   = isHead ? '#ede9fe' : (c==='X'||c==='Y') ? '#fef3c7' : c==='1' ? '#f0fdf4' : '#f9fafb';
    const bord = isHead ? '#4f46e5' : (c==='X'||c==='Y') ? '#f59e0b' : c==='1' ? '#6ee7b7' : '#e0e7ff';
    const col  = isHead ? '#4f46e5' : (c==='X'||c==='Y') ? '#92400e' : '#374151';
    const shadow = isHead ? 'box-shadow:0 0 0 3px #c4b5fd;' : '';
    h += `<div style="display:flex;flex-direction:column;align-items:center;gap:3px;">
      <div style="font-size:0.6rem;font-weight:800;color:${isHead?'#4f46e5':'transparent'};width:42px;text-align:center;">▼ HEAD</div>
      <div style="width:42px;height:42px;border:2px solid ${bord};border-radius:8px;display:flex;align-items:center;justify-content:center;font-family:'Space Mono',monospace;font-size:1rem;font-weight:800;background:${bg};color:${col};${shadow}">${disp}</div>
      <div style="font-size:0.6rem;color:#9ca3af;font-weight:700;">${i}</div>
    </div>`;
  });
  return h + '</div>';
}

function renderQuestion() {
  const info = quizBank[currentLevel];
  const q = info.qs[currentQIndex];
  const total = info.qs.length;
  answered = false;
  document.getElementById('scoreQ').textContent = (currentQIndex + 1) + ' / ' + total;

  let html = `<div class="quiz-card" id="activeQCard">`;
  html += `<div class="q-number">Step ${q.step} &mdash; Question ${currentQIndex + 1} of ${total}</div>`;
  html += `<div style="background:#f5f3ff;border:1.5px solid #c4b5fd;border-radius:10px;padding:0.8rem 1rem;margin-bottom:1rem;display:flex;gap:1.2rem;flex-wrap:wrap;align-items:center;">
    <span style="font-size:0.8rem;font-weight:800;color:#6b7280;">EXAMPLE</span>
    <span style="font-family:'Space Mono',monospace;font-size:1rem;font-weight:800;color:#4f46e5;">${info.tape}</span>
    <span style="font-size:0.8rem;font-weight:800;color:#6b7280;">STATE</span>
    <span style="font-family:'Space Mono',monospace;font-size:1rem;font-weight:800;color:#ec4899;">${q.state}</span>
    <span style="font-size:0.8rem;font-weight:800;color:#6b7280;">HEAD AT</span>
    <span style="font-family:'Space Mono',monospace;font-size:1rem;font-weight:800;color:#059669;">pos&nbsp;${q.head}</span>
  </div>`;
  html += `<div style="font-size:0.8rem;font-weight:700;color:#6b7280;margin-bottom:0.2rem;">Tape before Step ${q.step}:</div>`;
  html += tapeHTML(q.tapeBefore, q.head);
  html += `<div class="q-text" style="margin-top:1rem;">At step <strong>${q.step}</strong>, the machine is in state <strong style="color:#4f46e5;">${q.state}</strong> and reads <strong style="font-family:'Space Mono',monospace;font-size:1.1rem;">'${q.reads}'</strong> at position <strong>${q.head}</strong>.<br><br>🤔 What symbol will it <strong>WRITE</strong> on the tape?</div>`;
  html += `<div style="display:flex;gap:0.6rem;flex-wrap:wrap;margin-top:0.8rem;">`;
  SYMS.forEach(sym => {
    const disp = sym === 'B' ? '□ (blank)' : sym;
    html += `<button id="symBtn-${sym}" onclick="selectSym('${sym}','${q.ans}')"
      style="padding:10px 20px;border:2px solid #c4b5fd;border-radius:10px;font-family:'Space Mono',monospace;font-size:1.1rem;font-weight:800;color:#4f46e5;background:#f5f3ff;cursor:pointer;transition:all 0.18s;"
      onmouseover="this.style.background='#ede9fe';this.style.borderColor='#4f46e5';"
      onmouseout="if(!this.dataset.done){this.style.background='#f5f3ff';this.style.borderColor='#c4b5fd';}">${disp}</button>`;
  });
  html += `</div><div class="feedback-box" id="feedbackBox"></div></div>`;
  document.getElementById('quizArea').innerHTML = html;
}

function selectSym(chosen, correct) {
  if (answered) return;
  answered = true;
  const isCorrect = chosen === correct;
  SYMS.forEach(sym => {
    const btn = document.getElementById('symBtn-' + sym);
    if (!btn) return;
    btn.dataset.done = '1';
    btn.onclick = null; btn.onmouseover = null; btn.onmouseout = null;
    if (sym === correct) {
      btn.style.background='#d1fae5'; btn.style.borderColor='#059669'; btn.style.color='#065f46';
    } else if (sym === chosen && !isCorrect) {
      btn.style.background='#fee2e2'; btn.style.borderColor='#dc2626'; btn.style.color='#7f1d1d';
    } else {
      btn.style.opacity='0.4';
    }
  });
  const q = quizBank[currentLevel].qs[currentQIndex];
  const fb = document.getElementById('feedbackBox');
  fb.style.display = 'block';
  fb.className = 'feedback-box ' + (isCorrect ? 'correct' : 'wrong');
  fb.innerHTML = (isCorrect ? '✅ Correct! ' : `❌ Wrong — the answer is <strong>${correct==='B'?'□ (blank)':correct}</strong>. `) + q.explain;
  if (isCorrect) { score++; document.getElementById('scoreVal').textContent = score; }
}

function nextQuestion() {
  const total = quizBank[currentLevel].qs.length;
  if (currentQIndex + 1 >= total) { showFinalScore(); return; }
  currentQIndex++;
  answered = false;
  renderQuestion();
}

function showFinalScore() {
  const info = quizBank[currentLevel];
  const total = info.qs.length;
  const pct = Math.round((score / total) * 100);
  const emoji = pct >= 80 ? '🏆' : pct >= 50 ? '👍' : '📚';
  const msg = pct >= 80 ? 'Excellent! You traced the machine perfectly!'
            : pct >= 50 ? 'Good effort! Review the step explanations and try again.'
            : 'Keep practising — head to the Simulator tab to watch each step live!';

  let extraHtml = '';
  if (score === total && info.finalTape) {
    extraHtml = `
      <div style="margin:1.5rem 0;padding:1.5rem;background:#f0fdf4;border:2px solid #22c55e;border-radius:12px;">
        <h4 style="color:#166534;font-size:1.2rem;margin-bottom:0.5rem;">🎉 Perfect Score! Final Output Reached</h4>
        <p style="color:#15803d;font-size:0.95rem;margin-bottom:0.5rem;">You successfully traced the computation to the HALT state. All markers are cleaned up, leaving only the final result:</p>
        ${tapeHTML(info.finalTape, info.finalHead)}
      </div>`;
  }

  document.getElementById('quizArea').innerHTML = `
    <div class="quiz-card" style="text-align:center;">
      <div style="font-size:3.5rem;margin-bottom:0.5rem;">${emoji}</div>
      <h3 style="font-size:1.6rem;color:#4f46e5;font-weight:800;margin-bottom:0.5rem;">Quiz Complete!</h3>
      <p style="font-size:1.05rem;color:#374151;margin-bottom:0.5rem;">Example: <strong style="color:#4f46e5;">${info.label}</strong> &nbsp;|&nbsp; Tape: <code style="background:#f5f3ff;padding:2px 8px;border-radius:6px;color:#4f46e5;">${info.tape}</code></p>
      <p style="font-size:1.1rem;color:#6b7280;margin-bottom:1rem;">Score: <strong style="color:#4f46e5;">${score} / ${total}</strong> (${pct}%)</p>
      <p style="font-size:1rem;color:#374151;margin-bottom:1rem;">${msg}</p>
      ${extraHtml}
      <div style="display:flex;gap:1rem;justify-content:center;flex-wrap:wrap;">
        <button class="btn-primary" onclick="loadLevel('${currentLevel}')">🔄 Try Again</button>
        <button class="btn-secondary" onclick="loadLevel(currentLevel==='easy'?'medium':currentLevel==='medium'?'hard':'easy')">⬆ Next Level</button>
      </div>
    </div>`;
}

loadLevel('easy');
