import React,{useEffect,useState} from 'react';
import {api,Form,Notice,money} from '../shared';
export default function Products(){
  const [search,setSearch]=useState(''),[category,setCategory]=useState(''),[sort,setSort]=useState('asc');
  const [products,setProducts]=useState([]),[detail,setDetail]=useState(null),[message,setMessage]=useState('');
  async function load(){try{setProducts(await api('/products?'+new URLSearchParams({search,category,sort})));}catch(e){setMessage(e.message);}}
  useEffect(()=>{load();},[search,category,sort]);
  async function add(data){try{await api('/products','POST',data);setMessage('Product added successfully');await load();}catch(e){setMessage(e.message);}}
  return <><h2>Product Management System</h2><Notice message={message}/>
  <div className="filters"><label>Search products<input value={search} onChange={e=>setSearch(e.target.value)}/></label>
  <label>Category<select value={category} onChange={e=>setCategory(e.target.value)}><option value="">All</option><option>Accessories</option><option>Displays</option><option>Audio</option></select></label>
  <label>Sort by price<select value={sort} onChange={e=>setSort(e.target.value)}><option value="asc">Low to high</option><option value="desc">High to low</option></select></label></div>
  <div className="grid">{products.map(p=><section className="card" key={p._id}><small>{p.category}</small><h3>{p.name}</h3><p>{money(p.price)}</p><button onClick={async()=>setDetail(await api('/products/'+p._id))}>View details</button></section>)}</div>
  {detail&&<section className="card"><h3>{detail.name}</h3><p>{detail.description}</p><p>{money(detail.price)}</p><button onClick={()=>setDetail(null)}>Close details</button></section>}
  <details className="card"><summary>Add product</summary><Form fields={[[ 'name','Product name'],['category','Category'],['price','Price','number'],['description','Description']]} onSubmit={add} button="Save product"/></details></>;
}
