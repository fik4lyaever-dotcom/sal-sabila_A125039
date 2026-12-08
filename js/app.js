/* Inti aplikasi: layout, tema, toast, modal, notifikasi, halaman statis */
const IS_ADMIN=document.body.dataset.area==='admin',ROOT=IS_ADMIN?'../':'',PAGE=document.body.dataset.page;
const Pages={},Act={};
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const WA_NUMBER='6283119785148';
const WA=msg=>`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`;
document.documentElement.dataset.theme=localStorage.getItem('carpen_theme')||'light';

function toast(msg,type='ok'){let t=$('#toasts');if(!t){t=document.createElement('div');t.id='toasts';t.setAttribute('aria-live','polite');document.body.appendChild(t)}
 const d=document.createElement('div');d.className='toast '+type;d.textContent=msg;t.appendChild(d);setTimeout(()=>d.remove(),3800)}
function openModal(title,body,onSubmit,okText='Simpan'){
 closeModal();const m=document.createElement('div');m.className='modal-bg';m.id='modal';
 m.innerHTML=`<form class="modal card" novalidate><h3>${esc(title)}</h3><div class="modal-body">${body}</div><p class="form-error" id="mErr" role="alert"></p><div class="row end"><button type="button" class="btn ghost" data-act="closeModal">Batal</button>${onSubmit?`<button class="btn">${esc(okText)}</button>`:''}</div></form>`;
 document.body.appendChild(m);
 m.querySelector('form').addEventListener('submit',e=>{e.preventDefault();if(!onSubmit)return;const data={};new FormData(e.target).forEach((v,k)=>data[k]=v);
  $$('input[type=checkbox]',m).forEach(c=>data[c.name]=c.checked);const r=onSubmit(data);if(r&&r!==true){$('#mErr').textContent=r}else closeModal()});
 const f=m.querySelector('input,select,textarea');if(f)f.focus()}
function closeModal(){const m=$('#modal');if(m)m.remove()}
function confirmBox(msg,okText='Ya, lanjutkan'){return new Promise(res=>{openModal('Konfirmasi',`<p>${esc(msg)}</p>`,()=>{res(true)},okText);const c=$('#modal [data-act=closeModal]');if(c)c.addEventListener('click',()=>res(false))})}
Act.closeModal=closeModal;
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b&&Act[b.dataset.act]){e.preventDefault();Act[b.dataset.act](b,e)}
 if(!e.target.closest('.bell-wrap')){const p=$('#bellPanel');if(p)p.hidden=true}});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()});

const App={refresh(){if(Pages[PAGE])Pages[PAGE]();Layout.bell()},
 scrollHash(){if(location.hash){const t=document.getElementById(location.hash.slice(1));if(t)t.scrollIntoView({behavior:'smooth'})}}};
Act.theme=()=>{const n=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=n;localStorage.setItem('carpen_theme',n);$$('[data-act=theme]').forEach(b=>b.textContent=n==='dark'?'☀️':'🌙')};
Act.menu=()=>$('#nav').classList.toggle('open');
Act.bell=()=>{const p=$('#bellPanel');p.hidden=!p.hidden;if(!p.hidden){const u=Auth.user();if(u){const db=Store.get();db.notifs.filter(n=>n.userId===u.id).forEach(n=>n.read=true);Store.save();setTimeout(Layout.bell,50)}}};
Act.logout=()=>{Auth.logout();location.href=IS_ADMIN?'login.html':'index.html'};

