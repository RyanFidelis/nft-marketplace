
import { useEffect, useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import type { Order, User } from '../types';
import { useSession } from '../hooks/useSession';
import { money } from '../lib/format';

function Perfil() {
  const nav = useNavigate();
  const qc = useQueryClient();

  const session = useSession();

  const orders = useQuery<Order[]>({
    queryKey: ['orders', session.data?.id],
    queryFn: async () => (await api.get('/orders')).data,
    enabled: !!session.data?.id
  });

  const profile = useQuery<User>({
    queryKey: ['profile'],
    queryFn: async () => (await api.get('/profile')).data,
    enabled: !!session.data?.id
  });

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  useEffect(() => {
    if (profile.data) {
      setName(profile.data.name);
      setEmail(profile.data.email);
    }
  }, [profile.data]);

  const save = useMutation({
    mutationFn: () =>
      api.put('/profile', { name, email }),

    onSuccess: async ({ data }) => {
      qc.setQueryData(['profile'], data);

      if (session.data) {
        qc.setQueryData(['session'], {
          ...session.data,
          name: data.name,
          email: data.email
        });
      }

      await qc.invalidateQueries({
        queryKey: ['profile']
      });
    }
  });

  const logout = async () => {
    // Remove as credenciais antes de atualizar a interface.
    localStorage.removeItem('obsidian-token');
    localStorage.removeItem('obsidian-user');

    // Impede que consultas antigas continuem em execução.
    await qc.cancelQueries();

    // Atualiza imediatamente o estado compartilhado.
    qc.setQueryData(['session'], null);

    // Remove somente dados que pertencem à conta.
    await qc.removeQueries({
      predicate: query => query.queryKey[0] !== 'session'
    });

    nav({
      to: '/login',
      replace: true
    });
  };

  if (session.isLoading) {
    return (
      <section className="standard-page">
        Verificando sua conta...
      </section>
    );
  }

  const sessionStatus = (
    session.error as { response?: { status?: number } } | null
  )?.response?.status;

  if (session.isError && sessionStatus !== 401) {
    return (
      <section className="standard-page">
        <div className="empty-state">
          <h2>Não foi possível verificar sua conta</h2>

          <p className="error-text">
            Confira sua conexão e tente novamente.
          </p>

          <button
            className="btn"
            onClick={() => session.refetch()}
          >
            Tentar novamente
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="standard-page">
      <div className="page-title">
        <span className="eyebrow">SUA CONTA</span>
        <h1>Meu perfil</h1>
        <p>
          Gerencie suas informações pessoais e os dados da sua conta.
        </p>
      </div>

      {!session.data ? (
        <div className="empty-state">
          <p>Entre para acessar seu perfil.</p>

          <button
            className="btn"
            onClick={() => nav({ to: '/login' })}
          >
            Entrar
          </button>
        </div>
      ) : profile.isLoading ? (
        <p>Carregando seu perfil...</p>
      ) : profile.isError ? (
        <p className="error-text">
          Não foi possível carregar seu perfil.
        </p>
      ) : profile.data ? (
        <div className="checkout-card">
          <label>
            Nome
            <input
              value={name}
              onChange={e => setName(e.target.value)}
            />
          </label>

          <label>
            E-mail
            <input
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
          </label>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '20px',
              marginTop: '16px'
            }}
          >
            <button
              className="btn"
              onClick={() => save.mutate()}
              disabled={save.isPending}
            >
              {save.isPending
                ? 'Salvando...'
                : 'Salvar alterações'}
            </button>

            <button
              className="text-btn"
              onClick={() => nav({ to: '/collection' })}
            >
              Ver minha coleção
            </button>

            <button
              className="text-btn logout-btn"
              onClick={logout}
            >
              Sair da conta
            </button>
          </div>

          {save.isError && (
            <p className="error-text">
              Não foi possível salvar as alterações.
            </p>
          )}
        </div>
      ) : (
        <p>Não foi possível carregar seu perfil.</p>
      )}

      {session.data && (
        <div className="profile-dashboard">
          <div className="dashboard-stats">
            <div className="summary-card">
              <small>COMPRAS REALIZADAS</small>
              <strong>
                {orders.data?.filter(
                  order => order.status === 'confirmed'
                ).length || 0}
              </strong>
            </div>

            <div className="summary-card">
              <small>TOTAL INVESTIDO</small>
              <strong>
                {money(
                  (orders.data || [])
                    .filter(order => order.status === 'confirmed')
                    .reduce(
                      (sum, order) => sum + Number(order.total),
                      0
                    )
                )}
              </strong>
            </div>

            <div className="summary-card">
              <small>OBRAS ADQUIRIDAS</small>
              <strong>
                {(orders.data || [])
                  .filter(order => order.status === 'confirmed')
                  .reduce(
                    (sum, order) =>
                      sum +
                      order.items.reduce(
                        (count, item) => count + item.quantity,
                        0
                      ),
                    0
                  )}
              </strong>
            </div>
          </div>

          <div className="page-title">
            <h2>Histórico de compras</h2>
            <p>Confira os pedidos feitos na sua conta.</p>
          </div>

          {orders.isLoading ? (
            <p>Carregando histórico...</p>
          ) : orders.isError ? (
            <p className="error-text">
              Não foi possível carregar seu histórico de compras.
            </p>
          ) : orders.data?.length ? (
            <div className="order-history">
              {orders.data.map(order => (
                <div className="cart-item" key={order.id}>
                  <div className="cart-item-info">
                    <h3>{order.id}</h3>

                    <p>
                      {new Date(order.createdAt).toLocaleString('pt-BR')}
                      {' · '}
                      {order.items.length} item(ns)
                    </p>

                    <strong>{money(order.total)}</strong>
                  </div>

                  <span>
                    {order.status === 'confirmed'
                      ? 'Confirmado'
                      : 'Recusado'}
                  </span>

                  <button
                    className="text-btn"
                    onClick={() =>
                      nav({
                        to: '/order/$id',
                        params: { id: order.id }
                      })
                    }
                  >
                    Ver pedido
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p>Você ainda não realizou compras.</p>
          )}
        </div>
      )}
    </section>
  );
}

export default Perfil;
