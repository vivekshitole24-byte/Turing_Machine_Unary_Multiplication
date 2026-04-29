// ---- Turing Machine Simulator ----
const transitions = {
  'q0,1': ['X', 'R', 'q1'],
  'q0,*': ['B', 'L', 'q5'],
  'q1,1': ['1', 'R', 'q1'],
  'q1,*': ['*', 'R', 'q1_n'],
  'q1_n,Y': ['Y', 'R', 'q1_n'],
  'q1_n,1': ['Y', 'R', 'q2'],
  'q1_n,=': ['=', 'L', 'q4'],
  'q2,1': ['1', 'R', 'q2'],
  'q2,=': ['=', 'R', 'q2'],
  'q2,B': ['1', 'L', 'q3'],
  'q3,1': ['1', 'L', 'q3'],
  'q3,=': ['=', 'L', 'q3'],
  'q3,Y': ['Y', 'R', 'q1_n'],
  'q4,Y': ['1', 'L', 'q4'],
  'q4,*': ['*', 'L', 'q4_m'],
  'q4_m,1': ['1', 'L', 'q4_m'],
  'q4_m,X': ['X', 'R', 'q0'],
  'q5,X': ['B', 'L', 'q5'],
  'q5,B': ['B', 'R', 'q6'],
  'q6,B': ['B', 'R', 'q6'],
  'q6,*': ['B', 'R', 'q6'],
  'q6,1': ['B', 'R', 'q6'],
  'q6,=': ['B', 'R', 'halt']
};

let tape = [], head = 0, state = 'q0', stepCount = 0, halted = false, autoTimer = null;
let usedTuples = [], stepLogEntries = [];

function updateTapePreview() {
  const a = Math.max(1, parseInt(document.getElementById('numA').value) || 1);
  const b = Math.max(1, parseInt(document.getElementById('numB').value) || 1);
  document.getElementById('tapeInputPreview').textContent = '1'.repeat(a) + '*' + '1'.repeat(b) + '=';
}

document.getElementById('numA').addEventListener('input', updateTapePreview);
document.getElementById('numB').addEventListener('input', updateTapePreview);
updateTapePreview();

document.getElementById('speedSlider').addEventListener('input', function () {
  document.getElementById('speedVal').textContent = this.value + 'ms';
});

function initSim() {
  clearInterval(autoTimer); autoTimer = null;
  const a = Math.max(1, parseInt(document.getElementById('numA').value) || 1);
  const b = Math.max(1, parseInt(document.getElementById('numB').value) || 1);
  tape = ('1'.repeat(a) + '*' + '1'.repeat(b) + '=').split('').concat(Array(30).fill('B'));
  head = 0; state = 'q0'; stepCount = 0; halted = false;
  usedTuples = []; stepLogEntries = [];
  document.getElementById('btnStep').disabled = false;
  document.getElementById('btnRun').disabled = false;
  document.getElementById('btnSkip').disabled = false;
  document.getElementById('resultCard').style.display = 'none';
  document.getElementById('tuplesCard').style.display = 'none';
  document.getElementById('diagramCard').style.display = 'none';
  document.getElementById('stepLog').innerHTML = '<div style="color:#9ca3af;font-size:0.85rem;">Steps will appear here...</div>';
  renderTape();
  updateStatus();
}

function renderTape() {
  const area = document.getElementById('tapeArea');
  let html = '<div class="tape-top"><div style="display:flex;gap:4px;min-width:max-content;">';
  const start = Math.max(0, head - 5);
  const end = Math.min(tape.length - 1, head + 12);
  for (let i = start; i <= end; i++) {
    html += `<div style="display:flex;flex-direction:column;align-items:center;gap:2px;">`;
    html += `<div style="font-size:0.65rem;font-weight:800;color:${i === head ? '#4f46e5' : '#d1d5db'};width:50px;text-align:center;">${i === head ? '▼ HEAD' : ''}</div>`;
    const sym = tape[i] === 'B' ? '□' : tape[i];
    let cls = 'tape-cell';
    if (i === head) cls += ' active';
    else if (tape[i] === 'X' || tape[i] === 'Y') cls += ' written';
    else if (tape[i] === 'B') cls += ' blank';
    html += `<div class="${cls}">${sym}</div>`;
    html += `</div>`;
  }
  html += '</div></div>';
  area.innerHTML = html;
}

function updateStatus() {
  document.getElementById('stateDisp').textContent = state === 'halt' ? 'HALT' : state;
  document.getElementById('stepDisp').textContent = stepCount;
  document.getElementById('headDisp').textContent = head;
  const sym = tape[head] === 'B' ? '□' : tape[head];
  document.getElementById('readDisp').textContent = sym;
}

