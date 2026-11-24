const BUNDLE_TAG_RE = /<(?:link|script)\b[^>]*>/gi;
const RELATIVE_BUNDLE_ATTR_RE =
  /\b(href|src)=(["'])(?!(?:\/|https?:|data:))((?:chunk|main|polyfills|scripts|styles)(?:-[A-Za-z0-9_]+)?\.(?:js|css))\2/gi;

/**
 * Normaliza referências relativas de chunks e estilos emitidas pelo build Angular
 * (`chunk-*.js`, `main-*.js`, `styles-*.css`, etc.) para caminhos na raiz (`/chunk-*.js`),
 * evitando 404 em subrotas quando crawlers ignoram `<base href="/">`.
 */
export function normalizeBundleAssetUrls(html) {
  return html.replace(BUNDLE_TAG_RE, (tag) => tag.replace(RELATIVE_BUNDLE_ATTR_RE, '$1=$2/$3$2'));
}
