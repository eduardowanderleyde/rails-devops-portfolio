# MEMORY.md – portfólio DevOps do Eduardo Wanderley

Documento de memória do projeto: decisões e porquês, stack, infraestrutura, deploy/rollback, fontes de cada informação, o que ficou de fora e o que está pendente. Última atualização: 2026-12-08 (versão cinematográfica + mapa 3D).

> Este arquivo é público (repositório público). Por isso **não** contém porta SSH, IP do servidor, nomes de chaves nem segredos.

## 1. O que é
Portfólio pessoal do Eduardo para candidaturas de emprego na área de DevOps, em Rails. Substituiu a versão anterior deste mesmo app, que era uma cópia em Rails do site da WanderCodes (recuperável pela tag `wandercodes-v1`). O site estático da WanderCodes no ar **não foi tocado**.

Status: **público** desde 08/12/2026 (aprovado pelo Eduardo): `noindex` desligado no `compose.yaml` e no Caddy. Endereço: subdomínio `sslip.io` da VPS (sem domínio próprio por enquanto).

## 2. Decisões e porquês
| Decisão | Por quê |
|---|---|
| Rails 8.1 sem Active Record, sem banco | Site 100% de conteúdo; menos peças para operar e para dar errado. |
| Conteúdo em `config/site.yml` + um controller + parciais | Estrutura simples de manter; trocar texto não exige mexer em HTML. |
| CSS/JS simples em `public/assets` (sem Propshaft/Node) | Sem etapa de build, imagem Docker menor. Desde 08/12 usa as fontes Geist e Geist Mono (Google Fonts). |
| Português (Brasil) apenas; sem alternância EN | Pedido principal; a alternância adicionaria risco de texto divergente. |
| Visual escuro e técnico (terminal, fonte mono, grade sutil) | Diferenciar da WanderCodes e passar o perfil DevOps. Contraste de texto alto, foco visível, `prefers-reduced-motion`, link "pular para o conteúdo". |
| Indicador de status chama `/up` de verdade | Evita um selo decorativo falso: é uma consulta real ao health check da própria aplicação, feita no navegador a cada visita (mostra a latência medida ali). |
| Só fatos reais, sem métricas | Regra do Eduardo: nada de números, empresas, certificações ou depoimentos inventados. |
| Casos baseados na infra que realmente roda | Descrição feita por inspeção somente-leitura da VPS; nada de porta SSH, IP, nomes de chaves ou caminhos de segredos. |
| `NOINDEX=1` no preview (desligado em 08/12) | Meta robots + header `X-Robots-Tag` + `robots.txt` com `Disallow: /`. Continua disponível: para voltar ao preview, recolocar `NOINDEX: "1"` no `compose.yaml` e o `header_down X-Robots-Tag` no Caddy (backup `*.caddy.bak-20261208-noindex` no servidor). |
| `CANONICAL_BASE` via variável de ambiente | Mantém o domínio/IP do servidor fora do repositório público. |
| Container sem privilégios, `mem_limit: 512m`, porta só em `127.0.0.1` | Mesmas práticas da VPS; só o Caddy expõe o serviço. |
| `force_ssl` desligado no Rails | O Caddy já redireciona HTTP→HTTPS; `assume_ssl` fica ligado. |
| Abertura cinematográfica (08/12) | Vídeo de 8 s fatiado em 150 quadros que andam com a rolagem: Recife às 3h → a janela verde → o rack. Conceito "o que roda enquanto a cidade dorme" (gancho: backup às 03:30). Texto sempre em painel, sem nada inventado. |
| Mapa 3D da VPS em Three.js (08/12) | 3D com função: mostra a arquitetura real do caso 01 (internet → ufw 22/80/443 → Caddy → um container por site → backup 03:30), com os sites lidos do `site.yml`. Three.js r170 guardado em `public/vendor/three` (sem CDN, versão fixa). Só baixa quando a seção chega perto da tela; só anima com ela visível. |
| 3D: giro limitado e sem zoom | Vaivém numa faixa frontal (de costas os nomes se acumulavam); zoom desligado para a roda do mouse rolar a página; no toque o mapa não captura o dedo (a página rola) e os nomes dos containers aparecem quando chega uma requisição. |
| CSS/JS com versão no endereço (`?v=` data do arquivo) | `public/` é servido com cache de 1 hora; sem a versão, quem já tinha aberto o site recebia HTML novo com JS velho e a rolagem não funcionava (aconteceu em 08/12). Helper `versionado` em `application_helper.rb`; o `infra3d.js` também vai versionado via `window.SITE.mapa3d`. |
| Peso da abertura | Quadros recomprimidos: computador 1600 px (8,5 MB no total, carregados aos poucos), celular 900×960 recortado no centro (5,7 MB). Primeira carga medida: 7,6 MB no computador, 1,3 MB no celular. |