function stepOnce(skipRender = false) {
  if (halted) return;
  const sym = tape[head] || 'B';
  if (head >= tape.length) tape.push('B');
  const key = `${state},${sym}`;
  const tr = transitions[key];
  if (!tr || state === 'halt') {
    halted = true;
    disableControls();
    if (!skipRender) showResult();
    return;
  }
  const [write, move, next] = tr;
  const logEntry = { step: stepCount + 1, state, read: sym, write, move, next, pos: head };
  stepLogEntries.push(logEntry);
  const tupleKey = `${state}|${sym}|${write}|${move}|${next}`;
  let tupleObj = usedTuples.find(t => t.key === tupleKey);
  if (!tupleObj) {
    usedTuples.push({ key: tupleKey, state, read: sym, write, move, next, count: 1 });
  } else {
    tupleObj.count++;
  }
  tape[head] = write;
  if (move === 'R') head++;
  else if (move === 'L') head = Math.max(0, head - 1);
  if (head >= tape.length - 2) tape.push('B', 'B', 'B', 'B', 'B');
  state = next;
  stepCount++;
  if (!skipRender) { renderTape(); updateStatus(); addLogEntry(logEntry); }
  if (state === 'halt') { halted = true; disableControls(); if (!skipRender) showResult(); }
}

function disableControls() {
  document.getElementById('btnStep').disabled = true;
  document.getElementById('btnRun').disabled = true;
  document.getElementById('btnSkip').disabled = true;
  clearInterval(autoTimer); autoTimer = null;
}

function addLogEntry(e) {
  const log = document.getElementById('stepLog');
  if (log.querySelector('.placeholder')) log.innerHTML = '';
  const d = document.createElement('div');
  d.className = 'step-entry' + (e.state === 'halt' ? ' halt' : '');
  d.textContent = `Step ${e.step}: (${e.state}, ${e.read === 'B' ? '□' : e.read}) → write:${e.write === 'B' ? '□' : e.write} move:${e.move} → ${e.next}`;
  log.appendChild(d);
  log.scrollTop = log.scrollHeight;
}

function runAuto() {
  if (halted) return;
  if (autoTimer) {
    clearInterval(autoTimer); autoTimer = null;
    document.getElementById('btnRun').innerHTML = '▶ Auto Run';
    return;
  }
  document.getElementById('btnRun').innerHTML = '⏸ Pause';
  const speed = parseInt(document.getElementById('speedSlider').value);
  autoTimer = setInterval(() => {
    if (halted) { clearInterval(autoTimer); autoTimer = null; document.getElementById('btnRun').innerHTML = '▶ Auto Run'; return; }
    stepOnce();
  }, speed);
}

function skipToResult() {
  if (halted) return;
  disableControls();
  let safety = 5000;
  while (!halted && safety > 0) { stepOnce(true); safety--; }
  if (safety === 0) { alert('Simulation taking too long! Halted to prevent crash.'); halted = true; }
  renderTape(); updateStatus(); showResult();
}

function resetSim() {
  clearInterval(autoTimer); autoTimer = null;
  tape = []; head = 0; state = 'q0'; stepCount = 0; halted = false; usedTuples = []; stepLogEntries = [];
  disableControls();
  document.getElementById('btnRun').innerHTML = '▶ Auto Run';
  document.getElementById('tapeArea').innerHTML = '<div style="text-align:center;color:#9ca3af;font-size:1rem;padding:3rem;font-weight:600;">Load tape to begin simulation</div>';
  document.getElementById('stateDisp').textContent = '—';
  document.getElementById('stepDisp').textContent = '0';
  document.getElementById('headDisp').textContent = '—';
  document.getElementById('readDisp').textContent = '—';
  document.getElementById('stepLog').innerHTML = '<div style="color:#9ca3af;font-size:0.85rem;" class="placeholder">Steps will appear here as the machine runs...</div>';
  document.getElementById('resultCard').style.display = 'none';
  document.getElementById('tuplesCard').style.display = 'none';
  document.getElementById('diagramCard').style.display = 'none';
}

