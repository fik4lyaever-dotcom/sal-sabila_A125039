/* Data awal 20 buku (contoh fiktif) + tampilan katalog, kategori, detail */
const CATEGORIES=['Dongeng dan Kerajaan','Fantasi dan Petualangan','Cerita Rakyat dan Legenda','Cerpen dan Inspirasi'];
const AGE_REQ={'Semua Umur':0,'7+':7,'13+':13,'18+':18};
const BOOK_SEED=[
['Putri Awan dan Menara Bulan','Alya Nirmala',0,'Semua Umur',3,'moon','Seorang putri yang tinggal di atas awan menjaga menara bulan agar malam selalu tenang. Suatu malam bulan menghilang, dan ia harus menemukannya bersama seekor burung hantu kecil.'],
['Pangeran yang Takut Gelap','Raka Pradipta',0,'Semua Umur',4,'star','Pangeran Aru takut gelap hingga ia bertemu kunang-kunang yang mengajarkan bahwa bintang paling indah justru tampak di malam hari.'],
['Kastil di Atas Pelangi','Sekar Ayu',0,'Semua Umur',3,'castle','Di ujung pelangi berdiri sebuah kastil yang hanya terlihat oleh anak-anak yang baik hati. Mira menemukan jalannya dan belajar arti berbagi.'],
['Raja Kecil dan Seribu Lilin','Bima Satria',0,'7+',2,'crown','Raja muda mewarisi kerajaan yang gelap. Ia harus menyalakan seribu lilin kebaikan agar rakyatnya kembali tersenyum.'],
['Ratu Peri Taman Kaca','Laras Wening',0,'7+',3,'feather','Taman kaca ajaib terancam retak. Ratu peri meminta bantuan seorang tukang kebun untuk menjaga bunga-bunga cahaya.'],
['Penjaga Kunci Pulau Langit','Dimas Arka',1,'7+',4,'key','Sebuah kunci perunggu membuka pintu menuju pulau yang melayang di langit. Tiga sahabat harus menjaganya dari penyihir badai.'],
['Pelaut Bintang dari Teluk Biru','Nadira Pelangi',1,'7+',3,'ship','Kapal kecil Nadira berlayar mengikuti peta bintang. Setiap pulau yang disinggahi menyimpan teka-teki dan sahabat baru.'],
['Hutan Lentera Berbisik','Kirana Sastra',1,'7+',2,'lantern','Pohon-pohon di hutan ini membawa lentera yang berbisik pada malam hari. Seorang anak pencari jejak mencoba memahami pesan mereka.'],
['Naga Kecil Penjaga Gunung Es','Fajar Mahendra',1,'Semua Umur',5,'mountain','Naga mungil yang takut api belajar menjadi berani demi melindungi desa di kaki gunung es.'],
['Kronik Gerbang Senja','Evander Rahma',1,'13+',3,'moon','Gerbang di antara dua dunia terbuka setiap senja. Seorang remaja harus memilih antara pulang atau menutup gerbang untuk selamanya.'],
['Legenda Telaga Biru','Adaptasi: Sri Wahyuni',2,'Semua Umur',4,'wave','Kisah adaptasi tentang telaga yang airnya berwarna biru karena air mata seorang gadis penjaga hutan yang tulus.'],
['Si Kancil dan Sungai Perak','Adaptasi: Hendra Lubis',2,'Semua Umur',5,'wave','Kancil yang cerdik menolong sahabat-sahabatnya menyeberangi sungai dengan akal, bukan kekuatan.'],
['Asal Mula Pulau Tiga Saudara','Adaptasi: Sri Wahyuni',2,'7+',3,'mountain','Tiga bersaudara berselisih lalu berubah menjadi tiga pulau. Cerita tentang kerukunan dan penyesalan.'],
['Putri Nelayan dan Mutiara Laut','Adaptasi: Yusuf Malik',2,'7+',0,'ship','Putri nelayan menemukan mutiara yang dijaga ikan raksasa. Ia harus memilih antara kekayaan dan kejujuran.'],
['Batu Bernyanyi dari Lembah Hijau','Adaptasi: Hendra Lubis',2,'7+',3,'tree','Batu besar di lembah menyanyikan lagu setiap purnama. Penduduk desa mengungkap rahasia lama di baliknya.'],
['Secangkir Cahaya di Sudut Kota','Maya Anggraini',3,'13+',3,'lantern','Kumpulan cerpen tentang orang-orang biasa yang menyalakan harapan kecil di tengah kota yang sibuk.'],
['Surat dari Bangku Perpustakaan','Tio Wibisono',3,'Semua Umur',4,'book','Selembar surat yang terselip di sebuah buku mempertemukan dua pembaca yang belum pernah bertemu.'],
['Langkah Kecil Menuju Bintang','Dewi Paramita',3,'7+',4,'star','Cerita-cerita pendek tentang anak-anak yang mengejar mimpi dengan langkah kecil namun konsisten.'],
['Hujan yang Mengajarkan Pulang','Rangga Mahesa',3,'13+',2,'cloud','Cerpen tentang kehilangan, penerimaan, dan jalan pulang yang kadang harus ditempuh lewat hujan.'],
['Catatan Malam Seorang Perantau','Ilham Zulkarnain',3,'18+',2,'moon','Renungan dewasa tentang rantau, kesepian, dan keberanian memulai ulang hidup di kota yang asing.']
].map((a,i)=>({id:'BK-'+String(i+1).padStart(3,'0'),title:a[0],author:a[1],cat:CATEGORIES[a[2]],age:a[3],total:a[4],stock:a[4],icon:a[5],ci:i,synopsis:a[6],archived:false,recommended:[0,5,8,10,15,16].includes(i)}));
BOOK_SEED[13].stock=0; BOOK_SEED[13].total=1;

