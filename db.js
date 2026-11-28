'use strict';
/* SMART STUDY – lapisan IndexedDB (gratis, lokal di perangkat) */
const DB=(()=>{
  const NAME='smartstudy',VER=1;
  // Semua store memakai id otomatis, kecuali settings (key-value).
  const STORES=['materials','files','notes','schedule','tasks','flashcards','quizHistory','studyLog'];
  const ALL=[...STORES,'settings'];
  let db=null;
  const open=()=>db?Promise.resolve(db):new Promise((res,rej)=>{
    if(!window.indexedDB)return rej(new Error('Browser ini tidak mendukung IndexedDB.'));
    const r=indexedDB.open(NAME,VER);
    r.onupgradeneeded=()=>{
      const d=r.result;
      STORES.forEach(s=>{if(!d.objectStoreNames.contains(s))d.createObjectStore(s,{keyPath:'id',autoIncrement:true})});
      if(!d.objectStoreNames.contains('settings'))d.createObjectStore('settings',{keyPath:'key'});
    };
    r.onsuccess=()=>{db=r.result;db.onversionchange=()=>{db.close();db=null};res(db)};
    r.onerror=()=>rej(r.error);
    r.onblocked=()=>rej(new Error('Database terblokir. Tutup tab SMART STUDY lainnya.'));
  });
  const tx=(s,mode,fn)=>open().then(d=>new Promise((res,rej)=>{
    const t=d.transaction(s,mode),req=fn(t.objectStore(s));
    t.oncomplete=()=>res(req?req.result:undefined);
    t.onerror=t.onabort=()=>rej(t.error||new Error('Transaksi database gagal.'));
  }));
  return{
    open,STORES:ALL,
    add:(s,v)=>tx(s,'readwrite',o=>o.add(v)),
    put:(s,v)=>tx(s,'readwrite',o=>o.put(v)),
    get:(s,k)=>tx(s,'readonly',o=>o.get(k)),
    all:s=>tx(s,'readonly',o=>o.getAll()),
    del:(s,k)=>tx(s,'readwrite',o=>o.delete(k)),
    clear:s=>tx(s,'readwrite',o=>o.clear()),
    count:s=>tx(s,'readonly',o=>o.count()),
    async exportAll(){
      const out={app:'SMART STUDY',version:1,exportedAt:new Date().toISOString(),data:{}};
      for(const s of ALL)out.data[s]=await Promise.all((await this.all(s)).map(async r=>r.blob instanceof Blob?{...r,b64:1,blob:await new Promise(res=>{const f=new FileReader();f.onload=()=>res(f.result);f.readAsDataURL(r.blob)})}:r));
      return out;
    },
    async importAll(j){
      if(!j||j.app!=='SMART STUDY'||typeof j.data!=='object')throw new Error('Berkas bukan backup SMART STUDY.');
      for(const s of ALL){
        await this.clear(s);
        for(let v of Array.isArray(j.data[s])?j.data[s]:[]){if(v.b64){v={...v,blob:await(await fetch(v.blob)).blob()};delete v.b64}await this.put(s,v)}
      }
    },
    async wipe(){for(const s of ALL)await this.clear(s)}
  };
})();
