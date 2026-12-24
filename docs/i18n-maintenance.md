# Compilación y mantenimiento del manual bilingüe

La fuente canónica está en `docs/source/*.rst`. Los catálogos editables están en
`docs/source/locale/es/LC_MESSAGES/`. Los mensajes idénticos llevan una nota
cuando contienen nombres propios, referencias, datos o literales que deben
conservarse. El selector local de la barra superior cambia de idioma en la misma
página, sin arrastrar el fragmento. Los enlaces a secciones se comprueban por
separado en cada edición.

## Compilación local y archivo de evidencias

Desde la raíz del clon, abra una sesión Bash en macOS o Linux. Para el entorno
local se recomienda Python 3.13 o posterior con los módulos `venv` y `pip`.
Tenga disponibles Git, `rsync`, `zip` y una de las herramientas
`shasum` o `sha256sum`.

Por defecto, el bloque usa `python3` para crear un entorno virtual en un
directorio hermano del clon e instala `docs/requirements.txt`. Si su Python
compatible está disponible como `python3.13`, use ese nombre en la línea
de `bootstrap`. Si ya dispone de un entorno compatible, puede definir
`TINTO_DOCS_PYTHON` con la ruta absoluta a su ejecutable `bin/python`.
Las dependencias se instalan en el intérprete seleccionado. Puede definir
`TINTO_DOCS_EVIDENCE_DIR` con otra ruta externa al repositorio. El bloque crea
esa carpeta si hace falta.

```bash
repo="$(pwd -P)"

prepare_docs() {
  local bootstrap="${TINTO_DOCS_PYTHON:-python3}"
  test -f "$repo/docs/source/conf.py" || {
    printf '%s\n' 'Ejecute el bloque desde la raíz del clon.' >&2
    return 1
  }
  handoff="$("$bootstrap" - "$repo" "${TINTO_DOCS_EVIDENCE_DIR:-}" <<'PY'
from pathlib import Path
import sys

if sys.version_info < (3, 12):
    sys.exit("Se necesita Python 3.12 o posterior.")
repo = Path(sys.argv[1])
requested = sys.argv[2]
evidence = Path(requested).expanduser() if requested else repo.with_name(repo.name + "-evidencias")
evidence = evidence.resolve()
if evidence.is_relative_to(repo):
    sys.exit("El directorio de evidencias debe estar fuera del repositorio.")
evidence.mkdir(parents=True, exist_ok=True)
print(evidence)
PY
  )" || return 1

  if [[ -n "${TINTO_DOCS_PYTHON:-}" ]]; then
    doc_python="$TINTO_DOCS_PYTHON"
  else
    "$bootstrap" -m venv "$handoff/.venv" || return 1
    doc_python="$handoff/.venv/bin/python"
  fi
  "$doc_python" -m pip install -r "$repo/docs/requirements.txt"
}

prepare_docs
```

Cuando termine la instalación, ejecute el siguiente bloque en la misma
sesión. Crea una copia de las fuentes para que Sphinx escriba los `.mo`
fuera del repositorio y deja ambas ediciones bajo `html/`.

```bash
if command -v sha256sum >/dev/null 2>&1; then
  sha256_cmd=(sha256sum)
else
  sha256_cmd=(shasum -a 256)
fi

test -x "$doc_python" &&
out="$(mktemp -d "$handoff/DOC_I18N_01_HTML_XXXXXXXX")" &&
(
  set -e
  mkdir "$out/source"
  rsync -a --exclude .DS_Store --exclude __pycache__ --exclude '*.mo' \
    "$repo/docs/source/" "$out/source/"
  git rev-parse HEAD > "$out/git-head.txt"
  git status --short --untracked-files=all -- . ':!.DS_Store' ':!**/.DS_Store' \
    > "$out/git-status.txt"
  "$doc_python" -VV > "$out/python-version.txt" 2>&1
  "$doc_python" -m pip freeze > "$out/requirements-resolved.txt"
  (
    cd "$out/source"
    find . -type f -print0 | xargs -0 "${sha256_cmd[@]}" | LC_ALL=C sort
  ) > "$out/source-sha256.txt"
  (
    cd "$out/source"
    find locale/es/LC_MESSAGES -name '*.po' -print0 |
      xargs -0 "${sha256_cmd[@]}" | LC_ALL=C sort
  ) > "$out/catalogs-sha256.txt"
  export TINTO_DOCS_BILINGUAL_PREVIEW=1
  for lang in en es; do
    rc=0
    "$doc_python" -m sphinx -b html -n -W --keep-going -D "language=$lang" \
      -d "$out/doctrees/$lang" -w "$out/warnings-$lang.log" \
      "$out/source" "$out/html/$lang" > "$out/build-$lang.log" 2>&1 || rc=$?
    printf '%s\n' "$rc" > "$out/build-exit-code-$lang.txt"
  done
  printf '%s\n' "$out"
  cat "$out"/build-exit-code-*.txt
)
```

