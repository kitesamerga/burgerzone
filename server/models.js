import mongoose from 'mongoose';
const {Schema,model}=mongoose;
export const Burger=model('Burger',new Schema({name:String,desc:String,price:Number,cat:String,hot:Boolean,img:String}));
export const Order=model('Order',new Schema({code:String,name:String,phone:String,address:String,lat:String,lng:String,pay:String,note:String,
 items:[{name:String,price:Number,qty:Number}],subtotal:Number,discount:Number,fee:Number,total:Number,status:{type:String,default:'New'}},{timestamps:true}));
export const KV=model('KV',new Schema({key:{type:String,unique:true},value:Schema.Types.Mixed}));
export const DEFAULT_SETTINGS={code:'BURGER20',disc:20,fee:30,wa:'251900000000'};
export const getKV=async(k,d)=>(await KV.findOne({key:k}))?.value??d;
export const setKV=(k,value)=>KV.findOneAndUpdate({key:k},{value},{upsert:true,new:true});
