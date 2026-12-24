# Configuration file for the Sphinx documentation builder.
#
# For the full list of built-in configuration values, see the documentation:
# https://www.sphinx-doc.org/en/master/usage/configuration.html

import os
import re

# -- Project information -----------------------------------------------------
# https://www.sphinx-doc.org/en/master/usage/configuration.html#project-information

project = 'TINTOlib'
copyright = 'Manuel Castillo-Cara'
author = 'Manuel Castillo-Cara'

release = '1.4.2'
version = '1.4'

# English is canonical. Sphinx also accepts -D language=en or -D language=es.
language = os.environ.get('READTHEDOCS_LANGUAGE', 'en')
locale_dirs = ['locale/']
gettext_compact = False
figure_language_filename = '{root}.{language}{ext}'

# -- General configuration

# The reference uses Python-domain directives without importing TINTOlib.
extensions = ['sphinx_design']

# -- Options for HTML output

html_theme = 'furo'
html_title = f'TINTOlib {release}'
html_static_path = ['_static']
html_theme_options = {
    'light_logo': 'branding/tintolib.svg',
    'dark_logo': 'branding/tintolib.svg',
    'light_css_variables': {
        'color-brand-primary': '#770334',
        'color-brand-content': '#770334',
        'font-stack': 'system-ui, -apple-system, "Segoe UI", sans-serif',
        'font-stack--headings': '"Latin Modern Roman", "STIX Two Text", Georgia, serif',
        'font-stack--monospace': 'ui-monospace, SFMono-Regular, Consolas, monospace',
        'font-size--normal': '1rem',
        'sidebar-item-font-size': 'calc(0.875rem + 0.5pt)',
        'sidebar-search-input-font-size': 'calc(0.875rem + 0.5pt)',
        'toc-font-size': 'calc(0.875rem + 0.5pt)',
        'toc-font-size--mobile': 'calc(0.875rem + 0.5pt)',
        'code-font-size': 'calc(0.875rem + 0.5pt)',
        'api-font-size': 'calc(0.875rem + 0.5pt)',
        'sidebar-caption-font-size': 'calc(var(--font-size--small--2) + 0.5pt)',
        'toc-title-font-size': 'calc(var(--font-size--small--4) + 0.5pt)',
        'admonition-font-size': 'calc(0.8125rem + 0.5pt)',
        'admonition-title-font-size': 'calc(0.8125rem + 0.5pt)',
        'color-card-border': '#9b7c88',
        'color-table-border': '#b3a5ab',
    },
    'dark_css_variables': {
        'color-brand-primary': '#f5b5cd',
        'color-brand-content': '#f5b5cd',
        'color-card-border': '#8d707c',
        'color-table-border': '#70636a',
    },
}

templates_path = ['_templates']


def rtd_bilingual_version(environ):
    """Return a version only when both editions have been approved on RTD."""
    if environ.get('READTHEDOCS') != 'True' or environ.get('TINTO_DOCS_RTD_BILINGUAL') != '1':
        return ''
    if environ.get('READTHEDOCS_VERSION_TYPE') not in {'branch', 'tag'}:
        return ''

    locale = environ.get('READTHEDOCS_LANGUAGE')
    slug = environ.get('READTHEDOCS_VERSION', '')
    if locale not in {'en', 'es'} or not re.fullmatch(r'[A-Za-z0-9][A-Za-z0-9._-]*', slug):
        return ''
    approved_versions = {
        item.strip() for item in environ.get('TINTO_DOCS_RTD_BILINGUAL_VERSIONS', '').split(',')
    }
    canonical = f'https://tintolib.readthedocs.io/{locale}/{slug}/'
    if slug not in approved_versions or environ.get('READTHEDOCS_CANONICAL_URL') != canonical:
        return ''
    return slug


html_context = {
    'tinto_bilingual_preview': (
        os.environ.get('TINTO_DOCS_BILINGUAL_PREVIEW') == '1'
        and os.environ.get('READTHEDOCS') != 'True'
    ),
    'tinto_rtd_language': os.environ.get('READTHEDOCS_LANGUAGE', ''),
    'tinto_rtd_bilingual_version': rtd_bilingual_version(os.environ),
}
html_sidebars = {
    '**': [
        'sidebar/brand.html',
        'sidebar/search.html',
        'sidebar/scroll-start.html',
        'sidebar/project-links.html',
        'sidebar/navigation.html',
        'sidebar/ethical-ads.html',
        'sidebar/scroll-end.html',
        'sidebar/variant-selector.html',
    ],
}

# -- Options for EPUB output
epub_show_urls = 'footnote'


def validate_language(app, config):
    if config.language not in {'en', 'es'}:
        raise ValueError(f'TINTOlib documentation language must be en or es: {config.language!r}')


# Furo's templates have messages that are absent from Sphinx's Spanish catalog.
# Keep the theme's markup and let the Sphinx translator handle its own messages.
furo_es_messages = {
    'Back to top': 'Volver arriba',
    'Builds': 'Compilaciones',
    'Downloads': 'Descargas',
    'Edit this page': 'Editar esta página',
    'Home': 'Inicio',
    'Last updated on %(last_updated)s': 'Última actualización: %(last_updated)s',
    'Made with ': 'Hecho con ',
    'Next': 'Siguiente',
    'On Read the Docs': 'En Read the Docs',
    'On this page': 'En esta página',
    'Please activate JavaScript to enable the search functionality.':
        'Active JavaScript para usar la búsqueda.',
    'Previous': 'Anterior',
    'Project Home': 'Inicio del proyecto',
    'Skip to content': 'Saltar al contenido',
    'Versions': 'Versiones',
    'View this page': 'Ver esta página',
    '<a href="https://www.sphinx-doc.org/">Sphinx</a> and ':
        '<a href="https://www.sphinx-doc.org/">Sphinx</a> y ',
}


def localize_furo(app, pagename, templatename, context, doctree):
    if app.config.language == 'es':
        def gettext(message):
            return furo_es_messages.get(message, app.translator.gettext(message))

        context['gettext'] = gettext


def setup(app):
    app.connect('config-inited', validate_language)
    app.connect('html-page-context', localize_furo)
    app.add_css_file('custom.css')
    app.add_js_file('document-links.js', defer='defer')
    if html_context['tinto_bilingual_preview'] or html_context['tinto_rtd_bilingual_version']:
        app.add_js_file('language-selector.js', defer='defer')
