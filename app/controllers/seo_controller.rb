class SeoController < ApplicationController
  # GET /sitemap.xml -- mesmas URLs do site no ar (canonical_base)
  def sitemap
    @urls = [ "/" ] + Project.all.map { |p| "/portfolio/#{p.slug}/" }
    render formats: :xml
  end

  # GET /robots.txt -- no preview (NOINDEX=1) bloqueia tudo; fora dele, igual ao site no ar
  def robots
    body = if Site.noindex?
      "User-agent: *\nDisallow: /\n"
    else
      "User-agent: *\nAllow: /\n\nSitemap: #{Site.canonical_base}/sitemap.xml\n"
    end
    render plain: body
  end
end
