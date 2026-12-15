import React,{useState} from 'react';
import {api,Form,Notice} from '../shared';
export default function Auth(){
  const [mode,setMode]=useState('register'),[message,setMessage]=useState('');
  const [user,setUser]=useState(null);
  async function submit(data){
    try{
      const result=await api('/'+mode,'POST',data);
      if(mode==='login'){
        sessionStorage.setItem('labToken',result.token);setUser(result.user);
      }else setMode('login');
      setMessage(result.message);
    }catch(e){setMessage(e.message);}
  }
  function logout(){sessionStorage.removeItem('labToken');setUser(null);setMessage('Logged out successfully');}
  return <><h2>User Authentication System</h2><section className="card narrow">
    <Notice message={message}/>{user?<><h3>Welcome, {user.name}</h3><p>{user.email}</p><button onClick={logout}>Logout</button></>:
    <><div className="tabs"><button onClick={()=>setMode('register')}>Register</button><button onClick={()=>setMode('login')}>Login</button></div>
    <h3>{mode==='register'?'Create an account':'Sign in'}</h3>
    <Form key={mode} fields={[...(mode==='register'?[['name','Name']]:[]),['email','Email','email'],['password','Password','password']]} onSubmit={submit} button={mode==='register'?'Create account':'Sign in'}/></>}
  </section></>;
}
