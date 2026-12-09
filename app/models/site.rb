# Dados do portfólio (config/site.yml). Sem banco: o YAML é lido uma vez e fica em memória.
class Site
  DATA = YAML.load_file(Rails.root.join("config/site.yml")).freeze

  class << self
    def config = DATA.fetch("site")
    def nome = config.fetch("nome")
    def titulo = config.fetch("titulo")
    def local = config.fetch("local")
    def descricao = config.fetch("descricao")
    def contato = DATA.fetch("contato")
    def hero = DATA.fetch("hero")
    def skills = DATA.fetch("skills")
    def experiencia = DATA.fetch("experiencia")
    def casos = DATA.fetch("casos")
    def sites_hospedados = DATA.fetch("sites_hospedados")
    def outros_projetos = DATA.fetch("outros_projetos")
    def educacao = DATA.fetch("educacao")
    def idiomas = DATA.fetch("idiomas")

    # Base das URLs absolutas (canonical, og:url, sitemap). Vem da variável CANONICAL_BASE (.env).
    def canonical_base = (ENV["CANONICAL_BASE"].presence || "http://localhost:3000").chomp("/")

    # Preview: NOINDEX=1 bloqueia buscadores (meta, header e robots.txt).
    def noindex? = ENV["NOINDEX"] == "1"

    def whatsapp_url
      "https://wa.me/#{contato.fetch('whatsapp')}"
    end
  end
end
