
import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import { normalizeUser } from '../hooks/useSession';

function Login() {
  const nav = useNavigate();
  const qc = useQueryClient();

  const [email, setEmail] = useState('demo@obsidian.art');
  const [password, setPassword] = useState('demo123');

  const mutation = useMutation({
    mutationFn: async () => {
      const response = await api.post('/auth/login', {
        email,
        password
      });

      return response.data;
    },

    onSuccess: async data => {
      const user = normalizeUser(data);

      if (
        typeof data?.token !== 'string' ||
        !data.token ||
        !user
      ) {
        throw new Error('A API retornou uma sessão inválida.');
      }

      localStorage.setItem('obsidian-token', data.token);
      localStorage.setItem('obsidian-user', JSON.stringify(user));

      // Atualiza a sessão compartilhada imediatamente.
      qc.setQueryData(['session'], user);

      // Atualiza somente os dados dependentes da conta.
      await qc.invalidateQueries({
        predicate: query => query.queryKey[0] !== 'session'
      });

      nav({
        to: '/collection',
        replace: true
      });
    }
  });

  return (
    <section className="auth-page">
      <div className="auth-form-wrap">
        <div className="auth-form">
          <span className="eyebrow">
            BEM-VINDO À OBSIDIAN
          </span>

          <h1>Entre na sua conta</h1>

          <label>
            E-mail
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
          </label>

          <label>
            Senha
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
            />
          </label>

          <p className="demo-hint">
            Acesso de demonstração: demo@obsidian.art / demo123
          </p>

          <button
            className="btn btn-full"
            onClick={() => mutation.mutate()}
            disabled={mutation.isPending}
          >
            {mutation.isPending ? 'Entrando...' : 'Entrar'}
          </button>

          {mutation.isError && (
            <p className="error-text">
              Não foi possível entrar. Verifique seus dados.
            </p>
          )}

          <p className="auth-switch">
            Ainda não tem conta?

            <button
              onClick={() => nav({ to: '/register' })}
            >
              Criar conta
            </button>
          </p>
        </div>
      </div>
    </section>
  );
}

export default Login;
