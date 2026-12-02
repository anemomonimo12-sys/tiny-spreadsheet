import fs from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output',E=c=>({e:c}),Y=v=>v&&v.e;
const K=/\s*(?:(\d+\.?\d*)|("[^"]*")|(\$?[A-Z]\$?\d+(?::\$?[A-Z]\$?\d+)?)(?![\w.(])|(\w[\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const T=/^\s*([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const f=x=>Number.isFinite(x)?x:E('#NUM!');
let m;
const N=v=>typeof v=='number'?v:v===null?0:Y(v)?v:typeof v=='boolean'?+v:(m=T.exec(v))?m[2]?+m[1]/100:+m[1]:E('#VALUE!');
const S=v=>typeof v=='string'?v:v===null?'':Y(v)?v:typeof v=='boolean'?v?'TRUE':'FALSE':+v.toPrecision(15)+'';
const B=v=>typeof v=='boolean'?v:Y(v)?v:v===null?false:typeof v=='number'?v!==0:{TRUE:true,FALSE:false}[v=v.toUpperCase()]??E('#VALUE!');
const R=v=>typeof v=='number'?0:typeof v=='string'?1:2;
const z=(a,b)=>a??[0,'',false][R(b)];
function D(a,b){a=z(a,b);b=z(b,a);const x=R(a),y=R(b);if(x!==y)return x<y?-1:1;if(x===1)a=a.toLowerCase(),b=b.toLowerCase();return a<b?-1:a>b?1:0}
function L(v,l,t){let f=-1;const r=R(v);for(let k=0;k<l.length;k++){const x=l[k];if(x===null||Y(x)||R(x)!==r)continue;const o=D(x,v);if(o===0&&t===0)return k;if(t&&(t===1?o:-o)<=0)f=k;else if(t)break}return f}
const W=v=>Y(v)?v:Math.trunc(v),P=Date.UTC(1899,11,30);
function p(s){const t=[];let m;K.lastIndex=0;while(m=K.exec(s))t.push(m);let i=0;
const o=v=>t[i]&&t[i][5]==v,q=(n,h)=>()=>{let a=n();while(t[i]&&h.includes(t[i][5]))a=['b',t[i++][5],a,n()];return a};
const r=()=>{const e=t[i++];if(e[1]!==undefined)return['l',+e[1]];if(e[2]!==undefined)return['l',e[2].slice(1,-1)];if(e[3]!==undefined){const u=e[3].replaceAll('$','').split(':').map(s=>[s.charCodeAt(0)-64,+s.slice(1)]),x=u[0],y=u[1]||x;return['g',Math.min(x[0],y[0]),Math.min(x[1],y[1]),Math.max(x[0],y[0]),Math.max(x[1],y[1])]}if(e[4]!==undefined){const w=e[4].toUpperCase();if(o('(')){i++;const g=[];while(!o(')')){g.push(c());if(o(','))i++}i++;return['f',w,g]}return w=='TRUE'?['l',true]:w=='FALSE'?['l',false]:['m',w]}const x=c();i++;return x};
const u=()=>o('-')||o('+')?['n',t[i++][5],u()]:r();
const v=()=>{let e=u();while(o('%')){i++;e=['p',e]}return e};
const c=q(q(q(q(q(v,['^']),['*','/']),['+','-']),['&']),['=','<>','<','>','<=','>=']);
return c()}
function w(x){
const M=new Map(),A=[];
for(const l of x.split('\n')){if(!l)continue;const t=l.indexOf('\t'),g=l.slice(0,t),s=l.slice(t+1),c=g.charCodeAt(0)-64,r=+g.slice(1),e={c,r,n:g};if(s[0]=='='){e.a=p(s.slice(1));e.f=1;A.push(e)}else e.v=s[0]=="'"?s.slice(1):s=='TRUE'?true:s=='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;M.set(r*32+c,e)}
const d=new Map();
for(const e of A){const o=new Set(),k=n=>{if(n[0]=='g'){for(const y of A)if(y.c>=n[1]&&y.c<=n[3]&&y.r>=n[2]&&y.r<=n[4])o.add(y)}else{const c=n[0]=='p'?[n[1]]:n[0]=='f'?n[2]:[n[2],n[3]];for(const x of c)if(x)k(x)}};k(e.a);d.set(e,[...o])}
for(const e of A){const s=new Set([e]),q=[e];while(q.length){const u=q.pop();for(const y of d.get(u))if(y===e){e.y=1;q.length=0;break}else if(!s.has(y)){s.add(y);q.push(y)}}}
const g=(c,r)=>{const e=M.get(r*32+c);if(!e)return null;if(!e.f)return e.v;if(e.y)return E('#CIRC!');if(e.v===undefined&&(e.v=V(e.a))===null)e.v=0;return e.v};
const n=t=>t[0]=='g'?t:null;
const b=q=>{const o=[];for(let r=q[2];r<=q[4];r++)for(let c=q[1];c<=q[3];c++)o.push(g(c,r));return o};
const m=a=>{const o=[];for(const t of a){const q=n(t);if(q){for(const e of b(q)){if(Y(e))return e;if(typeof e=='number')o.push(e)}}else{const e=N(V(t));if(Y(e))return e;o.push(e)}}return o};
const Z=a=>{const x=m(a);return Y(x)?x:[x.reduce((s,y)=>s+y,0),x.length]};
const J=(a,h)=>{const x=m(a);if(Y(x))return x;let y=x.length?x[0]:0;for(const e of x)if(h?e>y:e<y)y=e;return y};
const h=(a,l)=>{const t=S(V(a[0]));if(Y(t))return t;const n=a.length==2?W(N(V(a[1]))):1;if(Y(n))return n;return l?t.slice(0,n):n==0?'':t.slice(-n)};
const i=(a,k)=>{let t=N(V(a[0]));if(Y(t))return t;if((t=Math.floor(t))<61||t>2958465)return E('#NUM!');const d=new Date(P+t*864e5);return k==0?d.getUTCFullYear():k==1?d.getUTCMonth()+1:d.getUTCDate()};
const Q={
SUM:a=>{const x=Z(a);return Y(x)?x:f(x[0])},
AVERAGE:a=>{const x=Z(a);return Y(x)?x:x[1]?f(x[0]/x[1]):E('#DIV/0!')},
MIN:a=>J(a,0),MAX:a=>J(a,1),
COUNT:a=>{let t=0;for(const x of a){const q=n(x);if(q){for(const e of b(q))if(typeof e=='number')t++;continue}const e=V(x);if(typeof e=='number'||typeof e=='boolean')t++;else if(typeof e=='string'&&!Y(N(e)))t++}return t},
IF:a=>{const c=B(V(a[0]));if(Y(c))return c;return c?V(a[1]):a.length==3?V(a[2]):false},
VLOOKUP:a=>{const e=V(a[0]);if(Y(e))return e;if(e===null)return E('#N/A');const q=n(a[1]);if(!q)return E('#VALUE!');const c=W(N(V(a[2])));if(Y(c))return c;const t=a.length==4?B(V(a[3])):true;if(Y(t))return t;if(c<1)return E('#VALUE!');if(c>q[3]-q[1]+1)return E('#REF!');const k=L(e,b([0,q[1],q[2],q[1],q[4]]),t?1:0);return k<0?E('#N/A'):g(q[1]+c-1,q[2]+k)},
INDEX:a=>{const q=n(a[0]);if(!q)return E('#VALUE!');let r=W(N(V(a[1])));if(Y(r))return r;let c=1;if(a.length==3){c=W(N(V(a[2])));if(Y(c))return c}else if(q[2]==q[4]&&q[3]>q[1]){c=r;r=1}if(r<1||c<1)return E('#VALUE!');if(r>q[4]-q[2]+1||c>q[3]-q[1]+1)return E('#REF!');return g(q[1]+c-1,q[2]+r-1)},
MATCH:a=>{const e=V(a[0]);if(Y(e))return e;if(e===null)return E('#N/A');const q=n(a[1]);if(!q)return E('#VALUE!');let t=1;if(a.length==3){t=W(N(V(a[2])));if(Y(t))return t;t=Math.sign(t)}const k=L(e,b(q),t);return k<0?E('#N/A'):k+1},
CONCAT:a=>{let s='';for(const x of a){const q=n(x),u=q?b(q):[V(x)];for(const e of u){const t=S(e);if(Y(t))return t;s+=t}}return s},
LEFT:a=>h(a,1),RIGHT:a=>h(a,0),
LEN:a=>{const t=S(V(a[0]));return Y(t)?t:t.length},
DATE:a=>{const u=a.map(x=>W(N(V(x))));for(const t of u)if(Y(t))return t;const[y,o,e]=u;if(y<1900||y>9999)return E('#NUM!');const s=(Date.UTC(y,o-1,e)-P)/864e5;return s<61||s>2958465?E('#NUM!'):s},
YEAR:a=>i(a,0),MONTH:a=>i(a,1),DAY:a=>i(a,2)};
function V(t){const k=t[0];if(k=='l')return t[1];if(k=='g')return t[1]==t[3]&&t[2]==t[4]?g(t[1],t[2]):E('#VALUE!');if(k=='m')return E('#NAME?');if(k=='n'){const e=V(t[2]);if(t[1]=='+')return e;const x=N(e);return Y(x)?x:x==0?0:-x}if(k=='p'){const x=N(V(t[1]));return Y(x)?x:x/100}if(k=='f')return Object.hasOwn(Q,t[1])?Q[t[1]](t[2]):E('#NAME?');const o=t[1],a=V(t[2]),b=V(t[3]);if(o=='&'){const s=S(a);if(Y(s))return s;const u=S(b);return Y(u)?u:s+u}if('<=>'.includes(o[0])){if(Y(a))return a;if(Y(b))return b;const c=D(a,b);return o=='='?c==0:o=='<>'?c!=0:o=='<'?c<0:o=='>'?c>0:o=='<='?c<=0:c>=0}const x=N(a);if(Y(x))return x;const y=N(b);if(Y(y))return y;if(o=='+')return f(x+y);if(o=='-')return f(x-y);if(o=='*')return f(x*y);if(o=='/')return y?f(x/y):E('#DIV/0!');if(x==0)return y?y<0?E('#DIV/0!'):0:E('#NUM!');const q=Math.pow(x,y);return Number.isNaN(q)?E('#NUM!'):f(q)}
const H=v=>Y(v)?v.e:typeof v=='boolean'?v?'TRUE':'FALSE':typeof v=='string'?JSON.stringify(v):''+v;
return A.map(e=>e.n+'\t'+H(g(e.c,e.r))+'\n').join('')}
for(let k=0;++k<11;){const id='i0'+(k<10?0:'')+k;fs.mkdirSync(O+'/'+id,{recursive:true});fs.writeFileSync(O+'/'+id+'/values.txt',w(fs.readFileSync(I+'/'+id+'/workbook.txt','utf8')))}
