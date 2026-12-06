# Maçã Explosiva — site

Site portfólio da Maçã Explosiva (esboço v0.1). HTML, CSS e JavaScript puros, sem build: pronto para o GitHub Pages.

## Estrutura

```
index.html        home: capa, serviço, depoimentos, quem somos, portfólio, chamada final
projeto.html      modelo de página de projeto (copie um por projeto)
formulario.html   formulário de briefing (respostas enviadas por e-mail)
css/style.css     todo o visual
js/main.js        número do WhatsApp, menu do celular, barra fixa
assets/img/       símbolo, logotipo, textura de papel, código de barras
assets/fonts/     Liberation Serif (títulos, licença SIL OFL) e TeX Gyre Heros (texto, versão gratuita da Helvetica, licença GUST)
```

Anton e Courier Prime vêm do Google Fonts.

## WhatsApp

Troque o número em `js/main.js` (constante `WHATSAPP`, só dígitos, com 55 e DDD).

## Publicar no GitHub Pages

1. Settings → Pages → Deploy from a branch → `main` / root.
2. O arquivo `CNAME` já aponta o site para **macaexplosiva.com**.
3. No painel onde o domínio foi comprado, configure o DNS:
   - 4 registros **A** para `@`: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - 1 registro **CNAME** para `www` apontando para `SEU-USUARIO.github.io`
4. Em Settings → Pages, marque **Enforce HTTPS** quando a opção aparecer.

## Formulário de briefing por e-mail

1. Acesse https://web3forms.com e crie uma chave de acesso (Access Key) com o e-mail que vai receber os formulários.
2. Cole a chave em `js/formulario.js`, na constante `WEB3FORMS_KEY`.
3. Pronto: cada envio chega no e-mail com o nome, o WhatsApp, a loja, o pacote e todas as respostas. O endereço de e-mail não aparece no site.
