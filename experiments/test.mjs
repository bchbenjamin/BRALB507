import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',headless:true,args:['--no-sandbox']});
const page=await browser.newPage({viewport:{width:1180,height:760},deviceScaleFactor:1});
const errors=[];page.on('pageerror',e=>errors.push(e.message));
const root='http://127.0.0.1:5070';
const email='student-'+Date.now()+'@example.test',password='TestPass123!';
const tests=[];await fs.mkdir('screenshots',{recursive:true});
async function show(exp){await page.goto(root+'/?exp='+exp);await page.locator('h2').waitFor();}
async function fill(data){for(const [name,value] of Object.entries(data))await page.locator('input[name="'+name+'"]').fill(value);}
async function click(name){await page.getByRole('button',{name,exact:true}).click();}
async function status(s){await page.getByRole('status').filter({hasText:s}).waitFor();}
async function shot(name){await page.screenshot({path:'screenshots/'+name+'.png',fullPage:true});}
async function check(exp,action,expected,fn){await fn();tests.push({exp,action,expected,result:'PASS'});console.log(exp,action,'PASS');}
try{
 await show(1);
 await check(1,'Register valid user','Registration successful',async()=>{await fill({name:'Lab Student',email,password});await click('Create account');await status('Registration successful');await shot('01-register');});
 await check(1,'Login with valid credentials','Welcome, Lab Student',async()=>{await fill({email,password});await click('Sign in');await status('Login successful');await page.getByText('Welcome, Lab Student').waitFor();await shot('01-login');});
 await check(1,'Logout','Logged out successfully; session removed',async()=>{await click('Logout');await status('Logged out successfully');assert.equal(await page.evaluate(()=>sessionStorage.getItem('labToken')),null);await shot('01-logout');});
 await click('Login');await fill({email,password});await click('Sign in');await status('Login successful');
 await show(2);
 await check(2,'View logged-in profile','Profile data retrieved',async()=>{await page.getByText(email,{exact:true}).waitFor();await shot('02-view');});
 await check(2,'Edit name, phone and city','Profile updated successfully',async()=>{await click('Edit profile');await fill({name:'Lab Student',phone:'5550100',city:'Bengaluru'});await click('Save profile');await status('Profile updated successfully');await page.getByText('Bengaluru',{exact:true}).waitFor();await shot('02-edit');});
 await check(2,'Change password and sign in again','Password changed; new password works',async()=>{await click('Change password');await fill({oldPassword:password,newPassword:'NewTestPass456!'});await click('Update password');await status('Password changed successfully');await shot('02-password');await click('Logout');await fill({email,password:'NewTestPass456!'});await click('Sign in');await status('Login successful');});
 await show(3);
 await check(3,'Search product by name','Only USB-C Hub is shown',async()=>{await page.getByLabel('Search products').fill('USB-C');await page.getByRole('heading',{name:'USB-C Hub'}).waitFor();await page.waitForFunction(()=>document.querySelectorAll('.grid .card').length===1);assert.equal(await page.locator('.grid .card').count(),1);await click('View details');await page.getByText('Multiport adapter').waitFor();await shot('03-search');await click('Close details');});
 await check(3,'Filter category and sort price','Accessories sorted high to low',async()=>{await page.getByLabel('Search products').fill('');await page.locator('.filters select').first().selectOption('Accessories');await page.locator('.filters select').last().selectOption('desc');await page.getByRole('heading',{name:'Mechanical Keyboard'}).waitFor();await page.waitForFunction(()=>document.querySelector('.grid h3')?.textContent==='Mechanical Keyboard'&&document.querySelectorAll('.grid .card').length>=3);await shot('03-filter');});
 await check(3,'Add product','New Audio product displayed',async()=>{await page.locator('.filters select').first().selectOption('');await page.getByText('Add product',{exact:true}).click();await fill({name:'Studio Headphones '+Date.now(),category:'Audio',price:'1899',description:'Over-ear headphones'});await click('Save product');await status('Product added successfully');await page.getByLabel('Search products').fill('Studio Headphones');await page.getByRole('heading',{name:/Studio Headphones/}).first().waitFor();await shot('03-add');});
 await show(4);
 await check(4,'Add two products','Cart total ₹3,398',async()=>{await click('Add Mechanical Keyboard');await status('Cart updated');await click('Add Wireless Mouse');await page.getByRole('heading',{name:'Total: ₹3,398'}).waitFor();await shot('04-add');});
 await check(4,'Increase keyboard quantity','Cart total ₹5,897',async()=>{await click('Increase Mechanical Keyboard');await page.getByRole('heading',{name:'Total: ₹5,897'}).waitFor();await shot('04-quantity');});
 await check(4,'Remove mouse; refresh','Cart remains with total ₹4,998',async()=>{await click('Remove Wireless Mouse');await page.getByRole('heading',{name:'Total: ₹4,998'}).waitFor();await page.reload();await page.getByRole('heading',{name:'Total: ₹4,998'}).waitFor();await shot('04-remove');});
 await show(5);
 await check(5,'Place order with address','Order placed; order ID generated',async()=>{await page.getByRole('heading',{name:'Total: ₹4,998'}).waitFor();await fill({customer:'Lab Student',email,address:'Bengaluru, Karnataka'});await click('Place order');await status('Order placed successfully');await page.getByText(/Order ID:/).waitFor();await shot('05-place');});
 await check(5,'View order history','Saved order listed after reload',async()=>{await page.reload();await page.getByRole('button',{name:'Track order'}).first().waitFor();await shot('05-history');});
 await check(5,'Track order status','Order Placed status retrieved',async()=>{await click('Track order');await status('Order status retrieved');await page.getByText('Order Placed',{exact:true}).waitFor();await shot('05-track');});
 assert.deepEqual(errors,[]);console.log('All 15 tests passed');
}finally{await fs.writeFile('screenshots/test-results.json',JSON.stringify(tests,null,2));await browser.close();}
