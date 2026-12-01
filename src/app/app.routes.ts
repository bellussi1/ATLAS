import { type Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./pages/home/home-page.component').then((m) => m.HomePage),
    title: 'ATLAS — Enciclopédia de história, política, economia e sociedade',
    data: {
      metaDescription:
        'Enciclopédia gratuita de história, política, economia e sociedade: leituras, verbetes, grafo de conexões e mapa-múndi histórico com fontes verificáveis.',
    },
  },
  {
    path: '',
    loadChildren: () =>
      import('./features/ideologies/routes/ideologies.routes').then((m) => m.ideologyRoutes),
  },
  {
    path: '',
    loadChildren: () =>
      import('./features/exploration/routes/exploration.routes').then((m) => m.explorationRoutes),
  },
  {
    path: '',
    loadChildren: () =>
      import('./features/itineraries/routes/itineraries.routes').then((m) => m.itineraryRoutes),
  },
  {
    path: '',
    loadChildren: () =>
      import('./features/world-map/routes/world-map.routes').then((m) => m.worldMapRoutes),
  },
  {
    path: 'como-usar',
    loadComponent: () =>
      import('./pages/howto/howto-page.component').then((m) => m.HowtoPageComponent),
    title: 'Como usar — ATLAS',
    data: {
      breadcrumb: 'Como usar',
      metaDescription:
        'Guia do ATLAS: leituras contínuas, itinerários com progresso, acervo com busca e ordenação, grafo, mapa e selos de revisão.',
    },
  },
  {
    path: 'privacidade',
    loadComponent: () =>
      import('./pages/privacy/privacy-page.component').then((m) => m.PrivacyPageComponent),
    title: 'Privacidade — ATLAS',
    data: {
      metaDescription:
        'Política de privacidade do ATLAS: coleta de dados, medição agregada e funcionamento sem rastreamento invasivo.',
    },
  },
  {
    path: 'cookies',
    loadComponent: () =>
      import('./pages/cookies/cookies-page.component').then((m) => m.CookiesPageComponent),
    title: 'Cookies e armazenamento — ATLAS',
    data: {
      metaDescription:
        'Preferências de cookies e armazenamento local no navegador ao consultar leituras, grafo e mapa do ATLAS.',
    },
  },
  {
    path: 'changelog',
    loadComponent: () =>
      import('./pages/changelog/changelog-page.component').then((m) => m.ChangelogPageComponent),
    title: 'Novidades — ATLAS',
    data: {
      metaDescription:
        'Histórico de atualizações, novas leituras, verbetes, itinerários e melhorias do ATLAS.',
    },
  },
  {
    path: '**',
    loadComponent: () =>
      import('@shared/ui/not-found-message/not-found-message.component').then(
        (m) => m.NotFoundMessageComponent,
      ),
    title: 'Página não encontrada — ATLAS',
  },
];
