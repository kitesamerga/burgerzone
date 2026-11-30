import {fileURLToPath} from 'url';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import 'dotenv/config';
import {Burger,Order,getKV,setKV,DEFAULT_SETTINGS} from './models.js';
const app=express();app.use(cors(),express.json({limit:'1mb'}));
fs.mkdirSync('uploads',{recursive:true});app.use('/uploads',express.static('uploads'));
const up=multer({storage:multer.diskStorage({destination:'uploads',filename:(r,f,cb)=>cb(null,Date.now()+path.extname(f.originalname))}),limits:{fileSize:5e6}});
const admin=(req,res,next)=>{try{jwt.verify((req.headers.authorization||'').slice(7),process.env.JWT_SECRET);next()}catch{res.status(401).json({error:'Unauthorized'})}};
const h=fn=>(req,res)=>fn(req,res).catch(e=>res.status(500).json({error:e.message}));

app.post('/api/login',(req,res)=>{const{user,pass}=req.body;
 if(user===process.env.ADMIN_USER&&pass===process.env.ADMIN_PASS)return res.json({token:jwt.sign({admin:1},process.env.JWT_SECRET,{expiresIn:'7d'})});
 res.status(401).json({error:'Wrong login'})});
app.post('/api/upload',admin,up.single('file'),(req,res)=>res.json({url:'/uploads/'+req.file.filename}));

app.get('/api/burgers',h(async(q,r)=>r.json(await Burger.find().sort({_id:1}))));
app.post('/api/burgers',admin,h(async(q,r)=>r.json(await Burger.create(q.body))));
app.put('/api/burgers/:id',admin,h(async(q,r)=>r.json(await Burger.findByIdAndUpdate(q.params.id,q.body,{new:true}))));
app.delete('/api/burgers/:id',admin,h(async(q,r)=>{await Burger.findByIdAndDelete(q.params.id);r.json({ok:1})}));

app.get('/api/settings',h(async(q,r)=>r.json(await getKV('settings',DEFAULT_SETTINGS))));
app.put('/api/settings',admin,h(async(q,r)=>r.json((await setKV('settings',q.body)).value)));
app.get('/api/content',h(async(q,r)=>r.json(await getKV('content',{}))));
app.put('/api/content',admin,h(async(q,r)=>r.json((await setKV('content',q.body)).value)));

// Customer places order: prices are recalculated on the server (never trust the browser)
app.post('/api/orders',h(async(req,res)=>{
 const{items,name,phone,address,lat,lng,pay,note,promo}=req.body;
 if(!items?.length||!name||!phone||(!address&&!lat))return res.status(400).json({error:'Missing data'});
 const st=await getKV('settings',DEFAULT_SETTINGS),lines=[];
 for(const it of items){const b=await Burger.findById(it.id);if(b)lines.push({name:b.name,price:b.price,qty:Math.max(1,+it.qty||1)})}
 const subtotal=lines.reduce((s,l)=>s+l.price*l.qty,0);
 const discount=promo&&promo.toUpperCase()===st.code.toUpperCase()?Math.round(subtotal*st.disc/100):0;
 const o=await Order.create({code:'BZ'+Math.floor(1000+Math.random()*9000),name,phone,address,lat,lng,pay,note,items:lines,subtotal,discount,fee:st.fee,total:subtotal-discount+st.fee});
 res.json(o)}));
app.get('/api/orders/track/:code',h(async(q,r)=>{const o=await Order.findOne({code:q.params.code.toUpperCase()});r.json(o?{status:o.status,total:o.total}:{error:'Not found'})}));
app.get('/api/orders',admin,h(async(q,r)=>r.json(await Order.find().sort({createdAt:-1}).limit(200))));
app.patch('/api/orders/:id',admin,h(async(q,r)=>r.json(await Order.findByIdAndUpdate(q.params.id,{status:q.body.status},{new:true}))));
const dist=path.join(path.dirname(fileURLToPath(import.meta.url)),'../client/dist');
app.use(express.static(dist));
app.get('*',(q,r)=>r.sendFile(path.join(dist,'index.html')));
mongoose.connect(process.env.MONGO_URI).then(()=>app.listen(process.env.PORT,()=>console.log('API on',process.env.PORT)));
