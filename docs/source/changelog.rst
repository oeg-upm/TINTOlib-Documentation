Changelog
=========

1.4.2.post1 (2026-12-23)
------------------------

Editorial distribution of 1.4.2 with a revised PyPI description and package
metadata. The library code and dependencies are those of 1.4.2. This is the
recommended distribution. See :ref:`installation`.

1.4.2 (2026-12-23)
------------------

Changes that affect results or require action:

* :doc:`IGTD <igtd>` learns its intensity range on TRAIN and reuses it in every
  ``transform``. Encoded values for new data can differ from 1.4.1, and saved
  encoders without that range must be fitted again.
* Relocation in :doc:`DeepInsight <deepInsight>` and :doc:`Fotomics <fotomics>`
  now weights the move by feature relevance. The earlier cost used the feature
  index by mistake. New fits with pixel collisions can give a different layout.
* ``relocate`` takes ``None``, ``"lsa"`` or ``"greedy"``. Boolean values and
  ``algorithm_opt`` still work in DeepInsight and Fotomics with a
  ``FutureWarning``. See :ref:`relocation-migration`.
* ``format="both"`` rejects destinations that contain ``..`` or symbolic links.
  See :ref:`dual-export-destination`.

New options:

* All twelve encoders export PNG, NPY or both. See :ref:`native-image-export`.
* ``png_clip`` draws PNG files on a fixed scale in the five mapping encoders. See
  :ref:`png-clipping`.
* :doc:`TINTO <tinto>` accepts ``relocate``, and ``relocate_metric`` selects the
  displacement cost in the three encoders with relocation. See
  :ref:`feature-relocation`.
* ``clip_bars`` keeps the bars of :doc:`BarGraph <bargraph>` and
  :doc:`Combination <combination>` inside their area.
* Fitted encoders expose their state, coordinates and regions, and mapping
  encoders can project attributions onto features. See :doc:`model_inspection`.

Implementation changes:

* The greedy solver is now part of TINTOlib and needs only Numba. The
  ``greedy`` extra no longer installs ``asymmetric-greedy-search``.
* The IGTD optimizer shares one routine for both error functions and updates its
  row errors incrementally. Javier López contributed this adaptation.

1.4.1 (2026-12-06)
------------------

Seven encoders support :ref:`native-image-export` to PNG and NPY in the
same run. BIE and Clusters expose keyword-only export options. Five encoders
continue to export PNG natively. The release adds :ref:`image-conversion`,
explicit array loaders, and :ref:`raster-scaling`.

The default :doc:`Fotomics <fotomics>` preprocessor, ``LogScaler``,
now saturates finite logarithm arguments below 1 at 1. It retains the
fitted normalization and final clipping to [0, 1].

1.4.0 (2026-11-21)
------------------

Supervised :doc:`BIE <bie>` defaults to Pearson/greedy feature ordering.
Set ``correlated=False`` for classic BIE. Unsupervised BIE preserves input
feature order.

The `tagged TINTOlib changelog
<https://github.com/oeg-upm/TINTOlib/blob/v1.4.2/CHANGELOG.md>`_ records
the full release history and compatibility details.

The tagged repository also includes the
`numerical I/O guide <https://github.com/oeg-upm/TINTOlib/blob/v1.4.2/docs/image_io.md>`_
and a `synthetic export and conversion example
<https://github.com/oeg-upm/TINTOlib/blob/v1.4.2/examples/export_io_r2_example.py>`_.
