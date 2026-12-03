import { Heart, ShoppingBag } from 'lucide-react';
import { useNavigate } from '@tanstack/react-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { MouseEvent } from 'react';

import { api } from '../lib/api';
import type { NFT } from '../types';

export default function NFTCard({ nft }: { nft: NFT }) {
  const navigate = useNavigate();
  const qc = useQueryClient();

  const favorites = useQuery<string[]>({
    queryKey: ['favorites', localStorage.getItem('obsidian-token')],
    queryFn: async () => (await api.get('/favorites')).data,
    enabled: !!localStorage.getItem('obsidian-token'),
    retry: false
  });

  const updateFavorites = useMutation({
    mutationFn: async (wasFavorite: boolean) => {
      const response = wasFavorite
        ? await api.delete(`/favorites/${nft.id}`)
        : await api.post(`/favorites/${nft.id}`);

      return response.data as string[];
    },
    onSuccess: next => {
      qc.setQueryData(['favorites', localStorage.getItem('obsidian-token')], next);
      qc.invalidateQueries({
        queryKey: ['favorites', localStorage.getItem('obsidian-token')]
      });
    }
  });

  const isFavorite = (favorites.data || []).includes(nft.id);

  const toggleFavorite = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();

    if (!localStorage.getItem('obsidian-token')) {
      navigate({ to: '/login' });
      return;
    }

    updateFavorites.mutate(isFavorite);
  };

  const openDetails = () => {
    navigate({
      to: '/nft/$id',
      params: { id: nft.id }
    });
  };

  return (
    <article
      className="nft-card"
      onClick={openDetails}
      onKeyDown={e => {
        if (e.key === 'Enter') openDetails();
      }}
      role="button"
      tabIndex={0}
    >
      <div className="card-image">
        <img
          src={nft.image}
          alt={nft.name}
          loading="lazy"
        />

        <span className="edition-tag">
          Edição {nft.edition}
        </span>

        <button
          className={`favorite-card ${isFavorite ? 'active' : ''}`}
          onClick={toggleFavorite}
          aria-label={isFavorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
          disabled={updateFavorites.isPending}
        >
          <Heart
            size={19}
            fill={isFavorite ? 'currentColor' : 'none'}
          />
        </button>
      </div>

      <div className="card-info">
        <div className="card-title-row">
          <div>
            <h3>{nft.name}</h3>
            <p>por {nft.creator}</p>
          </div>

          <span className="trend">
            {nft.change > 0 ? '+' : ''}
            {nft.change}%
          </span>
        </div>

        <div className="card-bottom">
          <div>
            <small>Preço atual</small>
            <strong>
              {Number(nft.price).toFixed(2)} ETH
            </strong>
          </div>

          <span className="icon-action">
            <ShoppingBag size={17} />
          </span>
        </div>
      </div>
    </article>
  );
}