const PALETTES=[['#BDE0FE','#6FA8DC'],['#A2D2FF','#426B91'],['#DCEEFF','#8EC5F5'],['#C9E6FF','#5B8DBF'],['#B8D8F8','#3F6E9E'],['#E3F2FF','#7DB7EA']];
const ICONS={
moon:'<path d="M170 150a60 60 0 1 0 40 100 50 50 0 0 1-40-100z" fill="#FFF7D6"/>',
star:'<path d="M150 120l16 38 41 4-31 27 10 40-36-22-36 22 10-40-31-27 41-4z" fill="#FFF7D6"/>',
castle:'<path d="M90 260V170h25v-20h20v20h30v-35h-10l20-25 20 25h-10v35h30v-20h20v20h25v90z" fill="#F8FCFF"/><path d="M135 260v-35a15 15 0 0 1 30 0v35z" fill="#426B91"/>',
cloud:'<path d="M95 230a35 35 0 0 1 8-69 50 50 0 0 1 95-8 38 38 0 0 1 7 77z" fill="#F8FCFF"/>',
crown:'<path d="M95 235l-8-85 45 40 18-55 18 55 45-40-8 85z" fill="#FFE9A8"/>',
mountain:'<path d="M70 250l70-110 35 55 25-35 55 90z" fill="#F8FCFF"/><path d="M140 140l-22 35 22-12 15 14z" fill="#A2D2FF"/>',
tree:'<circle cx="150" cy="170" r="55" fill="#CFF0D8"/><rect x="142" y="205" width="16" height="50" fill="#8A6B4F"/>',
ship:'<path d="M85 220h130l-25 35H110z" fill="#F8FCFF"/><path d="M148 130v85h-45zM156 150v65h40z" fill="#FFF7D6"/>',
key:'<circle cx="125" cy="170" r="32" fill="none" stroke="#FFE9A8" stroke-width="14"/><path d="M150 190l75 65m-20-20l15-15m-35 0l15-15" stroke="#FFE9A8" stroke-width="14" fill="none"/>',
lantern:'<rect x="125" y="150" width="50" height="80" rx="14" fill="#FFE9A8"/><rect x="120" y="140" width="60" height="12" fill="#F8FCFF"/><rect x="120" y="228" width="60" height="12" fill="#F8FCFF"/><path d="M150 140v-25" stroke="#F8FCFF" stroke-width="5"/>',
wave:'<path d="M70 190q20-25 40 0t40 0 40 0 40 0v60H70z" fill="#F8FCFF"/><path d="M70 220q20-20 40 0t40 0 40 0 40 0v30H70z" fill="#A2D2FF"/>',
feather:'<path d="M95 255C80 160 150 110 215 120 215 190 170 250 95 255z" fill="#F8FCFF"/><path d="M95 255L190 150" stroke="#426B91" stroke-width="5"/>',
book:'<path d="M80 150q35-12 70 10v95q-35-22-70-10zM220 150q-35-12-70 10v95q35-22 70-10z" fill="#F8FCFF"/>'};
function wrapTitle(t){const w=t.split(' '),L=[];let c='';w.forEach(x=>{if((c+' '+x).trim().length>15){L.push(c);c=x}else c=(c+' '+x).trim()});if(c)L.push(c);return L.slice(0,4)}
const Books={
 cover(b){const p=PALETTES[b.ci%PALETTES.length],lines=wrapTitle(b.title);
  const stars=[[40,50],[250,70],[60,330],[240,300],[220,40],[30,200]].map(s=>`<circle cx="${s[0]}" cy="${s[1]}" r="3" fill="#fff" opacity=".8"/>`).join('');
  const txt=lines.map((l,i)=>`<text x="150" y="${312+i*22}" text-anchor="middle" font-family="Georgia,serif" font-size="19" font-weight="700" fill="#fff">${esc(l)}</text>`).join('');
  return `<svg viewBox="0 0 300 420" role="img" aria-label="Sampul ${esc(b.title)}" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g${b.ci}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p[0]}"/><stop offset="1" stop-color="${p[1]}"/></linearGradient></defs><rect width="300" height="420" rx="14" fill="url(#g${b.ci})"/><rect x="0" y="0" width="14" height="420" fill="#000" opacity=".1"/><rect x="18" y="18" width="264" height="384" rx="10" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2" stroke-dasharray="6 5"/>${stars}<ellipse cx="80" cy="95" rx="40" ry="14" fill="#fff" opacity=".6"/><ellipse cx="225" cy="115" rx="34" ry="12" fill="#fff" opacity=".5"/>${ICONS[b.icon]||ICONS.book}<rect x="30" y="285" width="240" height="${Math.max(2,lines.length)*22+22}" rx="10" fill="#426B91" opacity=".55"/>${txt}</svg>`},
 all(includeArchived){return Store.get().books.filter(b=>includeArchived||!b.archived)},
 find(id){return Store.get().books.find(b=>b.id===id)},
 status(b){return b.archived?'Diarsip':b.stock>0?'Tersedia':'Habis'},
 canView(user,b){const need=AGE_REQ[b.age]||0;if(need<=7)return true;const a=Borrow.ageOf(user);return a!==null&&a>=need},
 card(b){const st=Books.status(b);return `<article class="card book-card"><a href="detail-buku.html?id=${b.id}" class="cover">${Books.cover(b)}</a><div class="card-body"><span class="chip">${esc(b.cat)}</span><h3><a href="detail-buku.html?id=${b.id}">${esc(b.title)}</a></h3><p class="muted">${esc(b.author)}</p><div class="row"><span class="badge age">${esc(b.age)}</span><span class="badge ${st==='Tersedia'?'ok':'warn'}">${st} (${b.stock}/${b.total})</span></div><a class="btn small" href="detail-buku.html?id=${b.id}">Lihat Detail</a></div></article>`},
 filter(list,f){let r=list.filter(b=>{const q=(f.q||'').toLowerCase();return(!q||(b.title+' '+b.author+' '+b.id+' '+b.synopsis).toLowerCase().includes(q))&&(!f.cat||b.cat===f.cat)&&(!f.age||b.age===f.age)&&(!f.avail||(f.avail==='Tersedia'?b.stock>0:b.stock===0))});
  const s={az:(a,b)=>a.title.localeCompare(b.title),za:(a,b)=>b.title.localeCompare(a.title),author:(a,b)=>a.author.localeCompare(b.author),stock:(a,b)=>b.stock-a.stock,age:(a,b)=>AGE_REQ[a.age]-AGE_REQ[b.age]}[f.sort||'az'];return r.sort(s)}
};

