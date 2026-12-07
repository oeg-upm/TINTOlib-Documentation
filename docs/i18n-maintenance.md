# Compilación y mantenimiento del manual bilingüe

La fuente canónica está en `docs/source/*.rst`. Los catálogos editables están en
`docs/source/locale/es/LC_MESSAGES/`. Los mensajes idénticos llevan una nota
cuando contienen nombres propios, referencias, datos o literales que deben
conservarse. El selector local de la barra superior cambia de idioma en la misma
página, sin arrastrar el fragmento. Los enlaces a secciones se comprueban por
separado en cada edición.

## Compilación local y archivo de evidencias

Ejecute este bloque en Terminal desde el repositorio. Usa el entorno documental
de R2 y una copia de las fuentes en el directorio de evidencias, de modo que
también los `.mo` que genere Sphinx queden fuera del repositorio. El directorio
padre de las dos ediciones será `html/`.

```bash
repo="$PWD"
handoff="$(cd ../_handoff/TINTOlib-Documentation && pwd)"
doc_python="${TINTO_DOCS_PYTHON:-$handoff/.venv-furo-01b-r2-20261207_142856/bin/python}"
out="$handoff/DOC_I18N_01_HTML_$(date +%Y%m%d_%H%M%S)"
test -x "$doc_python" && test -f "$repo/docs/source/conf.py" && mkdir "$out" &&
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
    find . -type f -print0 | xargs -0 shasum -a 256 | LC_ALL=C sort
  ) > "$out/source-sha256.txt"
  (
    cd "$out/source"
    find locale/es/LC_MESSAGES -name '*.po' -print0 |
      xargs -0 shasum -a 256 | LC_ALL=C sort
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

- Las rutas HTML de los dos árboles coinciden. Se esperan 36 documentos más
  `genindex.html` y `search.html` por idioma.
- La portada, Installation, Quickstart, Clusters, una estrategia, API, User
  Guide, Publications y búsqueda contienen prosa española en el árbol ES.
  Revise en esas páginas la vista móvil, modo oscuro, contraste, teclado,
  alt, MathJax, el SVG conceptual y las tres pestañas sincronizadas.
- El selector está junto al control de tema, con una sola instancia visible y
  alcanzable por teclado tanto en escritorio como en móvil. Compruebe el foco
  visible, Tab, Enter/Espacio y Escape, el contraste en modo oscuro, el espacio
  disponible en móvil y la ausencia del selector en el menú lateral.
- English y Español llevan al mismo documento en ambos sentidos, incluida la
  búsqueda y el índice. El control cerrado muestra la bandera del idioma activo.
  Pruebe el cambio desde un enlace con fragmento y compruebe que se abre la
  página equivalente sin hash y en la misma pestaña.
- Compare la edición EN con el HTML estricto R2. Coteje los fragmentos
  `#citation` y `#references` de los 19 métodos, `#id1` en Clusters y
  `#id1` a `#id4` en integración. Compruebe los equivalentes en ES, los IDs
  de la API, los enlaces locales y la unicidad de IDs dentro de cada página.
- Compare la secuencia de bloques de código de las dos ediciones, incluidas las
  78 muestras Python, la terminal, los ejemplos de salida y BibTeX.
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
shasum -a 256 "$out.zip" > "$out.zip.sha256"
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

Para comprobar la paridad del entorno, repita la compilación local con
`TINTO_DOCS_PYTHON` apuntando a un entorno preparado con Python 3.12 y las
dependencias de `docs/requirements.txt`. Compare `python-version.txt` y
`requirements-resolved.txt` con los registros de RTD. El pin de Sphinx para
Python 3.12 es 9.1.0; la ejecución local de R2 usó Sphinx 9.2.0 y Python 3.15.2.
Revise los dos HTML y logs antes de dar por válida la equivalencia.

## Inventario DOC-I18N-01

Los totales cuentan mensajes por dominio, incluidas las repeticiones entre
páginas. Los encabezados de metadatos de los PO quedan fuera de ese recuento.

| Dominio | Total | Traducidos | Idénticos | Pendientes o fuzzy |
|---|---:|---:|---:|---:|
| `api` | 65 | 41 | 24 | 0 |
| `bargraph` | 65 | 50 | 15 | 0 |
| `baseclasses` | 121 | 82 | 39 | 0 |
| `bie` | 78 | 58 | 20 | 0 |
| `changelog` | 8 | 6 | 2 | 0 |
| `clusters` | 189 | 119 | 70 | 0 |
| `clusters_agglomerative_knn` | 72 | 50 | 22 | 0 |
| `clusters_factor_analysis` | 72 | 51 | 21 | 0 |
| `clusters_gaussian_mixture` | 84 | 56 | 28 | 0 |
| `clusters_kde` | 76 | 50 | 26 | 0 |
| `clusters_kmeans` | 89 | 57 | 32 | 0 |
| `clusters_kmedoids` | 85 | 55 | 30 | 0 |
| `clusters_mixmethod` | 100 | 61 | 39 | 0 |
| `combination` | 58 | 46 | 12 | 0 |
| `contributing` | 5 | 5 | 0 | 0 |
| `deepInsight` | 99 | 67 | 32 | 0 |
| `direct_encoding` | 22 | 17 | 5 | 0 |
| `distancematrix` | 58 | 46 | 12 | 0 |
| `featureWrap` | 67 | 51 | 16 | 0 |
| `fotomics` | 104 | 66 | 38 | 0 |
| `igtd` | 109 | 71 | 38 | 0 |
| `image_conversion` | 228 | 163 | 65 | 0 |
| `image_export` | 75 | 45 | 30 | 0 |
| `index` | 45 | 39 | 6 | 0 |
| `installation` | 138 | 82 | 56 | 0 |
| `instance_centric_encoding` | 33 | 26 | 7 | 0 |
| `learned_feature_layouts` | 27 | 19 | 8 | 0 |
| `model_integration` | 24 | 24 | 0 | 0 |
| `publications` | 32 | 21 | 11 | 0 |
| `quickstart` | 32 | 27 | 5 | 0 |
| `raster_scaling` | 183 | 138 | 45 | 0 |
| `refined` | 81 | 59 | 22 | 0 |
| `resources` | 23 | 17 | 6 | 0 |
| `sphinx` | 2 | 2 | 0 | 0 |
| `supertml` | 107 | 79 | 28 | 0 |
| `tinto` | 105 | 64 | 41 | 0 |
| `user_guide` | 128 | 87 | 41 | 0 |
| **Total** | 2889 | 1997 | 892 | 0 |
