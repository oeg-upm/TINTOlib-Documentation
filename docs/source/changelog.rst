Changelog
=========

1.4.3 (2026-12-24)
------------------

:doc:`migration_1_4_3` says what changes if you change nothing and how to
reproduce 1.4.2.

Changes that affect results or require action:

* :doc:`TINTO <tinto>`, :doc:`DeepInsight <deepInsight>` and
  :doc:`Fotomics <fotomics>` relocate features by default when the
  configuration and the data allow it. ``relocate=None`` reproduces the
  original method.
* :doc:`IGTD <igtd>` uses the smallest square that holds the features instead of
  a 6 by 6 canvas. ``image_size=(6, 6)`` reproduces the earlier canvas.
* ``train_m`` of :doc:`TINTO <tinto>` now defaults to ``False``, so each image
  depends only on its own sample.
* ``transform`` requires the feature columns of ``fit``, with the same names and
  order, in all twelve encoders.
* :doc:`FeatureWrap <featureWrap>` learns its encoding on TRAIN only. Saved
  models must be fitted again.
* NPY and CSV files of ``format="npy"``, and all files of ``format="both"``, get
  your usual permissions instead of ``0600`` where earlier versions used it.
  Use ``umask 077`` for owner-only files.
* ``format="npy"`` rejects paths with symbolic links in TINTO, IGTD, REFINED,
  DeepInsight, Fotomics, BIE and Clusters, no longer replaces a read-only NPY,
  and no longer flushes the files to disk.
* :doc:`SuperTML <supertml>` orders the TRAIN rows of the variable-font mode
  with ``random_seed``, and its equal-font mode rejects an image that is too
  small for its cells.
* Integer parameters of BarGraph, DistanceMatrix, Combination and SuperTML are
  validated strictly.
* ``load_images`` applies the element limit to each image and limits the batch
  to 2 GiB. See :ref:`io-load-images`.

Deprecated parameters:

* ``pixels``, ``scale``, ``image_dim`` and ``size`` are replaced by
  ``image_size``, and ``train_m`` will be removed. They still work and emit a
  ``FutureWarning``. See :ref:`deprecated-parameters-1-4-3`.

New options:

* ``image_size`` sets the canvas of TINTO, IGTD, REFINED, DeepInsight,
  Fotomics, Clusters, SuperTML and FeatureWrap, also a rectangular one. See
  :ref:`choose-image-size`.
* ``max_batch_bytes`` in ``load_images``.
* ``TINTOlib.__version__`` returns the installed version.
* :doc:`custom_encoders` explains how to write an encoder.

Implementation changes:

* Each REFINED fit uses its own temporary directory, so concurrent fits no
  longer interfere.
* ``format="both"`` works on file systems without hard links and removes the
  empty parent folders that it created when an export fails.
* A Clusters state without ``format`` loads with ``"png"``.
* IGTD raises ``ValueError`` for an unknown ``fea_dist_method``, and TINTO no
  longer fails with ``submatrix=False`` and ``train_m=False`` or
  ``verbose=True``.

1.4.2.post1 (2026-12-23)
------------------------

Editorial distribution of 1.4.2 with a revised PyPI description and package
metadata. The library code and dependencies are those of 1.4.2.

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
<https://github.com/oeg-upm/TINTOlib/blob/v1.4.3/CHANGELOG.md>`_ records
the full release history and compatibility details.

The tagged repository also includes the
`numerical I/O guide <https://github.com/oeg-upm/TINTOlib/blob/v1.4.3/docs/image_io.md>`_
and a `synthetic export and conversion example
<https://github.com/oeg-upm/TINTOlib/blob/v1.4.3/examples/export_io_r2_example.py>`_.
