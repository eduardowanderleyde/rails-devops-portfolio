Rails.application.routes.draw do
  get "up" => "rails/health#show", as: :rails_health_check

  root "projects#index"
  get "portfolio/:slug", to: "projects#show", as: :portfolio, constraints: { slug: /[a-z0-9-]+/ }

  get "sitemap.xml", to: "seo#sitemap", defaults: { format: "xml" }
  get "robots.txt", to: "seo#robots", defaults: { format: "text" }
end
