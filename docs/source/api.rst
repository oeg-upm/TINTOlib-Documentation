API
===

Encoder classes
---------------

Import each encoder from the listed module. Its method page documents the
constructor. The shared :doc:`baseclasses` describe fit, export and
persistence. See the :doc:`user_guide` for the encoder lifecycle and
shared utilities in context.

.. list-table::
   :header-rows: 1

   * - Encoder
     - Module
   * - :py:class:`~TINTOlib.tinto.TINTO`
     - ``TINTOlib.tinto``
   * - :py:class:`~TINTOlib.igtd.IGTD`
     - ``TINTOlib.igtd``
   * - :py:class:`~TINTOlib.refined.REFINED`
     - ``TINTOlib.refined``
   * - :py:class:`~TINTOlib.deepInsight.DeepInsight`
     - ``TINTOlib.deepInsight``
   * - :py:class:`~TINTOlib.fotomics.Fotomics`
     - ``TINTOlib.fotomics``
   * - :py:class:`~TINTOlib.bie.BIE` (including cBIE)
     - ``TINTOlib.bie``
   * - :py:class:`~TINTOlib.clusters.Clusters`
     - ``TINTOlib.clusters`` · :doc:`Seven strategies <instance_centric_encoding>`
   * - :py:class:`~TINTOlib.barGraph.BarGraph`
     - ``TINTOlib.barGraph``
   * - :py:class:`~TINTOlib.distanceMatrix.DistanceMatrix`
     - ``TINTOlib.distanceMatrix``
   * - :py:class:`~TINTOlib.combination.Combination`
     - ``TINTOlib.combination``
   * - :py:class:`~TINTOlib.featureWrap.FeatureWrap`
     - ``TINTOlib.featureWrap``
   * - :py:class:`~TINTOlib.supertml.SuperTML`
     - ``TINTOlib.supertml``

Encoder Methods
---------------

The shared contracts are defined in :doc:`baseclasses` and inherited unless an override is listed below.

* :py:meth:`~TINTOlib.abstractImageMethod.AbstractImageMethod.fit` — Fit feature preprocessing and encoder state.
* :py:meth:`~TINTOlib.abstractImageMethod.AbstractImageMethod.transform` — Write encoded rasters using fitted state.
* :py:meth:`~TINTOlib.abstractImageMethod.AbstractImageMethod.fit_transform` — Fit and export in one call.
* :py:meth:`~TINTOlib.abstractImageMethod.AbstractImageMethod.saveHyperparameters` — Write configuration and available fitted state to a pickle.
* :py:meth:`~TINTOlib.abstractImageMethod.AbstractImageMethod.loadHyperparameters` — Restore a trusted pickle; Clusters overrides this method.

Encoder-specific methods
~~~~~~~~~~~~~~~~~~~~~~~~

* :py:meth:`Clusters.loadHyperparameters <TINTOlib.clusters.Clusters.loadHyperparameters>` — Restore and validate Clusters state (override).
* :py:meth:`Clusters.createImage <TINTOlib.clusters.Clusters.createImage>` — Rasterize transformed strategy values in the encoder export workflow.
* :py:meth:`SuperTML.check_overlap <TINTOlib.supertml.SuperTML.check_overlap>` — Check whether a text rectangle touches or intersects an existing rectangle.
* :py:meth:`SuperTML.calculate_feature_importances <TINTOlib.supertml.SuperTML.calculate_feature_importances>` — Calculate and store Random Forest feature importances for variable-font rendering.

Raster I/O
----------

The ``TINTOlib.utils.image_io`` module provides
:ref:`image-conversion` and :ref:`raster-scaling`.
See the `v1.4.1 tagged source
<https://github.com/oeg-upm/TINTOlib/tree/v1.4.1/TINTOlib>`_ for the
published implementation.

The canonical signatures and contracts are in :ref:`image-conversion`.

* .. raw:: html

     <span id="TINTOlib.utils.image_io.png_to_npy"></span>

  :py:func:`~TINTOlib.utils.image_io.png_to_npy` — Decode PNG pixels or reconstruct a scalar raster with explicit bounds.