const Layout={
 logo(){return `<img src="${ROOT}assets/images/logo.jpg" alt="Logo Perpustakaan Carpen" class="logo-img" onerror="this.onerror=null;this.src='${ROOT}assets/icons/favicon.svg'">`},
 render(){
  const th=document.documentElement.dataset.theme==='dark'?'☀️':'🌙';
  if(IS_ADMIN){
   const a=Auth.admin(),menu=[['Ringkasan','dashboard.html','📊'],['Kelola Buku','buku.html','📚'],['Kelola Kategori','buku.html#kategori','🗂️'],['Kelola Stok','buku.html#stok','📦'],['Kelola Pengguna','pengguna.html','👥'],['Pengajuan Peminjaman','peminjaman.html','📝'],['Antrean','antrean.html','🎫'],['Pengembalian','pengembalian.html','↩️'],['Denda','denda.html','⚖️'],['Pembayaran','denda.html#pembayaran','💳'],['Jadwal Operasional','pengaturan.html#jadwal','🕒'],['Notifikasi','pengaturan.html#notifikasi','🔔'],['Laporan','laporan.html','📈'],['Pengaturan','pengaturan.html#pengaturan','⚙️'],['Riwayat Aktivitas','pengaturan.html#riwayat','🧾']];
   $('#site-header').innerHTML=a?`<div class="admin-top"><button class="btn ghost small menu-btn" data-act="menu" aria-label="Menu">☰</button><a href="dashboard.html" class="brand">${Layout.logo()}<span>Carpen Admin</span></a><div class="row"><span class="muted small">${esc(a.name)}</span><button class="btn ghost small" data-act="theme" aria-label="Ganti tema">${th}</button><a class="btn small ghost" href="../index.html">Situs</a><button class="btn small" data-act="logout">Keluar</button></div></div><nav id="nav" class="side">${menu.map(m=>`<a href="${m[1]}" class="${m[1].split('#')[0]===PAGE+'.html'?'on':''}">${m[2]} ${m[0]}</a>`).join('')}</nav>`:`<div class="admin-top"><a class="brand" href="../index.html">${Layout.logo()}<span>Perpustakaan Carpen</span></a><button class="btn ghost small" data-act="theme">${th}</button></div>`;
   return}
  const u=Auth.user(),nav=[['index','index.html','Beranda'],['catalog','catalog.html','Katalog'],['kategori','kategori.html','Kategori'],['antrean','antrean.html','Antrean'],['peminjaman','peminjaman.html','Peminjaman'],['syarat','syarat.html','Syarat']];
  $('#site-header').innerHTML=`<header class="site-header"><a href="index.html" class="brand">${Layout.logo()}<span>Perpustakaan<br><b>Carpen</b></span></a><button class="btn ghost small menu-btn" data-act="menu" aria-label="Menu">☰</button><nav id="nav">${nav.map(n=>`<a href="${n[1]}" class="${PAGE===n[0]?'on':''}">${n[2]}</a>`).join('')}<span class="nav-actions"><button class="btn ghost small" data-act="theme" aria-label="Ganti tema">${th}</button>${u?`<span class="bell-wrap"><button class="btn ghost small" data-act="bell" aria-label="Notifikasi">🔔<span id="bellN" class="dot" hidden></span></button><div id="bellPanel" class="card bell" hidden></div></span><a class="btn small" href="profil.html">👤 ${esc(u.nick)}</a>`:`<a class="btn ghost small" href="login.html">Masuk</a><a class="btn small" href="register.html">Daftar</a>`}</span></nav></header>`;
  $('#site-footer').innerHTML=`<footer class="site-footer"><div class="foot-grid"><div><h4>Perpustakaan Carpen</h4><p>Jl. Taman Imajinasi No. 08, Kota Kendari, Sulawesi Tenggara, Indonesia.</p></div><div><h4>Jam Operasional</h4><p>Senin–Kamis: 07.00–22.00 WITA<br>Jumat–Minggu: 07.00–17.00 WITA</p></div><div><h4>Kontak Admin</h4><p>WhatsApp +62 831-1978-5148</p><a class="btn small" target="_blank" rel="noopener" href="${WA('Halo Admin Perpustakaan Carpen, saya ingin bertanya.')}">💬 Chat WhatsApp</a></div><div><h4>Tautan</h4><p><a href="syarat.html">Syarat &amp; Ketentuan</a><br><a href="admin/login.html">Login Admin</a></p></div></div><p class="small center">© Perpustakaan Carpen — prototipe lokal (data tersimpan di peramban ini). Data pribadi tidak dibagikan ke publik.</p></footer>`;
  Layout.bell()},
 bell(){const u=Auth.user(),p=$('#bellPanel');if(!u||!p)return;const l=Store.get().notifs.filter(n=>n.userId===u.id).reverse(),un=l.filter(n=>!n.read).length,d=$('#bellN');d.hidden=!un;d.textContent=un;
  p.innerHTML='<h4>Notifikasi</h4>'+(l.length?l.slice(0,12).map(n=>`<div class="notif ${n.read?'':'new'}"><small>${esc(n.at)}</small><br>${esc(n.text)}</div>`).join(''):'<p class="muted">Belum ada notifikasi.</p>')+`<a class="small-link" href="${WA('Halo Admin Perpustakaan Carpen, ID akun saya '+u.id+'. ')}" target="_blank" rel="noopener">💬 Hubungi admin via WhatsApp</a>`}
};
const Notif={reminders(u){const db=Store.get(),t=Store.today();
 db.loans.filter(l=>l.userId===u.id&&l.status==='Dipinjam').forEach(l=>{const b=Books.find(l.bookId),d=Store.diffDays(Borrow.dueEff(l),t);
  if(d<0)Store.notify(u.id,`Keterlambatan: "${b.title}" terlambat ${-d} hari. Denda berjalan ${Store.rupiah(Borrow.lateDays(l,t)*db.settings.finePerDay)}.`,'late-'+l.id+'-'+t);
  else if(d<=2)Store.notify(u.id,`Pengingat: "${b.title}" jatuh tempo ${Store.fmtDate(Borrow.dueEff(l))}.`,'due-'+l.id+'-'+t)});
 db.queues.filter(q=>q.userId===u.id&&q.status==='Menunggu'&&q.date===t).forEach(q=>Store.notify(u.id,`Pengingat: antrean ${q.number} hari ini sesi ${q.slot} WITA.`,'qr-'+q.id))}};

