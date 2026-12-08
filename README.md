# wandercodes-rails

Versão em Ruby on Rails 8.1 do site da wandercodes (sem banco de dados).
Mesmo HTML, CSS e JS do site estático no ar; os projetos vêm de `config/site.yml`.

## Estrutura
- `config/site.yml` – contato, serviços, passos e os 4 projetos (textos copiados do site no ar)
- `app/models/{site,project}.rb` – leitura do YAML (PORO, sem Active Record)
- `app/controllers/projects_controller.rb` – `index` (/) e `show` (/portfolio/:slug)
- `app/controllers/seo_controller.rb` – `/sitemap.xml` e `/robots.txt`
- `app/views/layouts/application.html.erb` + `shared/` (nav, footer, cta) + `projects/` (hero, marquee, card, seções do case)
- `public/` – `assets/site.css`, `assets/site.js`, fontes, `img/` (mesmos arquivos do site no ar)

## Rodar / publicar (VPS)
```
cp .env.example .env && chmod 600 .env   # preencha SECRET_KEY_BASE (openssl rand -hex 64)
docker compose up -d --build
```
Variáveis: `NOINDEX=1` (preview, bloqueia buscadores), `CANONICAL_BASE` (padrão: https://wandercodes.duckdns.org).
