function tn2calc(s){let rg=tn2LoadRange(s);if(!rg||!positive(s.r0))return null;let [l,u]=rg;let p=b=>s.tn2.filter(v=>(v.branch||'Nén')===b&&val(v.f)&&positive(v.r)&&+v.f>=l&&+v.f<=u).map(v=>[+v.f,100*(+v.r-+s.r0)/+s.r0]).sort((a,b)=>a[0]-b[0]);let a=p('Nén'),b=p('Nhả');if(a.length<2||b.length<2||a[0][0]!==l||a.at(-1)[0]!==u||b[0][0]!==l||b.at(-1)[0]!==u||a.length!==b.length||a.some((v,i)=>v[0]!==b[i][0]||(i&&v[0]===a[i-1][0])))return null;let f=fit(a),fs=Math.max(...a.map(v=>v[1]))-Math.min(...a.map(v=>v[1]));return {a,b,f,k:f.m,abs:f.m*+s.r0/100,h:fs?100*Math.max(...a.map((v,i)=>Math.abs(v[1]-b[i][1])))/fs:NaN,nl:fs?100*Math.max(...f.e.map(Math.abs))/fs:NaN,local:a.slice(1).map((v,i)=>[(v[0]+a[i][0])/2,(v[1]-a[i][1])/(v[0]-a[i][0])])}}
function mean(a){return a.length?a.reduce((s,v)=>s+v,0)/a.length:NaN}function sd(a){let m=mean(a);return a.length>1?Math.sqrt(a.reduce((s,v)=>s+(v-m)**2,0)/(a.length-1)):NaN}

function matchingTN2Ranges(results) {
  const reference = results[0];
  return !!reference && results.every(result =>
    result && result.a[0][0] === reference.a[0][0] &&
    result.a.at(-1)[0] === reference.a.at(-1)[0]
  );
}
