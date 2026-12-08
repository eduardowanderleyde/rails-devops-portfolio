class ProjectsController < ApplicationController
  # GET /
  def index
    @projects = Project.all
    @home = true
    @page_title = "Criação de sites no Recife · wandercodes"
    @page_description = "Criação de sites sob medida no Recife para pequenos negócios, autônomos, bandas, espaços culturais e consultórios. Rápidos no celular, com botão de WhatsApp, hospedagem e vídeo-tour. Sites que dão vontade de entrar."
    @page_path = "/"
    @og_type = "website"
    @og_title = "wandercodes · Sites que dão vontade de entrar"
    @og_description = "Criação de sites no Recife para pequenos negócios e autônomos, com WhatsApp, hospedagem e vídeo-tour."
    @og_image = "/img/compartilhar.jpg"
    @og_image_size = [ 1200, 630 ]
  end

  # GET /portfolio/:slug  (a barra final, /portfolio/:slug/, tambem funciona)
  def show
    @project = Project.find!(params[:slug])
    @others = Project.all.reject { |p| p.slug == @project.slug }
    @home = false
    @page_title = "#{@project.nome} · #{@project.nicho} · wandercodes"
    @page_description = @project.meta
    @page_path = @project.path
    @og_type = "article"
    @og_title = "#{@project.nome} · projeto wandercodes"
    @og_description = @project.meta
    @og_image = @project.img("hero")
  end
end