## 3. Stack e versões
- Ruby 3.4.x, Rails 8.1.4.x, Puma 8.x (versões exatas no `Gemfile.lock`)
- Imagem base `ruby:3.4-slim` (multi-stage: estágio de build com `build-essential`, estágio final enxuto)
- Docker Compose (projeto/container/imagem `devops-portfolio`), Caddy 2 como proxy reverso

## 4. Infraestrutura
- Host: uma VPS Ubuntu 22.04 com Docker. Um projeto Compose por site; Caddy único na frente (um arquivo `.caddy` por domínio, importado de `sites/*.caddy`), HTTPS Let's Encrypt automático.
- Este app: container `devops-portfolio`, porta `127.0.0.1:3024 -> 3000`, `mem_limit: 512m`, `restart: unless-stopped`, `HEALTHCHECK` consultando `/up`.
- Segredos: `.env` com `SECRET_KEY_BASE` e `CANONICAL_BASE`, permissão 600, fora do Git (`.gitignore`/`.dockerignore`). Não há `master.key` nem `credentials.yml.enc`.
- Caddy: arquivo próprio do domínio do preview; redireciona HTTP→HTTPS, `encode gzip`, proxy para `127.0.0.1:3024` e força `X-Robots-Tag: noindex, nofollow`. Exemplo genérico em `deploy/caddy.example`.
- Preview em endereço `sslip.io` (DNS curinga gratuito) para não depender de domínio próprio.
- Segurança do host (descrita no caso 01 do site): ufw com entrada negada por padrão (só SSH, HTTP e HTTPS), fail2ban no sshd, unattended-upgrades só de segurança sem reinício automático, apps escutando em localhost.
- Backup do host: cron diário às 03:30, dump de MySQL/PostgreSQL dos containers, volume do n8n, configs e apps (sem deps reconstruíveis/vídeos/logs), retenção de 7 dias, trava de execução, limite de tamanho e de espaço livre.

## 5. Deploy, redeploy e rollback
**Primeiro deploy**
```bash
cp .env.example .env && chmod 600 .env     # SECRET_KEY_BASE=$(openssl rand -hex 64); CANONICAL_BASE=https://<dominio>
docker compose up -d --build
# criar o arquivo do Caddy (ver deploy/caddy.example), então:
docker exec caddy-proxy caddy validate --config /etc/caddy/Caddyfile
docker exec caddy-proxy caddy reload   --config /etc/caddy/Caddyfile
```
**Redeploy** (depois de mudar código ou `config/site.yml`):
```bash
git pull && docker compose up -d --build
curl -i http://127.0.0.1:3024/up   # 200
```
**Promover de preview para público** (só com aprovação do Eduardo): remover `NOINDEX: "1"` do `compose.yaml`, remover o `header_down X-Robots-Tag` do arquivo do Caddy, ajustar `CANONICAL_BASE` para o domínio final e refazer o redeploy + reload do Caddy.

**Rollback**
- Voltar um deploy: `git checkout <commit-anterior> && docker compose up -d --build`.
- Voltar à versão WanderCodes em Rails: `git checkout wandercodes-v1`, trocar o `compose.yaml` dessa tag (container `wandercodes-rails`) e subir; o arquivo do Caddy daquela versão ficou salvo no servidor como `*.caddy.bak-20261208`.
- Remover tudo: `docker compose down`, apagar o arquivo `.caddy` do domínio, `caddy reload`, `docker rmi devops-portfolio:latest`. Nunca usar `docker system prune` na VPS compartilhada.

