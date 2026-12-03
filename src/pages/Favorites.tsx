import { useNavigate } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';
import { useSession } from '../hooks/useSession';
import { nfts } from '../lib/data';

import NFTCard from '../components/NFTCard';

function Favorites() {
  const nav = useNavigate();

  const user = useSession();

  const favorites = useQuery<string[]>({
    queryKey: ['favorites', localStorage.getItem('obsidian-token')],
    queryFn: async () =>
      (await api.get('/favorites')).data,
    enabled: !!user.data
  });

  const list = nfts.filter(n =>
    (favorites.data || []).includes(n.id)
  );

  return (
    <section className="standard-page">
      <div className="page-title">
        <span className="eyebrow">SUA CURADORIA</span>
        <h1>Favoritos</h1>
        <p>
          Encontre aqui as obras que você marcou para guardar.
        </p>
      </div>

      {user.isLoading ? <p>Carregando favoritos...</p> : !user.data ? (
        <button
          className="btn"
          onClick={() => nav({ to: '/login' })}
        >
          Entrar
        </button>
      ) : favorites.isLoading ? (
        <p>Carregando favoritos...</p>
      ) : favorites.isError ? (
        <p className="error-text">Não foi possível carregar seus favoritos.</p>
      ) : list.length ? (
        <div className="nft-grid">
          {list.map(n => (
            <NFTCard
              key={n.id}
              nft={n}
            />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          Você ainda não salvou obras favoritas.
        </div>
      )}
    </section>
  );
}

export default Favorites;