const PROTECTED=['profil','peminjaman','antrean','riwayat','pengembalian'];
document.addEventListener('DOMContentLoaded',()=>{
 try{
  if(IS_ADMIN){if(PAGE!=='login'&&!Auth.admin()){location.href='login.html';return}}
  else if(PROTECTED.includes(PAGE)&&!Auth.user()){location.href='login.html?next='+encodeURIComponent(location.pathname.split('/').pop()+location.search);return}
  Queue.sweep();const u=Auth.user();if(u&&!IS_ADMIN)Notif.reminders(u);
  Layout.render();if(Pages[PAGE])Pages[PAGE]();App.scrollHash()
 }catch(err){console.error(err);const m=$('#main');if(m)m.innerHTML='<p class="empty">Terjadi kesalahan. Coba muat ulang halaman.</p>'}
});

/* ===== Halaman statis ===== */
const HERO_SVG=`<svg viewBox="0 0 500 360" class="hero-svg" role="img" aria-label="Ilustrasi kastil dongeng di antara awan dan bintang" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A2D2FF"/><stop offset="1" stop-color="#DCEEFF"/></linearGradient></defs><rect width="500" height="360" rx="28" fill="url(#sky)"/><circle cx="400" cy="70" r="34" fill="#FFF7D6"/><circle cx="414" cy="62" r="30" fill="#A2D2FF"/><g fill="#fff"><path d="M40 90a20 20 0 0 1 4-40 28 28 0 0 1 54-4 22 22 0 0 1 4 44z" opacity=".9"/><path d="M300 150a16 16 0 0 1 3-32 24 24 0 0 1 46-3 18 18 0 0 1 3 35z" opacity=".8"/><path d="M0 300q60-40 120-10t130-10 130 10 120-20v90H0z"/></g><g fill="#426B91"><path d="M170 300V190h30v-30h20v30h30v-50h-12l22-28 22 28h-12v50h30v-30h20v30h30v110z"/><path d="M240 300v-40a20 20 0 0 1 40 0v40z" fill="#FFE9A8"/></g><g fill="#FFF7D6"><circle cx="90" cy="150" r="4"/><circle cx="130" cy="60" r="3"/><circle cx="330" cy="40" r="4"/><circle cx="460" cy="160" r="3"/><circle cx="60" cy="230" r="3"/></g><path d="M200 335l50-22 50 22-50-12z" fill="#F8FCFF"/></svg>`;
Pages.index=function(){
 const rec=Books.all().filter(b=>b.recommended).slice(0,4),u=Auth.user(),ic=['👑','🐉','🏝️','✉️'];
 $('#main').innerHTML=`<section class="hero"><div><span class="chip">✨ Selamat datang${u?', '+esc(u.nick):''}!</span><h1>Perpustakaan <span class="grad">Carpen</span></h1><p class="lead">Tempat membaca, meminjam, dan bermimpi. Ambil antrean dari rumah, ajukan peminjaman, dan jelajahi dunia dongeng bersama kami.</p><div class="row"><a class="btn" href="catalog.html">📚 Lihat Koleksi Buku</a><a class="btn ghost" href="antrean.html">🎫 Ambil Antrean</a></div></div><div>${HERO_SVG}</div></section>
 <section class="section"><h2>⭐ Buku Rekomendasi</h2><div class="grid">${rec.map(Books.card).join('')}</div></section>
 <section class="section"><h2>🗂️ Kategori Buku</h2><div class="grid cats">${CATEGORIES.map((c,i)=>`<a class="card cat" href="catalog.html?cat=${encodeURIComponent(c)}"><span class="big">${ic[i]}</span><b>${esc(c)}</b><small>${Books.all().filter(b=>b.cat===c).length} judul</small></a>`).join('')}</div></section>
 <section class="section"><h2>🛎️ Layanan</h2><div class="grid svc"><div class="card"><h3>📖 Baca di Tempat</h3><p>Pesan sesi kunjungan dan baca buku langsung di perpustakaan tanpa meminjam.</p></div><div class="card"><h3>📕 Peminjaman Buku</h3><p>Maksimal 1 buku, 7 hari, disetujui admin, diambil &amp; dikembalikan langsung.</p></div><div class="card"><h3>🎫 Antrean Online</h3><p>Ambil nomor antrean dari rumah, pantau posisi dan statusnya.</p></div><div class="card"><h3>🔔 Notifikasi</h3><p>Pengingat jadwal dan jatuh tempo di dalam website.</p></div></div></section>
 <section class="section info"><div class="card"><h3>🕒 Jam Operasional</h3><p>Senin–Kamis: 07.00–22.00 WITA<br>Jumat–Minggu: 07.00–17.00 WITA</p></div><div class="card"><h3>📍 Alamat</h3><p>Jl. Taman Imajinasi No. 08, Kota Kendari, Sulawesi Tenggara, Indonesia.</p></div><div class="card"><h3>💬 Kontak Admin</h3><p>WhatsApp +62 831-1978-5148</p><a class="btn small" target="_blank" rel="noopener" href="${WA('Halo Admin Perpustakaan Carpen, saya ingin bertanya.')}">Chat WhatsApp</a></div></section>`;
};
Pages.syarat=function(){
 $('#main').innerHTML=`<h1 class="page-title">📜 Syarat &amp; Ketentuan</h1><p class="muted">Versi ${esc(Store.get().settings.termsVersion)}</p>${Terms.html()}<div class="row"><a class="btn" href="catalog.html">Kembali ke Katalog</a></div>`};
