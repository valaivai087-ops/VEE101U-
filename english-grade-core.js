(()=>{
// Public Firebase configuration; no administrator credential is present.
const PROJECT='membership-app-e2147';
const APIKEY='AIzaSyCtk_lIx23jN3jjh6rTMxy8sfKJixJjErQ';
const ROOT='projects/'+PROJECT+'/databases/(default)/documents';
const DB='https://firestore.googleapis.com/v1/'+ROOT;
const enc=v=>v===null?{nullValue:null}:typeof v==='boolean'?{booleanValue:v}:typeof v==='number'?{integerValue:String(v)}:Array.isArray(v)?{arrayValue:{values:v.map(enc)}}:typeof v==='object'?{mapValue:{fields:Object.fromEntries(Object.entries(v).map(([k,x])=>[k,enc(x)]))}}:{stringValue:String(v)};
const dec=v=>'stringValue'in v?v.stringValue:'integerValue'in v?Number(v.integerValue):'doubleValue'in v?v.doubleValue:'booleanValue'in v?v.booleanValue:'timestampValue'in v?v.timestampValue:'arrayValue'in v?(v.arrayValue.values||[]).map(dec):'mapValue'in v?Object.fromEntries(Object.entries(v.mapValue.fields||{}).map(([k,x])=>[k,dec(x)])):null;
const unpack=d=>({...Object.fromEntries(Object.entries(d.fields||{}).map(([k,v])=>[k,dec(v)])),id:d.name?.split('/').pop()});
async function request(url,token,body,method){let r=await fetch(url,{method:method||(body?'POST':'GET'),headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},...(body?{body:JSON.stringify(body)}:{})});let d=await r.json();if(!r.ok)throw Object.assign(new Error(d.error?.message||'連線失敗'),{status:r.status});return d}
async function digest(s){return [...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].map(b=>b.toString(16).padStart(2,'0')).join('')}
const uuid=()=>crypto.randomUUID();
const fields=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,enc(v)]));
const write=(path,data,timeField,exists)=>({update:{name:ROOT+'/'+path,fields:fields(data)},...(timeField?{updateTransforms:[{fieldPath:timeField,setToServerValue:'REQUEST_TIME'}]}:{}),...(exists!==undefined?{currentDocument:{exists}}:{})});
async function query(collection,token,filter){const d=await request(DB+':runQuery',token,{structuredQuery:{from:[{collectionId:collection}],...(filter?{where:filter}: {})}});return d.filter(x=>x.document).map(x=>unpack(x.document))}
const equal=(field,value)=>({fieldFilter:{field:{fieldPath:field},op:'EQUAL',value:enc(value)}});
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const date=s=>s?new Date(s).toLocaleString('zh-TW',{timeZone:'Asia/Taipei',hour12:false}):'尚未取得雲端時間';
window.LGCore={PROJECT,APIKEY,ROOT,DB,enc,dec,unpack,request,digest,uuid,fields,write,query,equal,escape,date};

})();