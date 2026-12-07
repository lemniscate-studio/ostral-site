#!/usr/bin/env bash
# Test de fumée du site déployé (spec §10.1 « Après déploiement » ; INFRA-01, INFRA-03, SEC-01, ERR-01).
# Vérifie les règles Edge de la Pull Zone : en-têtes de sécurité (§8.5), redirections 301,
# statut 404, Cache-Control par type de fichier (§2, matrice des routes).
# Usage : scripts/smoke-test.sh <url du site> [dossier du build, dist par défaut]
# Le build sert à choisir un fichier réel dans /_astro/, /fonts/ et /og/.
# Pas de `cmd | grep -q` (SIGPIPE sous pipefail) : on capture, puis `grep -Eq … <<<"$var"`.
set -uo pipefail

site="${1:?usage: smoke-test.sh <url du site> [dist]}"
site="${site%/}"
dist="${2:-dist}"
host="${site#*://}"
fails=0
ok() { printf 'ok     %s\n' "$1"; }
ko() { printf 'ÉCHEC  %s\n' "$1"; fails=$((fails + 1)); }

# En-têtes de réponse en minuscules, sans retour chariot ; 3 essais espacés de 5 s (propagation de la purge).
headers() {
  local h i
  for i in 1 2 3; do
    h=$(curl -sS -o /dev/null -D - --max-time 20 "$1" | tr -d '\r' | tr '[:upper:]' '[:lower:]')
    [[ -n "$h" ]] && break
    ((i < 3)) && sleep 5
  done
  printf '%s' "$h"
}
status() { head -n 1 <<<"$1" | awk '{print $2}'; }
check() { # check <libellé> <en-têtes> <statut attendu> [<regex d'en-tête>…]
  local label="$1" h="$2" want="$3" re
  shift 3
  if [[ "$(status "$h")" != "$want" ]]; then
    ko "$label : statut $(status "$h") (attendu $want)"
    return
  fi
  for re in "$@"; do
    if ! grep -Eq "^$re" <<<"$h"; then
      ko "$label : en-tête « $re » absent"
      return
    fi
  done
  ok "$label"
}
# Premier fichier du build sous un dossier, en chemin d'URL (/fonts/…), vide si aucun.
first() { find "$dist/$1" -type f -name "${2:-*}" 2>/dev/null | sort | head -n 1 | sed "s|^$dist||"; }

# Spec §8.5. La CSP complète (hash du script de thème, Umami) arrive avec la tâche 17 :
# on vérifie ici les directives qui ne changeront pas.
security=(
  "strict-transport-security: max-age=63072000; includesubdomains; preload$"
  'x-content-type-options: nosniff$'
  'referrer-policy: strict-origin-when-cross-origin$'
  'permissions-policy: camera=\(\), microphone=\(\), geolocation=\(\)'
  'cross-origin-opener-policy: same-origin$'
  "content-security-policy: default-src 'self';.*frame-ancestors 'none'"
)
html_cache=('cache-control: .*max-age=0([,; ]|$)' 'cache-control: .*s-maxage=86400([,; ]|$)')
immutable=('cache-control: .*max-age=31536000([,; ]|$)' 'cache-control: .*immutable')
day=('cache-control: .*max-age=86400([,; ]|$)')

# Pages et erreurs
home=$(headers "$site/")
check "accueil : 200 et en-têtes de sécurité" "$home" 200 "${security[@]}"
check "accueil : HTML max-age=0, s-maxage=86400" "$home" 200 "${html_cache[@]}"

missing=$(headers "$site/smoke-page-inexistante/")
check "URL inconnue : 404 et en-têtes de sécurité" "$missing" 404 "${security[@]}"
check "URL inconnue : 404 en cache 300 s" "$missing" 404 'cache-control: .*max-age=300([,; ]|$)'

# Redirections (INFRA-01, INFRA-03)
check "http → https" "$(headers "http://$host/")" 301 "location: https://$host/$"
check "barre finale : /projet-etude → /projet-etude/" "$(headers "$site/projet-etude")" 301 \
  "location: ($site)?/projet-etude/$"
check "?ref=salon → /salon/" "$(headers "$site/?ref=salon")" 301 "location: ($site)?/salon/$"

# Cache-Control par type de fichier
check_file() { # check_file <dossier> <motif> <libellé> <regex d'en-tête>…
  local path
  path=$(first "$1" "$2")
  if [[ -z "$path" ]]; then
    echo "--     aucun fichier dans $dist/$1/ : contrôle ignoré"
    return
  fi
  check "$path $3" "$(headers "$site$path")" 200 "${@:4}"
}
check_file _astro '*' immuable "${immutable[@]}"
check_file fonts '*.woff2' immuable "${immutable[@]}"
check_file og '*' 'en cache 1 jour' "${day[@]}"
check "/site.webmanifest en cache 1 jour" "$(headers "$site/site.webmanifest")" 200 "${day[@]}"

echo
if ((fails > 0)); then
  echo "$fails échec(s) : voir README, section Déploiement › Règles Edge."
  exit 1
fi
echo "Test de fumée vert."
