class SeoController < ApplicationController
  # GET /sitemap.xml
  def sitemap
    @urls = [ "/" ]
    render formats: :xml
  end

  # GET /robots.txt -- no preview (NOINDEX=1) bloqueia tudo.
  def robots
    body = if Site.noindex?
      "User-agent: *\nDisallow: /\n"
    else
      "User-agent: *\nAllow: /\n\nSitemap: #{Site.canonical_base}/sitemap.xml\n"
    end
    render plain: body
  end
end
