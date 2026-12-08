class Project
  class NotFound < StandardError; end

  ATTRS = %w[slug nome nicho tag host url yt titulo lead meta pra_titulo pra feitos galeria_alt cel_alt conceito].freeze
  attr_reader(*ATTRS)

  def initialize(h)
    ATTRS.each { |a| instance_variable_set("@#{a}", h[a]) }
  end

  ALL = Site::DATA.fetch("projects").map { |h| new(h) }.freeze

  def self.all = ALL
  def self.find!(slug) = ALL.find { |p| p.slug == slug } || raise(NotFound, slug)

  def conceito? = conceito == true
  def tour? = !conceito? && yt.present?
  def zap_msg = "Oi, Eduardo! Vi o projeto #{nome} no wandercodes e quero um site."
  def img(nome_arquivo) = "/img/#{slug}/#{nome_arquivo}.webp"
  def path = "/portfolio/#{slug}/"
end
