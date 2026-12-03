import React from 'react';
import ReactDOM from 'react-dom/client';
import {
  QueryClient,
  QueryClientProvider
} from '@tanstack/react-query';
import {
  createRouter,
  RouterProvider,
  createRootRoute,
  createRoute,
  Outlet
} from '@tanstack/react-router';

import App from './App';
import Home from './pages/Home';
import Colecao from './pages/Colecao';

import DetalhesNFT from './pages/DetalhesNFT';
import Cart from './pages/Cart';
import Finalizar from './pages/Finalizar';
import Login from './pages/Login';
import Registro from './pages/Registro';
import Perfil from './pages/Perfil';
import Favorites from './pages/Favorites';
import Pedido from './pages/Pedido';

import './style.css';

const rootRoute = createRootRoute({
  component: App
});

const routes = [
  createRoute({
    getParentRoute: () => rootRoute,
    path: '/',
    component: Home
  }),
  createRoute({
    getParentRoute: () => rootRoute,
    path: '/nft/$id',
    component: DetalhesNFT
  }),
  createRoute({
    getParentRoute: () => rootRoute,
    path: '/cart',
    component: Cart
  }),
  createRoute({
    getParentRoute: () => rootRoute,
    path: '/checkout',
    component: Finalizar
  }),
  createRoute({
    getParentRoute: () => rootRoute,
    path: '/login',
    component: Login
  }),
  createRoute({
    getParentRoute: () => rootRoute,
    path: '/register',
    component: Registro
  }),
  createRoute({
    getParentRoute: () => rootRoute,
    path: '/profile',
    component: Perfil
  }),
  createRoute({
    getParentRoute: () => rootRoute,
    path: '/favorites',
    component: Favorites
  }),
  createRoute({
    getParentRoute: () => rootRoute,
    path: '/collection',
    component: Colecao
  }),
  createRoute({
    getParentRoute: () => rootRoute,
    path: '/order/$id',
    component: Pedido
  })
];

const router = createRouter({
  routeTree: rootRoute.addChildren(routes)
});

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 15000,
      retry: 1,
      refetchOnWindowFocus: false
    }
  }
});

async function start() {
  if (import.meta.env.VITE_USE_MOCKS !== 'false') {
    try {
      const { worker } = await import('./mocks/browser');

      await worker.start({
        onUnhandledRequest: 'bypass'
      });
    } catch (error) {
      console.error(
        'Não foi possível iniciar a simulação da API.',
        error
      );
    }
  }

  ReactDOM.createRoot(
    document.getElementById('root')!
  ).render(
    <React.StrictMode>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </React.StrictMode>
  );
}

start();