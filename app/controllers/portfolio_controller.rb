class PortfolioController < ApplicationController
  # GET /
  def index
    @runtime = { rails: Rails.version, ruby: RUBY_VERSION }
  end
end
