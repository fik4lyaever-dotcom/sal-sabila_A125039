/* localStorage + utilitas tanggal (WITA, UTC+8) + notifikasi + log */
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function sha256(s){
 s=unescape(encodeURIComponent(s));const K=[],H=[];let p=0;
 for(let c=2;p<64;c++){let pr=true;for(let i=2;i*i<=c;i++)if(c%i===0){pr=false;break}
  if(pr){if(p<8)H[p]=(Math.pow(c,.5)*4294967296)|0;K[p++]=(Math.pow(c,1/3)*4294967296)|0}}
 const ror=(x,n)=>(x>>>n)|(x<<(32-n)),l=s.length*8,n=(((l+64)>>9)<<4)+16,W=new Array(n).fill(0);
 for(let i=0;i<s.length;i++)W[i>>2]|=s.charCodeAt(i)<<(24-(i%4)*8);
 W[l>>5]|=0x80<<(24-l%32);W[n-1]=l;let h=H.slice();
 for(let j=0;j<n;j+=16){const w=W.slice(j,j+16);
  for(let i=16;i<64;i++){const a=w[i-15],b=w[i-2];w[i]=(w[i-16]+(ror(a,7)^ror(a,18)^(a>>>3))+w[i-7]+(ror(b,17)^ror(b,19)^(b>>>10)))|0}
  let [a,b,c,d,e,f,g,hh]=h;
  for(let i=0;i<64;i++){const t1=(hh+(ror(e,6)^ror(e,11)^ror(e,25))+((e&f)^(~e&g))+K[i]+w[i])|0,t2=((ror(a,2)^ror(a,13)^ror(a,22))+((a&b)^(a&c)^(b&c)))|0;hh=g;g=f;f=e;e=(d+t1)|0;d=c;c=b;b=a;a=(t1+t2)|0}
  h=[h[0]+a|0,h[1]+b|0,h[2]+c|0,h[3]+d|0,h[4]+e|0,h[5]+f|0,h[6]+g|0,h[7]+hh|0]}
 return h.map(x=>(x>>>0).toString(16).padStart(8,'0')).join('')}

const Store=(()=>{
 const KEY='carpen_db_v1';let cache=null;
 const hash=pw=>sha256('carpen|'+pw);
 function defaults(){return{
  users:[],admins:[{id:'ADM-001',username:'admin',name:'Admin Carpen',hash:hash('Admin#2026')}],
  books:JSON.parse(JSON.stringify(BOOK_SEED)),loans:[],queues:[],notifs:[],logs:[],payments:[],attempts:{},
  counters:{user:0,loan:0,queue:{},notif:0,pay:0},
  settings:{hours:{0:[7,17],1:[7,22],2:[7,22],3:[7,22],4:[7,22],5:[7,17],6:[7,17]},holidays:[],closed:{},capacity:{},defaultCapacity:10,slotHours:2,finePerDay:1000,loanDays:7,termsVersion:'1.0',categories:CATEGORIES.slice()}}}
 function get(){if(cache)return cache;try{cache=JSON.parse(localStorage.getItem(KEY))}catch(e){cache=null}if(!cache||!cache.books){cache=defaults();save()}return cache}
 function save(){localStorage.setItem(KEY,JSON.stringify(cache))}
 function reset(){cache=null;localStorage.removeItem(KEY);return get()}
 if(typeof window!=='undefined')window.addEventListener('storage',()=>{cache=null});
 const WITA=8*3600e3,pad=n=>String(n).padStart(2,'0');
 const nowW=()=>new Date(Date.now()+WITA),ymd=d=>d.getUTCFullYear()+'-'+pad(d.getUTCMonth()+1)+'-'+pad(d.getUTCDate());
 const today=()=>ymd(nowW()),nowMin=()=>{const d=nowW();return d.getUTCHours()*60+d.getUTCMinutes()};
 const parse=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(Date.UTC(y,m-1,d))};
 const addDays=(s,n)=>{const d=parse(s);d.setUTCDate(d.getUTCDate()+n);return ymd(d)};
 const diffDays=(a,b)=>Math.round((parse(a)-parse(b))/864e5),dow=s=>parse(s).getUTCDay();
 const holiday=s=>get().settings.holidays.find(h=>s>=h.from&&s<=h.to);
 const isOpen=s=>!!get().settings.hours[dow(s)]&&!holiday(s);
 const nextOpen=s=>{for(let i=0;i<400;i++){if(isOpen(s))return s;s=addDays(s,1)}return s};
 const hm=m=>pad(Math.floor(m/60))+':'+pad(m%60);
 function sessions(s){if(!isOpen(s))return[];const[o,c]=get().settings.hours[dow(s)],len=get().settings.slotHours*60,r=[];for(let m=o*60;m<c*60;m+=len){const e=Math.min(m+len,c*60);r.push({id:hm(m)+'-'+hm(e),start:hm(m),end:hm(e),sm:m,em:e})}return r}
 const fmtDate=s=>s?parse(s).toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}):'-';
 const shortDate=s=>s?parse(s).toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}):'-';
 const rupiah=n=>'Rp'+Number(n||0).toLocaleString('id-ID');
 function notify(userId,text,key){const db=get();if(key&&db.notifs.some(n=>n.key===key))return;db.notifs.push({id:++db.counters.notif,userId,text,key:key||null,at:today()+' '+hm(nowMin()),read:false});save()}
 function log(admin,action){const db=get();db.logs.push({at:today()+' '+hm(nowMin()),admin:admin||'sistem',action});if(db.logs.length>500)db.logs.shift();save()}
 return{get,save,reset,hash,today,nowMin,addDays,diffDays,dow,parse,isOpen,nextOpen,holiday,sessions,fmtDate,shortDate,rupiah,notify,log,hm}
})();
