import React,{useEffect,useState} from 'react';
import {api,Notice,money} from '../shared';
export default function Cart(){
  const [products,setProducts]=useState([]),[cart,setCart]=useState({items:[],total:0}),[message,setMessage]=useState('');
  useEffect(()=>{api('/products').then(setProducts);api('/cart').then(setCart).catch(e=>setMessage(e.message));},[]);
  async function change(id,quantity){
    try{setCart(await api('/cart/'+id,'PUT',{quantity}));setMessage(quantity?'Cart updated':'Item removed');}catch(e){setMessage(e.message);}
  }
  return <><h2>Shopping Cart System</h2><Notice message={message}/><div className="split"><section className="card"><h3>Available products</h3>
  {products.map(p=><div className="item" key={p._id}><span>{p.name}<small>{money(p.price)}</small></span><button onClick={()=>change(p._id,(cart.items.find(i=>i._id===p._id)?.quantity||0)+1)}>Add {p.name}</button></div>)}</section>
  <section className="card"><h3>Cart summary</h3>{cart.items.map(i=><div className="item" key={i._id}><span>{i.name}<small>{money(i.price*i.quantity)}</small></span><div><button aria-label={'Decrease '+i.name} onClick={()=>change(i._id,i.quantity-1)}>−</button> <b>{i.quantity}</b> <button aria-label={'Increase '+i.name} onClick={()=>change(i._id,i.quantity+1)}>+</button><button onClick={()=>change(i._id,0)}>Remove {i.name}</button></div></div>)}
  {!cart.items.length&&<p>Cart is empty.</p>}<h3>Total: {money(cart.total)}</h3><a href="?exp=5">Proceed to order</a></section></div></>;
}