## 6. De onde veio cada informação
| Conteúdo | Fonte |
|---|---|
| Nome, título "DevOps", cidade (Recife, PE) | CV PT-BR versão DevOps do Eduardo (`headline: Engenheiro DevOps`, `location`) e pedido do Eduardo ("DevOps") |
| Resumo do hero | Seção *Summary* do mesmo CV, quase literal |
| Skills (CI/CD, containers, scripts, observabilidade, nuvem, bancos, IA) | Seção *Technical Skills* do CV DevOps |
| Skills "Na minha VPS" (Caddy, Let's Encrypt, ufw, fail2ban, unattended-upgrades, cron, Rails) | Inspeção da VPS (caso 01) e do próprio app |
| Experiência (Empetur, Campello & Siqueira, Softex/UFPE, autônomo/WanderCodes, Prefeitura do Recife): cargos, datas e destaques | Seção *Experience* do CV DevOps; datas e a identificação WanderCodes conferem com o que o Eduardo informou |
| Formação (UFPE mestrado 2024–2026; UFPE especialização 2023; UPE 2022) e idiomas | Seção *Education*/*Languages* do CV |
| Outros projetos (chatbot interno, pipeline Airflow/Spark/Delta Lake, Faixa Azul) | Seção *Projects* do CV DevOps (texto resumido igual ao CV) |
| E-mail, LinkedIn, GitHub, telefone/WhatsApp | Cabeçalho do CV. Portfólio de IA e robótica: link informado pelo Eduardo |
| Sites hospedados (Toca do Cuco, Dra. Niedja, Casa Bacurau, WanderCodes) e links | Projetos do Eduardo no ar na VPS; links públicos |
| Caso 01 (hospedagem multi-site) | Inspeção somente-leitura da VPS: arquivos Compose, configs do Caddy, `ufw`, `fail2ban`, `unattended-upgrades`, script e cron de backup, `docker inspect` |
| Caso 02 (este portfólio) | O próprio repositório (`Dockerfile`, `compose.yaml`, `config/`) |

## 7. O que ficou de fora (por falta de fonte ou por segurança)
- **Métricas, números, SLAs, uptime, certificações, depoimentos**: nenhum existe nas fontes; nada foi inventado.
- **Detalhes de tarefas DevOps no Campello & Siqueira** além do que o CV diz (pipelines Airflow, testes de qualidade de dados, conectores de API, SQL). O CV não traz CI/CD ou infraestrutura detalhada dessa vaga.
- **Título da vaga atual**: o CV usa "Infraestrutura e Automação de Sistemas" na Empetur; foi esse o usado (outras fontes citam "Data & Automation Engineer").
- **fleet-ai** (serviço de IA para missões de frota de robôs): não incluído, pois não foi encontrado código para inspecionar na VPS e a API não deve ser exposta.
- **Cópia off-site dos backups**: não existe hoje, então não é mencionada.
- **PDF do CV para download**: não publicado (há variantes do CV feitas para vagas específicas; decisão do Eduardo).
- **Empresarial Aurora** (projeto conceito): fora da lista de sites hospedados por ser demonstração fictícia.
- **Dados sensíveis**: porta SSH, IP, nomes de chaves, caminhos de segredos, regras exatas do firewall além de "SSH, HTTP e HTTPS".

## 7.1 Mídia da abertura (para não gerar de novo)
Fontes fora do repositório, em `~/Sites/devops-portfolio-cine/` na VPS: `brief.json`, `fonte/quadro-chave.jpg` (Gemini Nano Banana 2.1), `fonte/abertura.mp4` (Veo 3.1, 8 s, 1080p, US$ 1,60), imagens das seções (1K, ~US$ 0,04 cada) e `fonte/style.txt` (bloco de estilo dos prompts). Para refazer os quadros: `ffmpeg -i abertura.mp4 -vf "fps=18.75,scale=1600:-2" -c:v libwebp -quality 70 public/assets/frames/desktop/f_%04d.webp` (celular: `scale=-2:960,crop=900:960`, qualidade 66).

## 8. Pendências
1. ~~Sair do preview~~ (feito em 08/12). Falta escolher um endereço definitivo (domínio próprio ou DuckDNS); ao trocar, ajustar `CANONICAL_BASE` no `.env` e criar o arquivo do Caddy.
2. Confirmar se o **telefone/WhatsApp** deve aparecer publicamente (está no CV e na seção Contato). Para remover: apagar o item na `_contato.html.erb` e a chave `telefone`/`whatsapp` do YAML.
3. Decidir se publica o PDF do CV e/ou uma versão em inglês.
4. Decidir sobre o case do fleet-ai (precisa de fonte para descrever).
5. Opcional: cópia off-site dos backups (hoje só no próprio servidor), e então citá-la no caso 01.
6. Opcional: testes automatizados e CI (hoje só há o health check do container).
7. Formulário de contato (FormSubmit): o primeiro envio manda um e-mail de ativação para o endereço de destino; é preciso clicar em "Activate" uma vez.
