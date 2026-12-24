import express from 'express'; import fs from 'node:fs'; import crypto from 'node:crypto';
const app = express(); app.use(express.json({limit:'20kb'}));
const products = JSON.parse(fs.readFileSync(new URL('./products.json', import.meta.url)));
const FILE = new URL('./orders.json', import.meta.url);
const read = () => fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE)) : [];
app.get('/api/products', (req,res) => res.json(products));
app.post('/api/orders', (req,res) => {
  const {name,email,phone,address,items} = req.body || {};
  const text = v => typeof v === 'string' && v.trim().length > 1 && v.length < 300;
  if (![name,address].every(text) || !/^\S+@\S+\.\S+$/.test(email) || !/^[\d+ -]{8,15}$/.test(phone))
    return res.status(400).json({error:'Check your name, email, phone and address.'});
  if (!Array.isArray(items) || !items.length || items.length > 30) return res.status(400).json({error:'Your bag is empty or too large.'});
  const lines = [];
  for (const i of items) {
    const p = products.find(x => x.id === i?.id);
    if (!p || !Number.isInteger(i.qty) || i.qty < 1 || i.qty > 10 || (p.sizes.length && !p.sizes.includes(i.size)))
      return res.status(400).json({error:'An item in your bag is not valid. Remove it and add it again.'});
    lines.push({id:p.id, size:i.size || null, qty:i.qty, price:p.price});
  }
  const order = {id:crypto.randomUUID().slice(0,8), date:new Date().toISOString(), name,email,phone,address, lines,
    total: lines.reduce((s,l) => s + l.price*l.qty, 0)};
  fs.writeFileSync(FILE, JSON.stringify([...read(), order], null, 2));
  res.status(201).json({id:order.id, total:order.total});
});
app.get('/api/orders', (req,res) => {
  const key = process.env.ADMIN_KEY;
  if (!key || req.get('x-admin-key') !== key) return res.sendStatus(401);
  res.json(read());
});
app.use(express.static('dist'));
app.listen(process.env.PORT || 4000, () => console.log('Server ready'));
