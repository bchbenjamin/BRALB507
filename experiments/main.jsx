import React from 'react';
import {createRoot} from 'react-dom/client';
import Auth from './01-auth/App';
import Profile from './02-profile/App';
import Products from './03-products/App';
import Cart from './04-cart/App';
import Orders from './05-orders/App';
import './style.css';
const apps=[Auth,Profile,Products,Cart,Orders];
const index=Math.min(4,Math.max(0,(Number(new URLSearchParams(location.search).get('exp'))||1)-1));
const App=apps[index];
createRoot(document.getElementById('root')).render(<><header><strong>BRALB507 · React and Node.js Lab</strong><span>Experiment {String(index+1).padStart(2,'0')}</span></header><nav>{['Authentication','Profile','Products','Cart','Orders'].map((name,i)=><a key={name} className={index===i?'active':''} href={'?exp='+(i+1)}>{i+1}. {name}</a>)}</nav><main><App/></main></>);

