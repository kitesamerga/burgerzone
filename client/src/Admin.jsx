import {useState,useEffect} from 'react';
import {api} from './App.jsx';
const blank={name:'',desc:'',price:'',cat:'Beef',hot:false,img:''};
export default function Admin({token,burgers,st,content,reload,saveC,tt,close,logout}){
 const[tab,setTab]=useState('orders'),[orders,setOrders]=useState([]),[b,setB]=useState(null),[s,setS]=useState(st);
 const loadO=()=>api('/orders',{},token).then(r=>Array.isArray(r)&&setOrders(r));useEffect(()=>{loadO()},[]);
 const upload=async file=>{const fd=new FormData();fd.append('file',file);
  const r=await fetch('/api/upload',{method:'POST',headers:{Authorization:'Bearer '+token},body:fd}).then(r=>r.json());return r.url};
 const save=async()=>{const body={...b,price:+b.price};
  await api(b._id?'/burgers/'+b._id:'/burgers',{method:b._id?'PUT':'POST',body},token);setB(null);reload();tt('Saved ✔')};
 return <div className="modal"><div className="row"><h2>Owner dashboard</h2><button className="btn sm d" onClick={logout}>Logout</button></div>
  <div className="tabs">{['orders','burgers','settings'].map(t=><button key={t} className={t===tab?'on':''} onClick={()=>setTab(t)}>{t}</button>)}</div>
  {tab==='orders'&&<>{orders.map(o=><div className="ord" key={o._id}><b>{o.code}</b> · {new Date(o.createdAt).toLocaleString()}<br/>{o.items.map(i=>i.qty+'× '+i.name).join(', ')}<br/><b>{o.total} ETB</b> · {o.pay}<br/>👤 {o.name} · <a style={{color:'#ffb800'}} href={'tel:'+o.phone}>{o.phone}</a><br/>📍 {o.address} {o.lat&&<a style={{color:'#ffb800'}} target="_blank" rel="noreferrer" href={`https://maps.google.com/?q=${o.lat},${o.lng}`}>Open map</a>}
   <select value={o.status} onChange={async e=>{await api('/orders/'+o._id,{method:'PATCH',body:{status:e.target.value}},token);loadO()}}>{['New','Preparing','On the way','Delivered'].map(x=><option key={x}>{x}</option>)}</select></div>)}{!orders.length&&<p>No orders yet.</p>}</>}
  {tab==='burgers'&&(b?<>{[['name','Name'],['desc','Description'],['price','Price (ETB)'],['cat','Category']].map(([k,l])=><div key={k}><label>{l}</label><input value={b[k]} onChange={e=>setB({...b,[k]:e.target.value})}/></div>)}
   <label><input type="checkbox" style={{width:'auto'}} checked={!!b.hot} onChange={e=>setB({...b,hot:e.target.checked})}/> Hot 🔥</label>
   <label>Photo</label><input type="file" accept="image/*" onChange={async e=>setB({...b,img:await upload(e.target.files[0])})}/>{b.img&&<img src={b.img} width="120" alt=""/>}
   <div><button className="btn" onClick={save}>Save</button> <button className="btn o" onClick={()=>setB(null)}>Cancel</button></div></>
   :<><button className="btn" onClick={()=>setB(blank)}>+ Add burger</button>{burgers.map(x=><div className="ci" key={x._id}><span><img src={x.img} width="50" height="40" style={{objectFit:'cover',borderRadius:6,verticalAlign:'middle'}} alt=""/> {x.name} · {x.price} ETB</span>
   <span><button className="btn sm" onClick={()=>setB(x)}>✎</button> <button className="btn sm d" onClick={async()=>{if(confirm('Delete?')){await api('/burgers/'+x._id,{method:'DELETE'},token);reload()}}}>🗑</button></span></div>)}</>)}
  {tab==='settings'&&<>{[['code','Promo code'],['disc','Discount %'],['fee','Delivery fee (ETB)'],['wa','WhatsApp number (2519XXXXXXXX)']].map(([k,l])=><div key={k}><label>{l}</label><input value={s[k]} onChange={e=>setS({...s,[k]:e.target.value})}/></div>)}
   <button className="btn" onClick={async()=>{await api('/settings',{method:'PUT',body:{...s,disc:+s.disc,fee:+s.fee}},token);reload();tt('Saved ✔')}}>Save settings</button>
   <label style={{display:'block',marginTop:14}}>Hero picture</label><input type="file" accept="image/*" onChange={async e=>{saveC('heroImg',await upload(e.target.files[0]));tt('Hero updated')}}/></>}
  <button className="btn o" style={{marginTop:14}} onClick={close}>Close</button></div>}
