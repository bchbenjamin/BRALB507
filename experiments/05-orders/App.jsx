import React,{useEffect,useState} from 'react';
import {api,Form,Notice,money} from '../shared';
export default function Orders(){
  const [cart,setCart]=useState({items:[],total:0}),[orders,setOrders]=useState([]),[selected,setSelected]=useState(null),[message,setMessage]=useState('');
  async function load(){try{setCart(await api('/cart'));setOrders(await api('/orders'));}catch(e){setMessage(e.message);}}
  useEffect(()=>{load()},[]);
  async function place(data){try{const order=await api('/orders','POST',data);setSelected(order);setMessage('Order placed successfully');await load();}catch(e){setMessage(e.message);}}
  async function track(id){try{setSelected(await api('/orders/'+id));setMessage('Order status retrieved');}catch(e){setMessage(e.message);}}
  return <><h2>Order Processing System</h2><Notice message={message}/><div className="split"><section className="card"><h3>Customer & delivery details</h3>
  <Form fields={[[ 'customer','Customer name'],['email','Email','email'],['address','Delivery address']]} onSubmit={place} button="Place order"/></section>
  <section className="card"><h3>Order summary</h3>{cart.items.map(i=><p key={i._id}>{i.name} × {i.quantity} — {money(i.price*i.quantity)}</p>)}<h3>Total: {money(cart.total)}</h3>
  {selected&&<div className="notice"><strong>{selected.status}</strong><p>Order ID: {selected._id}</p><p>{selected.customer} · {selected.address}</p><p>Total: {money(selected.total)}</p></div>}</section></div>
  <section className="card"><h3>Order history</h3>{orders.map(o=><div className="item" key={o._id}><span>{o.customer}<small>{o._id} · {money(o.total)} · {o.status}</small></span><button onClick={()=>track(o._id)}>Track order</button></div>)}{!orders.length&&<p>No orders found.</p>}</section></>;
}
