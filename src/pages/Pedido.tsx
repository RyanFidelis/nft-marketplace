import { useNavigate, useParams } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';
import type { Order } from '../types';

function Pedido() {
  const { id } = useParams({ strict: false }) as { id: string };
  const nav = useNavigate();

  const order = useQuery<Order>({
    queryKey: ['order', id],
    queryFn: async () =>
      (await api.get(`/orders/${id}`)).data
  });

  if (order.isLoading) {
    return (
      <section className="standard-page">
        Recuperando pedido...
      </section>
    );
  }

  return (
    <section className="success-page">
      <h1>
        {order.data?.status === 'confirmed'
          ? 'Pedido confirmado'
          : 'Pedido não confirmado'}
      </h1>

      <p>{order.data?.id}</p>

      <button
        className="btn"
        onClick={() => nav({ to: '/collection' })}
      >
        Ver minha coleção
      </button>
    </section>
  );
}

export default Pedido;
