import { Environment } from '@abp/ng.core';

const baseUrl = 'http://localhost:4200';

export const environment = {
  production: false,
  application: {
    baseUrl,
    name: 'TECH',
    logoUrl: '',
  },
  oAuthConfig: {
    issuer: 'https://localhost:44347/',
    redirectUri: baseUrl,
    clientId: 'TECH_App',
    responseType: 'code',
    scope: 'offline_access TECH',
    requireHttps: false,
  },
  apis: {
    default: {
      url: 'https://localhost:44347',
      rootNamespace: 'True.TECH',
    },
  },
} as Environment;
