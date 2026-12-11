/* Opimed · LP regional · V2 · comportamento comum a todas as cidades.
   Os dados da cidade ficam em window.OPIMED_CIDADE, no HTML de cada cidade. */
(function () {
  'use strict';
  var C = window.OPIMED_CIDADE || { unidades: {} };
  var U = C.unidades || {};
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var params = new URLSearchParams(location.search);

  /* ---------- Unidade fixa (acesso direto: ?unidade=setor-oeste) ---------- */
  var fixa = params.get('unidade');
  if (!fixa || !U[fixa]) fixa = null;
  var estado = { unidade: fixa || '', intencao: '', iniciou: false };

  /* ---------- Mensuração: só eventos, nunca dados pessoais ---------- */
  window.dataLayer = window.dataLayer || [];
  function track(evento, p) {
    var base = { event: evento, cidade: C.id, pagina_tipo: fixa ? 'unidade' : 'cidade', unidade_origem: fixa || undefined, jornada: C.jornada, versao_pagina: C.versaoPagina };
    for (var k in p) if (p[k] !== undefined && p[k] !== '') base[k] = p[k];
    window.dataLayer.push(base);
  }

  var toastEl = $('#toast'), toastT;
  function toast(t) { if (!toastEl) return; toastEl.textContent = t; toastEl.classList.add('is-on'); clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('is-on'); }, 4200); }

  /* ---------- Cabeçalho: claro sobre a foto, sólido depois ---------- */
  var head = $('.site-head'), hero = $('.hero');
  if (head && hero && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      var on = es[0].isIntersecting;
      head.classList.toggle('is-dark', on);
      head.classList.toggle('is-solid', !on);
    }, { rootMargin: '-' + head.offsetHeight + 'px 0px 0px 0px' }).observe(hero);
  }

  /* No celular a lente fica no pé da primeira dobra, acima da faixa de diferenciais */
  var facts = $('.hero__facts');
  function medeFaixa() { if (hero && facts) hero.style.setProperty('--facts-h', facts.offsetHeight + 'px'); }
  medeFaixa(); window.addEventListener('resize', medeFaixa);

  /* ---------- Entradas por seção ---------- */
  var pending = $$('.rv');
  if (reduce) { pending.forEach(function (el) { el.classList.add('in'); }); pending = []; }
  var ticking = false;
  function reveal() {
    ticking = false;
    var limit = window.innerHeight * 0.94;
    pending = pending.filter(function (el) {
      if (!el.isConnected) return false;
      if (el.getBoundingClientRect().top < limit) { el.classList.add('in'); return false; }
      return true;
    });
    if (!pending.length) { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); }
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(reveal); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  window.addEventListener('load', reveal);

  /* ---------- Página de uma unidade ---------- */
  function setText(sel, t) { var el = $(sel); if (el) el.textContent = t; }
  if (fixa) {
    var u = U[fixa], outras = Object.keys(U).filter(function (k) { return k !== fixa; });
    document.title = u.seo.title;
    var md = $('meta[name="description"]'); if (md) md.setAttribute('content', u.seo.description);
    setText('#hero-eyebrow', u.nome);
    setText('#hero-titulo', 'Aparelhos auditivos ' + u.prep + ' ' + u.bairro + ', em ' + C.nome + '.');
    setText('[data-hero-units-label]', 'Sua unidade:');
    $$('[data-hero-unit]').forEach(function (a) { if (a.getAttribute('data-hero-unit') !== fixa) a.hidden = true; });
    $$('[data-hero-unit-sep]').forEach(function (s) { s.hidden = true; });

    $$('#units .unit').forEach(function (card) { if (card.getAttribute('data-unit') !== fixa) card.remove(); });
    $('#units').classList.add('is-solo');
    setText('#unidades-eyebrow', 'Unidade ' + u.bairro);
    setText('#unidades-titulo', 'Venha conhecer a ' + u.nome);
    setText('#unidades-lead', 'Uma equipe especializada avalia, orienta e acompanha você nesta unidade.');
    $('#units-help').hidden = true;
    var other = $('#other-unit');
    if (outras.length) {
      other.hidden = false;
      other.innerHTML = 'Também atendemos em ' + C.nome + ': ' + outras.map(function (k) { return '<a class="link" href="?unidade=' + k + '" data-cta="outra_unidade">' + U[k].nome + '</a>'; }).join(' ');
    }

    $('#visit-tabs').hidden = true;
    $$('[data-painel]').forEach(function (p) { if (p.getAttribute('data-painel') !== fixa) p.remove(); else { p.hidden = false; p.setAttribute('role', 'region'); p.setAttribute('aria-label', 'Primeira visita na ' + u.nome); p.removeAttribute('aria-labelledby'); } });

    var faq = function (k) { return $('[data-faq="' + k + '"]'); };
    var setFaq = function (k, q, a) { var d = faq(k); if (!d) return; if (q) d.querySelector('summary').firstChild.nodeValue = q; d.querySelector('.qa__a p').textContent = a; };
    setFaq('inicio', null, 'Conheça a ' + u.nome + ', em ' + C.nome + '. A equipe ajuda você a escolher e experimentar aparelhos auditivos.');
    setFaq('unidades', 'Onde fica a unidade?', u.faq.onde);
    setFaq('estacionar', null, u.faq.estacionar);
    setFaq('cadeira', 'A unidade tem cadeira de rodas?', u.faq.cadeira);

    $$('#footer-units [data-unit]').forEach(function (li) { if (li.getAttribute('data-unit') !== fixa) li.remove(); });
    setText('#footer-units-title', 'Unidade em ' + C.nome);
    setText('#assur-unidades', u.nome);
  }

  /* ---------- Unidade escolhida: abas, formulário e destinos ---------- */
  var sel = $('#f-unidade');
  function setAba(slug) {
    $$('#visit-tabs [data-aba]').forEach(function (t) {
      var on = t.getAttribute('data-aba') === slug;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
    });
    $$('[data-painel]').forEach(function (p) { p.hidden = p.getAttribute('data-painel') !== slug; });
  }
  function setUnidade(slug, origem) {
    if (slug !== 'orientacao' && slug && !U[slug]) return;
    estado.unidade = slug || '';
    if (sel && sel.value !== estado.unidade) sel.value = estado.unidade;
    if (U[slug] && !fixa) setAba(slug);
    if (origem) track('unit_select', { unidade: slug || 'nenhuma', origem: origem });
  }
  if (fixa) setUnidade(fixa); else setAba(Object.keys(U)[0]);
  if (sel) sel.addEventListener('change', function () { setUnidade(sel.value, 'formulario'); });

  var tabs = $('#visit-tabs');
  if (tabs) {
    tabs.addEventListener('click', function (e) { var t = e.target.closest('[data-aba]'); if (t) setUnidade(t.getAttribute('data-aba'), 'aba_primeira_visita'); });
    tabs.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      var list = $$('[data-aba]', tabs), i = list.indexOf(document.activeElement);
      if (i < 0) return;
      var n = list[(i + (e.key === 'ArrowRight' ? 1 : -1) + list.length) % list.length];
      n.focus(); n.click();
    });
  }

  /* ---------- Cliques: WhatsApp, telefone, rota, CTAs ---------- */
  function unidadeDoClique(el) {
    if (el.hasAttribute('data-fixa')) return el.getAttribute('data-unidade') || '';
    return (estado.unidade && estado.unidade !== 'orientacao') ? estado.unidade : '';
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-acao]');
    if (a) {
      var acao = a.getAttribute('data-acao'), pos = a.getAttribute('data-cta') || '';
      if (acao === 'whatsapp') {
        e.preventDefault();
        var slug = unidadeDoClique(a), url = slug ? U[slug].whatsapp : C.whatsappRegional;
        track('whatsapp_click', { unidade: slug || 'regional', posicao: pos, destino: url ? 'configurado' : 'pendente' });
        if (url) window.open(url, '_blank', 'noopener');
        else toast('O WhatsApp ' + (slug ? 'da ' + U[slug].nome : 'regional') + ' entra na integração. Enquanto isso, deixe seu contato no formulário ou ligue para a unidade.');
        return;
      }
      if (acao === 'telefone') { track('cta_click', { tipo: 'telefone', unidade: a.getAttribute('data-unidade') || 'central', posicao: pos }); return; }
      if (acao === 'rota') { track('directions_click', { unidade: a.getAttribute('data-unidade'), posicao: pos }); return; }
    }
    var lk = e.target.closest('[data-link]');
    if (lk && (lk.getAttribute('href') || '#') === '#') { e.preventDefault(); toast('Link aguardando o endereço oficial da Opimed.'); return; }

    var c = e.target.closest('[data-cta]');
    if (c) {
      var pu = c.getAttribute('data-pref-unidade'), pp = c.getAttribute('data-pref-para'), it = c.getAttribute('data-intencao');
      track('cta_click', { posicao: c.getAttribute('data-cta'), intencao: it || undefined, unidade: pu || fixa || undefined });
      if (it) estado.intencao = it;
      if (pu) setUnidade(pu, 'cta');
      if (pp) { var r = $('input[name="para_quem"][value="' + pp + '"]'); if (r) { r.checked = true; paraDica(); } }
      if (c.getAttribute('href') === '#solicitar') setTimeout(function () { var n = $('#f-nome'); if (n) n.focus({ preventScroll: true }); }, 650);
    }
  });

  /* ---------- Comparador de tecnologias (escolha da V1) ----------
     Valores da tabela oficial Opimed (publicada na LP Black Opimed 2026).
     0 = não indicado. Ordem: Essencial, Intermediária, Superior, Exclusiva. */
  var LINES = ['Essencial', 'Intermediária', 'Superior', 'Exclusiva'];
  var SITUATIONS = [
    ['TV e streaming', [5, 5, 5, 5]],
    ['Conversa no silêncio', [3, 4, 5, 5]],
    ['Conforto no transporte', [3, 4, 5, 5]],
    ['Ouvir música', [2, 3, 5, 5]],
    ['Conforto ao ar livre', [3, 4, 5, 5]],
    ['Conversa no transporte', [0, 4, 5, 5]],
    ['Conversa em ruído moderado', [0, 0, 5, 5]],
    ['Conversas ao ar livre', [0, 0, 5, 5]],
    ['Conversa em ruído alto', [0, 0, 0, 5]]
  ];
  var tbody = $('#tbl tbody'), verdict = $('#verdict');
  if (tbody && verdict) {
    var rate = function (n) {
      if (!n) return '<span class="rate-none" role="img" aria-label="Não indicado">—</span>';
      var s = '<span class="rate" role="img" aria-label="' + n + ' de 5">';
      for (var i = 1; i <= 5; i++) s += '<i' + (i <= n ? ' class="on"' : '') + '></i>';
      return s + '</span>';
    };
    var picked = { 0: true, 1: true };
    tbody.innerHTML = SITUATIONS.map(function (row, r) {
      return '<tr data-row="' + r + '"><th scope="row"><button class="sit" type="button" data-sit="' + r + '" aria-pressed="' + (picked[r] ? 'true' : 'false') + '">' + row[0] + '</button></th>' +
        row[1].map(function (v, c) { return '<td data-col="' + c + '">' + rate(v) + '</td>'; }).join('') + '</tr>';
    }).join('');
    var heads = $$('#tbl thead th[data-col]');
    var update = function () {
      var s = Object.keys(picked).filter(function (k) { return picked[k]; }).map(Number);
      $$('tr', tbody).forEach(function (tr) { tr.classList.toggle('is-pick', s.indexOf(Number(tr.getAttribute('data-row'))) > -1); });
      var fit = LINES.map(function (n, li) { return s.length > 0 && s.every(function (r) { return SITUATIONS[r][1][li] >= 4; }); });
      heads.forEach(function (th) { var c = Number(th.getAttribute('data-col')); th.classList.toggle('is-fit', fit[c]); th.classList.toggle('col-dim', s.length > 0 && !fit[c]); });
      $$('td', tbody).forEach(function (td) { var c = Number(td.getAttribute('data-col')); td.classList.toggle('col-dim', s.length > 0 && !fit[c]); });
      var good = LINES.filter(function (n, li) { return fit[li]; });
      verdict.innerHTML = !s.length ? 'Marque ao menos uma situação.' : 'Indicadas: ' + good.map(function (g) { return '<b>' + g + '</b>'; }).join(' ');
    };
    $$('.sit', tbody).forEach(function (b) {
      b.addEventListener('click', function () { var r = b.getAttribute('data-sit'); picked[r] = !picked[r]; b.setAttribute('aria-pressed', picked[r] ? 'true' : 'false'); update(); });
    });
    update();
  }

  /* ---------- Vídeos: o player só carrega no clique ---------- */
  $$('.video button[data-yt]').forEach(function (b) {
    b.addEventListener('click', function () {
      track('video_play', { video: b.getAttribute('data-yt') });
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + b.getAttribute('data-yt') + '?autoplay=1&rel=0&playsinline=1';
      f.title = b.getAttribute('aria-label');
      f.allow = 'autoplay; encrypted-media; picture-in-picture';
      f.allowFullscreen = true;
      b.parentNode.replaceChild(f, b);
    });
  });

  /* ---------- Formulário ---------- */
  var form = $('#lead-form');
  function paraDica() { var r = $('input[name="para_quem"]:checked'); $('#f-para-dica').hidden = !(r && r.value === 'familiar'); }
  if (form) {
    var tel = $('#f-tel'), nome = $('#f-nome'), btn = $('#f-submit'), status = $('#form-status');
    $$('input[name="para_quem"]').forEach(function (r) { r.addEventListener('change', paraDica); });
    tel.addEventListener('input', function () {
      var d = tel.value.replace(/\D/g, '').slice(0, 11), out = d;
      if (d.length > 2) out = '(' + d.slice(0, 2) + ') ' + d.slice(2);
      if (d.length > 6) out = '(' + d.slice(0, 2) + ') ' + d.slice(2, d.length - 4) + '-' + d.slice(-4);
      tel.value = out;
    });
    form.addEventListener('focusin', function () { if (!estado.iniciou) { estado.iniciou = true; track('form_start', {}); } });

    /* Contexto de aquisição: cidade, unidade de origem, preferência, intenção e campanha. Sem dados pessoais. */
    var contexto = function () {
      var q = params, campos = {
        cidade: C.id, unidade_origem: fixa || '', pagina_tipo: fixa ? 'unidade' : 'cidade', intencao: estado.intencao || 'formulario',
        jornada: C.jornada, versao_pagina: C.versaoPagina, landing_path: location.pathname
      };
      ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid', 'gbraid', 'wbraid', 'fbclid'].forEach(function (k) { campos[k] = q.get(k) || ''; });
      return campos;
    };
    var pintaContexto = function () {
      var c = contexto();
      $('#campos-contexto').innerHTML = Object.keys(c).map(function (k) { return '<input type="hidden" name="' + k + '" value="' + String(c[k]).replace(/"/g, '&quot;') + '">'; }).join('');
    };
    pintaContexto();

    var erro = function (input, msg) {
      var e = $('#' + input.id + '-erro');
      if (msg) { input.setAttribute('aria-invalid', 'true'); e.textContent = msg; e.hidden = false; }
      else { input.removeAttribute('aria-invalid'); e.hidden = true; }
    };
    var enviando = false;

    /* Envio: só conta como recebido quando o sistema devolve { aceito: true }. HTTP 2xx sozinho não basta. */
    var enviarLead = function (payload) {
      return fetch(C.endpointLead, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), credentials: 'omit' })
        .then(function (r) { return r.json(); })
        .then(function (j) { if (j && j.aceito === true) return j; throw new Error('nao_aceito'); });
    };

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (enviando) return;
      var n = nome.value.trim(), dig = tel.value.replace(/\D/g, ''), ok = true, primeiro = null;
      if (n.length < 2) { erro(nome, 'Informe seu nome para que a equipe possa falar com você.'); ok = false; primeiro = nome; } else erro(nome);
      if (dig.length < 10 || dig.length > 11 || /^(\d)\1+$/.test(dig)) { erro(tel, 'Informe um WhatsApp válido com DDD, por exemplo (62) 99999-9999.'); ok = false; primeiro = primeiro || tel; } else erro(tel);
      var para = ($('input[name="para_quem"]:checked') || {}).value || '';
      var unidade = sel ? sel.value : '';
      track('form_submit_attempt', { unidade: unidade || undefined, para_quem: para || undefined });
      if (!ok) { status.className = 'form-status form-status--error'; status.innerHTML = '<strong>Confira os campos destacados.</strong>Corrija as informações e tente novamente.'; track('form_submit_error', { motivo: 'validacao' }); primeiro.focus(); return; }
      if ($('#f-empresa').value) return; /* antispam */

      var chave = 'opimed_lead_' + C.id + '_' + dig.slice(-4) + dig.length;
      var destinoOk = function () {
        try { sessionStorage.setItem(chave, '1'); } catch (x) {}
        track('form_submit_success', { unidade: unidade || 'orientacao', para_quem: para || undefined, intencao: estado.intencao || undefined });
        location.href = form.getAttribute('action') + (fixa ? '?unidade=' + fixa : '');
      };
      try { if (sessionStorage.getItem(chave)) { status.className = 'form-status'; status.innerHTML = '<strong>Já recebemos sua solicitação.</strong>A equipe vai falar com você pelo WhatsApp informado.'; return; } } catch (x) {}

      pintaContexto();
      status.className = 'form-status'; status.innerHTML = '';
      /* Sem endpoint configurado = homologação: nenhum dado sai da página. */
      if (!C.endpointLead) { destinoOk(); return; }

      enviando = true; btn.setAttribute('aria-busy', 'true'); btn.textContent = 'Enviando...';
      var payload = contexto();
      payload.nome = n;
      payload.whatsapp = '+55' + dig;
      payload.unidade = unidade && unidade !== 'orientacao' ? unidade : '';
      payload.preferencia = unidade || 'aberta';
      payload.destino = payload.unidade || 'regional';
      payload.para_quem = para;
      enviarLead(payload).then(destinoOk, function () {
        enviando = false; btn.removeAttribute('aria-busy'); btn.textContent = 'Quero receber contato';
        status.className = 'form-status form-status--error';
        status.innerHTML = '<strong>Não conseguimos enviar sua solicitação agora.</strong>Seus dados continuam preenchidos. Tente novamente em instantes.';
        track('form_submit_error', { motivo: 'servidor' });
        status.focus();
      });
    });
  }

  /* ---------- Barra fixa do celular: some na primeira dobra e no formulário ---------- */
  var bar = $('#sticky-cta'), heroCta = $('#hero-cta'), formSec = $('#solicitar');
  if (bar && heroCta && formSec && 'IntersectionObserver' in window) {
    var hv = true, fv = false;
    var aplica = function () {
      var on = !hv && !fv;
      bar.classList.toggle('is-on', on);
      bar.setAttribute('aria-hidden', String(!on));
      if (on) bar.removeAttribute('inert'); else bar.setAttribute('inert', '');
    };
    new IntersectionObserver(function (es) { es.forEach(function (x) { hv = x.isIntersecting || x.boundingClientRect.top > 0; }); aplica(); }).observe(heroCta);
    new IntersectionObserver(function (es) { es.forEach(function (x) { fv = x.isIntersecting; }); aplica(); }).observe(formSec);
  }

  reveal();
})();
