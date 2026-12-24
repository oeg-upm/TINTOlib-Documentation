API
===

Choose what you want to do. Each name links to its signature and details.

.. list-table::
   :header-rows: 1
   :class: api-purpose

   * - Purpose
     - Use
     - Available in
   * - :ref:`Fit, export and save <encoder-lifecycle-index>`
     - :py:meth:`fit() <TINTOlib.abstractImageMethod.AbstractImageMethod.fit>`, :py:meth:`transform() <TINTOlib.abstractImageMethod.AbstractImageMethod.transform>`, :py:meth:`fit_transform() <TINTOlib.abstractImageMethod.AbstractImageMethod.fit_transform>`, :py:meth:`saveHyperparameters() <TINTOlib.abstractImageMethod.AbstractImageMethod.saveHyperparameters>`, :py:meth:`loadHyperparameters() <TINTOlib.abstractImageMethod.AbstractImageMethod.loadHyperparameters>`
     - All twelve encoders
   * - :ref:`Read what an encoder learned <encoder-state-index>`
     - :py:attr:`~TINTOlib.abstractImageMethod.AbstractImageMethod.fitted_state_`, :py:attr:`~TINTOlib.abstractImageMethod.AbstractImageMethod.intensity_bounds_`
     - All twelve encoders
   * - :ref:`Find a feature or a pixel <encoder-geometry-index>`
     - :py:attr:`~TINTOlib.mappingMethod.MappingMethod.coordinates_`, :py:attr:`~TINTOlib.mappingMethod.MappingMethod.feature_names_`, :py:attr:`~TINTOlib.mappingMethod.MappingMethod.layout_statistics_`, :py:meth:`get_feature_coordinates() <TINTOlib.mappingMethod.MappingMethod.get_feature_coordinates>`, :py:meth:`get_pixel_features() <TINTOlib.mappingMethod.MappingMethod.get_pixel_features>`
     - TINTO, IGTD, REFINED, DeepInsight and Fotomics
   * - :ref:`Inspect areas, relevance and entities <encoder-relevance-index>`
     - :ref:`get_feature_regions() <encoder-queries-index>`, :py:attr:`~TINTOlib.mappingMethod.MappingMethod.spatial_metadata_`, :py:attr:`~TINTOlib.paramImageMethod.ParamImageMethod.feature_relevance_`, :py:attr:`~TINTOlib.clusters.Clusters.entity_coordinates_`, :py:meth:`get_entity_coordinates() <TINTOlib.clusters.Clusters.get_entity_coordinates>`
     - It depends on the encoder. See :ref:`encoder-compatibility`.
   * - :ref:`Relate a raster to its features <inspect-raster-mapping>`
     - :py:meth:`get_image_mapping() <TINTOlib.mappingMethod.MappingMethod.get_image_mapping>`
     - TINTO, IGTD, REFINED, DeepInsight and Fotomics
   * - :ref:`Project an attribution map <inspect-attribution>`
     - :py:meth:`project_attributions() <TINTOlib.mappingMethod.MappingMethod.project_attributions>`
     - The same five encoders. TINTO requires PCA, ``submatrix=True`` and no blur.
   * - :ref:`Load, save and convert images <api-raster-io>`
     - :py:func:`load_image() <TINTOlib.utils.image_io.load_image>`, :py:func:`load_images() <TINTOlib.utils.image_io.load_images>`, :py:func:`save_raster() <TINTOlib.utils.image_io.save_raster>`, :py:func:`png_to_npy() <TINTOlib.utils.image_io.png_to_npy>`, :py:func:`npy_to_png() <TINTOlib.utils.image_io.npy_to_png>`, :py:func:`convert_images() <TINTOlib.utils.image_io.convert_images>`
     - Functions of ``TINTOlib.utils.image_io``
   * - :ref:`Scale images with fixed bounds <api-raster-scale>`
     - :py:class:`~TINTOlib.utils.image_io.RasterScale`
     - Class of ``TINTOlib.utils.image_io``

