module ApplicationHelper
  IMG_SIZES = { card: [ 960, 600 ], hero: [ 1440, 900 ], g: [ 960, 600 ], m: [ 520, 1125 ] }.freeze

  # <img> com width/height fixos (evita salto de layout), igual ao site no ar.
  def site_img(src, alt, size, lazy: true, **attrs)
    w, h = size
    opts = { src: src, alt: alt, width: w, height: h }
    opts.merge!(lazy ? { loading: "lazy", decoding: "async" } : { fetchpriority: "high" })
    tag.img(**opts.merge(attrs))
  end

  def img_size(key) = IMG_SIZES.fetch(key)

  def zap_icon
    render "shared/zap_icon"
  end

  def abs_url(path) = "#{Site.canonical_base}#{path}"

  # Dados estruturados (schema.org) da home.
  def home_json_ld
    JSON.pretty_generate(
      "@context" => "https://schema.org",
      "@type" => "ProfessionalService",
      "name" => "wandercodes",
      "description" => "Criação de sites sob medida para pequenos negócios, autônomos, bandas, espaços culturais e consultórios.",
      "url" => abs_url("/"),
      "image" => abs_url("/img/compartilhar.jpg"),
      "logo" => abs_url("/apple-touch-icon.png"),
      "telephone" => "+55 81 99490-8227",
      "email" => Site.email,
      "founder" => { "@type" => "Person", "name" => "Eduardo Wanderley" },
      "address" => { "@type" => "PostalAddress", "addressLocality" => "Recife", "addressRegion" => "PE", "addressCountry" => "BR" },
      "areaServed" => [ "Recife", "Olinda", "Jaboatão dos Guararapes", "Paulista", "Camaragibe" ],
      "sameAs" => [ Site.youtube, Site.github, "https://www.facebook.com/profile.php?id=61596610127181" ]
    )
  end
end
