'use strict';
/* SMART STUDY – Tahap 2–5: materi, tutor, flashcard, jadwal, tugas, latihan, analisis */
const MOD={};let MQ='',MT,QZ=null,QSEL=null,TSEL=null,FS=new Set(),FSHOW=false;
const DAYS=['','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu','Minggu'];
const SUBJ={Matematika:'matematika persamaan fungsi integral turunan geometri trigonometri logaritma matriks vektor',Fisika:'fisika gaya energi listrik arus tegangan hukum newton gelombang kecepatan massa',Kimia:'kimia atom molekul reaksi asam basa larutan unsur senyawa mol',Biologi:'biologi sel jaringan organisme ekosistem genetika dna fotosintesis evolusi',
'Bahasa Indonesia':'paragraf teks kalimat puisi cerpen novel kata hikayat',
'Bahasa Inggris':'english grammar tense sentence verb noun',Sejarah:'sejarah kerajaan kolonial kemerdekaan perang revolusi',Ekonomi:'ekonomi pasar permintaan penawaran inflasi akuntansi',Geografi:'geografi peta iklim penduduk wilayah litosfer',Informatika:'informatika algoritma program jaringan data komputer'};
const STOP=new Set('yang dan di ke dari untuk pada dengan adalah ini itu atau sebagai dalam oleh akan juga karena dapat tidak ada telah serta merupakan yaitu ialah sehingga dimana tersebut mereka kita the of and'.split(' '));
const lib=src=>new Promise((res,rej)=>{if(document.querySelector(`script[src="${src}"]`))return res();const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=()=>rej(new Error('Gagal memuat pustaka. Butuh internet saat pertama kali.'));document.head.appendChild(s)});
const CDN='https://cdnjs.cloudflare.com/ajax/libs/';
async function readFile(f){
  const n=f.name.toLowerCase();
  if(n.endsWith('.txt')||f.type==='text/plain')return f.text();
  if(n.endsWith('.docx')){await lib(CDN+'mammoth/1.6.0/mammoth.browser.min.js');return(await mammoth.extractRawText({arrayBuffer:await f.arrayBuffer()})).value}
  if(n.endsWith('.pdf')){await lib(CDN+'pdf.js/3.11.174/pdf.min.js');pdfjsLib.GlobalWorkerOptions.workerSrc=CDN+'pdf.js/3.11.174/pdf.worker.min.js';
    const d=await pdfjsLib.getDocument({data:await f.arrayBuffer()}).promise;let t='';
    for(let p=1;p<=d.numPages;p++)t+=(await(await d.getPage(p)).getTextContent()).items.map(i=>i.str).join(' ')+'\n';return t}
  if(f.type.startsWith('image/'))return'';
  throw new Error('Format tidak didukung. Gunakan PDF, DOCX, TXT, atau gambar.');
}
const guess=t=>{t=t.toLowerCase();let b='',n=1;for(const[k,w]of Object.entries(SUBJ)){const c=w.split(' ').reduce((a,x)=>a+(t.split(x).length-1),0);if(c>n){n=c;b=k}}return b};
const sents=t=>t.replace(/\s+/g,' ').split(/(?<=[.!?])\s+(?=[A-Z0-9])/).map(s=>s.trim()).filter(s=>s.length>30&&s.length<300);
const wds=s=>(s.toLowerCase().match(/[a-z]{4,}/g)||[]).filter(w=>!STOP.has(w));
function summ(t){
  const ss=sents(t),f={};wds(t).forEach(w=>f[w]=(f[w]||0)+1);
  const sc=s=>wds(s).reduce((a,w)=>a+f[w],0)/Math.sqrt(s.length),rank=[...ss].sort((a,b)=>sc(b)-sc(a));
  const top=n=>rank.slice(0,n).sort((a,b)=>ss.indexOf(a)-ss.indexOf(b));
  const defs=ss.map(s=>{const m=s.match(/^(.{3,50}?)\s+(?:adalah|merupakan|yaitu|ialah)\s+/i);return m&&{t:m[1].trim(),d:s}}).filter(Boolean);
  const fm=[...new Set((t.match(/[^\n.]{0,25}[A-Za-z]\s*=\s*[^\n]{1,40}/g)||[]).map(x=>x.trim()))].slice(0,10);
  return{ss,defs,short:top(3),full:top(8),points:top(6),formulas:fm,concl:[...ss.filter(s=>/kesimpulan|jadi,|sehingga|dengan demikian/i.test(s)),...ss.slice(-2)].slice(0,3)};
}
const sh=a=>[...a].sort(()=>Math.random()-.5);
const GEN=new Set('setiap suatu bahwa lebih antara dalam melalui terhadap berupa bagian memiliki menjadi dapat harus besar banyak beberapa lainnya digunakan menggunakan'.split(' '));
const CTX=/^(selain itu|namun|tetapi|sedangkan|oleh karena itu|hal ini|hal tersebut|dengan demikian|ia |dia |mereka |itu |ini |kemudian|lalu|maka )/i;
const cap=w=>w.charAt(0).toUpperCase()+w.slice(1);
/* Soal pilihan ganda dari isi materi: pengertian istilah, kebalikannya, angka, dan melengkapi kalimat. Pengecoh diambil dari materi yang sama. */
function genQ(text,n,lv){
  const ss=[...new Set(sents(text))].filter(s=>s.split(' ').length>=6&&!CTX.test(s)&&!/\b(tersebut|hal ini|hal itu)\b/i.test(s));
  const pick=(a,len)=>{a=[...new Set(a)];if(lv==='sulit')a=a.sort((p,q)=>Math.abs(p.length-len)-Math.abs(q.length-len)).slice(0,6);return sh(a).slice(0,3)};
  const P={D:[],R:[],C:[],N:[]},seen=new Set();
  const defs=ss.map(s=>{const m=s.match(/^(.{3,45}?)\s+(?:adalah|merupakan|yaitu|ialah)\s+(.{20,})$/i);return m&&m[1].split(' ').length<=5?{t:m[1].trim(),d:m[2].replace(/\.+$/,'').trim(),s}:null})
    .filter(x=>x&&x.d.length<=150&&!/\b(adalah|merupakan)\b/i.test(x.d)&&!seen.has(x.t.toLowerCase())&&seen.add(x.t.toLowerCase()));
  if(defs.length>=4)defs.forEach(x=>{
    const od=pick(defs.filter(y=>y!==x).map(y=>y.d),x.d.length),ot=pick(defs.filter(y=>y!==x).map(y=>y.t),x.t.length);
    if(od.length===3)P.D.push({s:x.s,q:`Apa yang dimaksud dengan ${x.t}?`,o:sh([x.d,...od]).map(cap),a:cap(x.d),e:x.s});
    if(ot.length===3)P.R.push({s:x.s,q:`Istilah apakah yang dimaksud: "${cap(x.d)}"?`,o:sh([x.t,...ot]).map(cap),a:cap(x.t),e:x.s});
  });
  const freq={};wds(text).forEach(w=>freq[w]=(freq[w]||0)+1);
  const terms=Object.keys(freq).filter(w=>w.length>=5&&freq[w]>=2&&!GEN.has(w)),R=w=>new RegExp('\\b'+w+'\\b','gi');
  ss.forEach(s=>{
    const low=s.toLowerCase(),c=terms.filter(w=>(low.match(R(w))||[]).length===1&&low.indexOf(w)>3).sort((a,b)=>freq[b]-freq[a])[0];
    if(c){
      const m=s.match(R(c))[0],f=w=>m[0]===m[0].toUpperCase()?cap(w):w;
      const d=pick(terms.filter(w=>w!==c&&!low.includes(w)&&!w.startsWith(c)&&!c.startsWith(w)),c.length);
      if(d.length===3)P.C.push({s,q:`Lengkapi kalimat berikut sesuai materi: "${s.replace(m,'_____')}"`,o:sh([m,...d.map(f)]),a:m,e:s});
    }
    const nm=s.match(/\b\d{1,4}\b/);
    if(nm){
      const v=+nm[0],ds=(v>=1000&&v<=2100?[v-1,v+1,v-2,v+2,v-5,v+5]:[v+1,v-1,v*2,v+10,v-10,Math.round(v/2)]).filter((x,i,a)=>x>0&&x!==v&&a.indexOf(x)===i);
      if(ds.length>=3)P.N.push({s,q:`Lengkapi kalimat berikut sesuai materi: "${s.replace(nm[0],'_____')}"`,o:sh([String(v),...sh(ds).slice(0,3).map(String)]),a:String(v),e:s});
    }
  });
  const ord={mudah:['D','C'],sedang:['D','C','N','R'],sulit:['R','N','C','D']}[lv]||['D','C','N','R'];
  const L=[...ord,...['D','C','N','R'].filter(k=>!ord.includes(k))].map(k=>sh(P[k])),out=[],used=new Set();
  while(out.length<n&&L.some(a=>a.length))for(const a of L){
    while(a.length&&used.has(a[0].s))a.shift();
    if(a.length&&out.length<n){const x=a.shift();used.add(x.s);out.push({t:'mc',q:x.q,o:x.o,a:x.a,e:'Dari materi: '+x.e})}
  }
  return out;
}
const lab=(l,h)=>`<label>${l}${h}</label>`;
const inp=(n,t='text',v='',x='')=>`<input name="${n}" type="${t}" value="${esc(v)}" ${x}>`;
const sel=(n,o,v)=>`<select name="${n}">${o.map(x=>{const[a,b]=Array.isArray(x)?x:[x,x];return`<option value="${esc(a)}"${String(a)===String(v)?' selected':''}>${esc(b)}</option>`}).join('')}</select>`;
function form(title,body,save){
  const m=modal(`<h2>${title}</h2><form id="fm">${body}<p class="err" id="er"></p><button class="btn">Simpan</button></form>`);
  $('#fm',m.el).onsubmit=async e=>{e.preventDefault();const er=$('#er',m.el);
    try{const msg=await save(Object.fromEntries(new FormData(e.target)),er);if(msg){er.textContent=msg;return}m.close();route()}catch(x){er.textContent='Gagal: '+x.message}};
  return m;
}
const matOpts=ms=>[['','— tidak ada —'],...ms.map(m=>[m.id,m.title])];
const hdr=(t,b)=>`<div class="row" style="margin-bottom:14px"><h2 style="margin:0;flex:1">${t}</h2>${b}</div>`;
/* ---------- MATERI ---------- */
MOD.materi=async v=>{
  const q=MQ.toLowerCase(),ms=(await DB.all('materials')).filter(m=>!q||(m.title+m.subject+m.text+m.bab).toLowerCase().includes(q)).sort((a,b)=>b.createdAt-a.createdAt),g={};
  ms.forEach(m=>(g[m.subject||'Lainnya']??=[]).push(m));
  v.innerHTML=`<div class="row" style="margin-bottom:14px"><input id="ms" class="se" placeholder="Cari materi…" value="${esc(MQ)}"><button class="btn" data-act="m-add">+ Tambah materi</button></div>`+(ms.length?Object.entries(g).map(([s,a])=>`<div class="cd" style="margin-bottom:14px"><h3>${esc(s)} (${a.length})</h3>${a.map(m=>`<div class="rw"><span><b>${esc(m.title)}</b><small>${esc([m.bab&&'Bab '+m.bab,m.semester&&'Semester '+m.semester,m.guru].filter(Boolean).join(' • '))}</small></span><button class="btn gh" data-act="m-open" data-id="${m.id}">Buka</button></div>`).join('')}</div>`).join(''):`<div class="cd">${empty(q?'Tidak ada materi yang cocok.':'Belum ada materi. Klik "Tambah materi".')}</div>`);
  $('#ms').oninput=e=>{MQ=e.target.value;clearTimeout(MT);MT=setTimeout(()=>MOD.materi(v).then(()=>{const i=$('#ms');i.focus();i.setSelectionRange(1e3,1e3)}),250)};
};
acts['m-add']=()=>form('Tambah materi',`${lab('Judul *',inp('title','text','','maxlength=100'))}${lab('Mata pelajaran (kosong = dikenali otomatis)',inp('subject','text','','list=sl maxlength=40'))}<datalist id="sl">${Object.keys(SUBJ).map(k=>`<option value="${k}">`).join('')}</datalist><div class="row"><div style="flex:1">${lab('Bab',inp('bab'))}</div><div style="flex:1">${lab('Semester',inp('semester','number','','min=1 max=6'))}</div></div>${lab('Nama guru',inp('guru'))}${lab('Deskripsi',inp('desc'))}${lab('Berkas (PDF, DOCX, TXT, gambar)',inp('f','file','','accept=".pdf,.docx,.txt,image/*"'))}${lab('Atau tempel / ketik teks',`<textarea name="text" rows="5"></textarea>`)}`,async(d,er)=>{
  const file=d.f&&d.f.size?d.f:null;let text=d.text.trim();
  if(!d.title.trim())return'Judul wajib diisi.';
  if(!file&&!text)return'Pilih berkas atau isi teks.';
  if(file&&file.size>25e6)return'Ukuran berkas maksimal 25 MB.';
  er.textContent='Memproses…';let fileId=null;
  if(file){try{text=((await readFile(file)).trim()+'\n'+text).trim()}catch(x){return'Berkas tidak terbaca: '+x.message}
    fileId=await DB.add('files',{blob:file,name:file.name,type:file.type})}
  await DB.add('materials',{title:d.title.trim(),subject:d.subject.trim()||guess(text)||'Lainnya',bab:d.bab.trim()||(text.match(/\bbab\s+(\d+|[ivx]+)/i)||[])[1]||'',semester:d.semester,guru:d.guru.trim(),desc:d.desc.trim(),text,fileId,createdAt:Date.now()});
  toast('Materi tersimpan ✓');
});
const blk=(t,a)=>a.length?`<h3 style="margin-top:14px">${t}</h3><ul style="padding-left:18px;margin:0">${a.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'';
acts['m-open']=async b=>{
  const m=await DB.get('materials',+b.dataset.id),s=summ(m.text||'');
  const o=modal(`<h2>${esc(m.title)}</h2><p class="sm">${esc([m.subject,m.bab&&'Bab '+m.bab,m.guru].filter(Boolean).join(' • '))}</p><p class="sm">Rangkuman dibuat oleh algoritma lokal (ekstraksi kalimat), bukan AI generatif.</p>
  <div class="row"><button class="btn gh" data-act="m-fc" data-id="${m.id}">Buat flashcard</button><button class="btn gh" data-act="m-go" data-t="latihan" data-id="${m.id}">Latihan</button><button class="btn gh" data-act="m-go" data-t="tutor" data-id="${m.id}">Smart Tutor</button>${m.fileId?`<button class="btn gh" data-act="m-file" data-id="${m.fileId}">Berkas asli</button>`:''}<button class="btn gh" onclick="print()">Cetak / PDF</button><button class="btn dg" data-act="m-del" data-id="${m.id}">Hapus</button></div>
  ${blk('Rangkuman singkat',s.short)}${blk('Rangkuman lengkap',s.full)}${blk('Poin penting',s.points)}${blk('Istilah penting',s.defs.slice(0,8).map(x=>x.d))}${blk('Rumus',s.formulas)}${blk('Kesimpulan',s.concl)}
  <details style="margin-top:14px"><summary>Teks lengkap</summary><p style="white-space:pre-wrap">${esc(m.text)||'(Tidak ada teks. Gambar disimpan sebagai berkas asli.)'}</p></details>`);
  o.el.firstChild.classList.add('wide');
};
acts['m-go']=b=>{document.querySelector('.ov')?.remove();if(b.dataset.t==='tutor')TSEL=+b.dataset.id;else QSEL=+b.dataset.id;location.hash='#/'+b.dataset.t};
acts['m-file']=async b=>{const f=await DB.get('files',+b.dataset.id);if(!f)throw new Error('Berkas tidak ditemukan.');const u=URL.createObjectURL(f.blob);open(u,'_blank');setTimeout(()=>URL.revokeObjectURL(u),6e4)};
acts['m-fc']=async b=>{
  const m=await DB.get('materials',+b.dataset.id),ds=summ(m.text||'').defs,ex=(await DB.all('flashcards')).map(c=>c.q);let n=0;
  for(const d of ds){const q=`Apa yang dimaksud dengan ${d.t}?`;if(ex.includes(q))continue;await DB.add('flashcards',{q,a:d.d,matId:m.id,subject:m.subject,box:0,due:iso(new Date())});n++}
  toast(n?`${n} flashcard dibuat ✓`:'Tidak ada istilah baru yang dikenali.');
};
acts['m-del']=async b=>{if(!confirm('Hapus materi ini beserta berkas aslinya?'))return;const m=await DB.get('materials',+b.dataset.id);if(m.fileId)await DB.del('files',m.fileId);await DB.del('materials',m.id);document.querySelector('.ov')?.remove();route()};
acts.del=async b=>{if(!confirm('Hapus item ini?'))return;await DB.del(b.dataset.s,+b.dataset.id);route()};
/* ---------- SMART TUTOR ---------- */
const TPL={a:['Jelaskan dengan sederhana','Jelaskan materi berikut dengan bahasa sederhana untuk siswa SMA/SMK, lengkap dengan contoh sehari-hari.'],b:['Buat rangkuman','Buat rangkuman terstruktur dari materi berikut.'],c:['Berikan contoh soal','Berikan 5 contoh soal beserta pembahasan dari materi berikut.'],d:['Jelaskan rumus','Jelaskan semua rumus pada materi berikut, arti tiap simbol, dan contoh penggunaannya.'],e:['Buat latihan ulangan','Buat 10 soal latihan ulangan (pilihan ganda dan esai) beserta kunci jawaban dari materi berikut.'],f:['Jelaskan bagian yang sulit','Bagian mana dari materi berikut yang paling sulit dipahami? Jelaskan langkah demi langkah.']};
MOD.tutor=async v=>{
  const ms=await DB.all('materials'),ns=(await DB.all('notes')).sort((a,b)=>b.ts-a.ts);
  v.innerHTML=`<div class="cd" style="max-width:720px"><h3>Smart Tutor</h3><p class="sm">Tanpa API: salin prompt ke Claude di browser, lalu tempel jawabannya di sini.</p>`+(ms.length?`<label>Materi<select id="tm">${ms.map(m=>`<option value="${m.id}"${m.id===TSEL?' selected':''}>${esc(m.title)}</option>`).join('')}</select></label><label>Jenis bantuan<select id="tt">${Object.entries(TPL).map(([k,x])=>`<option value="${k}">${x[0]}</option>`).join('')}</select></label><label>Prompt<textarea id="tp" rows="8"></textarea></label><div class="row" style="margin-top:10px"><button class="btn" data-act="t-cp">Salin prompt</button><a class="btn gh" href="https://claude.ai" target="_blank" rel="noopener">Buka Claude</a></div><label>Tempel jawaban Claude di sini<textarea id="tr" rows="6"></textarea></label><button class="btn" style="margin-top:10px" data-act="t-sv">Simpan ke catatan</button>`:empty('Tambahkan materi dulu di menu Materi.'))+`</div><div class="cd" style="max-width:720px;margin-top:14px"><h3>Catatan Tersimpan</h3>${ns.length?ns.map(n=>`<details class="rw" style="display:block"><summary><b>${esc(n.title)}</b> <span class="sm">${new Date(n.ts).toLocaleDateString('id-ID')}</span></summary><p style="white-space:pre-wrap">${esc(n.text)}</p><button class="btn gh" data-act="del" data-s="notes" data-id="${n.id}">Hapus</button></details>`).join(''):empty('Belum ada catatan.')}</div>`;
  if(ms.length){const up=()=>{const m=ms.find(x=>x.id==$('#tm').value);$('#tp').value=`${TPL[$('#tt').value][1]}\n\nMata pelajaran: ${m.subject}\nJudul: ${m.title}\n\nMateri:\n${(m.text||'(tidak ada teks)').slice(0,4000)}`};$('#tm').onchange=$('#tt').onchange=up;up()}
};
acts['t-cp']=async()=>{const t=$('#tp');try{await navigator.clipboard.writeText(t.value)}catch{t.select();document.execCommand('copy')}toast('Prompt disalin ✓')};
acts['t-sv']=async()=>{const t=$('#tr').value.trim();if(!t)return toast('Tempel jawaban Claude dulu.');const m=await DB.get('materials',+$('#tm').value);await DB.add('notes',{matId:m.id,title:`${TPL[$('#tt').value][0]} – ${m.title}`,text:t,ts:Date.now()});toast('Catatan tersimpan ✓');route()};
/* ---------- FLASHCARD ---------- */
const IV=[1,3,7,14,30],st=c=>c.box===0?'Belum paham':c.box<3?'Sedang':'Paham';
MOD.flashcard=async v=>{
  const cs=await DB.all('flashcards'),td=iso(new Date()),due=cs.filter(c=>c.due<=td&&!FS.has(c.id)),c=due[0];
  v.innerHTML=hdr('Flashcard','<button class="btn" data-act="f-add">+ Kartu baru</button>')+`<div class="g"><div class="cd s2">${c?`<p class="sm">${due.length} kartu perlu diulang${c.subject?' • '+esc(c.subject):''}</p><h2>${esc(c.q)}</h2>${FSHOW?`<p>${esc(c.a)}</p><div class="row"><button class="btn gh" data-act="f-r" data-id="${c.id}" data-r="0">Tidak paham</button><button class="btn gh" data-act="f-r" data-id="${c.id}" data-r="1">Sedang</button><button class="btn" data-act="f-r" data-id="${c.id}" data-r="2">Sudah paham</button></div>`:'<button class="btn" data-act="f-show">Lihat jawaban</button>'}`:empty(cs.length?'Semua kartu sudah diulang. Kembali lagi nanti.':'Belum ada kartu. Buat manual atau dari halaman materi.')}</div><div class="cd"><h3>Statistik Hafalan</h3>${['Belum paham','Sedang','Paham'].map(s=>`<div class="rw"><span>${s}</span><b>${cs.filter(x=>st(x)===s).length}</b></div>`).join('')}<div class="rw"><span>Total kartu</span><b>${cs.length}</b></div></div></div><div class="cd" style="margin-top:16px"><h3>Semua Kartu</h3>${cs.length?cs.map(x=>`<div class="rw"><span>${esc(x.q)}<small>${st(x)} • ulang ${fmtD(x.due)}</small></span><button class="btn gh" data-act="del" data-s="flashcards" data-id="${x.id}">Hapus</button></div>`).join(''):empty('—')}</div>`;
};
acts['f-add']=async()=>{const ms=await DB.all('materials');form('Kartu baru',`${lab('Pertanyaan *',`<textarea name="q" rows="2"></textarea>`)}${lab('Jawaban *',`<textarea name="a" rows="3"></textarea>`)}${lab('Materi terkait',sel('mat',matOpts(ms),''))}`,async d=>{
  if(!d.q.trim()||!d.a.trim())return'Pertanyaan dan jawaban wajib diisi.';const m=ms.find(x=>x.id==d.mat);
  await DB.add('flashcards',{q:d.q.trim(),a:d.a.trim(),matId:m?m.id:null,subject:m?m.subject:'',box:0,due:iso(new Date())})})};
acts['f-show']=()=>{FSHOW=true;route()};
acts['f-r']=async b=>{const c=await DB.get('flashcards',+b.dataset.id),r=+b.dataset.r;c.box=r===0?0:r===1?1:Math.min(c.box+1,4);const d=new Date();d.setDate(d.getDate()+(r===0?0:IV[c.box]));c.due=iso(d);await DB.put('flashcards',c);FS.add(c.id);FSHOW=false;route()};
/* ---------- JADWAL ---------- */
MOD.jadwal=async v=>{
  const a=await DB.all('schedule');
  v.innerHTML=hdr('Jadwal Pelajaran','<button class="btn" data-act="j-add">+ Tambah jadwal</button>')+(a.length?[1,2,3,4,5,6,7].map(d=>{const x=a.filter(s=>+s.day===d).sort((p,q)=>p.start.localeCompare(q.start));return x.length?`<div class="cd" style="margin-bottom:14px"><h3>${DAYS[d]}</h3>${x.map(s=>`<div class="rw"><span><b>${esc(s.subject)}</b><small>${esc(s.start)}–${esc(s.end)} ${esc([s.guru,s.room].filter(Boolean).join(' • '))}</small></span><span class="row">${s.matId?`<button class="btn gh" data-act="m-open" data-id="${s.matId}">Materi</button>`:''}<button class="btn gh" data-act="j-add" data-id="${s.id}">Ubah</button><button class="btn gh" data-act="del" data-s="schedule" data-id="${s.id}">Hapus</button></span></div>`).join('')}</div>`:''}).join(''):`<div class="cd">${empty('Belum ada jadwal. Klik "Tambah jadwal".')}</div>`);
};
acts['j-add']=async b=>{
  const id=+b.dataset.id||0,s=id?await DB.get('schedule',id):{day:new Date().getDay()||1,start:'07:00',end:'08:30'},ms=await DB.all('materials');
  form(id?'Ubah jadwal':'Tambah jadwal',`${lab('Hari',sel('day',[1,2,3,4,5,6,7].map(i=>[i,DAYS[i]]),s.day))}<div class="row"><div style="flex:1">${lab('Mulai',inp('start','time',s.start))}</div><div style="flex:1">${lab('Selesai',inp('end','time',s.end))}</div></div>${lab('Mata pelajaran *',inp('subject','text',s.subject||'','maxlength=40'))}${lab('Guru',inp('guru','text',s.guru||''))}${lab('Ruang kelas',inp('room','text',s.room||''))}${lab('Materi terkait',sel('matId',matOpts(ms),s.matId||''))}`,async d=>{
    if(!d.subject.trim())return'Mata pelajaran wajib diisi.';if(!d.start||!d.end||d.end<=d.start)return'Jam selesai harus setelah jam mulai.';
    await DB.put('schedule',{...s,day:+d.day,start:d.start,end:d.end,subject:d.subject.trim(),guru:d.guru.trim(),room:d.room.trim(),matId:d.matId?+d.matId:null})});
};
/* ---------- TUGAS & PERSIAPAN ULANGAN ---------- */
const TYPES=['PR','Tugas','Praktikum','Presentasi','Ulangan','Ujian'];
MOD.tugas=async v=>{
  const a=(await DB.all('tasks')).sort((x,y)=>(x.done-y.done)||x.due.localeCompare(y.due)),td=iso(new Date());
  v.innerHTML=hdr('Tugas & Ulangan','<button class="btn" data-act="tg-add">+ Tambah</button>')+`<div class="cd">${a.length?a.map(t=>`<div class="rw"><span style="${t.done?'opacity:.5;text-decoration:line-through':''}"><b>${esc(t.title)}</b><small>${esc(t.type)}${t.subject?' • '+esc(t.subject):''} • ${fmtD(t.due)}${!t.done&&t.due<td?' • terlambat':''}</small></span><span class="row"><button class="btn gh" data-act="tg-tog" data-id="${t.id}">${t.done?'Buka lagi':'Selesai'}</button>${/ulangan|ujian/i.test(t.type)&&!t.done?`<button class="btn" data-act="tg-prep" data-id="${t.id}">Persiapan</button>`:''}<button class="btn gh" data-act="del" data-s="tasks" data-id="${t.id}">Hapus</button></span></div>`).join(''):empty('Belum ada tugas atau ulangan.')}</div>`;
};
acts['tg-add']=()=>form('Tambah tugas / ulangan',`${lab('Judul *',inp('title','text','','maxlength=100'))}${lab('Jenis',sel('type',TYPES,'Tugas'))}${lab('Mata pelajaran',inp('subject'))}${lab('Deadline / tanggal *',inp('due','date',iso(new Date())))}`,async d=>{
  if(!d.title.trim())return'Judul wajib diisi.';if(!d.due)return'Tanggal wajib diisi.';
  await DB.add('tasks',{title:d.title.trim(),type:d.type,subject:d.subject.trim(),due:d.due,done:0})});
acts['tg-tog']=async b=>{const t=await DB.get('tasks',+b.dataset.id);t.done=t.done?0:1;await DB.put('tasks',t);route()};
acts['tg-prep']=async b=>{
  const t=await DB.get('tasks',+b.dataset.id),sj=(t.subject||'').toLowerCase(),ms=(await DB.all('materials')).filter(m=>sj&&m.subject.toLowerCase()===sj);
  const fc=await DB.all('flashcards'),qh=await DB.all('quizHistory'),left=Math.max(1,Math.ceil((new Date(t.due)-new Date(iso(new Date())))/864e5));
  const rd=ms.length?Math.round(ms.reduce((a,m)=>a+(fc.some(c=>c.matId===m.id)?.5:0)+(qh.some(q=>q.matId===m.id&&q.score>=70)?.5:0),0)/ms.length*100):0,per=Math.ceil(ms.length/Math.min(left,Math.max(ms.length,1)));
  const o=modal(`<h2>Persiapan: ${esc(t.title)}</h2><p class="sm">${left} hari lagi • ${fmtD(t.due)}</p>${ms.length?`<b>Kesiapan: ${rd}%</b><div class="bar" style="background:var(--sf)"><i style="width:${rd}%;background:var(--pr)"></i></div><p class="sm">Kesiapan = tiap materi punya flashcard (50%) dan nilai latihan ≥70 (50%).</p><h3>Rencana belajar</h3>${ms.map((m,i)=>`<div class="rw"><span>Hari ${Math.floor(i/per)+1}: <b>${esc(m.title)}</b></span><span class="row"><button class="btn gh" data-act="m-open" data-id="${m.id}">Buka</button><button class="btn gh" data-act="m-go" data-t="latihan" data-id="${m.id}">Latihan</button></span></div>`).join('')}`:empty('Belum ada materi dengan mata pelajaran "'+esc(t.subject||'?')+'". Isi mata pelajaran ulangan sama persis dengan materi.')}`);
  o.el.firstChild.classList.add('wide');
};
/* ---------- LATIHAN SOAL ---------- */
function startQ(qs,m,tm){
  clearInterval(QZ&&QZ.iv);QZ={qs,i:0,ans:{},m,tm,end:tm?Date.now()+tm*6e4:0,res:null};
  if(tm)QZ.iv=setInterval(()=>{const e=$('#tmr'),s=Math.max(0,Math.round((QZ.end-Date.now())/1e3));if(e)e.textContent=`Sisa ${Math.floor(s/60)}:${pad(s%60)}`;if(!s)finish()},1000);
}
function grade(q,a){a=(a||'').trim();if(!a)return 0;
  if(q.t==='essay'){const w=[...new Set(wds(q.ref))];return w.length&&w.filter(x=>a.toLowerCase().includes(x)).length/w.length>=.4?1:0}
  return a.toLowerCase()===String(q.a).toLowerCase()?1:0}
function saveAns(){const t=$('#qa');if(t&&QZ)QZ.ans[QZ.i]=t.value}
async function finish(){
  if(!QZ||QZ.res)return;saveAns();clearInterval(QZ.iv);
  const r=QZ.qs.map((q,i)=>grade(q,QZ.ans[i])),right=r.reduce((a,b)=>a+b,0);QZ.res={r,right,score:Math.round(right/QZ.qs.length*100)};
  await DB.add('quizHistory',{matId:QZ.m.id,title:QZ.m.title,subject:QZ.m.subject,score:QZ.res.score,right,total:QZ.qs.length,ts:Date.now()});
  await DB.add('studyLog',{date:iso(new Date()),ts:Date.now(),type:'latihan'});
  if(location.hash==='#/latihan')route();
}
function qView(v){
  const q=QZ.qs[QZ.i],a=QZ.ans[QZ.i],ch=o=>`<button class="op${a===o?' on':''}" data-act="q-a" data-v="${esc(o)}">${esc(o)}</button>`;
  v.innerHTML=`<div class="cd" style="max-width:640px"><div class="row"><b>Soal ${QZ.i+1} dari ${QZ.qs.length}</b><span class="sm" style="margin-left:auto" id="tmr"></span></div>${QZ.note&&!QZ.i?`<p class="sm">${esc(QZ.note)}</p>`:''}<p style="font-size:17px">${esc(q.q)}</p>${q.t==='mc'?q.o.map(ch).join(''):q.t==='tf'?['Benar','Salah'].map(ch).join(''):`<textarea id="qa" class="se" style="width:100%" rows="${q.t==='essay'?5:1}" placeholder="Jawabanmu">${esc(a||'')}</textarea>`}<div class="row" style="margin-top:14px"><button class="btn gh" data-act="q-n" data-d="-1" ${QZ.i?'':'disabled'}>Sebelumnya</button>${QZ.i<QZ.qs.length-1?'<button class="btn" data-act="q-n" data-d="1">Selanjutnya</button>':''}<button class="btn" data-act="q-f">Selesai</button></div></div>`;
}
function rView(v){
  const R=QZ.res;
  v.innerHTML=`<div class="cd" style="max-width:640px"><h3>Hasil: ${esc(QZ.m.title)}</h3><div class="big">${R.score}</div><p class="sm">${R.right} dari ${QZ.qs.length} benar</p><div class="row"><button class="btn" data-act="q-x">Latihan baru</button>${R.right<QZ.qs.length?'<button class="btn gh" data-act="q-r">Ulangi soal salah</button>':''}</div></div>`+QZ.qs.map((q,i)=>`<div class="cd" style="max-width:640px;margin-top:12px"><b class="${R.r[i]?'ok':'bad'}">${R.r[i]?'✓ Benar':'✗ Salah'}</b><p>${esc(q.q)}</p><p class="sm">Jawabanmu: ${esc(QZ.ans[i]||'(kosong)')}${q.t==='essay'?'':'<br>Jawaban benar: '+esc(q.a)}<br>Pembahasan: ${esc(q.e)}</p></div>`).join('');
}
MOD.latihan=async v=>{
  if(QZ)return QZ.res?rView(v):qView(v);
  const ms=await DB.all('materials'),h=(await DB.all('quizHistory')).sort((a,b)=>b.ts-a.ts).slice(0,8);
  v.innerHTML=`<div class="cd" style="max-width:640px"><h3>Latihan Soal</h3>`+(ms.length?`<form id="qf">${lab('Materi',sel('mat',ms.map(m=>[m.id,m.title]),QSEL))}${lab('Jumlah soal (3–30)',inp('n','number',10,'min=3 max=30'))}${lab('Tingkat kesulitan',sel('lv',['mudah','sedang','sulit'],'sedang'))}${lab('Timer menit (0 = tanpa timer)',inp('tm','number',10,'min=0 max=120'))}<p class="err" id="er"></p><button class="btn">Mulai</button></form><p class="sm">Semua soal berbentuk pilihan ganda dan dibuat dari kalimat pada materimu, tanpa data luar. Mudah: pengertian istilah. Sedang: campuran. Sulit: kebalikan definisi, angka, dan pengecoh yang mirip.</p>`:empty('Tambahkan materi dulu di menu Materi.'))+`</div><div class="cd" style="max-width:640px;margin-top:14px"><h3>Riwayat Nilai</h3>${h.length?h.map(x=>`<div class="rw"><span>${esc(x.title)}<small>${new Date(x.ts).toLocaleDateString('id-ID')} • ${x.right}/${x.total} benar</small></span><b>${x.score}</b></div>`).join(''):empty('Belum ada riwayat.')}</div>`;
  const f=$('#qf');
  if(f)f.onsubmit=e=>{e.preventDefault();const d=Object.fromEntries(new FormData(f)),m=ms.find(x=>x.id==d.mat),n=+d.n,tm=+d.tm;
    if(!(n>=3&&n<=30)||!(tm>=0&&tm<=120))return $('#er').textContent='Jumlah soal 3–30 dan timer 0–120 menit.';
    const qs=genQ(m.text||'',n,d.lv);
    if(qs.length<3)return $('#er').textContent='Materi belum cukup untuk soal pilihan ganda yang bermutu. Butuh minimal sekitar 8 kalimat lengkap, sebaiknya dengan kalimat pengertian seperti "X adalah …".';
    startQ(qs,m,tm);QZ.note=qs.length<n?`Hanya ${qs.length} soal bermutu yang bisa dibuat dari materi ini (diminta ${n}). Tambah teks materi agar soal lebih banyak.`:'';route()};
};
Object.assign(acts,{
  'q-a':b=>{QZ.ans[QZ.i]=b.dataset.v;qView($('#view'))},
  'q-n':b=>{saveAns();QZ.i+=+b.dataset.d;qView($('#view'))},
  'q-f':()=>finish(),
  'q-x':()=>{QZ=null;route()},
  'q-r':()=>{startQ(QZ.qs.filter((q,i)=>!QZ.res.r[i]),QZ.m,QZ.tm);route()}
});
/* ---------- ANALISIS ---------- */
MOD.analisis=async v=>{
  const h=(await DB.all('quizHistory')).sort((a,b)=>a.ts-b.ts),sc=h.map(x=>x.score);
  if(!h.length){v.innerHTML=`<div class="cd">${empty('Belum ada data. Kerjakan latihan soal agar analisis muncul.')}</div>`;return}
  const by={};h.forEach(x=>(by[x.subject||'Lainnya']??=[]).push(x.score));
  const av=a=>a.reduce((p,c)=>p+c,0)/a.length,sj=Object.entries(by).map(([k,a])=>[k,av(a)]),W=300,H=110,X=i=>sc.length>1?i/(sc.length-1)*W:W/2,Y=s=>H-s/100*H;
  const ls=a=>a.length?a.map(x=>`<div class="rw"><span>${esc(x[0])}</span><b>${x[1].toFixed(0)}</b></div>`).join(''):empty('—');
  v.innerHTML=`<div class="g"><div class="cd"><h3>Nilai Rata-rata</h3><div class="big">${av(sc).toFixed(1)}</div></div><div class="cd"><h3>Tertinggi / Terendah</h3><div class="big">${Math.max(...sc)} / ${Math.min(...sc)}</div></div><div class="cd s2"><h3>Perkembangan Nilai</h3><svg viewBox="-10 -8 ${W+20} ${H+16}" style="width:100%" role="img" aria-label="Grafik nilai"><polyline fill="none" stroke="var(--pr)" stroke-width="2.5" points="${sc.map((s,i)=>X(i)+','+Y(s)).join(' ')}"/>${sc.map((s,i)=>`<circle r="3.5" fill="var(--pr)" cx="${X(i)}" cy="${Y(s)}"/>`).join('')}</svg><p class="sm">${sc.length} latihan, berurutan menurut waktu.</p></div><div class="cd"><h3>Materi Dikuasai (≥75)</h3>${ls(sj.filter(x=>x[1]>=75))}</div><div class="cd"><h3>Perlu Dipelajari (&lt;75)</h3>${ls(sj.filter(x=>x[1]<75))}</div></div>`;
};
