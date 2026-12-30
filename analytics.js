/* Medição opcional: o Google Analytics só é carregado após aceitação. */
(() => {
  'use strict';
  const measurementId = 'G-6D39PEF4PK';
  const storageKey = 'marcos_analytics_consent_v1';
  const lifetime = 180 * 24 * 60 * 60 * 1000;
  let choice = null;
  let started = false;
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (saved && Date.now() - saved.at < lifetime && ['granted', 'denied'].includes(saved.value)) choice = saved.value;
  } catch { /* Sem armazenamento, a escolha vale apenas nesta página. */ }

  const panel = document.createElement('section');
  panel.className = 'analytics-consent';
  panel.setAttribute('aria-label', 'Preferências de estatísticas');
  panel.innerHTML = '<h2>Estatísticas de navegação</h2><p>Podemos usar o Google Analytics para entender as visitas e melhorar o atendimento? A medição é opcional e não inclui os dados preenchidos no formulário. <a href="/politica-e-termos/#cookies">Saiba mais</a>.</p><div><button type="button" data-choice="granted">Aceitar estatísticas</button><button type="button" data-choice="denied">Recusar estatísticas</button></div>';
  panel.hidden = choice !== null;
  document.body.appendChild(panel);
  const settings = document.createElement('button');
  settings.type = 'button';
  settings.className = 'analytics-settings';
  settings.textContent = 'Preferências de estatísticas';
  (document.querySelector('.footer-legal-links') || document.body).appendChild(settings);
  settings.addEventListener('click', () => { panel.hidden = false; panel.querySelector('button').focus(); });

  function start() {
    if (started || choice !== 'granted' || !/^G-[A-Z0-9]+$/.test(measurementId)) return;
    started = true;
    window['ga-disable-' + measurementId] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
    window.gtag('js', new Date());
    let referrer = '';
    try { referrer = new URL(document.referrer).origin + '/'; } catch { /* Acesso direto. */ }
    window.gtag('config', measurementId, {
      page_location: location.origin + location.pathname,
      page_referrer: referrer,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_expires: 15552000,
      cookie_update: false
    });
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
    document.head.appendChild(script);
  }
  function clearCookies() {
    document.cookie.split(';').forEach((item) => {
      const name = item.split('=')[0].trim();
      if (name !== '_ga' && !name.startsWith('_ga_')) return;
      ['', location.hostname, '.marcosdespachante.com.br'].forEach((domain) => {
        document.cookie = name + '=; Max-Age=0; Path=/; SameSite=Lax' + (domain ? '; Domain=' + domain : '');
      });
    });
  }
  panel.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-choice]');
    if (!button) return;
    choice = button.dataset.choice;
    try { localStorage.setItem(storageKey, JSON.stringify({ value: choice, at: Date.now() })); } catch { /* Escolha apenas em memória. */ }
    panel.hidden = true;
    settings.focus();
    if (choice === 'granted') {
      window['ga-disable-' + measurementId] = false;
      if (started) window.gtag('consent', 'update', { analytics_storage: 'granted' });
      start();
    } else {
      window['ga-disable-' + measurementId] = true;
      if (started) window.gtag('consent', 'update', { analytics_storage: 'denied' });
      clearCookies();
    }
  });
  window.marcosTrack = function (name, source) {
    if (choice !== 'granted' || !started) return;
    if (!['whatsapp_click', 'generate_lead', 'scroll', 'phone_click', 'email_click'].includes(name)) return;
    const parameters = {};
    if (name === 'generate_lead') parameters.method = 'formulario_orcamento';
    if (name === 'scroll') parameters.percent_scrolled = 90;
    if (name === 'whatsapp_click') parameters.contact_position = ['servicos', 'destaque', 'flutuante', 'rodape'].includes(source) ? source : 'rodape';
    window.gtag('event', name, parameters);
  };
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href]');
    if (!link) return;
    const url = new URL(link.href, location.href);
    if (url.hostname === 'wa.me' || url.hostname === 'api.whatsapp.com') {
      const position = link.closest('.service-card') ? 'servicos' : link.closest('.hero') ? 'destaque' : link.classList.contains('whatsapp-float') ? 'flutuante' : 'rodape';
      window.marcosTrack('whatsapp_click', position);
    } else if (url.protocol === 'tel:') window.marcosTrack('phone_click');
    else if (url.protocol === 'mailto:') window.marcosTrack('email_click');
  });
  let scrolled = false;
  window.addEventListener('scroll', () => {
    if (choice !== 'granted' || scrolled) return;
    const height = document.documentElement.scrollHeight;
    if (height > window.innerHeight && (window.scrollY + window.innerHeight) / height >= 0.9) {
      scrolled = true;
      window.marcosTrack('scroll');
    }
  }, { passive: true });
  start();
})();
