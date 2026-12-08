/* Logika peminjaman, pengembalian, denda, pembayaran + halaman Peminjaman */
const ACTIVE_LOAN=['Diajukan','Disetujui','Dipinjam'];
const Borrow={
 ageOf(u){if(!u||!u.birth)return null;const t=Store.today();let a=+t.slice(0,4)-+u.birth.slice(0,4);if(t.slice(5)<u.birth.slice(5))a--;return a},
 mine(uid){return Store.get().loans.filter(l=>l.userId===uid)},
 active(uid){return Borrow.mine(uid).find(l=>ACTIVE_LOAN.includes(l.status))},
 owed(l){return['Dikembalikan','Hilang'].includes(l.status)?Math.max(0,(l.fine||0)+(l.damageFee||0)-(l.paid||0)):0},
 outstanding(uid){return Borrow.mine(uid).reduce((s,l)=>s+Borrow.owed(l),0)},
 dueEff(l){return Store.isOpen(l.dueAt)?l.dueAt:Store.nextOpen(l.dueAt)},
 lateDays(l,end){return Math.max(0,Store.diffDays(end,Borrow.dueEff(l)))},
 reserved(bid){return Store.get().loans.filter(l=>l.bookId===bid&&l.status==='Disetujui').length},
 check(u,b){
  if(!u)return'Silakan login terlebih dahulu.';if(u.status!=='Aktif')return'Akun Anda tidak aktif.';
  if(!b||b.archived)return'Buku tidak tersedia.';if(b.stock<1)return'Stok buku sedang habis.';
  if(Borrow.active(u.id))return'Anda sudah memiliki satu pengajuan/peminjaman aktif. Maksimal satu buku dalam satu waktu.';
  if(Borrow.outstanding(u.id)>0)return'Anda masih memiliki tanggungan '+Store.rupiah(Borrow.outstanding(u.id))+'. Selesaikan dahulu.';
  if(!Books.canView(u,b))return'Buku ini untuk usia '+b.age+'. Isi tanggal lahir di profil atau pilih buku sesuai usia.';
  return null},
 needGuardian(u){const a=Borrow.ageOf(u);return a!==null&&a<18},
 request(u,bid,o){const db=Store.get(),b=Books.find(bid),e=Borrow.check(u,b);if(e)return{error:e};
  if(!o.agree)return{error:'Anda harus menyetujui syarat dan ketentuan.'};
  if(Borrow.needGuardian(u)&&(!o.guardian||!String(o.guardianName||'').trim()))return{error:'Pengguna di bawah 18 tahun memerlukan persetujuan orang tua/wali (isi nama wali).'};
  const l={id:'LN-'+String(++db.counters.loan).padStart(5,'0'),userId:u.id,bookId:bid,status:'Diajukan',requestedAt:Store.today(),
   consent:{version:db.settings.termsVersion,at:Store.today()+' '+Store.hm(Store.nowMin()),guardian:Borrow.needGuardian(u)?String(o.guardianName).trim():''},fine:0,damageFee:0,paid:0};
  db.loans.push(l);Store.save();Store.notify(u.id,`Pengajuan "${b.title}" diterima dan menunggu persetujuan admin.`);return{loan:l}},
 cancel(u,id){const l=Store.get().loans.find(x=>x.id===id&&x.userId===u.id);if(!l||l.status!=='Diajukan')return'Hanya pengajuan yang belum disetujui yang bisa dibatalkan.';l.status='Dibatalkan';Store.save();return null},
 approve(id,admin){const db=Store.get(),l=db.loans.find(x=>x.id===id),b=Books.find(l.bookId);if(l.status!=='Diajukan')return'Status tidak valid.';
  if(b.stock-Borrow.reserved(b.id)<1)return'Stok belum cukup untuk disetujui (sudah dicadangkan pengajuan lain).';
  l.status='Disetujui';l.decidedAt=Store.today();Store.save();Store.notify(l.userId,`Pengajuan "${b.title}" disetujui. Silakan pilih jadwal pengambilan di menu Peminjaman/Antrean.`);Store.log(admin,`Menyetujui ${l.id}`);return null},
 reject(id,reason,admin){const l=Store.get().loans.find(x=>x.id===id);if(l.status!=='Diajukan')return'Status tidak valid.';if(!String(reason||'').trim())return'Alasan penolakan wajib diisi.';
  l.status='Ditolak';l.reason=reason.trim();Store.save();Store.notify(l.userId,`Pengajuan ${Books.find(l.bookId).title} ditolak. Alasan: ${l.reason}`);Store.log(admin,`Menolak ${l.id}: ${l.reason}`);return null},
 voidApproved(id,admin){const l=Store.get().loans.find(x=>x.id===id);if(l.status!=='Disetujui')return'Status tidak valid.';l.status='Dibatalkan';
  Store.get().queues.forEach(q=>{if(q.loanId===id&&['Menunggu','Dipanggil'].includes(q.status))q.status='Dibatalkan'});Store.save();Store.notify(l.userId,'Pengajuan dibatalkan admin (buku tidak diambil).');Store.log(admin,`Membatalkan ${l.id} (tidak diambil)`);return null},
 handover(id,admin){const db=Store.get(),l=db.loans.find(x=>x.id===id),b=Books.find(l.bookId);
  if(l.status!=='Disetujui')return'Hanya pengajuan yang disetujui yang dapat diserahkan.';if(b.stock<1)return'Stok 0, tidak dapat diserahkan.';
  b.stock--;l.status='Dipinjam';l.borrowedAt=Store.today();l.dueAt=Store.addDays(l.borrowedAt,db.settings.loanDays);
  db.queues.forEach(q=>{if(q.loanId===id&&['Menunggu','Dipanggil','Dilayani'].includes(q.status))q.status='Selesai'});
  Store.save();Store.notify(l.userId,`Buku "${b.title}" diserahkan. Jatuh tempo ${Store.fmtDate(Borrow.dueEff(l))}.`);Store.log(admin,`Penyerahan ${l.id} (${b.id}), stok ${b.stock}`);return null},
 requestExt(u,id){const l=Store.get().loans.find(x=>x.id===id&&x.userId===u.id);if(!l||l.status!=='Dipinjam')return'Tidak ada peminjaman aktif.';
  if(l.extended)return'Perpanjangan hanya satu kali.';if(l.ext&&l.ext.status==='Diajukan')return'Permintaan perpanjangan sudah diajukan.';
  if(Store.diffDays(Store.today(),Borrow.dueEff(l))>0)return'Peminjaman sudah terlambat; kembalikan buku langsung.';
  l.ext={status:'Diajukan',at:Store.today()};Store.save();return null},
 decideExt(id,ok,admin){const db=Store.get(),l=db.loans.find(x=>x.id===id);if(!l.ext||l.ext.status!=='Diajukan')return'Tidak ada permintaan.';
  if(ok){l.dueAt=Store.addDays(l.dueAt,db.settings.loanDays);l.extended=true;l.ext.status='Disetujui'}else l.ext.status='Ditolak';
  Store.save();Store.notify(l.userId,ok?`Perpanjangan disetujui. Jatuh tempo baru ${Store.fmtDate(Borrow.dueEff(l))}.`:'Perpanjangan ditolak admin.');Store.log(admin,`Perpanjangan ${l.id}: ${ok?'setujui':'tolak'}`);return null},
 confirmReturn(id,o,admin){const db=Store.get(),l=db.loans.find(x=>x.id===id),b=Books.find(l.bookId),t=Store.today();
  if(l.status!=='Dipinjam')return'Peminjaman tidak aktif.';
  const cond=o.condition,fee=Math.max(0,Math.round(Number(o.damageFee)||0));
  if(['Rusak Berat','Hilang'].includes(cond)&&!String(o.note||'').trim())return'Catatan/penyelesaian wajib diisi untuk buku hilang atau rusak berat.';
  l.returnedAt=t;l.condition=cond;l.note=o.note||'';l.damageFee=fee;l.fine=Borrow.lateDays(l,t)*db.settings.finePerDay;
  if(cond==='Hilang'){l.status='Hilang';b.total=Math.max(0,b.total-1);if(b.stock>b.total)b.stock=b.total}
  else{l.status='Dikembalikan';if(cond==='Baik'||(cond==='Rusak Ringan'&&o.layak)){b.stock=Math.min(b.total,b.stock+1)}}
  Store.save();const owe=Borrow.owed(l);
  Store.notify(l.userId,`Pengembalian "${b.title}" dikonfirmasi (${cond}).`+(owe?` Tanggungan: ${Store.rupiah(owe)}.`:''));
  Store.log(admin,`Pengembalian ${l.id}: ${cond}, denda ${l.fine}, biaya ${fee}, stok ${b.stock}`);return null},
 pay(id,amount,method,note,admin){const db=Store.get(),l=db.loans.find(x=>x.id===id),a=Math.round(Number(amount));
  if(!(a>0))return'Nominal tidak valid.';if(a>Borrow.owed(l))return'Nominal melebihi tanggungan.';
  l.paid=(l.paid||0)+a;db.payments.push({id:'PAY-'+String(++db.counters.pay).padStart(4,'0'),loanId:id,userId:l.userId,amount:a,method,note:note||'',at:Store.today(),admin});
  Store.save();Store.notify(l.userId,`Pembayaran ${Store.rupiah(a)} dicatat. Sisa tanggungan ${Store.rupiah(Borrow.owed(l))}.`);Store.log(admin,`Pembayaran ${l.id} ${Store.rupiah(a)}`);return null}
};
const loanBadge=s=>`<span class="badge ${{Diajukan:'info',Disetujui:'ok',Dipinjam:'ok',Dikembalikan:'',Ditolak:'warn',Dibatalkan:'warn',Hilang:'warn'}[s]||''}">${esc(s)}</span>`;
Pages.peminjaman=function(){
 const u=Auth.user(),bid=new URLSearchParams(location.search).get('book'),b=bid&&Books.find(bid);let form='';
 if(b){const err=Borrow.check(u,b),g=Borrow.needGuardian(u);
  form=`<section class="card"><h2>Ajukan Peminjaman</h2><div class="mini"><div class="mini-cover">${Books.cover(b)}</div><div><h3>${esc(b.title)}</h3><p class="muted">${esc(b.author)} • ${esc(b.age)} • stok ${b.stock}</p></div></div>${err?`<p class="form-error">${esc(err)}</p>`:`<details open class="terms"><summary>Baca syarat &amp; ketentuan (v${esc(Store.get().settings.termsVersion)})</summary>${Terms.html()}</details><form id="bf"><label class="check"><input type="checkbox" name="agree"> Saya telah membaca dan menyetujui syarat &amp; ketentuan serta memahami risiko peminjaman.</label>${g?`<label>Nama orang tua/wali<input name="guardianName"></label><label class="check"><input type="checkbox" name="guardian"> Orang tua/wali saya menyetujui peminjaman ini.</label>`:''}<p class="form-error" id="err" role="alert"></p><button class="btn">Kirim Pengajuan</button></form>`}</section>`}
 const loans=Borrow.mine(u.id).slice().reverse(),qs=Store.get().queues;
 $('#main').innerHTML=`<h1 class="page-title">📕 Peminjaman Saya</h1>${form}<section class="section"><h2>Daftar Pengajuan &amp; Peminjaman</h2>${loans.length?loans.map(l=>{const bk=Books.find(l.bookId),q=qs.find(x=>x.loanId===l.id&&['Menunggu','Dipanggil','Dilayani'].includes(x.status));let act='';
  if(l.status==='Diajukan')act=`<button class="btn small ghost" data-act="cancelLoan" data-id="${l.id}">Batalkan Pengajuan</button>`;
  if(l.status==='Disetujui')act=q?`<span class="badge info">Antrean ${esc(q.number)} • ${Store.shortDate(q.date)} ${esc(q.slot)}</span>`:`<a class="btn small" href="antrean.html?type=pickup&loan=${l.id}">Pilih Jadwal Pengambilan</a>`;
  if(l.status==='Dipinjam')act=`<a class="btn small ghost" href="pengembalian.html">Info Pengembalian</a>`;
  return `<div class="card loan"><div class="row between"><b>${esc(bk.title)}</b>${loanBadge(l.status)}</div><p class="muted small">${l.id} • diajukan ${Store.shortDate(l.requestedAt)}${l.dueAt?' • jatuh tempo '+Store.shortDate(Borrow.dueEff(l)):''}</p>${l.reason?`<p class="form-error">Alasan penolakan: ${esc(l.reason)}</p>`:''}<p class="muted small">Persetujuan: ketentuan v${esc(l.consent.version)} pada ${esc(l.consent.at)}</p><div class="row">${act}</div></div>`}).join(''):'<p class="empty">Belum ada pengajuan. <a href="catalog.html">Pilih buku</a>.</p>'}</section>`;
 const f=$('#bf');if(f)f.addEventListener('submit',e=>{e.preventDefault();const r=Borrow.request(u,bid,{agree:f.agree.checked,guardian:f.guardian?f.guardian.checked:false,guardianName:f.guardianName?f.guardianName.value:''});if(r.error){$('#err').textContent=r.error;return}toast('Pengajuan terkirim. Menunggu keputusan admin.');history.replaceState(null,'','peminjaman.html');Pages.peminjaman();Layout.bell()});
};
Act.cancelLoan=async b=>{if(await confirmBox('Batalkan pengajuan ini? Stok tidak berubah.')){const e=Borrow.cancel(Auth.user(),b.dataset.id);toast(e||'Pengajuan dibatalkan.',e?'warn':'ok');App.refresh()}};
