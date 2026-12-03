import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Service worker do PWA (cache offline + push FCM em segundo plano).
// No app nativo (WKWebView iOS / WebView Android via Capacitor) não existe
// Web Push/PushManager — não registrar o SW para evitar erros silenciosos,
// exibição duplicada e fluxos quebrados. O TWA segue usando o SW normalmente.
import {isNativeMobileApp} from './lib/isTwa';
import {initAndroidBackButton} from './lib/androidBack';
import {initIosViewport, initAndroidViewport} from './lib/iosViewport';
// A reescrita de /api/* para a origem real no app nativo (Capacitor) e a
// injeção do Bearer token são feitas pelo wrapper de fetch do supabaseClient.

