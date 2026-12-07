Changelog
=========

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
<https://github.com/oeg-upm/TINTOlib/blob/v1.4.1/CHANGELOG.md>`_ records
the full release history and compatibility details.

The tagged repository also includes the
`numerical I/O guide <https://github.com/oeg-upm/TINTOlib/blob/v1.4.1/docs/image_io.md>`_
and a `synthetic export and conversion example
<https://github.com/oeg-upm/TINTOlib/blob/v1.4.1/examples/export_io_r2_example.py>`_.
