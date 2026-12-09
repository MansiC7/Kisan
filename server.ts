import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { INITIAL_PRODUCTS, CATEGORIES, ProductItem } from './src/data/catalog.ts';

const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.join(DATA_DIR, 'kisan-store.json');

// Session signing secret: use env when provided, otherwise ephemeral random 32-byte key in memory
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

interface StoredUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'customer' | 'admin';
  passwordHash: string;
  createdAt: string;
}

interface OrderLineItem {
  productId: string;
  name: string;
  variant: string;
  price: number;
  quantity: number;
}

interface StoredOrder {
  id: string;
  userId: string | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: {
    street: string;
    city: string;
    district: string;
    state: string;
    pincode: string;
  };
  items: OrderLineItem[];
  subtotal: number;
  shippingFee: number;
  totalAmount: number;
  paymentMethod: 'razorpay' | 'cod';
  paymentStatus: 'Pending' | 'Paid' | 'Cash on Delivery';
  orderStatus: 'Pending' | 'Confirmed' | 'Packed' | 'Dispatched' | 'Delivered';
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  createdAt: string;
}

interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  createdAt: string;
}

interface KisanStore {
  products: ProductItem[];
  users: StoredUser[];
  orders: StoredOrder[];
  inquiries: ContactMessage[];
  adminPasscodeHash: string | null;
}

function hashPassword(password: string, salt?: string): string {
  const usedSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, usedSalt, 64).toString('hex');
  return `${usedSalt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derived = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derived.length) return false;
  return crypto.timingSafeEqual(keyBuf, derived);
}

function loadStore(): KisanStore {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (fs.existsSync(STORE_PATH)) {
    try {
      const raw = fs.readFileSync(STORE_PATH, 'utf8');
      const parsed = JSON.parse(raw) as Partial<KisanStore>;
      return {
        products: Array.isArray(parsed.products) && parsed.products.length > 0 ? parsed.products : [...INITIAL_PRODUCTS],
        users: Array.isArray(parsed.users) ? parsed.users : [],
        orders: Array.isArray(parsed.orders) ? parsed.orders : [],
        inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : [],
        adminPasscodeHash: typeof parsed.adminPasscodeHash === 'string' ? parsed.adminPasscodeHash : null,
      };
    } catch {
      // Fallback to fresh store if corrupted
    }
  }
  const initial: KisanStore = {
    products: [...INITIAL_PRODUCTS],
    users: [],
    orders: [],
    inquiries: [],
    adminPasscodeHash: null,
  };
  fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf8');
  return initial;
}

function saveStore(store: KisanStore): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), 'utf8');
}

const store = loadStore();

// Signed stateless-verifiable Bearer tokens stored in React client memory
interface SessionPayload {
  userId: string;
  email: string;
  role: 'customer' | 'admin';
  name: string;
  exp: number;
}

function createBearerToken(payload: Omit<SessionPayload, 'exp'>): string {
  const fullPayload: SessionPayload = {
    ...payload,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7, // 7 days
  };
  const encoded = Buffer.from(JSON.stringify(fullPayload)).toString('base64url');
  const signature = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${signature}`;
}

function verifyBearerToken(token: string): SessionPayload | null {
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) return null;
  const encoded = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SessionPayload;
    if (!parsed.exp || parsed.exp < Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}

interface AuthedRequest extends Request {
  session?: SessionPayload;
}

function extractSession(req: AuthedRequest): SessionPayload | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  return verifyBearerToken(header.slice(7).trim());
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  const session = extractSession(req);
  if (!session) {
    res.status(401).json({ error: 'Authentication required. Please sign in.' });
    return;
  }
  req.session = session;
  next();
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction): void {
  const session = extractSession(req);
  if (!session || session.role !== 'admin') {
    res.status(403).json({ error: 'Admin authorization required.' });
    return;
  }
  req.session = session;
  next();
}

