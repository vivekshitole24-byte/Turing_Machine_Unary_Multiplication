// ---- Home Tab: Tape Demo Animation ----
const demoTapes = [
  ['1', '1', '*', '1', '1', '=', '', ''],
  ['X', '1', '*', '1', '1', '=', '', ''],
  ['X', '1', '*', 'Y', '1', '=', '1', ''],
  ['X', '1', '*', 'Y', 'Y', '=', '1', '1'],
];
let demoStep = 0, demoHead = 0;

function renderTapeDemo() {
  const row = document.getElementById('tapeDemoRow');
  if (!row) return;
  row.innerHTML = '';
  const tape = demoTapes[demoStep % demoTapes.length];
  tape.forEach((c, i) => {
    const d = document.createElement('div');
    d.className = 'tape-cell-demo' + (i === demoHead ? ' head' : '') + (c === '' ? ' blank' : '');
    d.textContent = c || '□';
    row.appendChild(d);
  });
}

renderTapeDemo();
setInterval(() => {
  demoHead = (demoHead + 1) % 6;
  demoStep = (demoStep + 1) % demoTapes.length;
  renderTapeDemo();
}, 1200);