function showResult() {
  const ones = tape.filter(c => c === '1').length;
  const a = parseInt(document.getElementById('numA').value) || 1;
  const b = parseInt(document.getElementById('numB').value) || 1;
  document.getElementById('resultCard').style.display = 'block';
  document.getElementById('resultNum').textContent = '1'.repeat(ones) + ' = ' + ones;
  document.getElementById('resultText').textContent = `${a} × ${b} = ${ones} | Super fast! Completed in exactly ${stepCount} steps.`;
  showTuples();
  drawDiagram();
  document.getElementById('diagramCard').style.display = 'block';
  document.getElementById('tuplesCard').style.display = 'block';
  document.getElementById('diagramCard').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function showTuples() {
  const body = document.getElementById('tuplesBody');
  body.innerHTML = '';
  usedTuples.forEach(t => {
    const row = document.createElement('div');
    row.className = 'tuple-row';
    row.innerHTML = `<div class="tuple-cell state">${t.state}</div><div class="tuple-cell">${t.read === 'B' ? '□' : t.read}</div><div class="tuple-cell">${t.write === 'B' ? '□' : t.write}</div><div class="tuple-cell">${t.move}</div><div class="tuple-cell state">${t.next}</div>`;
    body.appendChild(row);
  });
}

const allStates = ['q0', 'q1', 'q1_n', 'q2', 'q3', 'q4', 'q4_m', 'q5', 'q6', 'halt'];
function drawDiagram() {
  const visitedStates = new Set(usedTuples.map(t => t.state).concat(usedTuples.map(t => t.next)));
  const svg = document.getElementById('stateDiagram');
  const pos = {
    'q0': [90, 90], 'q1': [230, 90], 'q1_n': [370, 90], 'q2': [510, 90],
    'q3': [510, 230], 'q4': [370, 230], 'q4_m': [230, 230], 'q5': [90, 230],
    'q6': [90, 360], 'halt': [230, 360]
  };
  const edges = {};
  for (let key in transitions) {
    let [st, read] = key.split(',');
    let [write, move, nxt] = transitions[key];
    let eKey = st + '|' + nxt;
    if (!edges[eKey]) edges[eKey] = { st, nxt, labels: [] };
    edges[eKey].labels.push(`${read}/${write},${move}`);
  }
  let html = `<defs>
    <marker id="arr" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0,0 L0,7 L7,3.5 z" fill="#cbd5e1"/></marker>
    <marker id="arr-active" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0,0 L0,7 L7,3.5 z" fill="#8b5cf6"/></marker>
  </defs>`;
  for (let k in edges) {
    let e = edges[k];
    let p1 = pos[e.st], p2 = pos[e.nxt];
    if (!p1 || !p2) continue;
    let isActive = usedTuples.some(t => t.state === e.st && t.next === e.nxt);
    let color = isActive ? '#8b5cf6' : '#e2e8f0';
    let labelColor = isActive ? '#5b21b6' : '#94a3b8';
    let fWeight = isActive ? '800' : '500';
    let label = e.labels.join(' | ').replace(/B/g, '□');
    if (e.st === e.nxt) {
      html += `<path d="M ${p1[0]-16} ${p1[1]-30} A 22 22 0 1 1 ${p1[0]+16} ${p1[1]-30}" fill="none" stroke="${color}" stroke-width="2" marker-end="url(#${isActive?'arr-active':'arr'})"/>`;
      html += `<text x="${p1[0]}" y="${p1[1]-56}" text-anchor="middle" font-size="11" fill="${labelColor}" font-weight="${fWeight}" font-family="Space Mono, monospace">${label}</text>`;
    } else {
      let dx = p2[0]-p1[0], dy = p2[1]-p1[1];
      let len = Math.sqrt(dx*dx+dy*dy);
      let ux = dx/len, uy = dy/len;
      let x1 = p1[0]+ux*32, y1 = p1[1]+uy*32;
      let x2 = p2[0]-ux*38, y2 = p2[1]-uy*38;
      if (edges[e.nxt+'|'+e.st] && e.st > e.nxt) { x1 -= uy*10; y1 += ux*10; x2 -= uy*10; y2 += ux*10; }
      html += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="2.5" marker-end="url(#${isActive?'arr-active':'arr'})"/>`;
      let mx = (x1+x2)/2, my = (y1+y2)/2;
      mx -= uy*14; my += ux*14;
      if (e.st==='q2' && e.nxt==='q3') mx += 38;
      if (e.st==='q4_m' && e.nxt==='q0') { mx -= 35; my -= 10; }
      html += `<text x="${mx}" y="${my+4}" text-anchor="middle" font-size="11" fill="${labelColor}" font-weight="${fWeight}" font-family="Space Mono, monospace">${label}</text>`;
    }
  }
  allStates.forEach(s => {
    let p = pos[s]; if (!p) return;
    let visited = visitedStates.has(s);
    let isHalt = s === 'halt';
    let fill   = isHalt ? (visited ? '#d1fae5' : '#f8fafc') : (visited ? '#ede9fe' : '#f8fafc');
    let stroke = isHalt ? (visited ? '#059669' : '#cbd5e1') : (visited ? '#4f46e5' : '#cbd5e1');
    let txtCol = visited ? (isHalt ? '#065f46' : '#4f46e5') : '#94a3b8';
    html += `<circle cx="${p[0]}" cy="${p[1]}" r="32" fill="${fill}" stroke="${stroke}" stroke-width="2.5"/>`;
    html += `<text x="${p[0]}" y="${p[1]+5}" text-anchor="middle" font-size="13" font-weight="800" fill="${txtCol}" font-family="Space Mono, monospace">${s}</text>`;
    if (isHalt && visited) html += `<circle cx="${p[0]}" cy="${p[1]}" r="27" fill="none" stroke="${stroke}" stroke-width="1.5"/>`;
  });
  svg.innerHTML = html;
}
