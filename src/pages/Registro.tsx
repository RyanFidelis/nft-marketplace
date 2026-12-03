import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import { normalizeUser } from '../hooks/useSession';

function Register() {
  const nav = useNavigate();
  const qc = useQueryClient();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const mutation = useMutation({
    mutationFn: () =>
      api.post('/auth/register', {
        name,
        email,
        password
      }),

    onSuccess: async ({ data }) => {
      const user = normalizeUser(data);
      if (typeof data?.token !== 'string' || !data.token || !user) {
        throw new Error('A API retornou uma sessão inválida.');
      }

      qc.clear();
      localStorage.setItem('obsidian-token', data.token);
      localStorage.setItem('obsidian-user', JSON.stringify(user));

      await qc.invalidateQueries();

      nav({ to: '/collection' });
    }
  });

  return (
    <section className="auth-page">
      <div className="auth-form-wrap">
        <div className="auth-form">
          <span className="eyebrow">
            JUNTE-SE À OBSIDIAN
          </span>

          <h1>Crie sua conta</h1>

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

          <button
            className="btn btn-full"
            onClick={() => mutation.mutate()}
          >
            Criar conta
          </button>

          {mutation.isError && (
            <p className="error-text">
              Não foi possível criar a conta.
            </p>
          )}

          <p className="auth-switch">
            Já possui uma conta?

            <button
              onClick={() => nav({ to: '/login' })}
            >
              Entrar
            </button>
          </p>
        </div>
      </div>
    </section>
  );
}

export default Register;
