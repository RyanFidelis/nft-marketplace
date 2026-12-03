import { http, HttpResponse, delay } from 'msw';
import { nfts } from '../lib/data';

const read = (key: string, fallback: any) => {
  try {
    return JSON.parse(localStorage.getItem(key) || '');
  } catch {
    return fallback;
  }
};

const write = (key: string, value: any) => {
  localStorage.setItem(key, JSON.stringify(value));
};

const demoUsers = [
  { id: 'u1', name: 'Colecionador Demo', email: 'demo@obsidian.art', password: 'demo123' },
  { id: 'u2', name: 'Art Collector', email: 'art@obsidian.art', password: 'demo123' }
];

const currentUser = () => {
  const token = localStorage.getItem('obsidian-token') || '';
  const id = token.startsWith('mock-') ? token.slice(5) : '';
  const users = read('obsidian-users', demoUsers);
  const account = users.find((user: any) => user.id === id);
  if (!account) return null;
  return { id: account.id, name: account.name, email: account.email, avatar: account.avatar || '' };
};

const privateKey = (name: string, userId: string) => `obsidian-${name}-${userId}`;
const unauthorized = () => HttpResponse.json({ message: 'Você precisa entrar na sua conta.' }, { status: 401 });

export const handlers = [
  http.get('/api/nfts', async ({ request }) => {
    await delay(Number(localStorage.getItem('obsidian-latency') || 280));
    if (localStorage.getItem('obsidian-fail') === '1') return HttpResponse.json({ message: 'Falha temporária. Tente novamente' }, { status: 503 });
    const u = new URL(request.url);
    let list = [...nfts];
    const q = u.searchParams.get('q')?.toLowerCase() || '';
    const cat = u.searchParams.get('category') || 'Todas';
    const sort = u.searchParams.get('sort') || 'recent';
    list = list.filter(n => (!q || `${n.name} ${n.creator}`.toLowerCase().includes(q)) && (cat === 'Todas' || n.category === cat));
    if (sort === 'low') list.sort((a, b) => Number(a.price) - Number(b.price));
    if (sort === 'high') list.sort((a, b) => Number(b.price) - Number(a.price));
    if (sort === 'popular') list.sort((a, b) => b.likes - a.likes);
    const page = Math.max(1, Number(u.searchParams.get('page') || 1));
    const size = 8;
    return HttpResponse.json({ items: list.slice((page - 1) * size, page * size), total: list.length, page, pages: Math.max(1, Math.ceil(list.length / size)) });
  }),

  http.get('/api/nfts/:id', ({ params }) => {
    const item = nfts.find(n => n.id === params.id);
    return item ? HttpResponse.json(item) : HttpResponse.json({ message: 'NFT não encontrado' }, { status: 404 });
  }),

  http.post('/api/auth/register', async ({ request }) => {
    const body = await request.json() as any;
    const users = read('obsidian-users', demoUsers);
    const email = String(body.email || '').trim().toLowerCase();
    if (!body.name?.trim() || !email || String(body.password || '').length < 6) return HttpResponse.json({ message: 'Preencha os dados corretamente. A senha deve ter pelo menos 6 caracteres.' }, { status: 400 });
    if (users.some((u: any) => u.email.toLowerCase() === email)) return HttpResponse.json({ message: 'Este e-mail já está cadastrado' }, { status: 409 });
    const user = { id: crypto.randomUUID(), name: body.name.trim(), email, password: body.password, avatar: '' };
    users.push(user);
    write('obsidian-users', users);
    return HttpResponse.json({ token: 'mock-' + user.id, user: { id: user.id, name: user.name, email: user.email, avatar: '' } });
  }),

  http.post('/api/auth/login', async ({ request }) => {
    const body = await request.json() as any;
    const users = read('obsidian-users', demoUsers);
    const user = users.find((u: any) => u.email.toLowerCase() === String(body.email || '').trim().toLowerCase() && u.password === body.password);
    return user ? HttpResponse.json({ token: 'mock-' + user.id, user: { id: user.id, name: user.name, email: user.email, avatar: user.avatar || '' } }) : HttpResponse.json({ message: 'E-mail ou senha incorretos' }, { status: 401 });
  }),

  http.get('/api/auth/session', () => {
    const user = currentUser();
    return user ? HttpResponse.json({ user }) : unauthorized();
  }),

  http.get('/api/profile', () => {
    const user = currentUser();
    return user ? HttpResponse.json(read(privateKey('profile', user.id), user)) : unauthorized();
  }),

  http.put('/api/profile', async ({ request }) => {
    const user = currentUser();
    if (!user) return unauthorized();
    const body = await request.json() as any;
    const updated = { ...read(privateKey('profile', user.id), user), name: String(body.name || '').trim(), email: String(body.email || '').trim().toLowerCase() };
    if (!updated.name || !updated.email) return HttpResponse.json({ message: 'Nome e e-mail são obrigatórios.' }, { status: 400 });
    const users = read('obsidian-users', demoUsers);
    const duplicate = users.some((u: any) => u.id !== user.id && u.email.toLowerCase() === updated.email);
    if (duplicate) return HttpResponse.json({ message: 'Este e-mail já está em uso.' }, { status: 409 });
    write(privateKey('profile', user.id), updated);
    write('obsidian-users', users.map((u: any) => u.id === user.id ? { ...u, name: updated.name, email: updated.email } : u));
    write('obsidian-user', updated);
    return HttpResponse.json(updated);
  }),

  http.get('/api/favorites', () => {
    const user = currentUser();
    return user ? HttpResponse.json(read(privateKey('favorites', user.id), [])) : unauthorized();
  }),
  http.post('/api/favorites/:id', ({ params }) => {
    const user = currentUser();
    if (!user) return unauthorized();
    const key = privateKey('favorites', user.id);
    const ids: string[] = read(key, []);
    if (!nfts.some(n => n.id === params.id)) return HttpResponse.json({ message: 'NFT não encontrado.' }, { status: 404 });
    if (!ids.includes(String(params.id))) ids.push(String(params.id));
    write(key, ids);
    return HttpResponse.json(ids);
  }),
  http.delete('/api/favorites/:id', ({ params }) => {
    const user = currentUser();
    if (!user) return unauthorized();
    const key = privateKey('favorites', user.id);
    const ids: string[] = read(key, []).filter((id: string) => id !== params.id);
    write(key, ids);
    return HttpResponse.json(ids);
  }),

  http.get('/api/cart', () => {
    const user = currentUser();
    return user ? HttpResponse.json(read(privateKey('cart', user.id), [])) : unauthorized();
  }),
  http.put('/api/cart', async ({ request }) => {
    const user = currentUser();
    if (!user) return unauthorized();
    const body = await request.json() as any[];
    if (!Array.isArray(body) || body.some(item => !nfts.some(n => n.id === item.nft?.id) || !Number.isInteger(item.quantity) || item.quantity < 1)) return HttpResponse.json({ message: 'Carrinho inválido.' }, { status: 400 });
    write(privateKey('cart', user.id), body);
    return HttpResponse.json(body);
  }),

  http.post('/api/coupon', async ({ request }) => {
    const body = await request.json() as any;
    return body.code?.toUpperCase() === 'OBSIDIAN10' ? HttpResponse.json({ valid: true, discount: '10' }) : HttpResponse.json({ message: 'Cupom inválido ou expirado' }, { status: 422 });
  }),

  http.get('/api/wallets', () => {
    const user = currentUser();
    return user ? HttpResponse.json(read(privateKey('wallets', user.id), [{ id: 'w1', name: 'Minha carteira', address: '0x71C...9A42', network: 'Ethereum', primary: true }])) : unauthorized();
  }),
  http.put('/api/wallets', async ({ request }) => {
    const user = currentUser();
    if (!user) return unauthorized();
    const body = await request.json();
    write(privateKey('wallets', user.id), body);
    return HttpResponse.json(body);
  }),

  http.post('/api/orders', async ({ request }) => {
    const user = currentUser();
    if (!user) return unauthorized();
    const body = await request.json() as any;
    if (!Array.isArray(body.items) || !body.items.length) return HttpResponse.json({ message: 'Seu carrinho está vazio.' }, { status: 400 });
    const key = request.headers.get('Idempotency-Key');
    if (!key) return HttpResponse.json({ message: 'Chave de compra ausente.' }, { status: 400 });
    const storageKey = privateKey('orders', user.id);
    const orders = read(storageKey, {});
    if (orders[key]) return HttpResponse.json(orders[key]);
    const order = { id: 'OBS-' + crypto.randomUUID().slice(0, 8).toUpperCase(), userId: user.id, status: localStorage.getItem('obsidian-payment-result') === 'rejected' ? 'rejected' : 'confirmed', items: body.items, total: body.total, wallet: body.wallet, network: body.network, tx: '0x' + crypto.randomUUID().replace(/-/g, ''), createdAt: new Date().toISOString() };
    orders[key] = order;
    write(storageKey, orders);
    return HttpResponse.json(order);
  }),

  http.get('/api/orders', () => {
    const user = currentUser();
    if (!user) return unauthorized();
    const orders = Object.values(read(privateKey('orders', user.id), {}));
    return HttpResponse.json(orders.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
  }),
  http.get('/api/collection', () => {
    const user = currentUser();
    if (!user) return unauthorized();
    const orders = Object.values(read(privateKey('orders', user.id), {})) as any[];
    const purchased = orders.filter(order => order.status === 'confirmed').flatMap(order => order.items || []);
    const grouped = new Map<string, any>();
    for (const item of purchased) {
      const id = item.nft.id;
      const existing = grouped.get(id);
      grouped.set(id, existing ? { ...existing, quantity: existing.quantity + item.quantity } : { ...item });
    }
    return HttpResponse.json([...grouped.values()]);
  }),
  http.get('/api/orders/:id', ({ params }) => {
    const user = currentUser();
    if (!user) return unauthorized();
    const orders = Object.values(read(privateKey('orders', user.id), {})) as any[];
    const order = orders.find(o => o.id === params.id);
    return order ? HttpResponse.json(order) : HttpResponse.json({ message: 'Pedido não encontrado' }, { status: 404 });
  })
];
