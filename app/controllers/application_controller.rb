class ApplicationController < ActionController::Base
  # Preview: pede aos buscadores para não indexar (NOINDEX=1).
  before_action :noindex_header

  private

  def noindex_header
    response.set_header("X-Robots-Tag", "noindex, nofollow") if Site.noindex?
  end
end
