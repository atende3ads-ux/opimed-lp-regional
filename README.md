# Opimed · LP Regional (protótipo de layout)

Protótipo de layout da LP regional da Opimed, primeira unidade: **Goiânia**.
Depois de aprovada, a mesma estrutura será replicada para as 18 unidades (Goiânia, Brasília e demais).

- Aprovação: https://aprovacoes.3ads.com.br/opimed-lp-regional/goiania/
- Task no 3ADS Flow: [LP] Regional - NOV26
- Base: wireframe `Opimed-Goiania-Wireframe-V3.pdf`, comunicação padrão da Opimed (sem a identidade da Black).

## Estrutura

```
index.html            redireciona para goiania/
goiania/index.html    LP de Goiânia
goiania/obrigado.html página de obrigado (destino do formulário)
assets/css/lp.css     estilos compartilhados entre as cidades
assets/js/lp.js       comportamento (comparador de tecnologias, unidades, formulário etc.)
assets/img/           imagens; créditos em assets/img/credits.json
```

Para uma nova cidade: copie `goiania/` para `<cidade>/` e troque textos, unidades e links.

## Pendências de implementação

- Links do Tintim (WhatsApp) por unidade: objeto `WA` em `assets/js/lp.js` (hoje vazios).
- Webhook do formulário: o envio hoje só valida e redireciona para `obrigado.html`.
- A página está com `noindex` por ser ambiente de aprovação.
