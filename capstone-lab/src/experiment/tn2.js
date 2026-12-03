function baseline(s){return `<div class="result"><small>R₀ tham chiếu · TN0 · ${key()}</small><br><strong>${positive(s.r0)?fmt(+s.r0)+' Ω':'Chưa có R₀ hợp lệ'}</strong><p>${positive(s.r0)?'Tự động kế thừa từ TN0.':'Nhập R₀ tại TN0 trước khi đo.'}</p></div>`}
function tn2LoadRange(s) {
  const forces = s.tn2.filter(row => val(row.f) && +row.f >= 0).map(row => +row.f);
  if (!forces.length) return null;
  const lower = Math.min(...forces), upper = Math.max(...forces);
  return lower < upper ? [lower, upper] : null;
}

function tn2entry(s) {
  const range = tn2LoadRange(s);
  const settings = state.settings;
  const setup = s.tn2.length
    ? `<div class="bar"><p>Dải tải đã lưu cho mẫu: ${range ? range.join(' – ') + ' N' : 'Chưa đủ mức lực'}.</p><button type="button" onclick="resetTN2()">Đặt lại TN2 của mẫu</button></div>`
    : `<form onsubmit="event.preventDefault();init2(this)">
        <p>Nhập dải tải và bước tải cho TN2. Các giá trị được điền sẵn khi tạo dãy cho mẫu tiếp theo.</p>
        <label class="field">Fₗ · Lực dưới (N)<input name="lower" type="number" min="0" step="any" value="${esc(settings.tn2Lower)}" required></label>
        <label class="field">Fᵤ · Lực trên (N)<input name="upper" type="number" min="0" step="any" value="${esc(settings.tn2Upper)}" required></label>
        <label class="field">Bước tải TN2 (N)<input name="step" type="number" min="0" step="any" value="${esc(settings.step2)}" required></label>
        <button class="primary" type="submit" ${positive(s.r0) ? '' : 'disabled'}>Tạo dãy tải nén – nhả</button>
      </form>`;
  const rows = s.tn2.map((row, index) => [
    esc(row.branch || 'Nén'),
    esc(row.f),
    `<input type="number" min="0" step="any" value="${esc(row.r)}" onchange="cell('tn2',${index},'r',this.value);this.nextElementSibling.textContent=tn2ResistanceStatus(this.value)"><small>${tn2ResistanceStatus(row.r)}</small>`
  ]);
  return `<h2>Đặc tính nén / nhả</h2>${baseline(s)}${setup}
    ${rows.length ? `<p class="muted">Nhập điện trở tại mỗi bậc tải. Nhả hoàn toàn sau khi kết thúc nhánh nhả.</p>${tbl(['Nhánh','F (N)','R đo (Ω)'], rows, true)}` : ''}
    ${field('R sau phục hồi TN2 (Ω)', s.after2, "set('after2',this.value)", 'Đo sau khi nhả hoàn toàn và chờ phục hồi; > 0 Ω.')}`;
}

function tn2ResistanceStatus(value) {
  if (value == null || value === '') return 'Chưa đo';
  return positive(value) ? 'Hợp lệ' : 'Không hợp lệ';
}

function init2(form) {
  const s = sample();
  if (s.tn2.length || !positive(s.r0)) return;
  const { lower, upper, step } = form.elements;
  const l = +lower.value, u = +upper.value, d = +step.value;
  if (!val(lower.value) || !val(upper.value) || l < 0 || u <= l || !positive(step.value)) {
    return alert('Nhập dải tải thỏa 0 ≤ lực dưới < lực trên và bước tải > 0 N.');
  }

  const intervals = (u - l) / d;
  const tolerance = 4 * Number.EPSILON * Math.max(1, intervals);
  if (!Number.isFinite(intervals) || intervals - tolerance > 99) {
    return alert('Tối đa 100 điểm mỗi nhánh. Hãy tăng bước tải hoặc thu hẹp dải tải.');
  }

  const forces = [l];
  for (let i = 1; i < intervals - tolerance; i++) {
    const force = +(l + i * d).toPrecision(15);
    if (force > forces.at(-1) && force < u) forces.push(force);
  }
  forces.push(u);
  s.tn2 = [
    ...forces.map(f => ({ f, branch: 'Nén' })),
    ...forces.slice().reverse().map(f => ({ f, branch: 'Nhả' }))
  ];
  Object.assign(state.settings, { tn2Lower: lower.value, tn2Upper: upper.value, step2: step.value });
  save();
  render();
}

function resetTN2() {
  const s = sample();
  if (!s.tn2.length) return;
  if (!confirm(`Xóa bảng nén – nhả và toàn bộ số đo TN2 của mẫu ${key()}, kể cả điện trở sau phục hồi? Bạn có thể tạo lại bảng với bước tải mới.`)) return;
  s.tn2 = [];
  delete s.after2;
  stage = 0;
  save();
  render();
}