:doc:`encoder_members` lists all the members of the encoders and compares them.
:doc:`model_inspection` explains the inspection members with examples.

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
     - Members
   * - :py:class:`~TINTOlib.tinto.TINTO`
     - ``TINTOlib.tinto``
     - :ref:`TINTO members <tinto-members>`
   * - :py:class:`~TINTOlib.igtd.IGTD`
     - ``TINTOlib.igtd``
     - :ref:`IGTD members <igtd-members>`
   * - :py:class:`~TINTOlib.refined.REFINED`
     - ``TINTOlib.refined``
     - :ref:`REFINED members <refined-members>`
   * - :py:class:`~TINTOlib.deepInsight.DeepInsight`
     - ``TINTOlib.deepInsight``
     - :ref:`DeepInsight members <deepinsight-members>`
   * - :py:class:`~TINTOlib.fotomics.Fotomics`
     - ``TINTOlib.fotomics``
     - :ref:`Fotomics members <fotomics-members>`
   * - :py:class:`~TINTOlib.bie.BIE` (including cBIE)
     - ``TINTOlib.bie``
     - :ref:`BIE members <bie-members>`
   * - :py:class:`~TINTOlib.clusters.Clusters`
     - ``TINTOlib.clusters`` · :doc:`Seven strategies <instance_centric_encoding>`
     - :ref:`Clusters members <clusters-members>`
   * - :py:class:`~TINTOlib.barGraph.BarGraph`
     - ``TINTOlib.barGraph``
     - :ref:`BarGraph members <bargraph-members>`
   * - :py:class:`~TINTOlib.distanceMatrix.DistanceMatrix`
     - ``TINTOlib.distanceMatrix``
     - :ref:`DistanceMatrix members <distancematrix-members>`
   * - :py:class:`~TINTOlib.combination.Combination`
     - ``TINTOlib.combination``
     - :ref:`Combination members <combination-members>`
   * - :py:class:`~TINTOlib.featureWrap.FeatureWrap`
     - ``TINTOlib.featureWrap``
     - :ref:`FeatureWrap members <featurewrap-members>`
   * - :py:class:`~TINTOlib.supertml.SuperTML`
     - ``TINTOlib.supertml``
     - :ref:`SuperTML members <supertml-members>`

Encoder Methods
---------------

:doc:`baseclasses` defines the methods that every encoder shares.
:ref:`encoder-methods-index` lists them with the queries of each encoder.

.. _encoder-specific-methods:

Clusters and SuperTML also have :ref:`helper methods <encoder-helpers-index>`.

In all twelve encoders, ``transform`` requires the feature columns of ``fit``,
with the same names and order. ``image_size`` sets the canvas of eight of them;
see :ref:`choose-image-size`. ``TINTOlib.__version__`` returns the installed
version. To write your own encoder, see :doc:`custom_encoders`.

Fitted state and inspection
---------------------------

.. _all-encoders:
.. _mapping-encoders:
.. _direct-encoders-and-clusters:

:doc:`model_inspection` explains these members with examples. All of them are
read-only and require a fitted encoder. :ref:`encoder-compatibility` shows which
encoders have each one.

.. _api-raster-io:

Raster I/O
----------

The ``TINTOlib.utils.image_io`` module provides
:ref:`image-conversion` and :ref:`raster-scaling`.
See the `v1.4.3 tagged source
<https://github.com/oeg-upm/TINTOlib/tree/v1.4.3/TINTOlib>`_ for the
published implementation.

The canonical signatures and contracts are in :ref:`image-conversion`.

.. list-table::
   :header-rows: 1

   * - Function
     - Returns
     - Effect
   * - .. raw:: html

          <span id="TINTOlib.utils.image_io.png_to_npy"></span>

       :py:func:`png_to_npy() <TINTOlib.utils.image_io.png_to_npy>`
     - ``pathlib.Path``
     - Writes an NPY with the pixels of a PNG, or with the original scale if you give its bounds.
   * - .. raw:: html

          <span id="TINTOlib.utils.image_io.npy_to_png"></span>

       :py:func:`npy_to_png() <TINTOlib.utils.image_io.npy_to_png>`
     - ``pathlib.Path``
     - Writes an 8-bit PNG with the conversion you choose.
   * - .. raw:: html

          <span id="TINTOlib.utils.image_io.convert_images"></span>

       :py:func:`convert_images() <TINTOlib.utils.image_io.convert_images>`
     - ``dict``
     - Converts a directory between PNG and NPY, writes the files and returns a report.
   * - .. raw:: html

          <span id="TINTOlib.utils.image_io.save_raster"></span>

       :py:func:`save_raster() <TINTOlib.utils.image_io.save_raster>`
     - ``pathlib.Path``
     - Writes an array to PNG or NPY.
   * - .. raw:: html

          <span id="TINTOlib.utils.image_io.load_image"></span>

       :py:func:`load_image() <TINTOlib.utils.image_io.load_image>`
     - ``numpy.ndarray``
     - Reads one raster. Writes nothing.
   * - .. raw:: html

          <span id="TINTOlib.utils.image_io.load_images"></span>

       :py:func:`load_images() <TINTOlib.utils.image_io.load_images>`
     - ``numpy.ndarray``
     - Reads several rasters in order and stacks them. Writes nothing.

