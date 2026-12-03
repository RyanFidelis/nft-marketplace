import { useState } from 'react';
import { Heart } from 'lucide-react';
import { useNavigate, useParams } from '@tanstack/react-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import { money } from '../lib/format';
import type { NFT, CartItem } from '../types';

function NFTDetails() {
  const { id } = useParams({ strict: false }) as { id: string };
  const nav = useNavigate();
  const qc = useQueryClient();

  const [qty, setQty] = useState(1);

  const item = useQuery<NFT>({
    queryKey: ['nft', id],
    queryFn: async () => (await api.get(`/nfts/${id}`)).data
  });

  const cart = useQuery<CartItem[]>({
    queryKey: ['cart'],
    queryFn: async () => (await api.get('/cart')).data
  });

  const favorites = useQuery<string[]>({
    queryKey: ['favorites', localStorage.getItem('obsidian-token')],
    queryFn: async () => (await api.get('/favorites')).data,
    enabled: !!localStorage.getItem('obsidian-token'),
    retry: false
  });

  const updateFavorite = useMutation({
    mutationFn: async (wasFavorite: boolean) => {
      const response = wasFavorite
        ? await api.delete(`/favorites/${id}`)
        : await api.post(`/favorites/${id}`);

      return response.data as string[];
    },
    onSuccess: next => {
      qc.setQueryData(['favorites', localStorage.getItem('obsidian-token')], next);
      qc.invalidateQueries({
        queryKey: ['favorites', localStorage.getItem('obsidian-token')]
      });
    }
  });

  const isFavorite = (favorites.data || []).includes(id);

  const toggleFavorite = () => {
    if (!localStorage.getItem('obsidian-token')) {
      nav({ to: '/login' });
      return;
    }

    updateFavorite.mutate(isFavorite);
  };

  if (item.isLoading) {
    return (
      <section className="loading-page">
        Carregando obra...
      </section>
    );
  }

  if (!item.data) {
    return (
      <section className="empty-state page-empty">
        <h2>Obra não encontrada</h2>
      </section>
    );
  }

  const n = item.data;
  const total = Number(n.price) * qty;

  const addToCart = async () => {
    if (!localStorage.getItem('obsidian-token')) {
      nav({ to: '/login' });
      return;
    }
    const current = cart.data || [];

    const found = current.find(
      i => i.nft.id === n.id
    );

    const next = found
      ? current.map(i =>
          i.nft.id === n.id
            ? {
                ...i,
                quantity: Math.min(
                  n.available,
                  i.quantity + qty
                )
              }
            : i
        )
      : [
          ...current,
          {
            nft: n,
            quantity: qty
          }
        ];

    await api.put('/cart', next);

    await qc.invalidateQueries({
      queryKey: ['cart']
    });
  };

  return (
    <section className="standard-page detail-page">
      <div className="detail-layout">
        <div
          className="detail-visual"
          style={{
            maxWidth: '650px',
            width: '100%'
          }}
        >
          <img
            src={n.image}
            alt={n.name}
            style={{
              width: '100%',
              height: 'auto',
              objectFit: 'contain'
            }}
          />
        </div>

        <div className="detail-info">
          <span className="eyebrow">
            {n.category}
          </span>

          <h1>{n.name}</h1>

          <p>
            Criado por <b>{n.creator}</b>
          </p>

          <button
            className={`favorite-detail ${isFavorite ? 'active' : ''}`}
            onClick={toggleFavorite}
            disabled={updateFavorite.isPending}
          >
            <Heart
              size={18}
              fill={isFavorite ? 'currentColor' : 'none'}
            />
            {updateFavorite.isPending
              ? 'Atualizando...'
              : isFavorite
                ? 'Remover dos favoritos'
                : 'Adicionar aos favoritos'}
          </button>

          {updateFavorite.isError && (
            <p className="error-text">
              Não foi possível atualizar seus favoritos. Tente novamente.
            </p>
          )}

          <div
            className="detail-description"
            style={{
              marginTop: '24px',
              marginBottom: '36px',
              lineHeight: '1.8'
            }}
          >
            <h3>Sobre esta obra</h3>

            <p>
              {n.description ||
                'Esta obra digital faz parte de uma coleção exclusiva de NFTs. Cada detalhe foi pensado para representar a criatividade e a originalidade do universo da arte digital.'}
            </p>
          </div>

          <div
            className="price-panel"
            style={{
              marginBottom: '28px'
            }}
          >
            <small>PREÇO ATUAL</small>

            <strong style={{ fontSize: '1.5rem' }}>
              {money(n.price)}
            </strong>
          </div>

          <div className="quantity-row">
            Quantidade

            <button
              onClick={() =>
                setQty(Math.max(1, qty - 1))
              }
            >
              -
            </button>

            {qty}

            <button
              onClick={() =>
                setQty(Math.min(n.available, qty + 1))
              }
              disabled={qty >= n.available}
            >
              +
            </button>
          </div>

          <button
            className="btn"
            style={{ marginTop: '24px' }}
            onClick={addToCart}
          >
            Adicionar ao carrinho
          </button>

          <div className="selected-total">
            <span>
              Total para {qty} {qty === 1 ? 'unidade' : 'unidades'}
            </span>

            <strong>{money(total)}</strong>
          </div>
        </div>
      </div>
    </section>
  );
}

export default NFTDetails;
