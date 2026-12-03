import { useNavigate } from '@tanstack/react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import { useSession } from '../hooks/useSession';
import { money } from '../lib/format';
import type { CartItem } from '../types';

function Cart() {
  const nav = useNavigate();
  const qc = useQueryClient();

  const session = useSession();

  const cart = useQuery<CartItem[]>({
    queryKey: ['cart', session.data?.id],
    queryFn: async () => (await api.get('/cart')).data,
    enabled: !!session.data
  });

  const items = cart.data || [];

  const total = items.reduce(
    (s, i) => s + Number(i.nft.price) * i.quantity,
    0
  );

  const update = async (next: CartItem[]) => {
    await api.put('/cart', next);

    await qc.invalidateQueries({
      queryKey: ['cart']
    });
  };

  return (
    <section className="standard-page">
      <div className="page-title">
        <span className="eyebrow">SUA SELEÇÃO</span>
        <h1>Carrinho de NFTs</h1>
        <p>
          Revise suas escolhas antes de finalizar.
        </p>
      </div>

      {session.isLoading ? <p>Carregando carrinho...</p> : !session.data ? (
        <div className="empty-state"><h3>Entre para acessar seu carrinho</h3><button className="btn" onClick={() => nav({ to: '/login' })}>Entrar</button></div>
      ) : cart.isLoading ? <p>Carregando itens...</p> : cart.isError ? <p className="error-text">Não foi possível carregar seu carrinho.</p> : items.length ? (
        <div className="cart-layout">
          <div className="cart-list">
            {items.map(i => (
              <div
                className="cart-item"
                key={i.nft.id}
              >
                <img
                  src={i.nft.image}
                  alt={i.nft.name}
                />

                <div className="cart-item-info">
                  <h3>{i.nft.name}</h3>
                  <p>{i.nft.creator}</p>
                  <strong>{money(i.nft.price)}</strong>
                </div>

                <div className="cart-item-actions">
                  <button
                    onClick={() =>
                      update(
                        items.map(x =>
                          x.nft.id === i.nft.id
                            ? {
                                ...x,
                                quantity: Math.max(
                                  1,
                                  x.quantity - 1
                                )
                              }
                            : x
                        )
                      )
                    }
                  >
                    -
                  </button>

                  {i.quantity}

                  <button
                    onClick={() =>
                      update(
                        items.map(x =>
                          x.nft.id === i.nft.id
                            ? {
                                ...x,
                                quantity: Math.min(
                                  x.nft.available,
                                  x.quantity + 1
                                )
                              }
                            : x
                        )
                      )
                    }
                  >
                    +
                  </button>

                  <button
                    onClick={() =>
                      update(
                        items.filter(
                          x => x.nft.id !== i.nft.id
                        )
                      )
                    }
                  >
                    Remover
                  </button>
                </div>
              </div>
            ))}
          </div>

          <aside className="summary-card">
            <h3>Resumo do pedido</h3>

            <div className="summary-total">
              <span>Total</span>
              <strong>{money(total + 0.025)}</strong>
            </div>

            <button
              className="btn btn-full"
              onClick={() => nav({ to: '/checkout' })}
            >
              Continuar para pagamento
            </button>
          </aside>
        </div>
      ) : (
        <div className="empty-state">
          <h3>Seu carrinho está vazio</h3>

          <button
            className="btn"
            onClick={() => nav({ to: '/' })}
          >
            Explorar NFTs
          </button>
        </div>
      )}
    </section>
  );
}

export default Cart;
