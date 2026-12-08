/* Akun: registrasi, login, pembatasan percobaan, sesi */
const SES='carpen_session_v1';
const Auth={
 session(){try{return JSON.parse(localStorage.getItem(SES))}catch(e){return null}},
 user(){const s=this.session();return s&&s.role==='user'?(Store.get().users.find(u=>u.id===s.id)||null):null},
 admin(){const s=this.session();return s&&s.role==='admin'?(Store.get().admins.find(u=>u.id===s.id)||null):null},
 norm(p){p=String(p||'').replace(/[\s\-().]/g,'');if(p[0]==='+')p=p.slice(1);if(p[0]==='0')p='62'+p.slice(1);return p},
 validPhone:p=>/^628\d{8,11}$/.test(p),
 strongPw:p=>p.length>=8&&/[A-Za-z]/.test(p)&&/\d/.test(p),
 register(phone,nick,pw,pw2){
  const db=Store.get(),p=Auth.norm(phone);nick=String(nick||'').trim();
  if(!Auth.validPhone(p))return{error:'Nomor HP tidak valid. Contoh: 0812xxxxxxxx.'};
  if(nick.length<3||nick.length>30)return{error:'Nickname 3–30 karakter.'};
  if(!Auth.strongPw(pw||''))return{error:'Password minimal 8 karakter dan mengandung huruf serta angka.'};
  if(pw!==pw2)return{error:'Konfirmasi password tidak sama.'};
  if(db.users.some(u=>u.phone===p))return{error:'Nomor HP sudah terdaftar. Satu nomor hanya untuk satu akun.'};
  const id='CRP-'+String(++db.counters.user).padStart(5,'0');
  const u={id,phone:p,nick,hash:Store.hash(pw),joined:Store.today(),status:'Aktif',photo:'',birth:''};
  db.users.push(u);Store.save();Store.notify(id,'Pendaftaran berhasil. Selamat datang di Perpustakaan Carpen!');return{user:u}},
 lock(key){const a=Store.get().attempts[key];return a&&a.until&&a.until>Date.now()?Math.ceil((a.until-Date.now())/60000):0},
 fail(key){const db=Store.get(),a=db.attempts[key]||(db.attempts[key]={n:0,until:0});a.n++;if(a.n>=5){a.until=Date.now()+5*60000;a.n=0}Store.save()},
 login(phone,pw){const p=Auth.norm(phone),db=Store.get(),k='u:'+p,m=Auth.lock(k);
  if(m)return{error:`Terlalu banyak percobaan. Coba lagi dalam ${m} menit.`};
  const u=db.users.find(x=>x.phone===p);
  if(!u||u.hash!==Store.hash(pw||'')){Auth.fail(k);return{error:'Nomor HP atau password salah.'}}
  if(u.status!=='Aktif')return{error:'Akun Anda dinonaktifkan. Hubungi admin.'};
  delete db.attempts[k];Store.save();localStorage.setItem(SES,JSON.stringify({role:'user',id:u.id}));return{user:u}},
 adminLogin(name,pw){const db=Store.get(),k='a:'+name,m=Auth.lock(k);
  if(m)return{error:`Terlalu banyak percobaan. Coba lagi dalam ${m} menit.`};
  const a=db.admins.find(x=>x.username===String(name).trim());
  if(!a||a.hash!==Store.hash(pw||'')){Auth.fail(k);return{error:'Username atau password admin salah.'}}
  delete db.attempts[k];Store.save();localStorage.setItem(SES,JSON.stringify({role:'admin',id:a.id}));Store.log(a.name,'Login admin');return{admin:a}},
 logout(){localStorage.removeItem(SES)},
 changePassword(u,old,nw,nw2){if(u.hash!==Store.hash(old))return'Password lama salah.';if(!Auth.strongPw(nw))return'Password baru minimal 8 karakter, huruf dan angka.';if(nw!==nw2)return'Konfirmasi password baru tidak sama.';u.hash=Store.hash(nw);Store.save();return null}
};
function safeNext(){const n=new URLSearchParams(location.search).get('next')||'';return /^[a-z\-]+\.html(\?[\w=&%.\-]*)?$/i.test(n)?n:'profil.html'}
Pages.login=function(){
 $('#main').innerHTML=`<section class="auth card"><h1>🔑 Masuk</h1><form id="f" novalidate><label>Nomor HP<input name="phone" inputmode="tel" autocomplete="tel" placeholder="0812xxxxxxxx" required></label><label>Password<input name="pw" type="password" autocomplete="current-password" required></label><p class="form-error" id="err" role="alert"></p><button class="btn block">Masuk</button></form><p class="small">Belum punya akun? <a href="register.html">Daftar</a> • <a href="#" data-act="forgot">Lupa password?</a></p></section>`;
 $('#f').addEventListener('submit',e=>{e.preventDefault();const f=e.target,r=Auth.login(f.phone.value,f.pw.value);if(r.error){$('#err').textContent=r.error;return}location.href=safeNext()});
};
Act.forgot=()=>openModal('Lupa Password',`<p>Reset password dilakukan dengan bantuan admin. Hubungi admin lewat WhatsApp dengan menyebutkan nomor HP terdaftar. Admin akan memberi password sementara yang wajib Anda ganti.</p><a class="btn" target="_blank" rel="noopener" href="${WA('Halo Admin Perpustakaan Carpen, saya lupa password akun saya. Nomor HP terdaftar: ')}">💬 Hubungi Admin</a>`,null);
Pages.register=function(){
 $('#main').innerHTML=`<section class="auth card"><h1>✨ Daftar Akun</h1><form id="f" novalidate><label>Nomor HP<input name="phone" inputmode="tel" placeholder="0812xxxxxxxx" required></label><label>Nickname<input name="nick" maxlength="30" required></label><label>Password<input name="pw" type="password" autocomplete="new-password" required><small>Min. 8 karakter, huruf dan angka.</small></label><label>Konfirmasi Password<input name="pw2" type="password" autocomplete="new-password" required></label><p class="form-error" id="err" role="alert"></p><button class="btn block">Daftar</button></form><p class="small">Sudah punya akun? <a href="login.html">Masuk</a>. Tanpa OTP pada prototipe ini. Satu nomor HP = satu akun; nickname boleh sama.</p></section>`;
 $('#f').addEventListener('submit',e=>{e.preventDefault();const f=e.target,r=Auth.register(f.phone.value,f.nick.value,f.pw.value,f.pw2.value);if(r.error){$('#err').textContent=r.error;return}localStorage.setItem(SES,JSON.stringify({role:'user',id:r.user.id}));toast('Pendaftaran berhasil! ID akun: '+r.user.id);setTimeout(()=>location.href='profil.html',900)});
};
