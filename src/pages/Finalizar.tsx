import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import { useSession } from '../hooks/useSession';
import { money } from '../lib/format';
import type { CartItem } from '../types';

function Finalizar() {
  const nav = useNavigate();
  const qc = useQueryClient();

  const session = useSession();

  const cart = useQuery<CartItem[]>({
    queryKey: ['cart', session.data?.id],
    queryFn: async () => (await api.get('/cart')).data,
    enabled: !!session.data
  });

  const [wallet, setWallet] = useState('0x71C...9A42');
  const [network, setNetwork] = useState('Ethereum');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [orderKey, setOrderKey] = useState(() => crypto.randomUUID());
  const [couponCode, setCouponCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [couponMessage, setCouponMessage] = useState('');
  const [couponBusy, setCouponBusy] = useState(false);

  const items = cart.data || [];

  const subtotal = items.reduce((s, i) => s + Number(i.nft.price) * i.quantity, 0);
  const total = Math.max(0, subtotal - subtotal * discount / 100) + 0.025;

  const applyCoupon = async () => {
    setCouponBusy(true);
    setCouponMessage('');
    try {
      const response = await api.post('/coupon', { code: couponCode });
      setDiscount(Number(response.data.discount));
      setCouponMessage(`Cupom aplicado: ${response.data.discount}% de desconto.`);
    } catch (error: any) {
      setDiscount(0);
      setCouponMessage(error.response?.data?.message || 'Não foi possível validar o cupom.');
    } finally {
      setCouponBusy(false);
    }
  };

  const buy = async () => {
    if (busy) return;

    setBusy(true);
    setError('');

    try {
      const pendingKey = `obsidian-pending-order-${session.data?.id}`;
      const key = localStorage.getItem(pendingKey) || orderKey;
      localStorage.setItem(pendingKey, key);

      const r = await api.post(
        '/orders',
        {
          items,
          total: total.toFixed(4),
          wallet,
          network
        },
        {
          headers: {
            'Idempotency-Key': key
          }
        }
      );

      if (r.data.status === 'confirmed') {
        localStorage.removeItem(`obsidian-pending-order-${session.data?.id}`);
        await api.put('/cart', []);
        await qc.invalidateQueries();

        nav({
          to: '/order/$id',
          params: { id: r.data.id }
        });
      } else {
        localStorage.removeItem(`obsidian-pending-order-${session.data?.id}`);
        setOrderKey(crypto.randomUUID());
        throw new Error('Pagamento recusado. Confira os dados e tente novamente.');
      }
    } catch (error: any) {
      setError(error.response?.data?.message || error.message || 'Não foi possível concluir a compra. Tente novamente.');
      setBusy(false);
    }
  };

  return (
    <section className="standard-page">
      <div className="page-title">
        <span className="eyebrow">ÚLTIMO PASSO</span>
        <h1>Finalizar compra</h1>
        <p>
          Confira os dados da carteira antes de confirmar seu pedido.
        </p>
      </div>

      {session.isLoading ? <p>Verificando sua conta...</p> : !session.data ? (
        <div className="empty-state"><h3>Entre para finalizar sua compra</h3><button className="btn" onClick={() => nav({ to: '/login' })}>Entrar</button></div>
      ) : cart.isLoading ? <p>Carregando carrinho...</p> : cart.isError ? <p className="error-text">Não foi possível carregar seu carrinho.</p> : items.length ? (
        <div className="checkout-layout">
          <div className="checkout-card">
            {error && <p className="error-text">{error}</p>}
            <label>
              Endereço da carteira
              <input
                value={wallet}
                onChange={e => setWallet(e.target.value)}
              />
            </label>

            <label>
              Cupom de desconto
              <input value={couponCode} onChange={e => setCouponCode(e.target.value.toUpperCase())} placeholder="OBSIDIAN10" />
            </label>
            <button className="text-btn" type="button" onClick={applyCoupon} disabled={couponBusy || !couponCode.trim()}>{couponBusy ? 'Validando...' : 'Aplicar cupom'}</button>
            {couponMessage && <p className={discount ? 'success-text' : 'error-text'}>{couponMessage}</p>}

            <label>
              Rede
              <select
                value={network}
                onChange={e => setNetwork(e.target.value)}
              >
                <option>Ethereum</option>
                <option>Polygon</option>
                <option>Arbitrum</option>
              </select>
            </label>

            <button
              className="btn btn-full"
              disabled={busy}
              onClick={buy}
            >
              {busy ? 'Processando...' : 'Confirmar compra'}
            </button>
          </div>

          <aside className="summary-card">
            <h3>Resumo do pedido</h3>
            {items.map(item => <p key={item.nft.id}>{item.nft.name} × {item.quantity}</p>)}
            <p>Subtotal <span>{money(subtotal)}</span></p>
            {discount > 0 && <p>Desconto ({discount}%) <span>-{money(subtotal * discount / 100)}</span></p>}
            <p>Taxa de rede <span>{money(0.025)}</span></p>
            <strong>{money(total)}</strong>
          </aside>
        </div>
      ) : (
        <button
          className="btn"
          onClick={() => nav({ to: '/cart' })}
        >
          Voltar ao carrinho
        </button>
      )}
    </section>
  );
}

export default Finalizar;