Examples: :ref:`single files <io-conversion-example>`, :ref:`directories <io-batch-example>`
and :ref:`loading <io-loading-example>`.

.. _api-raster-scale:

RasterScale
-----------

The canonical signatures and fixed-bounds workflow are in :ref:`raster-scaling`.

.. list-table::
   :header-rows: 1

   * - Member
     - Kind
     - Returns
     - Effect
   * - .. raw:: html

          <span id="TINTOlib.utils.image_io.RasterScale"></span>

       :py:class:`RasterScale() <TINTOlib.utils.image_io.RasterScale>`
     - Constructor
     - ``RasterScale``
     - Creates a scale without bounds.
   * - .. raw:: html

          <span id="TINTOlib.utils.image_io.RasterScale.bounds"></span>

       :py:attr:`bounds <TINTOlib.utils.image_io.RasterScale.bounds>`
     - Read-only property
     - ``tuple``
     - Reads the two bounds. Changes nothing.
   * - .. raw:: html

          <span id="TINTOlib.utils.image_io.RasterScale.fit"></span>

       :py:meth:`fit() <TINTOlib.utils.image_io.RasterScale.fit>`
     - Instance method
     - The same instance
     - Learns the bounds from TRAIN arrays and updates the scale.
   * - .. raw:: html

          <span id="TINTOlib.utils.image_io.RasterScale.fit_files"></span>

       :py:meth:`fit_files() <TINTOlib.utils.image_io.RasterScale.fit_files>`
     - Instance method
     - The same instance
     - Learns the bounds from TRAIN files and updates the scale.
   * - .. raw:: html

          <span id="TINTOlib.utils.image_io.RasterScale.from_bounds"></span>

       :py:meth:`from_bounds() <TINTOlib.utils.image_io.RasterScale.from_bounds>`
     - Class method
     - New ``RasterScale``
     - Creates a scale with the bounds you give.
   * - .. raw:: html

          <span id="TINTOlib.utils.image_io.RasterScale.transform"></span>

       :py:meth:`transform() <TINTOlib.utils.image_io.RasterScale.transform>`
     - Instance method
     - ``numpy.ndarray``, or a pair with diagnostics
     - Applies the bounds to a new array. Does not learn them again.
   * - .. raw:: html

          <span id="TINTOlib.utils.image_io.RasterScale.inverse_transform"></span>

       :py:meth:`inverse_transform() <TINTOlib.utils.image_io.RasterScale.inverse_transform>`
     - Instance method
     - ``numpy.ndarray``
     - Recovers the original scale approximately, in a new array.
   * - .. raw:: html

          <span id="TINTOlib.utils.image_io.RasterScale.to_dict"></span>

       :py:meth:`to_dict() <TINTOlib.utils.image_io.RasterScale.to_dict>`
     - Instance method
     - ``dict``
     - Exports the state in a JSON-compatible form. Writes no files.
   * - .. raw:: html

          <span id="TINTOlib.utils.image_io.RasterScale.from_dict"></span>

       :py:meth:`from_dict() <TINTOlib.utils.image_io.RasterScale.from_dict>`
     - Class method
     - New ``RasterScale``
     - Restores a scale from that dictionary.

Example: :ref:`fit on TRAIN and scale a holdout <scale-worked-example>`.

Base Classes
------------

* :py:class:`~TINTOlib.abstractImageMethod.AbstractImageMethod` — Shared encoder lifecycle and persistence.
* :py:class:`~TINTOlib.mappingMethod.MappingMethod` — Feature-to-pixel mapping and coordinate export.
* :py:class:`~TINTOlib.paramImageMethod.ParamImageMethod` — Parametric feature coordinates and pixel assignment.