* .. raw:: html

     <span id="TINTOlib.utils.image_io.npy_to_png"></span>

  :py:func:`~TINTOlib.utils.image_io.npy_to_png` — Write an 8-bit PNG with an explicit representation policy.

* .. raw:: html

     <span id="TINTOlib.utils.image_io.convert_images"></span>

  :py:func:`~TINTOlib.utils.image_io.convert_images` — Convert a directory between PNG and NPY and return a report dictionary.

* .. raw:: html

     <span id="TINTOlib.utils.image_io.save_raster"></span>

  :py:func:`~TINTOlib.utils.image_io.save_raster` — Save an explicit raster and return the output path.

* .. raw:: html

     <span id="TINTOlib.utils.image_io.load_image"></span>

  :py:func:`~TINTOlib.utils.image_io.load_image` — Load one raster with explicit layout and optional preprocessing.

* .. raw:: html

     <span id="TINTOlib.utils.image_io.load_images"></span>

  :py:func:`~TINTOlib.utils.image_io.load_images` — Load an ordered sequence of rasters as a stacked NumPy batch.

RasterScale
-----------

The canonical signatures and fixed-bounds workflow are in :ref:`raster-scaling`.

* .. raw:: html

     <span id="TINTOlib.utils.image_io.RasterScale"></span>

  :py:class:`~TINTOlib.utils.image_io.RasterScale` — Constructor. Create an unfitted scale for global scalar raster bounds.

* .. raw:: html

     <span id="TINTOlib.utils.image_io.RasterScale.bounds"></span>

  :py:attr:`~TINTOlib.utils.image_io.RasterScale.bounds` — Read-only property. Read the fitted scalar bounds without changing state.

* .. raw:: html

     <span id="TINTOlib.utils.image_io.RasterScale.fit"></span>

  :py:meth:`~TINTOlib.utils.image_io.RasterScale.fit` — Instance method. Learn global scalar bounds from caller-selected TRAIN arrays.

* .. raw:: html

     <span id="TINTOlib.utils.image_io.RasterScale.fit_files"></span>

  :py:meth:`~TINTOlib.utils.image_io.RasterScale.fit_files` — Instance method. Learn global scalar bounds from a stream of TRAIN files.

* .. raw:: html

     <span id="TINTOlib.utils.image_io.RasterScale.from_bounds"></span>

  :py:meth:`~TINTOlib.utils.image_io.RasterScale.from_bounds` — Class method. Construct a fitted scale with explicit scalar bounds.

* .. raw:: html

     <span id="TINTOlib.utils.image_io.RasterScale.transform"></span>

  :py:meth:`~TINTOlib.utils.image_io.RasterScale.transform` — Instance method. Apply the selected representation without refitting bounds.

* .. raw:: html

     <span id="TINTOlib.utils.image_io.RasterScale.inverse_transform"></span>

  :py:meth:`~TINTOlib.utils.image_io.RasterScale.inverse_transform` — Instance method. Reconstruct approximate original-scale scalar raster values.

* .. raw:: html

     <span id="TINTOlib.utils.image_io.RasterScale.to_dict"></span>

  :py:meth:`~TINTOlib.utils.image_io.RasterScale.to_dict` — Instance method. Export the fitted state as a JSON-compatible dictionary.

* .. raw:: html

     <span id="TINTOlib.utils.image_io.RasterScale.from_dict"></span>

  :py:meth:`~TINTOlib.utils.image_io.RasterScale.from_dict` — Class method. Construct a fitted scale from validated serialized state.

Base Classes
------------

* :py:class:`~TINTOlib.abstractImageMethod.AbstractImageMethod` — Shared encoder lifecycle and persistence.
* :py:class:`~TINTOlib.mappingMethod.MappingMethod` — Feature-to-pixel mapping and coordinate export.
* :py:class:`~TINTOlib.paramImageMethod.ParamImageMethod` — Parametric feature coordinates and pixel assignment.

.. toctree::
   :maxdepth: 1

   baseclasses
   clusters
