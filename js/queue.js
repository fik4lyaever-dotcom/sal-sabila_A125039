/* Antrean online: baca di tempat & pengambilan buku */
const Queue={
 key:(d,s,t)=>d+'|'+s+'|'+t,
 sweep(){const db=Store.get(),t=Store.today(),m=Store.nowMin();let ch=false;
  db.queues.forEach(q=>{if(q.status!=='Menunggu')return;const sm=+q.slot.slice(0,2)*60+ +q.slot.slice(3,5);
   if(q.date<t||(q.date===t&&m>sm+15)){q.status='Terlambat';ch=true;Store.notify(q.userId,`Antrean ${q.number} terlambat (toleransi 15 menit). Anda bisa meminta antrean ulang.`,'ql-'+q.id)}});if(ch)Store.save()},
 cap(d,s,t){const st=Store.get().settings,k=Queue.key(d,s,t);return st.capacity[k]!=null?st.capacity[k]:st.defaultCapacity},
 closed(d,s,t){return!!Store.get().settings.closed[Queue.key(d,s,t)]},
 used(d,s,t){return Store.get().queues.filter(q=>q.date===d&&q.slot===s&&q.type===t&&!['Dibatalkan','Terlambat'].includes(q.status)).length},
 free(d,s,t){return Math.max(0,Queue.cap(d,s,t)-Queue.used(d,s,t))},
 dates(){const r=[],t=Store.today();for(let i=0;i<8;i++){const d=Store.addDays(t,i);if(Store.isOpen(d))r.push(d)}return r},
 bookable(d,s){return d>Store.today()||(d===Store.today()&&Store.nowMin()<s.em)},
 take(u,o){const db=Store.get(),{type,date,slot,loanId}=o;
  if(u.status!=='Aktif')return{error:'Akun tidak aktif.'};
  if(!['read','pickup'].includes(type))return{error:'Layanan tidak valid.'};
  if(!Queue.dates().includes(date))return{error:'Tanggal di luar jam/hari operasional atau lebih dari 7 hari.'};
  const s=Store.sessions(date).find(x=>x.id===slot);if(!s||!Queue.bookable(date,s))return{error:'Sesi tidak tersedia.'};
  if(Queue.closed(date,slot,type))return{error:'Sesi ditutup admin.'};if(Queue.free(date,slot,type)<1)return{error:'Sesi sudah penuh.'};
  if(db.queues.some(q=>q.userId===u.id&&q.type===type&&q.date===date&&['Menunggu','Dipanggil','Dilayani'].includes(q.status)))return{error:'Anda sudah punya antrean aktif untuk layanan ini di tanggal tersebut.'};
  if(type==='pickup'){const l=db.loans.find(x=>x.id===loanId&&x.userId===u.id&&x.status==='Disetujui');if(!l)return{error:'Pilih pengajuan yang sudah disetujui.'};
   if(db.queues.some(q=>q.loanId===loanId&&['Menunggu','Dipanggil','Dilayani'].includes(q.status)))return{error:'Pengajuan ini sudah punya jadwal pengambilan.'}}
  const ck=date+'|'+type,seq=(db.counters.queue[ck]||0)+1;db.counters.queue[ck]=seq;
  const q={id:'Q'+Date.now().toString(36)+seq,userId:u.id,type,date,slot,seq,number:(type==='read'?'B-':'P-')+String(seq).padStart(3,'0'),status:'Menunggu',loanId:type==='pickup'?loanId:null,createdAt:Store.today()};
  db.queues.push(q);Store.save();
  Store.notify(u.id,type==='pickup'?`Jadwal pengambilan: ${Store.fmtDate(date)} sesi ${slot} WITA, antrean ${q.number}.`:`Antrean baca ${q.number}: ${Store.fmtDate(date)} sesi ${slot} WITA.`);return{queue:q}},
 cancel(u,id){const q=Store.get().queues.find(x=>x.id===id&&x.userId===u.id);if(!q||q.status!=='Menunggu')return'Antrean tidak dapat dibatalkan.';q.status='Dibatalkan';Store.save();return null},
 position(q){return Store.get().queues.filter(x=>x.date===q.date&&x.slot===q.slot&&x.type===q.type&&['Menunggu','Dipanggil'].includes(x.status)&&x.seq<q.seq).length+1},
 setStatus(id,st,admin){const q=Store.get().queues.find(x=>x.id===id);q.status=st;Store.save();
  const msg={Dipanggil:`Nomor antrean ${q.number} dipanggil. Silakan menuju petugas.`,Dilayani:`Antrean ${q.number} sedang dilayani.`,Selesai:`Antrean ${q.number} selesai.`,Terlambat:`Antrean ${q.number} dilewati karena terlambat. Anda dapat meminta antrean ulang.`}[st];
  if(msg)Store.notify(q.userId,msg);Store.log(admin,`Antrean ${q.number} (${q.date}) -> ${st}`)}
};
const qBadge=s=>`<span class="badge ${{Menunggu:'info',Dipanggil:'ok',Dilayani:'ok',Selesai:'',Terlambat:'warn',Dibatalkan:'warn'}[s]||''}">${esc(s)}</span>`;
const SV={read:'📖 Baca di Tempat',pickup:'📕 Pengambilan Buku'};
Pages.antrean=function(){
 const u=Auth.user(),p=new URLSearchParams(location.search),st=window.__qs||(window.__qs={type:p.get('type')==='pickup'?'pickup':'read',date:'',loan:p.get('loan')||''});
 const dates=Queue.dates();if(!dates.includes(st.date))st.date=dates.find(d=>Store.sessions(d).some(s=>Queue.bookable(d,s)))||dates[0]||'';
 const db=Store.get(),appr=db.loans.filter(l=>l.userId===u.id&&l.status==='Disetujui'&&!db.queues.some(q=>q.loanId===l.id&&['Menunggu','Dipanggil','Dilayani'].includes(q.status)));
 if(st.type==='pickup'&&!appr.some(l=>l.id===st.loan))st.loan=appr[0]?appr[0].id:'';
 const sess=Store.sessions(st.date);
 const mine=db.queues.filter(q=>q.userId===u.id&&['Menunggu','Dipanggil','Dilayani'].includes(q.status)).sort((a,b)=>a.date.localeCompare(b.date));
 $('#main').innerHTML=`<h1 class="page-title">🎫 Antrean Online</h1><section class="card"><div class="tabs">${Object.keys(SV).map(k=>`<button class="tab ${st.type===k?'on':''}" data-act="qType" data-v="${k}">${SV[k]}</button>`).join('')}</div>
 ${st.type==='read'?'<p class="muted">Baca buku langsung di perpustakaan tanpa meminjam. Buku tidak boleh dibawa pulang tanpa transaksi peminjaman. Jaga ketenangan; datang tepat waktu (toleransi 15 menit).</p>':appr.length?`<label>Pengajuan yang disetujui<select id="qLoan">${appr.map(l=>`<option value="${l.id}" ${l.id===st.loan?'selected':''}>${esc(Books.find(l.bookId).title)} (${l.id})</option>`).join('')}</select></label>`:'<p class="form-error">Belum ada pengajuan yang disetujui admin. <a href="peminjaman.html">Lihat peminjaman</a>.</p>'}
 <label>Tanggal<select id="qDate">${dates.map(d=>`<option value="${d}" ${d===st.date?'selected':''}>${Store.fmtDate(d)}</option>`).join('')}</select></label>
 <div class="slots">${sess.map(s=>{const free=Queue.free(st.date,s.id,st.type),cl=Queue.closed(st.date,s.id,st.type),ok=Queue.bookable(st.date,s)&&!cl&&free>0&&(st.type==='read'||st.loan);return `<div class="slot ${ok?'':'off'}"><b>${s.start}–${s.end} WITA</b><small>${cl?'Ditutup':Queue.bookable(st.date,s)?`Sisa ${free} dari ${Queue.cap(st.date,s.id,st.type)}`:'Sudah lewat'}</small><button class="btn small" data-act="qTake" data-slot="${s.id}" ${ok?'':'disabled'}>Ambil Antrean</button></div>`}).join('')||'<p class="empty">Tidak ada sesi.</p>'}</div><p class="muted small">Jadwal hanya ditawarkan pada jam operasional (maks. 7 hari ke depan; hari libur dikecualikan).</p></section>
 <section class="section"><h2>Antrean Aktif Saya</h2>${mine.length?mine.map(q=>`<div class="card loan"><div class="row between"><b>${esc(q.number)} • ${SV[q.type]}</b>${qBadge(q.status)}</div><p>${Store.fmtDate(q.date)} • sesi ${esc(q.slot)} WITA</p><p class="muted small">Posisi antrean: ${Queue.position(q)}${q.loanId?' • '+q.loanId:''}</p>${q.status==='Menunggu'?`<button class="btn small ghost" data-act="qCancel" data-id="${q.id}">Batalkan</button>`:''}</div>`).join(''):'<p class="empty">Tidak ada antrean aktif.</p>'}<a class="small-link" href="riwayat.html">Lihat riwayat antrean →</a></section>`;
 const d=$('#qDate');if(d)d.addEventListener('change',()=>{st.date=d.value;Pages.antrean()});const l=$('#qLoan');if(l)l.addEventListener('change',()=>{st.loan=l.value})};
Act.qType=b=>{window.__qs.type=b.dataset.v;Pages.antrean()};
Act.qTake=b=>{const st=window.__qs,r=Queue.take(Auth.user(),{type:st.type,date:st.date,slot:b.dataset.slot,loanId:st.loan});toast(r.error||`Berhasil! Nomor antrean ${r.queue.number}.`,r.error?'warn':'ok');App.refresh()};
Act.qCancel=async b=>{if(await confirmBox('Batalkan antrean ini?')){const e=Queue.cancel(Auth.user(),b.dataset.id);toast(e||'Antrean dibatalkan.',e?'warn':'ok');App.refresh()}};
Act.requeue=b=>{const q=Store.get().queues.find(x=>x.id===b.dataset.id);window.__qs=null;location.href='antrean.html?type='+q.type+(q.loanId?'&loan='+q.loanId:'')};