Si los dos códigos son cero y los logs de advertencias están vacíos, use el
valor de `out` de la misma sesión para abrir la previsualización. El servidor
es común para los dos árboles.

```bash
"$doc_python" -m http.server 8765 --bind 127.0.0.1 --directory "$out/html"
```

Abra `http://127.0.0.1:8765/en/index.html`. Guarde las comprobaciones en
`$out/html-qa.log` y las capturas, si procede, en `$out/qa/`. Compruebe lo
siguiente antes de cerrar la revisión.

- Las rutas HTML de los dos árboles coinciden. Se esperan 40 documentos más
  `genindex.html` y `search.html` por idioma.
- La portada, Installation, Quickstart, Clusters, una estrategia, API, User
  Guide, Publications y búsqueda contienen prosa española en el árbol ES.
  Revise en esas páginas la vista móvil, modo oscuro, contraste, teclado,
  alt, MathJax, los SVG conceptuales y las tres pestañas sincronizadas.
- El selector está junto al control de tema, con una sola instancia visible y
  alcanzable por teclado tanto en escritorio como en móvil. Compruebe el foco
  visible, Tab, Enter/Espacio y Escape, el contraste en modo oscuro, el espacio
  disponible en móvil y la ausencia del selector en el menú lateral.
- English y Español llevan al mismo documento en ambos sentidos, incluida la
  búsqueda y el índice. El control cerrado muestra la bandera del idioma activo.
  Pruebe el cambio desde un enlace con fragmento y compruebe que se abre la
  página equivalente sin hash y en la misma pestaña.
- Si tiene a mano el HTML estricto anterior, úselo como referencia para la
  edición EN. Coteje los fragmentos
  `#citation` y `#references` de los 19 métodos, `#id1` en Clusters y
  `#id1` a `#id4` en integración. Compruebe los equivalentes en ES, los IDs
  de la API, los enlaces locales y la unicidad de IDs dentro de cada página.
- Compare la secuencia de bloques de código de las dos ediciones, incluidas las
  105 muestras Python, la terminal, los ejemplos de salida y BibTeX.
  Compruebe también las cifras, fórmulas, activos originales y los resultados
  del índice de búsqueda de cada idioma. Los ejemplos de producto y el
  linkcheck externo requieren sus propias autorizaciones y evidencias.

Después de guardar QA, cree el ZIP fuera del repositorio. Si hubo un fallo,
guarde igualmente los logs y códigos de salida e identifique la edición fallida
en el recibo.

```bash
(
  cd "$out" || exit 1
  zip -q -r "$out.zip" html ./*.log ./*.txt -x '*/.DS_Store'
  if test -d qa; then zip -q -r "$out.zip" qa -x '*/.DS_Store'; fi
)
"${sha256_cmd[@]}" "$out.zip" > "$out.zip.sha256"
```

## Actualización incremental

Después de un cambio autorizado a las fuentes inglesas, regenere los POT en un
directorio nuevo con el mismo intérprete documental. No use el HTML como origen
de catálogos.

```bash
catalog_run="$(mktemp -d "$handoff/DOC_I18N_GETTEXT_XXXXXXXX")"
mkdir "$catalog_run/source"
rsync -a --exclude .DS_Store --exclude __pycache__ --exclude '*.mo' \
  "$repo/docs/source/" "$catalog_run/source/"
rc=0
"$doc_python" -m sphinx -b gettext -n -W --keep-going -D language=en \
  -d "$catalog_run/doctrees" -w "$catalog_run/warnings.log" \
  "$catalog_run/source" "$catalog_run/pot" > "$catalog_run/gettext.log" 2>&1 || rc=$?
printf '%s\n' "$rc" > "$catalog_run/gettext-exit-code.txt"
```