const Terms={html(){const s=Store.get().settings;return `<section class="card"><h2>Ketentuan Peminjaman</h2><ol class="rules"><li>Pengguna hanya boleh meminjam <b>satu buku</b> dalam satu waktu.</li><li>Masa peminjaman <b>${s.loanDays} hari</b>.</li><li>Buku wajib <b>diambil langsung</b> dan <b>dikembalikan langsung</b> di perpustakaan.</li><li>Buku harus dijaga. Dilarang merusak, mencoret, merobek, atau menghilangkan halaman.</li><li>Perpanjangan membutuhkan persetujuan admin.</li><li>Keterlambatan dikenakan denda ${Store.rupiah(s.finePerDay)} per hari per buku. Denda dihitung setelah melewati batas pengembalian; jika batas jatuh pada hari tutup, bergeser ke hari operasional berikutnya.</li><li>Buku hilang atau rusak berat wajib dipertanggungjawabkan: penggantian buku yang sama, buku setara, atau biaya sesuai nilai buku dan kebijakan perpustakaan. Kerusakan ringan diperiksa terlebih dahulu.</li><li>Pengguna yang masih memiliki tanggungan belum boleh meminjam kembali.</li><li>Buku yang dibaca di tempat tidak boleh dibawa pulang tanpa transaksi peminjaman.</li></ol></section>
 <section class="card"><h2>⚠️ Informasi Risiko</h2><ul class="rules"><li><b>Kehilangan buku:</b> peminjam menanggung penggantian.</li><li><b>Kerusakan buku:</b> dinilai admin saat pengembalian.</li><li><b>Keterlambatan:</b> denda bertambah setiap hari.</li><li><b>Penyalahgunaan akun:</b> jaga kerahasiaan password; peminjaman dengan akun Anda menjadi tanggung jawab Anda.</li></ul></section>
 <section class="card"><h2>🔒 Data Pribadi &amp; Perlindungan Anak</h2><p>Data (nomor HP, nickname) hanya dipakai untuk layanan perpustakaan dan tidak ditampilkan ke publik, sejalan dengan prinsip UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi. Pengguna di bawah 18 tahun memerlukan persetujuan orang tua/wali untuk meminjam. Buku diklasifikasikan Semua Umur, 7+, 13+, dan 18+. Koleksi dihormati sesuai UU No. 28 Tahun 2014 tentang Hak Cipta.</p><p class="muted small">Catatan prototipe: data disimpan di localStorage peramban ini, belum aman seperti sistem server-side.</p></section>
 <section class="card"><h2>Aturan Membaca di Tempat</h2><ul class="rules"><li>Datang sesuai sesi antrean (toleransi 15 menit).</li><li>Jaga ketenangan dan kebersihan.</li><li>Kembalikan buku ke rak/petugas setelah membaca.</li></ul></section>`}};
