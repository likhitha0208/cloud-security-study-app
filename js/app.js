{
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ph=window.PH;

let done={};try{done=JSON.parse(localStorage.getItem('csr-done')||'{}')}catch(e){}
const name=p=>p.n.replace(/^\d+ · /,'');
document.getElementById('ph').innerHTML=ph.map((p,i)=>`<details class="ph" id="phase-${i}"${i===0?' open':''}><summary><h3>${esc(p.n)}</h3><span class="cnt" id="c${i}"></span><div class="bt"><i id="b${i}"></i></div></summary><div class="pb"><div><h4>Topics, theory and concepts</h4>${p.t.map((x,j)=>`<label class="ck"><input type="checkbox" id="p${i}-${j}"${done[`p${i}-${j}`]?' checked':''}><span>${esc(x)}</span></label>`).join('')}</div><div><h4>Hands-on</h4><p>${esc(p.h)}</p><h4>Certification</h4><p>${esc(p.c)}</p><h4>Done when</h4><p class="dn">${esc(p.d)}</p></div></div></details>`).join('');
const draw=()=>{let all=0,got=0;
document.getElementById('bd').innerHTML=ph.map((p,i)=>{const n=p.t.length,k=p.t.filter((_,j)=>done[`p${i}-${j}`]).length;all+=n;got+=k;const w=Math.round(k/n*100);document.getElementById('c'+i).textContent=`${k} of ${n} topics`;document.getElementById('b'+i).style.width=w+'%';return `<div class="br"><a href="#phase-${i}" data-i="${i}">${esc(p.n)}</a><div class="bt"><i style="width:${w}%"></i></div><span class="pc">${w}%</span></div>`}).join('');
document.getElementById('pc').textContent=Math.round(got/all*100)+'%';
document.getElementById('pcs').textContent=`of all topics complete · ${got} of ${all}`};
document.getElementById('ph').addEventListener('change',e=>{const t=e.target;if(!t.id)return;if(t.checked)done[t.id]=1;else delete done[t.id];try{localStorage.setItem('csr-done',JSON.stringify(done))}catch(err){}draw()});
document.getElementById('bd').addEventListener('click',e=>{const a=e.target.closest('a[data-i]');if(a)document.getElementById('phase-'+a.dataset.i).open=true});
draw();
const msg=t=>{const m=document.getElementById('msg');m.textContent=t;setTimeout(()=>m.textContent='',4000)};
document.getElementById('exp').addEventListener('click',()=>{const b=new Blob([JSON.stringify({app:'cloud-security-study-app',saved:new Date().toString(),done},null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='study-progress.json';a.click();URL.revokeObjectURL(a.href);msg('Progress exported')});
document.getElementById('impb').addEventListener('click',()=>document.getElementById('imp').click());
document.getElementById('imp').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;try{const j=JSON.parse(await f.text());if(!j||typeof j.done!=='object')throw 0;done=j.done;try{localStorage.setItem('csr-done',JSON.stringify(done))}catch(err){}document.querySelectorAll('#ph input[type=checkbox]').forEach(c=>c.checked=!!done[c.id]);draw();msg('Progress imported')}catch(err){msg('That file is not a progress export')}e.target.value=''});
const tt=window.TT;

const pj=window.PJ;

const mg=window.MG;

const fl=window.FL;

const iv=window.IV;


document.getElementById('tt').innerHTML=tt.map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('');
const sub={Beginner:'prove one skill at a time',Intermediate:'connect services into working systems',Advanced:'production-grade parts of Bastion'};
document.getElementById('pj').innerHTML=pj.map(([h,l])=>{const k=h.split(':')[0];return `<div class="lv"><h3>${esc(k)} <small>${esc(sub[k]||'')}</small></h3><div class="grid">${l.map(([a,b,c])=>`<div class="pj"><b>${esc(a)}</b><p>${esc(b)}</p><span>${esc(c)}</span></div>`).join('')}</div></div>`}).join('');
document.getElementById('mg').innerHTML=mg.map(([a,b,h],i)=>`<div class="ly${h?' hot':''}"><span class="n">${i+1}</span><b>${esc(a)}</b><span>${esc(b)}</span></div>`).join('');
document.getElementById('fl').innerHTML=fl.map(([a,b])=>`<li><b>${esc(a)}</b>${esc(b)}</li>`).join('');
document.getElementById('iv').innerHTML=iv.map(([h,q])=>{const m=h.match(/^(.*) \((\d+)\)$/);return `<div><h3>${esc(m?m[1]:h)}<span>${m?m[2]+' questions':''}</span></h3><ul>${q.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`}).join('');
}
