import { ApplicationConfig, LOCALE_ID, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { routes } from './app.routes';
import { provideAbpCore, withOptions } from '@abp/ng.core';
import { environment } from '../environments/environment';
import { provideAbpOAuth } from '@abp/ng.oauth';
import { provideHttpClient, withInterceptorsFromDi, HTTP_INTERCEPTORS } from '@angular/common/http';

// --- 1. استيراد وتسجيل بيانات اللغة العربية ---
import { registerLocaleData } from '@angular/common';
import localeAr from '@angular/common/locales/ar';
import { AuthInterceptor } from './core/interceptors/auth-interceptor';

registerLocaleData(localeAr); 
// -------------------------------------------

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    
    // --- 2. تعيين المعرف الخاص باللغة ---
    { provide: LOCALE_ID, useValue: 'ar' }, 
  
    provideRouter(
      routes,
      withInMemoryScrolling({
        scrollPositionRestoration: 'enabled',
        anchorScrolling: 'enabled'
      })
    ),

    provideAbpCore(
      withOptions({
        environment: environment,
        // تم تغييرها لتعمل مع ملفات الـ Locale المسجلة بالأعلى
        registerLocaleFn: () => { return Promise.resolve(); } 
      })
    ),
    
    provideAbpOAuth(),
    provideHttpClient(
      withInterceptorsFromDi()
    ),
    {
      provide: HTTP_INTERCEPTORS,
      useClass: AuthInterceptor,
      multi: true
    }
  ]
};