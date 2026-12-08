class ApplicationController < ActionController::Base
  # Preview: pede aos buscadores para nao indexar (NOINDEX=1). O site no ar nao define isso.
  before_action :noindex_header

  rescue_from Project::NotFound do
    render file: Rails.public_path.join("404.html"), status: :not_found, layout: false
  end

  private

  def noindex_header
    response.set_header("X-Robots-Tag", "noindex, nofollow") if Site.noindex?
  end
end