Tras comprobar la extracción, combine cada POT con el PO correspondiente. Si
`sphinx-intl` ya está disponible en un entorno de mantenimiento, el comando
desde la raíz es `sphinx-intl update -p "$catalog_run/pot" -d docs/source/locale -l es`.
Es una herramienta de mantenimiento independiente de las dependencias de
compilación. Revise los mensajes nuevos o cambiados y retire los que hayan
desaparecido del POT. Coteje identificadores, contextos, plurales y referencias.
Revise los placeholders y los valores de la API antes de quitar `fuzzy` y
repita las dos compilaciones y el QA. [Internacionalización de Sphinx](https://www.sphinx-doc.org/en/master/usage/advanced/intl.html)

## Read the Docs

Tras validar y autorizar el despliegue, mantenga el proyecto inglés como
principal. Cree o seleccione el proyecto español con el mismo repositorio y
configuración, asígnele el idioma español y agréguelo en **Translations** del
proyecto principal. Active y verifique las versiones equivalentes en ambos
proyectos. Compruebe que las dos rutas canónicas
`https://tintolib.readthedocs.io/en/<version>/` y
`https://tintolib.readthedocs.io/es/<version>/` sirven las mismas rutas de páginas
para cada versión que apruebe.

El selector superior propio está desactivado por defecto en RTD. Después de
esa comprobación, configure en los dos proyectos
`TINTO_DOCS_RTD_BILINGUAL=1` y `TINTO_DOCS_RTD_BILINGUAL_VERSIONS` con los slugs
aprobados, separados por comas. La plantilla usa el slug real de
`READTHEDOCS_VERSION` y el idioma de `READTHEDOCS_LANGUAGE`, y exige que
`READTHEDOCS_CANONICAL_URL` coincida con el host padre y la base esperada
para esa compilación. Los enlaces son rutas del mismo origen y conservan la
versión y el documento. La configuración excluye las compilaciones de PR
y mantiene el selector nativo de RTD y su selección de versiones. Compruebe
el resultado en ambos idiomas, una versión fuera de la lista y una vista
previa de PR. [Traducciones en RTD](https://docs.readthedocs.com/platform/stable/localization.html) · [Variables del build](https://docs.readthedocs.com/platform/stable/reference/environment-variables.html)

Valide Python 3.12 y Sphinx 9.1.0 en Read the Docs, que instala los pins de
`docs/requirements.txt` para ese intérprete. Revise en RTD las compilaciones
EN y ES, sus logs y las rutas publicadas. El entorno local con Python 3.13
o posterior usa Sphinx 9.2.0.

## Inventario DOC-I18N-01

Los totales cuentan mensajes por dominio, incluidas las repeticiones entre
páginas. Los encabezados de metadatos de los PO quedan fuera de ese recuento.

| Dominio | Total | Traducidos | Idénticos | Pendientes o fuzzy |
|---|---:|---:|---:|---:|
| `api` | 133 | 81 | 52 | 0 |
| `bargraph` | 145 | 111 | 34 | 0 |
| `baseclasses` | 293 | 209 | 84 | 0 |
| `bie` | 147 | 111 | 36 | 0 |
| `changelog` | 47 | 42 | 5 | 0 |
| `clusters` | 296 | 195 | 101 | 0 |
| `clusters_agglomerative_knn` | 130 | 90 | 40 | 0 |
| `clusters_factor_analysis` | 129 | 89 | 40 | 0 |
| `clusters_gaussian_mixture` | 148 | 101 | 47 | 0 |
| `clusters_kde` | 138 | 94 | 44 | 0 |
| `clusters_kmeans` | 153 | 102 | 51 | 0 |
| `clusters_kmedoids` | 151 | 102 | 49 | 0 |
| `clusters_mixmethod` | 164 | 107 | 57 | 0 |
| `combination` | 137 | 106 | 31 | 0 |
| `contributing` | 5 | 5 | 0 | 0 |
| `custom_encoders` | 18 | 18 | 0 | 0 |
| `deepInsight` | 244 | 176 | 68 | 0 |
| `direct_encoding` | 23 | 18 | 5 | 0 |
| `distancematrix` | 128 | 99 | 29 | 0 |
| `featureWrap` | 130 | 101 | 29 | 0 |
| `fotomics` | 246 | 174 | 72 | 0 |
| `igtd` | 253 | 177 | 76 | 0 |
| `image_conversion` | 274 | 198 | 76 | 0 |
| `image_export` | 123 | 87 | 36 | 0 |
| `index` | 61 | 52 | 9 | 0 |
| `installation` | 143 | 93 | 50 | 0 |
| `instance_centric_encoding` | 41 | 33 | 8 | 0 |
| `learned_feature_layouts` | 71 | 56 | 15 | 0 |
| `migration_1_4_3` | 107 | 87 | 20 | 0 |
| `model_inspection` | 126 | 86 | 40 | 0 |
| `encoder_members` | 141 | 84 | 57 | 0 |
| `model_integration` | 58 | 52 | 6 | 0 |
| `publications` | 32 | 21 | 11 | 0 |
| `quickstart` | 37 | 32 | 5 | 0 |
| `raster_scaling` | 199 | 154 | 45 | 0 |
| `refined` | 176 | 117 | 59 | 0 |
| `resources` | 44 | 38 | 6 | 0 |
| `sphinx` | 2 | 2 | 0 | 0 |
| `supertml` | 202 | 152 | 50 | 0 |
| `tinto` | 240 | 165 | 75 | 0 |
| `user_guide` | 195 | 142 | 53 | 0 |
| **Total** | 5530 | 3959 | 1571 | 0 |
