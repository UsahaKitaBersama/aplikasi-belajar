'use strict';
/* SMART STUDY – Tahap 1: fondasi, navigasi, dashboard, pengaturan, penyimpanan */
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const iso=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const MON=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
const fmtD=s=>{const[y,m,d]=s.split('-');return `${+d} ${MON[m-1]} ${y}`};
const P={
home:'<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
file:'<path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5z"/><path d="M14 2v6h6M16 13H8M16 17H8"/>',
cal:'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
bot:'<rect x="3" y="11" width="18" height="10" rx="2"/><circle cx="12" cy="5" r="2"/><path d="M12 7v4M8 16h.01M16 16h.01"/>',
pen:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
layers:'<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5M2 12l10 5 10-5"/>',
clip:'<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/>',
chart:'<path d="M12 20V10M18 20V4M6 20v-4"/>',
set:'<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
moon:'<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z"/>',
sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
left:'<path d="m15 18-6-6 6-6"/>',right:'<path d="m9 18 6-6-6-6"/>'};
const ic=(n,s=20)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;
const NAV=[
{id:'dashboard',t:'Dashboard',i:'home'},
{id:'materi',t:'Materi',i:'file',s:2,d:'Unggah PDF, DOCX, TXT, gambar, atau tempel teks. Materi dikelompokkan per mata pelajaran dan bisa dicari.'},
{id:'jadwal',t:'Jadwal',i:'cal',s:4,d:'Atur jadwal pelajaran, jam, guru, dan ruang kelas, lalu hubungkan dengan materi.'},
{id:'tutor',t:'Smart Tutor',i:'bot',s:3,d:'Buat prompt dari materimu, salin ke Claude, lalu simpan penjelasannya di sini.'},
{id:'latihan',t:'Latihan Soal',i:'pen',s:5,d:'Soal pilihan ganda, benar/salah, isian, dan esai dari materi yang kamu simpan, lengkap dengan timer dan nilai.'},
{id:'flashcard',t:'Flashcard',i:'layers',s:3,d:'Kartu belajar manual atau dari materi, dengan pengulangan berkala.'},
{id:'tugas',t:'Tugas',i:'clip',s:4,d:'Catat PR, tugas, praktikum, presentasi, ulangan, dan ujian beserta deadline.'},
{id:'analisis',t:'Analisis',i:'chart',s:5,d:'Nilai rata-rata, grafik perkembangan, dan materi yang perlu dipelajari dari aktivitasmu.'},
{id:'pengaturan',t:'Pengaturan',i:'set'}];
const S={name:'',target:3,y:0,m:0};
const getSet=async(k,d)=>{const r=await DB.get('settings',k);return r?r.value:d};
const setSet=(k,v)=>DB.put('settings',{key:k,value:v});
const theme=()=>document.documentElement.dataset.theme||'light';
function setTheme(t){document.documentElement.dataset.theme=t;try{localStorage.setItem('ss-theme',t)}catch{}renderTop()}
function toast(m){const t=document.createElement('div');t.className='toast';t.setAttribute('role','status');t.textContent=m;document.body.appendChild(t);setTimeout(()=>t.remove(),2600)}
function modal(html,dismiss=true){
  const o=document.createElement('div');o.className='ov';
  o.innerHTML=`<div class="md" role="dialog" aria-modal="true">${html}</div>`;
  document.body.appendChild(o);
  const close=()=>o.remove();
  if(dismiss)o.addEventListener('click',e=>{if(e.target===o)close()});
  return{el:o,close};
}
function renderNav(){$('#nav').innerHTML=NAV.map(n=>`<a href="#/${n.id}" data-id="${n.id}">${ic(n.i)}<span>${n.t}</span></a>`).join('')}
function renderTop(){
  $('#top').innerHTML=`<div class="br"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 6 3 17l21 11 21-11z" fill="#fff"/><path d="M11 24v10c0 3 6 6 13 6s13-3 13-6V24l-13 7z" fill="#5b8cff"/></svg><div><b>SMART STUDY</b><small>Learn Smarter, Achieve Better</small></div></div>
  <div class="tr"><button class="ib" data-act="theme" aria-label="Ganti mode terang/gelap">${ic(theme()==='dark'?'sun':'moon',18)}</button>
  <a class="av" href="#/pengaturan"><i>${esc((S.name||'?')[0].toUpperCase())}</i><span>${esc(S.name)}</span></a></div>`;
}
async function loadProfile(){S.name=await getSet('name','');S.target=await getSet('target',3)}
function askName(first){
  const m=modal(`<h2>${first?'Selamat datang di SMART STUDY 👋':'Ubah nama'}</h2><p class="mu">Nama hanya disimpan di perangkat ini.</p><input id="nm" maxlength="30" placeholder="Nama panggilanmu" value="${esc(S.name)}"><p class="err" id="er"></p><button class="btn" id="sv">Simpan</button>`,!first);
  const inp=$('#nm',m.el);inp.focus();
  const save=async()=>{
    const v=inp.value.trim();
    if(v.length<2){$('#er',m.el).textContent='Nama minimal 2 karakter.';return}
    try{await setSet('name',v);S.name=v;m.close();renderTop();route()}
    catch(e){$('#er',m.el).textContent='Gagal menyimpan: '+e.message}
  };
  $('#sv',m.el).onclick=save;inp.onkeydown=e=>{if(e.key==='Enter')save()};
}
const empty=t=>`<p class="emp">${t}</p>`;
const clock=()=>new Date().toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'}).replace('.',':');
function cal(tasks){
  const{y,m}=S,start=(new Date(y,m,1).getDay()+6)%7,dim=new Date(y,m+1,0).getDate(),td=iso(new Date());
  const dots=new Set(tasks.filter(t=>!t.done).map(t=>t.due));
  let c='';for(let i=0;i<start;i++)c+='<i></i>';
  for(let d=1;d<=dim;d++){const k=`${y}-${pad(m+1)}-${pad(d)}`;c+=`<b class="${k===td?'td ':''}${dots.has(k)?'dt':''}">${d}</b>`}
  return `<div class="ch"><button class="ib" data-act="cal" data-n="-1" aria-label="Bulan sebelumnya">${ic('left',16)}</button><strong>${MON[m]} ${y}</strong><button class="ib" data-act="cal" data-n="1" aria-label="Bulan berikutnya">${ic('right',16)}</button></div><div class="cg">${['Sen','Sel','Rab','Kam','Jum','Sab','Min'].map(d=>`<span>${d}</span>`).join('')}${c}</div><p class="sm">Titik biru menandai hari dengan deadline.</p>`;
}
async function dashboard(v){
  const now=new Date(),today=iso(now),dow=now.getDay()||7,hr=now.getHours();
  const[sch,tasks,mats,quiz,log]=await Promise.all(['schedule','tasks','materials','quizHistory','studyLog'].map(s=>DB.all(s)));
  const done=log.filter(l=>l.date===today).length,pct=Math.min(100,Math.round(done/S.target*100));
  const days=new Set(log.map(l=>l.date));let c7=0;
  for(let i=0;i<7;i++){const d=new Date();d.setDate(d.getDate()-i);if(days.has(iso(d)))c7++}
  const cons=Math.round(c7/7*100),R=34,C=2*Math.PI*R;
  const ts=sch.filter(x=>+x.day===dow).sort((a,b)=>String(a.start).localeCompare(b.start));
  const up=tasks.filter(t=>!t.done&&t.due>=today).sort((a,b)=>a.due.localeCompare(b.due));
  const isEx=t=>/ulangan|ujian/i.test(t.type),exam=up.find(isEx),todo=up.filter(t=>!isEx(t)).slice(0,3);
  const sc=quiz.map(q=>+q.score).filter(n=>!isNaN(n)),avg=sc.length?(sc.reduce((a,b)=>a+b,0)/sc.length).toFixed(1):null;
  const last=[...mats].sort((a,b)=>(b.createdAt||0)-(a.createdAt||0))[0];
  const rec=exam?`Ulangan ${esc(exam.subject||exam.title)} pada ${fmtD(exam.due)}. Mulai siapkan materinya.`:last?`Lanjutkan belajar: ${esc(last.title)}.`:'Belum ada materi. Setelah fitur Materi aktif (Tahap 2), rekomendasi belajar muncul di sini.';
  const g=hr<11?'pagi':hr<15?'siang':hr<18?'sore':'malam';
  v.innerHTML=`<div class="g">
  <section class="cd hero s2"><h1>Halo, ${esc(S.name)}! 👋</h1><p>Selamat ${g}. Semangat belajar hari ini!</p><small>${now.toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'})} · <span id="clk">${clock()}</span></small>
  <div style="margin-top:16px"><strong>Target belajar hari ini: ${done} dari ${S.target} sesi</strong>
  <div class="bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div>
  <div class="row"><button class="btn" data-act="log">+ Catat 1 sesi belajar</button>${done?'<button class="btn gh" data-act="undo">Batalkan terakhir</button>':''}<button class="btn gh" data-act="target">Ubah target</button><b style="margin-left:auto">${pct}%</b></div></div></section>
  <section class="cd r2"><h3>Kalender Akademik</h3>${cal(tasks)}</section>
  <section class="cd"><h3>Jadwal Pelajaran Hari Ini</h3>${ts.length?ts.map(x=>`<div class="rw"><span>${esc(x.subject)}<small>${esc(x.room||'')}</small></span><span class="sm">${esc(x.start)} – ${esc(x.end)}</span></div>`).join(''):empty('Belum ada jadwal untuk hari ini. Menu Jadwal tersedia di Tahap 4.')}</section>
  <section class="cd"><h3>Ulangan &amp; Tugas Mendatang</h3>${exam?`<div class="rw"><span><b>${esc(exam.title)}</b><small>${esc(exam.subject||exam.type)}</small></span><span class="sm">${fmtD(exam.due)}</span></div>`:''}${todo.map(t=>`<div class="rw"><span>${esc(t.title)}<small>${esc(t.type)}</small></span><span class="sm">${fmtD(t.due)}</span></div>`).join('')}${exam||todo.length?'':empty('Tidak ada ulangan atau tugas mendatang.')}</section>
  <section class="cd"><h3>Konsistensi Belajar</h3><div class="ring"><svg width="84" height="84" viewBox="0 0 84 84" role="img" aria-label="${cons}%"><circle cx="42" cy="42" r="${R}" fill="none" stroke="var(--sf)" stroke-width="9"/><circle cx="42" cy="42" r="${R}" fill="none" stroke="var(--pr)" stroke-width="9" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-cons/100)}" transform="rotate(-90 42 42)"/></svg><div><strong>${cons}%</strong><div class="sm">${c7} dari 7 hari terakhir ada sesi belajar</div></div></div></section>
  <section class="cd"><h3>Statistik Nilai</h3>${avg!==null?`<div class="big">${avg}</div><div class="sm">Rata-rata dari ${sc.length} latihan</div>`:empty('Belum ada riwayat latihan. Nilai muncul setelah kamu mengerjakan latihan soal (Tahap 5).')}</section>
  <section class="cd"><h3>Materi Terbaru</h3>${last?`<b>${esc(last.title)}</b><div class="sm">${esc(last.subject||'')}</div>`:empty('Belum ada materi tersimpan. Unggah materi di Tahap 2.')}<div class="sm" style="margin-top:8px">Total materi: ${mats.length}</div></section>
  <section class="cd s3"><h3>Rekomendasi</h3><p style="margin:0">${rec}</p></section></div>`;
}
async function settings(v){
  v.innerHTML=`<div class="cd" style="max-width:640px"><h3>Pengaturan</h3>
  <div class="rw"><span>Nama<small>${esc(S.name)}</small></span><button class="btn gh" data-act="name">Ubah</button></div>
  <div class="rw"><span>Target belajar harian<small>${S.target} sesi</small></span><button class="btn gh" data-act="target">Ubah</button></div>
  <div class="rw"><span>Tampilan<small>${theme()==='dark'?'Mode gelap':'Mode terang'}</small></span><button class="btn gh" data-act="theme">Ganti</button></div>
  <div class="rw"><span>Backup data<small>Unduh semua data sebagai berkas JSON</small></span><button class="btn gh" data-act="backup">Unduh</button></div>
  <div class="rw"><span>Pulihkan data<small>Pilih berkas backup JSON</small></span><label class="btn gh" for="rs" style="margin:0">Pilih berkas</label><input id="rs" type="file" accept=".json,application/json" hidden></div>
  <div class="rw"><span>Hapus semua data<small>Tidak dapat dibatalkan</small></span><button class="btn dg" data-act="wipe">Hapus</button></div>
  <p class="sm">Data disimpan hanya di browser perangkat ini (IndexedDB). Tidak ada sinkronisasi antarperangkat, jadi lakukan backup secara berkala.</p></div>`;
}
function soon(v,n){v.innerHTML=`<div class="cd soon"><div class="big">${ic(n.i,40)}</div><h2>${n.t}</h2><p class="mu">${n.d}</p><span class="chip">Dibangun pada Tahap ${n.s}</span><br><a class="btn" href="#/dashboard">Kembali ke Dashboard</a></div>`}
async function route(){
  const n=NAV.find(x=>x.id===(location.hash.replace('#/','')||'dashboard'))||NAV[0],v=$('#view');
  document.querySelectorAll('#nav a').forEach(a=>a.classList.toggle('on',a.dataset.id===n.id));
  v.classList.remove('in');v.innerHTML='<div class="load">Memuat…</div>';
  try{n.id==='dashboard'?await dashboard(v):n.id==='pengaturan'?await settings(v):typeof MOD!=='undefined'&&MOD[n.id]?await MOD[n.id](v):soon(v,n)}
  catch(e){v.innerHTML=`<div class="cd"><h3>Terjadi kesalahan</h3><p class="mu">${esc(e.message)}</p><button class="btn" onclick="location.reload()">Muat ulang</button></div>`}
  void v.offsetWidth;v.classList.add('in');scrollTo(0,0);
}
const acts={
  theme:()=>{setTheme(theme()==='dark'?'light':'dark');if(location.hash==='#/pengaturan')route()},
  name:()=>askName(false),
  cal:b=>{S.m+=+b.dataset.n;if(S.m<0){S.m=11;S.y--}if(S.m>11){S.m=0;S.y++}return route()},
  log:async()=>{await DB.add('studyLog',{date:iso(new Date()),ts:Date.now(),type:'sesi'});toast('Sesi belajar tercatat ✓');route()},
  undo:async()=>{const l=(await DB.all('studyLog')).filter(x=>x.date===iso(new Date())).pop();if(l){await DB.del('studyLog',l.id);route()}},
  target:()=>{
    const m=modal(`<h2>Target belajar harian</h2><p class="mu">Berapa sesi belajar per hari?</p><input id="tg" type="number" min="1" max="20" value="${S.target}"><p class="err" id="er"></p><button class="btn" id="sv">Simpan</button>`);
    $('#sv',m.el).onclick=async()=>{
      const n=+$('#tg',m.el).value;
      if(!Number.isInteger(n)||n<1||n>20){$('#er',m.el).textContent='Isi angka bulat 1–20.';return}
      try{await setSet('target',n);S.target=n;m.close();route()}catch(e){$('#er',m.el).textContent='Gagal menyimpan: '+e.message}
    };
  },
  backup:async()=>{
    const b=new Blob([JSON.stringify(await DB.exportAll())],{type:'application/json'}),a=document.createElement('a');
    a.href=URL.createObjectURL(b);a.download=`smartstudy-backup-${iso(new Date())}.json`;a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),1000);toast('Backup diunduh ✓');
  },
  wipe:()=>{
    const m=modal(`<h2>Hapus semua data?</h2><p>Semua materi, jadwal, tugas, flashcard, dan riwayat di perangkat ini akan <b>hilang permanen</b>. Unduh backup lebih dulu jika perlu.</p><p class="mu">Ketik <b>HAPUS</b> untuk melanjutkan.</p><input id="cf" autocomplete="off"><div class="row"><button class="btn gh" id="no">Batal</button><button class="btn dg" id="ok">Hapus semua</button></div>`);
    $('#no',m.el).onclick=m.close;
    $('#ok',m.el).onclick=async()=>{
      if($('#cf',m.el).value.trim()!=='HAPUS')return toast('Ketik HAPUS dengan huruf besar.');
      try{await DB.wipe();await loadProfile();m.close();toast('Semua data dihapus.');renderTop();route();askName(true)}catch(e){toast('Gagal menghapus: '+e.message)}
    };
  }
};
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-act]');if(!b)return;
  Promise.resolve(acts[b.dataset.act]?.(b)).catch(err=>toast('Gagal: '+err.message));
});
document.addEventListener('change',async e=>{
  if(e.target.id!=='rs')return;
  const f=e.target.files[0];e.target.value='';if(!f)return;
  let j;try{j=JSON.parse(await f.text())}catch{return toast('Berkas bukan JSON yang valid.')}
  if(j.app!=='SMART STUDY'||!j.data)return toast('Berkas bukan backup SMART STUDY.');
  const m=modal(`<h2>Pulihkan data?</h2><p>Semua data saat ini akan <b>diganti</b> dengan isi backup${j.exportedAt?` (${esc(j.exportedAt.slice(0,10))})`:''}.</p><div class="row"><button class="btn gh" id="no">Batal</button><button class="btn" id="ok">Pulihkan</button></div>`);
  $('#no',m.el).onclick=m.close;
  $('#ok',m.el).onclick=async()=>{
    try{await DB.importAll(j);await loadProfile();m.close();toast('Data berhasil dipulihkan ✓');renderTop();route();if(!S.name)askName(true)}
    catch(err){toast('Gagal memulihkan: '+err.message)}
  };
});
async function init(){
  const d=new Date();S.y=d.getFullYear();S.m=d.getMonth();
  renderNav();renderTop();
  try{await DB.open();await loadProfile();navigator.storage?.persist?.()}
  catch(e){$('#view').innerHTML=`<div class="cd"><h3>Penyimpanan tidak tersedia</h3><p class="mu">${esc(e.message)} Coba buka di browser lain atau keluar dari mode privat.</p></div>`;return}
  addEventListener('hashchange',route);
  navigator.serviceWorker?.register('sw.js').catch(()=>{});
  renderTop();route();
  if(!S.name)askName(true);
  setInterval(()=>{const c=$('#clk');if(c)c.textContent=clock()},30000);
}
init();
