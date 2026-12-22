/* 시험용 저장소: 서버 없이 이 브라우저(finfinpay.com) 안에만 저장. 다른 사람·다른 기기와 공유되지 않음 */
window.finLocalStore={KEY:'finfin-testdb',
  read(){try{return JSON.parse(localStorage.getItem(this.KEY)||'{}')}catch(e){return {}}},
  op(m){const S=this.read(),c=S[m.col]=S[m.col]||{};
    if(m.op==='set')c[m.id]=m.data;
    else if(m.op==='update'){if(!c[m.id])throw new Error('not_found');Object.assign(c[m.id],m.data)}
    else if(m.op==='delete')delete c[m.id];
    else return c;
    localStorage.setItem(this.KEY,JSON.stringify(S));return c}};
/* send(m) → 그 묶음의 전체 자료. onChange(fn) → 바뀌면 부름 */
window.finMakeDb=function(send,onChange){
  const copy=v=>JSON.parse(JSON.stringify(v)), one=(id,v)=>({id,exists:v!==undefined,data:()=>v===undefined?undefined:copy(v)});
  const list=(c,f)=>({docs:Object.entries(c).filter(([,v])=>!f||f(v)).map(([k,v])=>one(k,v)),metadata:{fromCache:false}});
  const L=[]; const tell=()=>L.forEach(l=>send({op:'get',col:l.col}).then(c=>{const s=JSON.stringify(c);if(s!==l.last){l.last=s;l.fn(list(c))}},l.err||(()=>{})));
  onChange(tell);
  const write=async m=>{await send(m);tell()};
  return {collection:col=>({
    doc:id=>({id,get:async()=>one(id,(await send({op:'get',col}))[id]),set:d=>write({op:'set',col,id,data:copy(d)}),update:d=>write({op:'update',col,id,data:copy(d)}),delete:()=>write({op:'delete',col,id})}),
    add:async d=>{const id='x'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);await write({op:'set',col,id,data:copy(d)});return {id}},
    get:async()=>list(await send({op:'get',col})),
    where:(k,o,v)=>({get:async()=>list(await send({op:'get',col}),x=>x[k]===v)}),
    onSnapshot(fn,err){const l={col,fn,err,last:null};L.push(l);tell();return()=>{const i=L.indexOf(l);if(i>=0)L.splice(i,1)}}
  })};
};
