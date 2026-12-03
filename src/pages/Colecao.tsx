import { useQuery } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { api } from '../lib/api';
import { useSession } from '../hooks/useSession';
import type { CartItem } from '../types';
import NFTCard from '../components/NFTCard';

export default function Collection() {
  const nav = useNavigate();

  const user = useSession();

  const owned = useQuery<CartItem[]>({
    queryKey: ['collection', user.data?.id],
    queryFn: async () => (await api.get('/collection')).data,
    enabled: !!user.data
  });

  if (user.isLoading) {
    return (
      <section className="standard-page">
        <p>Carregando sua coleção...</p>
      </section>
    );
  }

  if (!user.data) {
    return (
      <section className="standard-page empty-state">
        <h2>Entre para acessar sua coleção</h2>

        <button
          className="btn"
          onClick={() => nav({ to: '/login' })}
        >
          Entrar
        </button>
      </section>
    );
  }

  return (
    <section className="standard-page">
      <div className="page-title">
        <span className="eyebrow">SEUS ATIVOS DIGITAIS</span>
        <h1>Minha coleção</h1>
        <p>
          Aqui estão as obras que você adquiriu na Obsidian.
        </p>
      </div>

      {owned.isLoading ? (
        <p>Carregando obras adquiridas...</p>
      ) : owned.isError ? (
        <p>Não foi possível carregar sua coleção.</p>
      ) : owned.data?.length ? (
        <div className="nft-grid">
          {owned.data.map(item => (
            <div key={item.nft.id}>
              <NFTCard nft={item.nft} />

              <p className="owned-quantity">
                Quantidade adquirida: {item.quantity}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <h3>Sua coleção ainda está vazia</h3>

          <p>
            Quando você concluir uma compra, suas obras aparecerão aqui.
          </p>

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