import {useState,useEffect,createContext,useContext} from 'react';
import Admin from './Admin.jsx';
export const api=(p,o={},t)=>fetch('/api'+p,{...o,headers:{'Content-Type':'application/json',...(t?{Authorization:'Bearer '+t}:{})},body:o.body&&JSON.stringify(o.body)}).then(r=>r.json());
const Ctx=createContext();
// Editable text: owner clicks "Edit mode", types, and it is saved to MongoDB on blur
function E({k,def,tag:T='span'}){const{content,edit,saveC}=useContext(Ctx);
 return <T contentEditable={edit} suppressContentEditableWarning className={edit?'ed':''} onBlur={e=>edit&&saveC(k,e.currentTarget.innerText)}>{content[k]??def}</T>}

export default function App(){
 const[burgers,setB]=useState([]),[st,setSt]=useState({code:'',disc:0,fee:0,wa:''}),[content,setContent]=useState({}),
  [cart,setCart]=useState({}),[modal,setModal]=useState(null),[cat,setCat]=useState('All'),[q,setQ]=useState(''),
  [token,setToken]=useState(localStorage.tok||''),[edit,setEdit]=useState(false),[promo,setPromo]=useState(false),[pc,setPc]=useState(''),
  [toast,setToast]=useState(''),[f,setF]=useState({name:'',phone:'',address:'',pay:'Cash on delivery',note:''}),[loc,setLoc]=useState(null),
  [done,setDone]=useState(null),[tin,setTin]=useState(''),[tr,setTr]=useState(null);
 const load=()=>{api('/burgers').then(setB);api('/settings').then(setSt);api('/content').then(setContent)};
 useEffect(load,[]);
 const tt=m=>{setToast(m);setTimeout(()=>setToast(''),2000)};
 const saveC=(k,v)=>{const c={...content,[k]:v};setContent(c);api('/content',{method:'PUT',body:c},token)};
 const lines=burgers.filter(b=>cart[b._id]);
 const sub=lines.reduce((s,b)=>s+b.price*cart[b._id],0),disc=promo?Math.round(sub*st.disc/100):0,fee=sub?st.fee:0,total=sub-disc+fee;
 const qty=(id,d)=>setCart(c=>{const n=(c[id]||0)+d,x={...c};n>0?x[id]=n:delete x[id];return x});
 const cats=['All',...new Set(burgers.map(b=>b.cat))];
 const shown=burgers.filter(b=>(cat==='All'||b.cat===cat)&&(b.name+b.desc).toLowerCase().includes(q.toLowerCase()));
 const getLoc=()=>navigator.geolocation?.getCurrentPosition(p=>{setLoc({lat:p.coords.latitude.toFixed(6),lng:p.coords.longitude.toFixed(6)});tt('Location captured ✔')},()=>tt('Could not get location'),{enableHighAccuracy:true,timeout:10000});
 const place=async()=>{
  if(!f.name||!f.phone||(!f.address&&!loc))return tt('Fill name, phone and address/location');
  const o=await api('/orders',{method:'POST',body:{...f,...loc,promo:promo?pc:'',items:lines.map(b=>({id:b._id,qty:cart[b._id]}))}});
  if(o.error)return tt(o.error);setCart({});setDone(o);setModal('done')};
 const wa=o=>`https://wa.me/${st.wa}?text=`+encodeURIComponent(`New order ${o.code}\n${o.items.map(i=>i.qty+'x '+i.name).join(', ')}\nTotal: ${o.total} ETB (${o.pay})\n${o.name} ${o.phone}\n${o.address||''}${o.lat?`\nMap: https://maps.google.com/?q=${o.lat},${o.lng}`:''}`);
 const Tot=()=><><div className="tot"><span>Subtotal</span><span>{sub} ETB</span></div>{disc>0&&<div className="tot"><span>Discount</span><span>-{disc} ETB</span></div>}<div className="tot"><span>Delivery</span><span>{fee} ETB</span></div><div className="tot b"><span>Total</span><span>{total} ETB</span></div></>;
 const close=()=>setModal(null);
 return <Ctx.Provider value={{content,edit,saveC}}>
 <header><div className="logo">🍔 Burger<b><E k="b2" def="Zone"/></b></div>
  <nav>{['home','menu','offers','reviews','contact'].map(x=><a key={x} href={'#'+x}>{x[0].toUpperCase()+x.slice(1)}</a>)}</nav>
  <button className="btn sm o" onClick={()=>setModal('track')}>📦 Track</button>
  <button className="btn" onClick={()=>setModal('cart')}>🛒 {lines.reduce((a,b)=>a+cart[b._id],0)} · Order Now</button></header>

 <section id="home" className="hero"><div><small><E k="tag" def="GOOD FOOD. GOOD MOOD."/></small>
  <h1><E k="h1" def="The Best"/> <em><E k="h2" def="Burger"/></em> <E k="h3" def="in Town!"/></h1>
  <p style={{color:'#ddd'}}><E k="hp" def="Fresh ingredients, juicy burgers and unforgettable taste. Order now and we bring it to your door!"/></p>
  <div className="acts"><button className="btn" onClick={()=>setModal('cart')}>🛒 Order Now →</button><a className="btn o" href="#menu" style={{textDecoration:'none',color:'#fff'}}>View Menu</a></div></div>
  <img src={content.heroImg||'/images/b6.jpg'} alt="Burgers"/></section>

 <div className="feat">{[['🍃','Fresh Ingredients','100% Natural'],['🛵','Fast Delivery','On Time, Always'],['🔒','Secure Payment','Safe & Secure'],['🎧','24/7 Support','We’re Here to Help']].map(([i,a,b],n)=>
  <div key={n}><span style={{fontSize:28}}>{i}</span> <b><E k={'ft'+n} def={a}/></b><small><E k={'fs'+n} def={b}/></small></div>)}</div>

 <section id="menu"><div style={{color:'#ffb800',fontWeight:700}}>OUR MENU</div><h2><E k="mh" def="Our Popular"/> <em>Burgers</em></h2>
  <div className="tabs">{cats.map(c=><button key={c} className={c===cat?'on':''} onClick={()=>setCat(c)}>{c}</button>)}</div>
  <input placeholder="🔍 Search burger…" value={q} onChange={e=>setQ(e.target.value)} style={{maxWidth:300}}/>
  <div className="grid">{shown.map(b=><div className="item" key={b._id}>{b.hot&&<span className="hot">Hot 🔥</span>}
   <img src={b.img} alt={b.name}/><h3>{b.name}</h3><p>{b.desc}</p>
   <div className="row"><span className="price">{b.price} ETB</span><button className="btn sm" onClick={()=>{qty(b._id,1);tt('Added ✔')}}>🛒 Add to Cart</button></div></div>)}</div></section>

 <section id="offers"><div className="offer"><div><h2><E k="oh" def="Special Offer!"/></h2><b>Use code <code>{st.code}</code> for {st.disc}% off all burgers</b></div><button className="btn" style={{background:'#111',color:'#fff'}} onClick={()=>setModal('cart')}>Order Now →</button></div></section>

 <section id="reviews"><h2>What Our Customers Say</h2><div className="grid">{[['The juiciest burger ever, and it arrived hot!','Abebe T.'],['Fast delivery to my office. Bacon Deluxe is amazing.','Meron K.'],['Great prices and friendly support.','Dawit L.']].map(([t,n],i)=>
  <div className="item" key={i}><div style={{color:'#ffb800'}}>★★★★★</div><p><E k={'rv'+i} def={t}/></p><b><E k={'rn'+i} def={'— '+n}/></b></div>)}</div></section>

 <footer id="contact"><div><div className="logo">🍔 Burger<b>Zone</b></div><E k="addr" def="📍 Nekemte, Oromia, Ethiopia"/></div>
  <div><b>Contact</b><br/><E k="ph" def="📞 +251 9XX XXX XXX"/><br/><E k="hrs" def="🕒 Open daily 8:00 – 22:00"/></div>
  <div><button className="btn sm o" onClick={()=>setModal(token?'admin':'login')}>⚙ Owner</button></div></footer>

 {token&&<div className="bar"><button className="btn" onClick={()=>setEdit(!edit)}>{edit?'✔ Stop editing text':'✎ Edit texts'}</button><button className="btn" onClick={()=>setModal('admin')}>📋 Dashboard</button></div>}

 {modal&&<><div className="veil" onClick={close}/>
  {modal==='cart'&&<div className="modal drawer"><h2>Your Cart</h2>
   {lines.map(b=><div className="ci" key={b._id}><span>{b.name}<br/><small>{b.price} ETB</small></span><span className="q"><button onClick={()=>qty(b._id,-1)}>−</button> {cart[b._id]} <button onClick={()=>qty(b._id,1)}>+</button></span><b>{b.price*cart[b._id]}</b></div>)}
   {!lines.length&&<p>Cart is empty 🍔</p>}<Tot/>
   <div style={{display:'flex',gap:8,marginTop:10}}><input placeholder="Promo code" value={pc} onChange={e=>setPc(e.target.value)}/><button className="btn sm" onClick={()=>{const ok=pc.toUpperCase()===st.code.toUpperCase();setPromo(ok);tt(ok?'Promo applied 🎉':'Invalid code')}}>Apply</button></div>
   <button className="btn" style={{width:'100%'}} disabled={!lines.length} onClick={()=>setModal('co')}>Checkout →</button></div>}
  {modal==='co'&&<div className="modal"><h2>Delivery details</h2>
   {[['name','Full name'],['phone','Phone']].map(([k,l])=><div key={k}><label>{l}</label><input value={f[k]} onChange={e=>setF({...f,[k]:e.target.value})}/></div>)}
   <label>Address / landmark</label><textarea rows="2" value={f.address} onChange={e=>setF({...f,address:e.target.value})}/>
   <button className="btn sm" onClick={getLoc}>📍 Use my current location</button> {loc&&<small>✔ captured</small>}
   <label style={{display:'block',marginTop:10}}>Payment</label><select value={f.pay} onChange={e=>setF({...f,pay:e.target.value})}>{['Cash on delivery','Telebirr','CBE Birr','Bank transfer'].map(p=><option key={p}>{p}</option>)}</select>
   <label>Note</label><input value={f.note} onChange={e=>setF({...f,note:e.target.value})}/><Tot/>
   <button className="btn" style={{width:'100%',marginTop:10}} onClick={place}>Place Order ✔</button></div>}
  {modal==='done'&&done&&<div className="modal"><h2>🎉 Order received!</h2><p>Tracking code: <b style={{color:'#ffb800',fontSize:22}}>{done.code}</b> · Total {done.total} ETB</p>
   <a className="btn" href={wa(done)} target="_blank" rel="noreferrer">Send via WhatsApp</a> <button className="btn o" onClick={close}>Close</button></div>}
  {modal==='track'&&<div className="modal"><h2>Track order</h2><input placeholder="BZ1234" value={tin} onChange={e=>setTin(e.target.value)}/>
   <button className="btn" onClick={async()=>setTr(await api('/orders/track/'+tin.trim()))}>Check</button>
   {tr&&<p style={{marginTop:12}}>{tr.error||<>Status: <b style={{color:'#ffb800'}}>{tr.status}</b></>}</p>}</div>}
  {modal==='login'&&<Login onOk={t=>{localStorage.tok=t;setToken(t);setModal('admin')}} tt={tt}/>}
  {modal==='admin'&&<Admin token={token} burgers={burgers} st={st} content={content} reload={load} saveC={saveC} tt={tt} close={close} logout={()=>{localStorage.removeItem('tok');setToken('');setEdit(false);close()}}/>}</>}
 {toast&&<div className="toast">{toast}</div>}</Ctx.Provider>}

function Login({onOk,tt}){const[u,setU]=useState(''),[p,setP]=useState('');
 return <div className="modal"><h2>Owner login</h2><input placeholder="Username" value={u} onChange={e=>setU(e.target.value)}/><input type="password" placeholder="Password" value={p} onChange={e=>setP(e.target.value)}/>
  <button className="btn" onClick={async()=>{const r=await api('/login',{method:'POST',body:{user:u,pass:p}});r.token?onOk(r.token):tt('Wrong login')}}>Login</button></div>}
