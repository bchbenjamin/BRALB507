import React,{useEffect,useState} from 'react';
import {api,Form,Notice} from '../shared';
export default function Profile(){
  const [user,setUser]=useState(null),[message,setMessage]=useState(''),[mode,setMode]=useState('login');
  useEffect(()=>{if(sessionStorage.getItem('labToken'))api('/profile').then(setUser).catch(e=>setMessage(e.message));},[]);
  async function submit(data){
    try{
      if(mode==='register'){const r=await api('/register','POST',data);setMode('login');setMessage(r.message);}
      else if(mode==='login'){const r=await api('/login','POST',data);sessionStorage.setItem('labToken',r.token);setUser(r.user);setMessage(r.message);}
      else if(mode==='edit'){const r=await api('/profile','PUT',data);setUser(r.user);setMessage(r.message);setMode('view');}
      else {const r=await api('/change-password','PUT',data);setMessage(r.message);setMode('view');}
    }catch(e){setMessage(e.message);}
  }
  return <><h2>User Profile Management System</h2><Notice message={message}/>
  <section className="card narrow">{!user?<><div className="tabs"><button onClick={()=>setMode('register')}>Register</button><button onClick={()=>setMode('login')}>Login</button></div>
  <Form key={mode} fields={[...(mode==='register'?[['name','Name'],['phone','Phone'],['city','City']]:[]),['email','Email','email'],['password','Password','password']]} onSubmit={submit} button={mode==='register'?'Create account':'Sign in'}/></>:
  <><h3>{user.name}</h3><dl><dt>Email</dt><dd>{user.email}</dd><dt>Phone</dt><dd>{user.phone||'Not set'}</dd><dt>City</dt><dd>{user.city||'Not set'}</dd></dl>
  <div className="tabs"><button onClick={()=>setMode('edit')}>Edit profile</button><button onClick={()=>setMode('password')}>Change password</button><button onClick={()=>{sessionStorage.removeItem('labToken');setUser(null);setMode('login');}}>Logout</button></div>
  {mode==='edit'&&<Form fields={[[ 'name','Name'],['phone','Phone'],['city','City']]} initial={user} onSubmit={submit} button="Save profile"/>}
  {mode==='password'&&<Form fields={[[ 'oldPassword','Old password','password'],['newPassword','New password','password']]} onSubmit={submit} button="Update password"/>}</>}</section></>;
}
