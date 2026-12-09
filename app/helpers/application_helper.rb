module ApplicationHelper
  def abs_url(path) = "#{Site.canonical_base}#{path}"

  def tag_list(itens, css = "tag")
    safe_join(itens.map { |t| tag.li(t, class: css) })
  end
end
