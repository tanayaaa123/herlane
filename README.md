# HERLANE store
Needs Node.js 20 or newer.

Develop:   npm install && npm run dev     (open http://localhost:5173)
Live:      npm run build && ADMIN_KEY=your-long-secret npm start
Orders:    curl -H "x-admin-key: your-long-secret" http://localhost:4000/api/orders

Change prices and products in server/products.json. Images are in public/img.

Before launch: real photos, real prices, online payment (e.g. Razorpay), a real database,
spam protection, HTTPS, and privacy, shipping and refund pages.
orders.json holds customer details: keep it private, and use hosting with permanent storage.
