function set(k,v){sample()[k]=v;save();render()}
function setting(k,v){if(k==='step1'&&all().some(s=>s.tn1.length)&&String(v)!==String(state.settings.step1)){alert('Bước tải đã được sử dụng; giữ nguyên để so sánh các mẫu.');render();return}state.settings[k]=v;save();render()}
function cell(a,i,k,v){sample()[a][i][k]=v;save()}
function add(a){if(sample()[a].length<100){sample()[a].push({});save();render()}}

function resetTN0() {
  const s = sample();
  if (s.r0 == null || s.r0 === '') return;
  if (!confirm(`Xóa R₀ của mẫu ${key()}? Số đo TN1 và TN2 vẫn được lưu. Nếu nhập R₀ mới, các kết quả lấy mốc R₀ từ TN0 có thể thay đổi.`)) return;
  s.r0 = '';
  stage = 0;
  save();
  render();
}

function hasTN1Data(s) {
  return s.tn1.length > 0 || val(s.fmin) || val(s.fmax) || !!s.censored;
}

function resetTN1() {
  const s = sample();
  if (!hasTN1Data(s)) return;
  if (!confirm(`Xóa toàn bộ chu kỳ TN1 và dải đo TN1 đã xác nhận của mẫu ${key()}? Dữ liệu TN0 và TN2 của mẫu vẫn được lưu.`)) return;
  s.tn1 = [];
  delete s.fmin;
  delete s.fmax;
  delete s.censored;
  stage = 0;
  save();
  render();
}
