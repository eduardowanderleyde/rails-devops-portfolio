# Dados do site (config/site.yml): contato, servicos, passos e projetos.
# Sem banco de dados: o YAML e lido uma vez e fica em memoria.
class Site
  DATA = YAML.load_file(Rails.root.join("config/site.yml")).freeze

  class << self
    def settings = DATA.fetch("site")
    def servicos = DATA.fetch("servicos")
    def passos = DATA.fetch("passos")
    def whatsapp_numero = settings.fetch("whatsapp_numero")
    def email = settings.fetch("email")
    def youtube = settings.fetch("youtube")
    def github = settings.fetch("github")
    def portfolio_ia = settings.fetch("portfolio_ia")

    # Base das URLs absolutas (canonical, og:url, sitemap). Por padrao, o site no ar.
    def canonical_base = (ENV["CANONICAL_BASE"].presence || settings.fetch("canonical_base")).chomp("/")

    def noindex? = ENV["NOINDEX"] == "1"

    def zap_url(mensagem)
      "https://wa.me/#{whatsapp_numero}?text=#{ERB::Util.url_encode(mensagem)}"
    end

    def zap_padrao = zap_url("Oi, Eduardo! Vi o wandercodes e quero um site.")
  end
end
