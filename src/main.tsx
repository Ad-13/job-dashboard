import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router/dom';
import { createAppDeps } from './app/deps';
import { AppProviders } from './app/providers';
import { createAppRouter } from './app/router/create-router';
import { createRoutes } from './app/router/routes';

const root = document.getElementById('root');
if (!root) throw new Error('#root element is missing in index.html');

const deps = createAppDeps();
const router = createAppRouter(createRoutes(deps));

createRoot(root).render(
  <StrictMode>
    <AppProviders deps={deps}>
      <RouterProvider router={router} />
    </AppProviders>
  </StrictMode>,
);
