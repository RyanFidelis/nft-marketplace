
import { useState } from 'react';
import { Link, Outlet, useNavigate } from '@tanstack/react-router';
import {
  Search,
  ShoppingBag,
  Menu,
  X,
  Sparkles
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';
import { useSession } from '../hooks/useSession';
import { nfts } from '../lib/data';
import type { CartItem } from '../types';

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [term, setTerm] = useState('');

  const navigate = useNavigate();
  const session = useSession();

  const cart = useQuery<CartItem[]>({
    queryKey: ['cart'],
    queryFn: async () => (await api.get('/cart')).data
  });

  const cartQuantity = (cart.data || []).reduce(
    (total, item) => total + item.quantity,
    0
  );

  const suggestions = nfts
    .filter(n =>
      `${n.name} ${n.creator}`
        .toLowerCase()
        .includes(term.toLowerCase())
    )
    .slice(0, 5);

  const openSearch = () => {
    setSearchOpen(true);
    setMobileOpen(false);

    setTimeout(() => {
      document.getElementById('global-search')?.focus();
    }, 0);
  };

  const submitSearch = (value = term) => {
    navigate({
      to: '/',
      search: { q: value || undefined } as never
    });

    setSearchOpen(false);
    setMobileOpen(false);
  };

  const openProfile = () => {
    setMobileOpen(false);
    navigate({ to: '/profile' });
  };

  const avatarInitial = (
    session.data?.name ||
    session.data?.email ||
    'U'
  ).slice(0, 1).toUpperCase();

  return (
    <>
      <header className="topbar">
        <div className="nav-wrap">

          <Link
            to="/"
            className="brand"
            onClick={() => setMobileOpen(false)}
          >
            <span className="brand-mark">
              <Sparkles size={18} />
            </span>
            obsidian
            <span className="brand-dot">.</span>
          </Link>

          <nav className="desktop-nav">
            <Link to="/">Explorar</Link>
            <Link to="/favorites">Favoritos</Link>
            <Link to="/collection">Minha coleção</Link>
          </nav>

          <div className="nav-actions">

            <button
              className="search-shortcut"
              onClick={openSearch}
              aria-label="Buscar NFTs"
            >
              <Search size={16} />
              <span>Buscar NFTs</span>
              <kbd>⌘ K</kbd>
            </button>

            <button
              className="cart-icon"
              aria-label={`Carrinho com ${cartQuantity} itens`}
              onClick={() => navigate({ to: '/cart' })}
            >
              <ShoppingBag size={19} />

              {cartQuantity > 0 && (
                <i>{cartQuantity}</i>
              )}
            </button>

            {session.data ? (
              <button
                className="avatar"
                aria-label="Meu perfil"
                title="Meu perfil"
                onClick={openProfile}
              >
                {avatarInitial}
              </button>
            ) : (
              <button
                className="btn btn-small"
                onClick={() => navigate({ to: '/login' })}
              >
                Entrar
              </button>
            )}

            <button
              className="mobile-menu"
              onClick={() => setMobileOpen(value => !value)}
              aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X /> : <Menu />}
            </button>

          </div>
        </div>

        {mobileOpen && (
          <div className="mobile-nav">
            <Link to="/" onClick={() => setMobileOpen(false)}>
              Explorar
            </Link>

            <Link to="/favorites" onClick={() => setMobileOpen(false)}>
              Favoritos
            </Link>

            <Link to="/collection" onClick={() => setMobileOpen(false)}>
              Minha coleção
            </Link>

            {session.data ? (
              <button onClick={openProfile}>
                Meu perfil
              </button>
            ) : (
              <button
                onClick={() => {
                  setMobileOpen(false);
                  navigate({ to: '/login' });
                }}
              >
                Entrar
              </button>
            )}

            <button onClick={openSearch}>
              Buscar NFTs
            </button>
          </div>
        )}
      </header>

      {searchOpen && (
        <div
          className="search-overlay"
          onMouseDown={event => {
            if (event.target === event.currentTarget) {
              setSearchOpen(false);
            }
          }}
        >
          <div className="search-popover">

            <div className="global-search-field">
              <Search size={19} />

              <input
                id="global-search"
                autoComplete="off"
                placeholder="Busque por NFT ou artista..."
                value={term}
                onChange={event => setTerm(event.target.value)}
                onKeyDown={event => {
                  if (event.key === 'Enter') {
                    submitSearch();
                  }

                  if (event.key === 'Escape') {
                    setSearchOpen(false);
                  }
                }}
              />

              <button
                onClick={() => setSearchOpen(false)}
                aria-label="Fechar busca"
              >
                <X size={18} />
              </button>
            </div>

            <div className="suggestion-heading">
              {term ? 'RESULTADOS DA BUSCA' : 'OBRAS EM DESTAQUE'}
            </div>

            {suggestions.length > 0 ? (
              suggestions.map(n => (
                <button
                  className="search-suggestion"
                  key={n.id}
                  onClick={() => {
                    setSearchOpen(false);

                    navigate({
                      to: '/nft/$id',
                      params: { id: n.id }
                    });
                  }}
                >
                  <img src={n.image} alt="" />

                  <span>
                    <b>{n.name}</b>

                    <small>
                      {n.creator} · {Number(n.price).toFixed(2)} ETH
                    </small>
                  </span>

                  <span className="suggestion-open">
                    Ver obra
                  </span>
                </button>
              ))
            ) : (
              <p className="search-empty">
                Nenhuma obra encontrada. Tente outro nome.
              </p>
            )}

            <button
              className="search-all"
              onClick={() => submitSearch()}
            >
              Ver todos os resultados
            </button>

          </div>
        </div>
      )}
    </>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer-top">

        <div className="brand">
          <span className="brand-mark">
            <Sparkles size={18} />
          </span>
          obsidian
          <span className="brand-dot">.</span>
        </div>

        <p>O próximo capítulo da arte é digital.</p>

        <div className="footer-links">
          <Link to="/">Explorar</Link>
          <Link to="/collection">Minha coleção</Link>
          <a href="mailto:hello@obsidian.art">Contato</a>
        </div>

      </div>

      <div className="footer-bottom">
        <span>© 2026 Obsidian Marketplace</span>
        <span>Feito para quem coleciona o extraordinário.</span>
      </div>
    </footer>
  );
}

export default function Layout() {
  return (
    <div className="app-shell">
      <Header />

      <main>
        <Outlet />
      </main>

      <Footer />
    </div>
  );
}