function sanitizeText(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Health
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, brand: 'KISAN' });
  });

  // Categories & Products
  app.get('/api/categories', (_req, res) => {
    const withCounts = CATEGORIES.map((cat) => ({
      ...cat,
      productCount: store.products.filter((p) => p.category === cat.slug).length,
    }));
    res.json(withCounts);
  });

  app.get('/api/products', (_req, res) => {
    res.json(store.products);
  });

  app.post('/api/products', requireAdmin, (req, res) => {
    const body = req.body ?? {};
    const name = sanitizeText(body.name, 120);
    const category = sanitizeText(body.category, 40) as ProductItem['category'];
    const subcategory = sanitizeText(body.subcategory, 60);
    const productType = sanitizeText(body.productType, 40) as ProductItem['productType'];
    const origin = sanitizeText(body.origin, 80) || 'Maharashtra, India';
    const shortDescription = sanitizeText(body.shortDescription, 220);
    const description = sanitizeText(body.description, 1000) || shortDescription;
    const price = Number(body.price);
    const originalPrice = body.originalPrice ? Number(body.originalPrice) : undefined;
    const stock = Number(body.stock);
    const unit = sanitizeText(body.unit, 60) || '1 Pack';

    const validCategories = CATEGORIES.map((c) => c.slug);
    if (!name || !validCategories.includes(category) || !Number.isFinite(price) || price <= 0 || !Number.isFinite(stock) || stock < 0) {
      res.status(400).json({ error: 'Invalid product fields. Name, valid category, positive price, and stock are required.' });
      return;
    }

    const newProduct: ProductItem = {
      id: `kisan-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      name,
      category,
      subcategory: subcategory || CATEGORIES.find((c) => c.slug === category)?.subcategories[0] || 'General',
      productType: productType || 'Organic',
      origin,
      shortDescription: shortDescription || `${name} sourced directly from verified Maharashtra growers.`,
      description,
      price: Math.round(price),
      originalPrice: originalPrice && originalPrice > price ? Math.round(originalPrice) : undefined,
      rating: 4.8,
      reviewCount: 1,
      stock: Math.round(stock),
      unit,
      variants: [unit],
      popularScore: 80,
      botanicalMotif: category === 'fertilizers' ? 'vermicompost' : category === 'plants' ? 'mango' : category === 'flowers' ? 'rose' : 'tomato',
      season: sanitizeText(body.season, 60) || 'All Seasons',
      soilTip: sanitizeText(body.soilTip, 200) || 'Enrich topsoil with organic compost prior to planting.',
      usageGuide: sanitizeText(body.usageGuide, 200) || 'Follow seasonal Maharashtra agronomic dosage guidelines.',
    };

    store.products.unshift(newProduct);
    saveStore(store);
    res.status(201).json(newProduct);
  });

  app.patch('/api/products/:id', requireAdmin, (req, res) => {
    const { id } = req.params;
    const idx = store.products.findIndex((p) => p.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    const existing = store.products[idx];
    const body = req.body ?? {};
    const updated: ProductItem = {
      ...existing,
      name: body.name !== undefined ? sanitizeText(body.name, 120) || existing.name : existing.name,
      price: body.price !== undefined && Number(body.price) > 0 ? Math.round(Number(body.price)) : existing.price,
      originalPrice:
        body.originalPrice !== undefined
          ? Number(body.originalPrice) > 0
            ? Math.round(Number(body.originalPrice))
            : undefined
          : existing.originalPrice,
      stock: body.stock !== undefined && Number(body.stock) >= 0 ? Math.round(Number(body.stock)) : existing.stock,
      shortDescription:
        body.shortDescription !== undefined
          ? sanitizeText(body.shortDescription, 220) || existing.shortDescription
          : existing.shortDescription,
    };
    store.products[idx] = updated;
    saveStore(store);
    res.json(updated);
  });

  app.delete('/api/products/:id', requireAdmin, (req, res) => {
    const { id } = req.params;
    const before = store.products.length;
    store.products = store.products.filter((p) => p.id !== id);
    if (store.products.length === before) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    saveStore(store);
    res.json({ deleted: id });
  });

  // Customer Authentication
  app.post('/api/auth/register', (req, res) => {
    const body = req.body ?? {};
    const name = sanitizeText(body.name, 80);
    const email = sanitizeText(body.email, 120).toLowerCase();
    const phone = sanitizeText(body.phone, 20);
    const password = typeof body.password === 'string' ? body.password : '';

    if (!name || !email || !email.includes('@') || password.length < 6) {
      res.status(400).json({ error: 'Please provide a valid name, email, and password (min 6 characters).' });
      return;
    }
    if (store.users.some((u) => u.email === email)) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const newUser: StoredUser = {
      id: `usr_${crypto.randomUUID()}`,
      name,
      email,
      phone,
      role: 'customer',
      passwordHash: hashPassword(password),
      createdAt: new Date().toISOString(),
    };
    store.users.push(newUser);
    saveStore(store);

    const token = createBearerToken({
      userId: newUser.id,
      email: newUser.email,
      role: newUser.role,
      name: newUser.name,
    });
    res.status(201).json({
      token,
      user: { id: newUser.id, name: newUser.name, email: newUser.email, phone: newUser.phone, role: newUser.role },
    });
  });

  app.post('/api/auth/login', (req, res) => {
    const body = req.body ?? {};
    const email = sanitizeText(body.email, 120).toLowerCase();
    const password = typeof body.password === 'string' ? body.password : '';

    const user = store.users.find((u) => u.email === email);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const token = createBearerToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
    });
    res.json({
      token,
      user: { id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role },
    });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res) => {
    const session = req.session!;
    if (session.role === 'admin') {
      res.json({ user: { id: session.userId, name: session.name, email: session.email, role: 'admin' } });
      return;
    }
    const user = store.users.find((u) => u.id === session.userId);
    if (!user) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    res.json({ user: { id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role } });
  });

  // Admin Access (supports env ADMIN_PASSCODE override OR one-time first-run claim stored hashed via scrypt)
  app.get('/api/admin/status', (_req, res) => {
    const envConfigured = Boolean(process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0);
    const claimed = Boolean(store.adminPasscodeHash);
    res.json({
      requiresClaim: !envConfigured && !claimed,
      envConfigured,
    });
  });

  app.post('/api/admin/claim', (req, res) => {
    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    if (envPasscode) {
      res.status(403).json({ error: 'Admin passcode is managed via server Secrets.' });
      return;
    }
    if (store.adminPasscodeHash) {
      res.status(409).json({ error: 'Admin passcode has already been claimed.' });
      return;
    }
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (passcode.length < 6) {
      res.status(400).json({ error: 'Admin passcode must be at least 6 characters.' });
      return;
    }
    store.adminPasscodeHash = hashPassword(passcode);
    saveStore(store);

    const token = createBearerToken({
      userId: 'kisan-admin',
      email: 'admin@kisan.in',
      role: 'admin',
      name: 'KISAN Farm Administrator',
    });
    res.status(201).json({ token, user: { id: 'kisan-admin', name: 'KISAN Farm Administrator', email: 'admin@kisan.in', role: 'admin' } });
  });

  app.post('/api/admin/login', (req, res) => {
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (!passcode) {
      res.status(400).json({ error: 'Passcode is required.' });
      return;
    }

    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    let authorized = false;
    if (envPasscode) {
      const a = Buffer.from(passcode);
      const b = Buffer.from(envPasscode);
      authorized = a.length === b.length && crypto.timingSafeEqual(a, b);
    } else if (store.adminPasscodeHash) {
      authorized = verifyPassword(passcode, store.adminPasscodeHash);
    }

    if (!authorized) {
      res.status(401).json({ error: 'Invalid admin passcode.' });
      return;
    }

    const token = createBearerToken({
      userId: 'kisan-admin',
      email: 'admin@kisan.in',
      role: 'admin',
      name: 'KISAN Farm Administrator',
    });
    res.json({ token, user: { id: 'kisan-admin', name: 'KISAN Farm Administrator', email: 'admin@kisan.in', role: 'admin' } });
  });

  // Razorpay Configuration & Secure Order Creation / HMAC-SHA256 Verification
  app.get('/api/payments/razorpay/config', (_req, res) => {
    const keyId = process.env.RAZORPAY_KEY_ID?.trim() || '';
    const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim() || '';
    res.json({
      configured: Boolean(keyId && keySecret),
      keyId: keyId && keySecret ? keyId : null,
    });
  });

  app.post('/api/payments/razorpay/create-order', async (req, res) => {
    const keyId = process.env.RAZORPAY_KEY_ID?.trim() || '';
    const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim() || '';
    if (!keyId || !keySecret) {
      res.status(503).json({
        configured: false,
        error: 'Razorpay credentials (RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET) are not configured on the server.',
      });
      return;
    }

    const itemsInput = Array.isArray(req.body?.items) ? req.body.items : [];
    if (itemsInput.length === 0) {
      res.status(400).json({ error: 'Cart items are required to initiate payment.' });
      return;
    }

    // Recompute authoritative order amount from server catalog prices
    let subtotal = 0;
    for (const item of itemsInput) {
      const product = store.products.find((p) => p.id === item.productId);
      const qty = Number(item.quantity);
      if (!product || !Number.isInteger(qty) || qty <= 0 || qty > product.stock) {
        res.status(400).json({ error: `Unavailable product or insufficient stock for ${item.productId || 'item'}.` });
        return;
      }
      subtotal += product.price * qty;
    }
    const shippingFee = subtotal >= 999 ? 0 : 79;
    const totalRupees = subtotal + shippingFee;
    const amountPaise = Math.round(totalRupees * 100);

    try {
      const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
      const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          Authorization: `Basic ${authHeader}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: amountPaise,
          currency: 'INR',
          receipt: `kisan_rcpt_${Date.now()}`,
        }),
      });
      if (!rzpRes.ok) {
        const errBody = await rzpRes.text();
        res.status(502).json({ error: `Razorpay order creation failed: ${errBody}` });
        return;
      }
      const rzpOrder = (await rzpRes.json()) as { id: string; amount: number; currency: string };
      res.json({
        configured: true,
        keyId,
        razorpayOrderId: rzpOrder.id,
        amount: rzpOrder.amount,
        currency: rzpOrder.currency,
      });
    } catch (err) {
      res.status(502).json({ error: err instanceof Error ? err.message : 'Unable to reach Razorpay API.' });
    }
  });

  // Orders Creation & Verification
  app.post('/api/orders', (req: AuthedRequest, res) => {
    const session = extractSession(req);
    const body = req.body ?? {};
    const customerName = sanitizeText(body.customerName, 100);
    const customerEmail = sanitizeText(body.customerEmail, 120);
    const customerPhone = sanitizeText(body.customerPhone, 20);
    const addr = body.shippingAddress ?? {};
    const shippingAddress = {
      street: sanitizeText(addr.street, 200),
      city: sanitizeText(addr.city, 80),
      district: sanitizeText(addr.district, 80),
      state: sanitizeText(addr.state, 60) || 'Maharashtra',
      pincode: sanitizeText(addr.pincode, 10),
    };
    const paymentMethod = body.paymentMethod === 'razorpay' ? 'razorpay' : 'cod';
    const itemsInput = Array.isArray(body.items) ? body.items : [];

    if (!customerName || !customerPhone || !shippingAddress.street || !shippingAddress.city || !/^\d{6}$/.test(shippingAddress.pincode)) {
      res.status(400).json({ error: 'Please complete delivery name, phone, street address, city, and 6-digit PIN code.' });
      return;
    }
    if (itemsInput.length === 0) {
      res.status(400).json({ error: 'Order must contain at least one item.' });
      return;
    }

    const verifiedItems: OrderLineItem[] = [];
    let subtotal = 0;

    for (const raw of itemsInput) {
      const product = store.products.find((p) => p.id === raw.productId);
      const qty = Number(raw.quantity);
      if (!product) {
        res.status(400).json({ error: `Product ${raw.productId} does not exist.` });
        return;
      }
      if (!Number.isInteger(qty) || qty <= 0 || qty > product.stock) {
        res.status(400).json({ error: `Insufficient stock for ${product.name} (${product.stock} remaining).` });
        return;
      }
      verifiedItems.push({
        productId: product.id,
        name: product.name,
        variant: sanitizeText(raw.variant, 60) || product.unit,
        price: product.price,
        quantity: qty,
      });
      subtotal += product.price * qty;
    }

    const shippingFee = subtotal >= 999 ? 0 : 79;
    const totalAmount = subtotal + shippingFee;

    let paymentStatus: StoredOrder['paymentStatus'] = 'Cash on Delivery';
    let razorpayOrderId: string | undefined;
    let razorpayPaymentId: string | undefined;

    if (paymentMethod === 'razorpay') {
      const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim() || '';
      const rzpOrderId = sanitizeText(body.razorpayOrderId, 100);
      const rzpPaymentId = sanitizeText(body.razorpayPaymentId, 100);
      const rzpSignature = sanitizeText(body.razorpaySignature, 200);

      if (!keySecret || !rzpOrderId || !rzpPaymentId || !rzpSignature) {
        res.status(400).json({ error: 'Verified Razorpay payment signature is required for online payments.' });
        return;
      }

      const expectedSig = crypto
        .createHmac('sha256', keySecret)
        .update(`${rzpOrderId}|${rzpPaymentId}`)
        .digest('hex');

      const sigBuf = Buffer.from(rzpSignature);
      const expBuf = Buffer.from(expectedSig);
      if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
        res.status(400).json({ error: 'Razorpay payment signature verification failed.' });
        return;
      }

      paymentStatus = 'Paid';
      razorpayOrderId = rzpOrderId;
      razorpayPaymentId = rzpPaymentId;
    }

    // Deduct stock atomically
    for (const item of verifiedItems) {
      const prod = store.products.find((p) => p.id === item.productId);
      if (prod) {
        prod.stock = Math.max(0, prod.stock - item.quantity);
      }
    }

    const order: StoredOrder = {
      id: `KSN-${Date.now().toString().slice(-6)}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`,
      userId: session ? session.userId : null,
      customerName,
      customerEmail,
      customerPhone,
      shippingAddress,
      items: verifiedItems,
      subtotal,
      shippingFee,
      totalAmount,
      paymentMethod,
      paymentStatus,
      orderStatus: 'Confirmed',
      razorpayOrderId,
      razorpayPaymentId,
      createdAt: new Date().toISOString(),
    };

    store.orders.unshift(order);
    saveStore(store);
    res.status(201).json(order);
  });

  app.get('/api/orders/my', requireAuth, (req: AuthedRequest, res) => {
    const session = req.session!;
    const myOrders = store.orders.filter(
      (o) => o.userId === session.userId || (session.email && o.customerEmail.toLowerCase() === session.email.toLowerCase())
    );
    res.json(myOrders);
  });

  app.get('/api/orders', requireAdmin, (_req, res) => {
    res.json(store.orders);
  });

  app.patch('/api/orders/:id', requireAdmin, (req, res) => {
    const { id } = req.params;
    const order = store.orders.find((o) => o.id === id);
    if (!order) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    const validStatuses: StoredOrder['orderStatus'][] = ['Pending', 'Confirmed', 'Packed', 'Dispatched', 'Delivered'];
    const nextStatus = sanitizeText(req.body?.orderStatus, 30) as StoredOrder['orderStatus'];
    if (!validStatuses.includes(nextStatus)) {
      res.status(400).json({ error: 'Invalid order status.' });
      return;
    }
    order.orderStatus = nextStatus;
    saveStore(store);
    res.json(order);
  });

  // Contact Inquiries
  app.post('/api/contact', (req, res) => {
    const body = req.body ?? {};
    const name = sanitizeText(body.name, 100);
    const email = sanitizeText(body.email, 120);
    const phone = sanitizeText(body.phone, 20);
    const message = sanitizeText(body.message, 1500);

    if (!name || !email || !email.includes('@') || !message) {
      res.status(400).json({ error: 'Name, valid email, and message are required.' });
      return;
    }

    const inquiry: ContactMessage = {
      id: `inq_${Date.now()}`,
      name,
      email,
      phone,
      message,
      createdAt: new Date().toISOString(),
    };
    store.inquiries.unshift(inquiry);
    saveStore(store);
    res.status(201).json({ ok: true, id: inquiry.id });
  });

  app.get('/api/contact', requireAdmin, (_req, res) => {
    res.json(store.inquiries);
  });

  // Vite dev middleware or production static assets
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`KISAN marketplace server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start KISAN server:', err);
  process.exit(1);
});
