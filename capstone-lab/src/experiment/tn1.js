function positive(v){return val(v)&&Number.isFinite(+v)&&+v>0}

function tn1Step(s) {
  const first = s.tn1[0];
  if (!first) return positive(state.settings.step1) ? +state.settings.step1 : NaN;
  if (positive(first.conditions?.step1)) return +first.conditions.step1;
  if (positive(first.f)) return +first.f;
  return Object.hasOwn(first.conditions ?? {}, 'step1') ? NaN : +state.settings.step1;
}

function tn1Force(cycle, index, s) {
  if (val(cycle.f)) return +cycle.f;
  const step = positive(cycle.conditions?.step1) ? +cycle.conditions.step1 : tn1Step(s);
  return (index + 1) * step;
}

function missingTN1(s) {
  const missing = ['peak', 'wait'].filter(k => !positive(state.settings[k])).map(k => labels[k]);
  if (!positive(tn1Step(s))) missing.unshift('Bước tải TN1');
  if (!positive(s.r0)) missing.push('Điện trở không tải TN1');
  return missing;
}

function addCycle() {
  const s = sample(), missing = missingTN1(s);
  if (missing.length) return alert('Thiếu: ' + missing.join('; '));

  const step = tn1Step(s), prevIndex = s.tn1.length - 1, prev = s.tn1[prevIndex];
  const f = prev ? tn1Force(prev, prevIndex, s) + step : step;
  if (!positive(f)) return alert('Không xác định được lực của chu kỳ trước.');
  if (val(state.settings.safe) && (!positive(state.settings.safe) || f > +state.settings.safe + 1e-9)) {
    return alert('Kiểm tra giới hạn tải an toàn.');
  }
  if (prev) {
    const metrics = tn1metrics(prev, prevIndex, s);
    if (metrics.status !== 'Hợp lệ' && metrics.status !== 'Có bất thường') {
      return alert('Kiểm tra chu kỳ trước: ' + metrics.reason);
    }
  }
  s.tn1.push({
    f,
    conditions: { step1: step, peak: state.settings.peak, wait: state.settings.wait, safe: state.settings.safe, r0: s.r0 },
    before: prev ? prev.after : s.r0
  });
  save();
  stage = 1;
  render();
}
function tn1metrics(x,i,s){let raw=val(x.before)?x.before:i?s.tn1[i-1].after:(s.r0),b=positive(raw)?+raw:NaN,r0=x.conditions?.r0||s.r0,dr=positive(x.peak)&&positive(b)?+x.peak-b:NaN,rec=positive(x.after)&&positive(b)?100*Math.abs(+x.after-b)/b:NaN,drift=positive(r0)&&positive(x.after)?100*Math.abs(+x.after-+r0)/+r0:NaN;let flags=['loss','damage','saturation'].filter(k=>x[k]).map(k=>({loss:'Mất tín hiệu',damage:'Hư hỏng',saturation:'Bão hòa'})[k]);let fields=[[raw,'Rbefore'],[x.peak,'Rpeak'],[x.after,'Rafter']];let invalid=fields.filter(([v])=>val(v)&&!positive(v)).map(a=>a[1]),missing=fields.filter(([v])=>!val(v)).map(a=>a[1]);let status=invalid.length?'Không hợp lệ':flags.length?'Có bất thường':missing.length?'Chưa đủ':'Hợp lệ';return {b,dr,rec,drift,r:dr/b,status,reason:invalid.length?'Cần số dương hữu hạn: '+invalid.join(', '):flags.length?flags.join('; '):missing.length?'Thiếu: '+missing.join(', '):'Đủ số đo hợp lệ; chưa kết luận chất lượng cảm biến.'}}
function tn1Plots(){let s=sample();let metrics=s.tn1.map((x,i)=>({f:+x.f,...tn1metrics(x,i,s)}));let out=`<section><h2>TN1 · Kết quả đo theo lực</h2><div class="bar"><select onchange="di=+this.value;render()">${ids.map((id,i)=>`<option value="${i}" ${di===i?'selected':''}>${id}</option>`).join('')}</select><select onchange="si=+this.value;render()">${[1,2,3].map(n=>`<option ${si===n?'selected':''}>${n}</option>`).join('')}</select></div><p>Chỉ hiển thị số liệu đo được. Ngưỡng phát hiện và dải đo được xác định sau khi xem xét đồ thị cùng độ phân giải và nhiễu thiết bị.</p>`;for(let [k,label] of [['dr','ΔR (Ω)'],['r','ΔR/Rbefore (%)'],['rec','Sai lệch phục hồi (%)'],['drift','Drift (%)']]){let p=metrics.filter(x=>Number.isFinite(x.f)&&Number.isFinite(x[k])).map(x=>[x.f,x[k]*(k==='r'?100:1)]);if(!p.length){out+=`<p>${label}: chưa có dữ liệu.</p>`;continue}let xmax=Math.max(...p.map(x=>x[0]),1e-9),lo=Math.min(0,...p.map(x=>x[1])),hi=Math.max(0,...p.map(x=>x[1]));if(hi===lo)hi=lo+1;let X=x=>65+350*x/xmax,Y=y=>190-150*(y-lo)/(hi-lo);out+=`<h3>${label}</h3><svg viewBox="0 0 460 230" style="width:100%;max-width:720px" role="img" aria-label="${label} theo lực"><path d="M65 30 V190 H415" fill="none" stroke="#334155"/>${[0,1,2,3,4].map(i=>`<text x="60" y="${Y(lo+(hi-lo)*i/4)+4}" text-anchor="end" font-size="10">${fmt(lo+(hi-lo)*i/4)}</text><path d="M65 ${Y(lo+(hi-lo)*i/4)} H415" stroke="#cbd5e1"/>`).join('')}${p.map(([x,y])=>`<circle cx="${X(x)}" cy="${Y(y)}" r="4" fill="#176b62"><title>F=${fmt(x)} N; ${label}=${fmt(y)}</title></circle>`).join('')}<polyline points="${p.map(([x,y])=>X(x)+','+Y(y)).join(' ')}" fill="none" stroke="#176b62"/><text x="65" y="210" font-size="11">0</text><text x="415" y="210" text-anchor="end" font-size="11">${fmt(xmax)} N</text><text x="240" y="225" text-anchor="middle" font-size="11">F danh nghĩa</text></svg>`}return out+'</section>'}

function tn1CommonRange() {
  const samples = all();
  if (!samples.every(s => val(s.fmin) && val(s.fmax) && +s.fmin >= 0 && +s.fmax >= +s.fmin)) {
    return null;
  }
  const lower = Math.max(...samples.map(s => +s.fmin));
  const upper = Math.min(...samples.map(s => +s.fmax));
  return upper > lower ? [lower, upper] : null;
}
