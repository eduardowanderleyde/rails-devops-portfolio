# Portfólio DevOps do Eduardo Wanderley (Rails)

Site pessoal de **Eduardo Wanderley, DevOps (Recife, PE)**, feito em Ruby on Rails 8.1 e publicado com Docker atrás de um proxy Caddy. Serve também como exemplo do que ele opera: a própria aplicação roda na VPS descrita nos casos.

Conteúdo em português (Brasil). Todo o texto vem do currículo do Eduardo e de inspeção da infraestrutura real; não há métricas, depoimentos ou certificações inventados (veja [MEMORY.md](MEMORY.md) para as fontes de cada informação).

## Seções
Hero · Stack · Experiência · Casos reais (hospedagem multi-site em VPS; este portfólio) · Formação · Contato.
O indicador de status no topo consulta de verdade a rota `/up` da aplicação.

## Stack
- Ruby 3.4, Rails 8.1 (sem Active Record, sem banco de dados, sem pipeline de assets), Puma
- Conteúdo em `config/site.yml`; um controller (`PortfolioController`) e parciais ERB
- CSS e JS simples em `public/assets/` (sem build e sem Node); fontes Geist e Geist Mono
- Abertura cinematográfica: vídeo fatiado em quadros WebP (`public/assets/frames/`) que andam com a rolagem
- Mapa 3D da VPS com Three.js r170, servido localmente (`public/vendor/three/`), carregado sob demanda (`public/assets/infra3d.js`)
- Docker multi-stage, usuário sem privilégios, `HEALTHCHECK`, `mem_limit: 512m`
- Rotas: `/`, `/up`, `/sitemap.xml`, `/robots.txt`

## Estrutura
```
app/controllers/   portfolio_controller.rb (home), seo_controller.rb (sitemap, robots)
app/models/site.rb leitura do config/site.yml (PORO)
app/views/         layouts/application, portfolio/_hero _stack _experiencia _casos _formacao _contato, shared/_nav _footer _status
config/site.yml    todo o conteúdo (contato, skills, experiência, casos, formação)
public/assets/     site.css, site.js
deploy/caddy.example  exemplo de configuração do proxy
Dockerfile, compose.yaml
```

## Rodar em produção (Docker)
```bash
cp .env.example .env && chmod 600 .env     # preencha SECRET_KEY_BASE e CANONICAL_BASE
docker compose up -d --build               # sobe em 127.0.0.1:3024
curl -i http://127.0.0.1:3024/up           # 200
```
Coloque um proxy com HTTPS na frente (veja `deploy/caddy.example`).

Variáveis de ambiente: `SECRET_KEY_BASE` (obrigatória), `CANONICAL_BASE` (URL pública), `NOINDEX=1` (preview: meta robots, header `X-Robots-Tag` e `robots.txt` bloqueando buscadores; está ligada no `compose.yaml`).

## Desenvolvimento local
```bash
bundle install
bin/rails server   # http://localhost:3000
```

## Histórico
A primeira versão deste app era uma cópia em Rails do site da WanderCodes. Ela continua disponível na tag `wandercodes-v1`.

Mais detalhes (decisões, infraestrutura, deploy, rollback, fontes e pendências): [MEMORY.md](MEMORY.md).
