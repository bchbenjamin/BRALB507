import express from 'express';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { randomBytes } from 'node:crypto';
import { MongoMemoryServer } from 'mongodb-memory-server';
const mongo = process.env.MONGO_URI ? null : await MongoMemoryServer.create();
await mongoose.connect(process.env.MONGO_URI || mongo.getUri(), {dbName:'bralb507'});
const secret = process.env.JWT_SECRET || randomBytes(32).toString('hex');
const User = mongoose.model('User', new mongoose.Schema({
  name:{type:String,required:true}, email:{type:String,unique:true,required:true},
  password:{type:String,required:true}, phone:String, city:String
}));
const Product = mongoose.model('Product', new mongoose.Schema({
  name:String, category:String, price:Number, description:String
}));
const Cart = mongoose.model('Cart', new mongoose.Schema({
  user:{type:mongoose.Schema.Types.ObjectId,unique:true},
  items:[{product:mongoose.Schema.Types.ObjectId, quantity:Number}]
}));
const Order = mongoose.model('Order', new mongoose.Schema({
  user:mongoose.Schema.Types.ObjectId, customer:String, email:String,
  address:String, items:[{name:String,price:Number,quantity:Number}],
  total:Number, status:{type:String,default:'Order Placed'}
},{timestamps:true}));
await Promise.all([User.init(),Cart.init()]);
if (!await Product.countDocuments()) await Product.insertMany([
  {name:'Mechanical Keyboard',category:'Accessories',price:2499,description:'Compact tactile keyboard'},
  {name:'USB-C Hub',category:'Accessories',price:1299,description:'Multiport adapter'},
  {name:'Wireless Mouse',category:'Accessories',price:899,description:'Ergonomic wireless mouse'},
  {name:'27-inch Monitor',category:'Displays',price:15999,description:'Full HD IPS display'}
]);
const app=express();
app.use(express.json());
const fail=(res,status,message)=>res.status(status).json({message});
const view=u=>({name:u.name,email:u.email,phone:u.phone||'',city:u.city||''});
const auth=(req,res,next)=>{
  try {req.user=jwt.verify(req.headers.authorization?.split(' ')[1],secret).id;next();}
  catch {return fail(res,401,'Please log in');}
};
app.post('/api/register',async(req,res)=>{
  const {name,email,password,phone='',city=''}=req.body;
  if(!name?.trim()||!/^\S+@\S+\.\S+$/.test(email||'')||typeof password!=='string'||password.length<6)
    return fail(res,400,'Enter name, valid email and at least 6 password characters');
  try{
    await User.create({name:name.trim(),email:email.toLowerCase(),
      password:await bcrypt.hash(password,10),phone,city});
    res.status(201).json({message:'Registration successful'});
  }catch(e){if(e.code===11000)return fail(res,409,'Email already registered');throw e;}
});
app.post('/api/login',async(req,res)=>{
  const user=await User.findOne({email:String(req.body.email).toLowerCase()});
  if(!user||!await bcrypt.compare(String(req.body.password),user.password))
    return fail(res,401,'Invalid email or password');
  res.json({message:'Login successful',token:jwt.sign({id:user.id},secret,{expiresIn:'1h'}),user:view(user)});
});
app.get('/api/profile',auth,async(req,res)=>res.json(view(await User.findById(req.user))));
app.put('/api/profile',auth,async(req,res)=>{
  const {name,phone,city}=req.body;
  if(!name?.trim())return fail(res,400,'Name is required');
  const user=await User.findByIdAndUpdate(req.user,{name,phone,city},{new:true});
  res.json({message:'Profile updated successfully',user:view(user)});
});
app.put('/api/change-password',auth,async(req,res)=>{
  const {oldPassword,newPassword}=req.body;
  const user=await User.findById(req.user);
  if(typeof oldPassword!=='string'||!await bcrypt.compare(oldPassword,user.password))
    return fail(res,400,'Old password is incorrect');
  if(typeof newPassword!=='string'||newPassword.length<6)return fail(res,400,'New password must have at least 6 characters');
  user.password=await bcrypt.hash(newPassword,10);await user.save();
  res.json({message:'Password changed successfully'});
});
app.get('/api/products',async(req,res)=>{
  const {search='',category='',sort='asc'}=req.query;
  const filter={};
  if(search)filter.name={$regex:String(search).replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),$options:'i'};
  if(category)filter.category=String(category);
  res.json(await Product.find(filter).sort({price:sort==='desc'?-1:1}));
});
app.post('/api/products',async(req,res)=>{
  const {name,category,price,description}=req.body;
  if(!name?.trim()||!category?.trim()||!Number.isFinite(Number(price))||Number(price)<=0)
    return fail(res,400,'Enter a name, category and positive price');
  res.status(201).json(await Product.create({name,category,price:Number(price),description}));
});
app.get('/api/products/:id',async(req,res)=>{
  const p=await Product.findById(req.params.id);
  if(!p)return fail(res,404,'Product not found');res.json(p);
});
async function cartSummary(user){
  const cart=await Cart.findOne({user});
  const items=[];
  for(const item of cart?.items||[]){
    const p=await Product.findById(item.product);
    if(p)items.push({_id:p.id,name:p.name,price:p.price,quantity:item.quantity});
  }
  return {items,total:items.reduce((sum,i)=>sum+i.price*i.quantity,0)};
}
app.get('/api/cart',auth,async(req,res)=>res.json(await cartSummary(req.user)));
app.put('/api/cart/:id',auth,async(req,res)=>{
  const quantity=Number(req.body.quantity);
  if(!Number.isInteger(quantity)||quantity<0||quantity>99)return fail(res,400,'Quantity must be 0–99');
  if(!await Product.findById(req.params.id))return fail(res,404,'Product not found');
  const cart=await Cart.findOne({user:req.user})||new Cart({user:req.user,items:[]});
  cart.items=cart.items.filter(i=>i.product.toString()!==req.params.id);
  if(quantity)cart.items.push({product:req.params.id,quantity});
  await cart.save();res.json(await cartSummary(req.user));
});
app.post('/api/orders',auth,async(req,res)=>{
  const {customer,email,address}=req.body;
  if(!customer?.trim()||!/^\S+@\S+\.\S+$/.test(email||'')||!address?.trim())
    return fail(res,400,'Enter customer name, email and delivery address');
  const {items,total}=await cartSummary(req.user);
  if(!items.length)return fail(res,400,'Cart is empty');
  const order=await Order.create({user:req.user,customer,email,address,items,total});
  await Cart.deleteOne({user:req.user});
  res.status(201).json(order);
});
app.get('/api/orders',auth,async(req,res)=>res.json(await Order.find({user:req.user}).sort({createdAt:-1})));
app.get('/api/orders/:id',auth,async(req,res)=>{
  const order=await Order.findOne({_id:req.params.id,user:req.user});
  if(!order)return fail(res,404,'Order not found');res.json(order);
});
app.use((err,req,res,next)=>{console.error(err.message);fail(res,err.name==='CastError'?400:500,'Request could not be processed');});
app.listen(5071,'127.0.0.1',()=>console.log('MongoDB connected; API on 5071'));

