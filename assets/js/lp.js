/* Opimed · LP regional · comportamento da página */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Links ainda sem destino (Tintim / WhatsApp por unidade) ----------
     Protótipo de layout: os destinos entram na implementação. */
  var WA = { goiania: '', oeste: '', marista: '' };
  $$('[data-wa]').forEach(function (a) {
    var url = WA[a.getAttribute('data-wa')];
    if (url) { a.href = url; a.target = '_blank'; a.rel = 'noopener'; }
    else a.addEventListener('click', function (e) { e.preventDefault(); });
  });

  /* ---------- Cabeçalho: claro sobre a foto, sólido depois ---------- */
  var head = $('.site-head');
  var hero = $('.hero');
  if (head && hero && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      var onHero = entries[0].isIntersecting;
      head.classList.toggle('is-dark', onHero);
      head.classList.toggle('is-solid', !onHero);
    }, { rootMargin: '-' + (head.offsetHeight) + 'px 0px 0px 0px' }).observe(hero);
  }

  /* ---------- Entradas por seção ---------- */
  var pending = $$('.rv');
  if (reduce) {
    pending.forEach(function (el) { el.classList.add('in'); });
    pending = [];
  }
  var ticking = false;
  var reveal = function () {
    ticking = false;
    var limit = window.innerHeight * 0.94;
    pending = pending.filter(function (el) {
      if (el.getBoundingClientRect().top < limit) { el.classList.add('in'); return false; }
      return true;
    });
    if (!pending.length) {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    }
  };
  var onScroll = function () { if (!ticking) { ticking = true; requestAnimationFrame(reveal); } };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  window.addEventListener('load', reveal);
  reveal();

  /* ---------- 05 · Comparador de tecnologias ----------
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
  var tbody = $('#tbl tbody');
  var verdict = $('#verdict');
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
      var sel = Object.keys(picked).filter(function (k) { return picked[k]; }).map(Number);
      $$('tr', tbody).forEach(function (tr) { tr.classList.toggle('is-pick', sel.indexOf(Number(tr.getAttribute('data-row'))) > -1); });
      var fit = LINES.map(function (name, li) {
        return sel.length > 0 && sel.every(function (r) { return SITUATIONS[r][1][li] >= 4; });
      });
      heads.forEach(function (th) { var c = Number(th.getAttribute('data-col')); th.classList.toggle('is-fit', fit[c]); th.classList.toggle('col-dim', sel.length > 0 && !fit[c]); });
      $$('td', tbody).forEach(function (td) { var c = Number(td.getAttribute('data-col')); td.classList.toggle('col-dim', sel.length > 0 && !fit[c]); });
      var good = LINES.filter(function (n, li) { return fit[li]; });
      if (!sel.length) verdict.innerHTML = 'Marque ao menos uma situação.';
      else verdict.innerHTML = 'Indicadas: ' + good.map(function (g) { return '<b>' + g + '</b>'; }).join(' ');
    };
    $$('.sit', tbody).forEach(function (b) {
      b.addEventListener('click', function () {
        var r = b.getAttribute('data-sit');
        picked[r] = !picked[r];
        b.setAttribute('aria-pressed', picked[r] ? 'true' : 'false');
        update();
      });
    });
    update();
  }

  /* ---------- 09 · Unidades: "Como chegar" abre a rota no Google Maps ---------- */
  var UNITS = {
    oeste: 'Av. República do Líbano, 1775, Setor Oeste, Goiânia',
    marista: 'Av. Mutirão, 2653, Setor Marista, Goiânia'
  };
  $$('[data-route]').forEach(function (a) {
    var addr = UNITS[a.getAttribute('data-route')];
    if (!addr) return;
    a.href = 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(addr);
    a.target = '_blank'; a.rel = 'noopener';
  });

  /* ---------- 11 · Vídeos: o player só carrega no clique ---------- */
  $$('.video button[data-yt]').forEach(function (b) {
    b.addEventListener('click', function () {
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + b.getAttribute('data-yt') + '?autoplay=1&rel=0&playsinline=1';
      f.title = b.getAttribute('aria-label');
      f.allow = 'autoplay; encrypted-media; picture-in-picture';
      f.allowFullscreen = true;
      b.parentNode.replaceChild(f, b);
    });
  });

  /* ---------- 13 · Formulário ---------- */
  var form = $('#lead-form');
  if (form) {
    var tel = $('#f-tel');
    var uni = $('#f-unidade');
    tel.addEventListener('input', function () {
      var d = tel.value.replace(/\D/g, '').slice(0, 11);
      var out = d;
      if (d.length > 2) out = '(' + d.slice(0, 2) + ') ' + d.slice(2);
      if (d.length > 7) out = '(' + d.slice(0, 2) + ') ' + d.slice(2, d.length - 4) + '-' + d.slice(-4);
      tel.value = out;
    });
    $$('[data-pick-unit]').forEach(function (a) {
      a.addEventListener('click', function () { if (uni) uni.value = a.getAttribute('data-pick-unit'); });
    });
    var setErr = function (input, msg) {
      var e = $('#' + input.getAttribute('aria-describedby'));
      input.setAttribute('aria-invalid', msg ? 'true' : 'false');
      if (e) e.textContent = msg || '';
    };
    form.addEventListener('submit', function (ev) {
      var nome = $('#f-nome');
      var ok = true;
      if (nome.value.trim().split(/\s+/).length < 2) { setErr(nome, 'Digite seu nome completo.'); ok = false; } else setErr(nome, '');
      var digits = tel.value.replace(/\D/g, '');
      if (digits.length < 10) { setErr(tel, 'Digite um telefone com DDD.'); ok = false; } else setErr(tel, '');
      ev.preventDefault();
      if (!ok) { var first = $('[aria-invalid="true"]', form); if (first) first.focus(); return; }
      /* Implementação: enviar ao webhook (telefone em +55DD9XXXXXXXX) e só então redirecionar.
         No protótipo, os dados não saem da página. */
      window.location.href = form.getAttribute('action');
    });
  }
})();
