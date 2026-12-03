import { useState } from 'react';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import {
  Search,
  ShieldCheck,
  WalletCards,
  Sparkles,
  ArrowUpRight
} from 'lucide-react';
import { api } from '../lib/api';
import { nfts } from '../lib/data';
import type { NFT } from '../types';
import NFTCard from '../components/NFTCard';

type Catalog = {
  items: NFT[];
  total: number;
  page: number;
  pages: number;
};

export default function Home() {
  const navigate = useNavigate();

  const params = useSearch({ strict: false }) as {
    q?: string;
  };

  const [query, setQuery] = useState(params.q || '');
  const [category, setCategory] = useState('Todas');
  const [sort, setSort] = useState('recent');
  const [page, setPage] = useState(1);

  const changeSearch = (value: string) => {
    setPage(1);
    setQuery(value);
    search(value);
  };

  const catalog = useQuery<Catalog>({
    queryKey: ['nfts', params.q, category, sort, page],
    queryFn: async () =>
      (
        await api.get('/nfts', {
          params: {
            q: params.q || '',
            category,
            sort,
            page
          }
        })
      ).data
  });

  const matches = nfts
    .filter(n =>
      `${n.name} ${n.creator}`
        .toLowerCase()
        .includes(query.toLowerCase())
    )
    .slice(0, 4);

  const search = (value: string) =>
    navigate({
      to: '/',
      search: { q: value || undefined } as never
    });

  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">
            O FUTURO É COLECIONÁVEL
          </span>

          <h1>
            Arte que vive
            <br />
            além do <em>agora.</em>
          </h1>

          <p>
            Descubra peças digitais únicas, encontre novos artistas
            e construa uma coleção que conta a sua história.
          </p>

          <div className="hero-actions">
            <button
              className="btn"
              onClick={() =>
                document
                  .getElementById('catalog')
                  ?.scrollIntoView({ behavior: 'smooth' })
              }
            >
              Explorar coleção
              <ArrowUpRight size={17} />
            </button>

            <button
              className="text-btn"
              onClick={() => navigate({ to: '/register' })}
            >
              Comece a colecionar
            </button>
          </div>

          <div className="hero-stats">
            <div>
              <strong>{nfts.length}</strong>
              <small>Obras no catálogo</small>
            </div>

            <div>
              <strong>{new Set(nfts.map(n => n.creator)).size}</strong>
              <small>Artistas</small>
            </div>

            <div>
              <strong>{new Set(nfts.map(n => n.category)).size}</strong>
              <small>Categorias</small>
            </div>
          </div>
        </div>

        <div className="hero-art">
          <div className="hero-art-main">
            <img
              src={nfts[1].image}
              alt="Arte digital em destaque"
            />

            <div className="art-overlay">
              <span>OBRA EM DESTAQUE</span>
              <strong>{nfts[1].name}</strong>
              <small>
                {nfts[1].creator} · {nfts[1].price} ETH
              </small>
            </div>
          </div>
        </div>
      </section>

      <section className="trust-strip">
        <span>UM UNIVERSO DE POSSIBILIDADES</span>

        <div>
          <span>
            <ShieldCheck size={16} />
            Propriedade verificada
          </span>

          <span>
            <WalletCards size={16} />
            Compra segura
          </span>

          <span>
            <Sparkles size={16} />
            Arte independente
          </span>
        </div>
      </section>

      <section className="artist-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">TALENTOS DA PLATAFORMA</span>
            <h2>Artistas em destaque<span>.</span></h2>
            <p>Criadores com obras disponíveis no catálogo.</p>
          </div>
        </div>
        <div className="artist-grid">
          {Array.from(new Set(nfts.map(n => n.creator))).map((creator, index) => {
            const works = nfts.filter(n => n.creator === creator);
            return <div className="artist-card" key={creator}><span className="artist-number">0{index + 1}</span><h3>{creator}</h3><p>{works.length} obras disponíveis</p><strong>{works.reduce((sum, item) => sum + item.likes, 0).toLocaleString('pt-BR')} curtidas</strong></div>;
          })}
        </div>
      </section>

      <section className="catalog-section" id="catalog">
        <div className="section-heading">
          <div>
            <span className="eyebrow">
              CURADORIA OBSIDIAN
            </span>

            <h2>
              Explore o extraordinário<span>.</span>
            </h2>

            <p>
              Peças selecionadas para mentes inquietas.
            </p>
          </div>
        </div>

        <div className="catalog-toolbar">
          <div className="category-tabs">
            {[
              'Todas',
              'Arte',
              'Abstrato',
              'Futurista',
              'Fotografia'
            ].map(c => (
              <button
                key={c}
                className={category === c ? 'selected' : ''}
                onClick={() => { setCategory(c); setPage(1); }}
              >
                {c}
              </button>
            ))}
          </div>

          <div className="catalog-tools">
            <label className="search-box">
              <Search size={16} />

              <input
                placeholder="Buscar por nome ou artista..."
                value={query}
                onChange={e => {
                  changeSearch(e.target.value);
                }}
              />

              <kbd>Enter</kbd>
            </label>

            <select
              className="sort-select"
              value={sort}
              onChange={e => { setSort(e.target.value); setPage(1); }}
            >
              <option value="recent">Mais recentes</option>
              <option value="popular">Mais populares</option>
              <option value="low">Menor preço</option>
              <option value="high">Maior preço</option>
            </select>
          </div>
        </div>

        {query && (
          <div className="inline-suggestions">
            <span>Sugestões</span>

            {matches.map(n => (
              <button
                key={n.id}
                onClick={() =>
                  navigate({
                    to: '/nft/$id',
                    params: { id: n.id }
                  })
                }
              >
                <img src={n.image} alt="" />

                <span>
                  {n.name}
                  <small>{n.creator}</small>
                </span>
              </button>
            ))}
          </div>
        )}

        {catalog.isLoading ? (
          <div className="nft-grid">
            {Array.from({ length: 8 }, (_, i) => (
              <div className="skeleton-card" key={i}>
                <div className="shimmer skeleton-img" />
                <div className="shimmer skeleton-line" />
              </div>
            ))}
          </div>
        ) : catalog.isError ? (
          <div className="empty-state">
            <h3>Não foi possível carregar a coleção</h3>

            <button
              className="btn"
              onClick={() => catalog.refetch()}
            >
              Tentar novamente
            </button>
          </div>
        ) : catalog.data?.items.length ? (
          <>
            <div className="nft-grid">
              {catalog.data.items.map(n => (
                <NFTCard key={n.id} nft={n} />
              ))}
            </div>
            {catalog.data.pages > 1 && (
              <div className="pagination-controls">
                <button className="btn btn-small" disabled={page <= 1} onClick={() => { setPage(value => Math.max(1, value - 1)); document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' }); }}>Anterior</button>
                <span>Página {catalog.data.page} de {catalog.data.pages} · {catalog.data.total} obras</span>
                <button className="btn btn-small" disabled={page >= catalog.data.pages} onClick={() => { setPage(value => Math.min(catalog.data.pages, value + 1)); document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' }); }}>Próxima</button>
              </div>
            )}
          </>
        ) : (
          <div className="empty-state">
            <h3>Nenhuma obra encontrada</h3>
            <p>Tente outro termo ou categoria.</p>
          </div>
        )}
      </section>
    </>
  );
}