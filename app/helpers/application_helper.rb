module ApplicationHelper
  def abs_url(path) = "#{Site.canonical_base}#{path}"

  # Caminho de um arquivo de public/ com a versão no endereço (data de modificação).
  # O navegador guarda CSS/JS por 1 hora; com ?v= mudando a cada deploy, ninguém fica com versão velha.
  def versionado(path)
    arquivo = Rails.root.join("public", path.delete_prefix("/"))
    File.exist?(arquivo) ? "#{path}?v=#{File.mtime(arquivo).to_i}" : path
  end

  def tag_list(itens, css = "tag")
    safe_join(itens.map { |t| tag.li(t, class: css) })
  end
end
