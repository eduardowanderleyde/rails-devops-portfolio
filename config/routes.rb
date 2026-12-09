Rails.application.routes.draw do
  get "up" => "rails/health#show", as: :rails_health_check

  root "portfolio#index"
  get "sitemap.xml", to: "seo#sitemap", defaults: { format: "xml" }
  get "robots.txt", to: "seo#robots", defaults: { format: "text" }
end
