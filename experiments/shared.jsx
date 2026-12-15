import React from 'react';
export const money=n=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(n);
export async function api(path,method='GET',data){
  const token=sessionStorage.getItem('labToken');
  const res=await fetch('/api'+path,{method,headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},...(data?{body:JSON.stringify(data)}:{})});
  const result=await res.json();if(!res.ok)throw Error(result.message);return result;
}
export function Form({fields,onSubmit,button,initial={}}){
  return <form onSubmit={e=>{e.preventDefault();onSubmit(Object.fromEntries(new FormData(e.currentTarget)))}}>
    {fields.map(([name,label,type])=><label key={name}>{label}<input name={name} type={type||'text'} defaultValue={initial[name]||''} required/></label>)}
    <button>{button}</button>
  </form>;
}
export function Notice({message}){return message?<p role="status" className="notice">{message}</p>:null;}