Pages.catalog=function(){
 const p=new URLSearchParams(location.search);
 const f=window.__f||(window.__f={q:'',cat:p.get('cat')||'',age:'',avail:'',sort:'az'});
 const opt=(arr,v)=>arr.map(x=>`<option ${x===v?'selected':''}>${esc(x)}</option>`).join('');
 $('#main').innerHTML=`<h1 class="page-title">📚 Katalog Buku</h1><section class="card filters"><input id="fq" type="search" placeholder="Cari judul, penulis, atau ID…" value="${esc(f.q)}" aria-label="Cari buku"><select id="fcat" aria-label="Kategori"><option value="">Semua kategori</option>${opt(CATEGORIES,f.cat)}</select><select id="fage" aria-label="Usia"><option value="">Semua usia</option>${opt(Object.keys(AGE_REQ),f.age)}</select><select id="favail" aria-label="Ketersediaan"><option value="">Semua status</option>${opt(['Tersedia','Habis'],f.avail)}</select><select id="fsort" aria-label="Urutkan"><option value="az">Judul A–Z</option><option value="za">Judul Z–A</option><option value="author">Penulis</option><option value="stock">Stok terbanyak</option><option value="age">Usia terendah</option></select></section><p id="count" class="muted"></p><div id="grid" class="grid"></div>`;
 $('#fsort').value=f.sort;
 const draw=()=>{f.q=$('#fq').value;f.cat=$('#fcat').value;f.age=$('#fage').value;f.avail=$('#favail').value;f.sort=$('#fsort').value;const r=Books.filter(Books.all(),f);$('#count').textContent=r.length+' buku ditemukan';$('#grid').innerHTML=r.length?r.map(Books.card).join(''):'<p class="empty">Tidak ada buku yang cocok. Coba ubah kata kunci atau filter.</p>'};
 $$('.filters input,.filters select').forEach(e=>e.addEventListener('input',draw));draw();
};
Pages.kategori=function(){
 const ic=['👑','🐉','🏝️','✉️'];
 $('#main').innerHTML='<h1 class="page-title">🗂️ Kategori Buku</h1>'+CATEGORIES.map((c,i)=>{const l=Books.all().filter(b=>b.cat===c);return `<section class="section"><h2>${ic[i]} ${esc(c)} <a class="small-link" href="catalog.html?cat=${encodeURIComponent(c)}">lihat di katalog →</a></h2><div class="grid">${l.map(Books.card).join('')}</div></section>`}).join('');
};
Pages.detail=function(){
 const id=new URLSearchParams(location.search).get('id'),b=Books.find(id),u=Auth.user();
 if(!b||b.archived){$('#main').innerHTML='<p class="empty">Buku tidak ditemukan. <a href="catalog.html">Kembali ke katalog</a></p>';return}
 const ok=Books.canView(u,b),st=Books.status(b);
 const syn=ok?esc(b.synopsis):esc(b.synopsis.slice(0,70))+'… <em>(Sinopsis lengkap dibatasi untuk usia '+esc(b.age)+'. Login dan isi tanggal lahir di profil.)</em>';
 $('#main').innerHTML=`<a href="catalog.html" class="small-link">← Katalog</a><section class="detail card"><div class="detail-cover">${Books.cover(b)}</div><div><span class="chip">${esc(b.cat)}</span><h1>${esc(b.title)}</h1><p class="muted">Oleh ${esc(b.author)} • ${esc(b.id)}</p><p>${syn}</p><table class="kv"><tr><th>Usia pembaca</th><td>${esc(b.age)}</td></tr><tr><th>Eksemplar</th><td>${b.total}</td></tr><tr><th>Stok tersedia</th><td>${b.stock}</td></tr><tr><th>Status</th><td><span class="badge ${st==='Tersedia'?'ok':'warn'}">${st}</span></td></tr></table><div class="row"><a class="btn" id="borrowBtn" href="peminjaman.html?book=${b.id}">Ajukan Peminjaman</a><a class="btn ghost" href="antrean.html?type=read">Jadwal Baca di Tempat</a></div><p class="muted small">Pengajuan hanya untuk pengguna yang sudah login. Buku diambil dan dikembalikan langsung di perpustakaan.</p></div></section>`;
 $('#borrowBtn').addEventListener('click',e=>{if(!Auth.user()){e.preventDefault();toast('Silakan login terlebih dahulu.','warn');setTimeout(()=>location.href='login.html?next='+encodeURIComponent('peminjaman.html?book='+b.id),700)}});
};
