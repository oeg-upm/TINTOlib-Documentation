.. _encoder-members:

Encoder Properties and Methods
==============================

.. meta::
   :description: Properties and methods of the twelve TINTOlib encoders, what each one returns and which encoders support it.

This page lists the documented properties and methods of the twelve encoders.
Read a property without parentheses, as in ``encoder.fitted_state_``, and call a
method with them, as in ``encoder.get_feature_regions()``. Properties are
read-only and need a fitted encoder. Every name links to its full description.

* :ref:`encoder-compatibility`
* :ref:`encoder-properties-index`
* :ref:`encoder-methods-index`

.. _encoder-compatibility:

Compatibility by encoder
------------------------

All twelve encoders have ``fit``, ``transform``, ``fit_transform``,
``saveHyperparameters`` and ``loadHyperparameters``. The tables cover the other
members. The status means:

.. container:: api-legend

   * ✓ **Available**. The encoder has the member and it returns a result after ``fit``.
   * ◐ **Conditional**. The encoder has the member, but the result depends on the configuration. It can return ``None`` or raise ``NotImplementedError``. See :ref:`encoder-compatibility-notes`.
   * — **Not applicable**. The property exists and is always ``None`` after ``fit``.
   * ✕ **Not implemented**. The encoder does not have the member. Using it raises ``AttributeError``.

State and geometry
~~~~~~~~~~~~~~~~~~

.. list-table::
   :header-rows: 1
   :stub-columns: 1
   :class: api-compat

   * - Encoder
     - :py:attr:`~TINTOlib.abstractImageMethod.AbstractImageMethod.fitted_state_`
     - :py:attr:`~TINTOlib.abstractImageMethod.AbstractImageMethod.intensity_bounds_`
     - :py:attr:`~TINTOlib.mappingMethod.MappingMethod.coordinates_`

       :py:attr:`~TINTOlib.mappingMethod.MappingMethod.feature_names_`

       :py:attr:`~TINTOlib.mappingMethod.MappingMethod.layout_statistics_`
     - :py:attr:`~TINTOlib.mappingMethod.MappingMethod.spatial_metadata_`
     - :ref:`get_feature_regions() <encoder-queries-index>`
   * - :ref:`TINTO <tinto-members>`
     - :abbr:`✓ (Available)`
     - :abbr:`— (Not applicable)`
     - :abbr:`✓ (Available)`
     - :abbr:`✓ (Available)`
     - :abbr:`✕ (Not implemented)`
   * - :ref:`IGTD <igtd-members>`
     - :abbr:`✓ (Available)`
     - :abbr:`✓ (Available)`
     - :abbr:`✓ (Available)`
     - :abbr:`✓ (Available)`
     - :abbr:`✕ (Not implemented)`
   * - :ref:`REFINED <refined-members>`
     - :abbr:`✓ (Available)`
     - :abbr:`— (Not applicable)`
     - :abbr:`✓ (Available)`
     - :abbr:`✓ (Available)`
     - :abbr:`✕ (Not implemented)`
   * - :ref:`DeepInsight <deepinsight-members>`
     - :abbr:`✓ (Available)`
     - :abbr:`— (Not applicable)`
     - :abbr:`✓ (Available)`
     - :abbr:`✓ (Available)`
     - :abbr:`✕ (Not implemented)`
   * - :ref:`Fotomics <fotomics-members>`
     - :abbr:`✓ (Available)`
     - :abbr:`— (Not applicable)`
     - :abbr:`✓ (Available)`
     - :abbr:`✓ (Available)`
     - :abbr:`✕ (Not implemented)`
   * - :ref:`BIE and cBIE <bie-members>`
     - :abbr:`✓ (Available)`
     - :abbr:`— (Not applicable)`
     - :abbr:`✕ (Not implemented)`
     - :abbr:`✓ (Available)`
     - :abbr:`✓ (Available)`
   * - :ref:`Clusters <clusters-members>`
     - :abbr:`✓ (Available)`
     - :abbr:`◐ (Conditional)`
     - :abbr:`✕ (Not implemented)`
     - :abbr:`✓ (Available)`
     - :abbr:`✕ (Not implemented)`
   * - :ref:`BarGraph <bargraph-members>`
     - :abbr:`✓ (Available)`
     - :abbr:`— (Not applicable)`
     - :abbr:`✕ (Not implemented)`
     - :abbr:`✓ (Available)`
     - :abbr:`✓ (Available)`
   * - :ref:`DistanceMatrix <distancematrix-members>`
     - :abbr:`✓ (Available)`
     - :abbr:`— (Not applicable)`
     - :abbr:`✕ (Not implemented)`
     - :abbr:`✓ (Available)`
     - :abbr:`✓ (Available)`
   * - :ref:`Combination <combination-members>`
     - :abbr:`✓ (Available)`
     - :abbr:`— (Not applicable)`
     - :abbr:`✕ (Not implemented)`
     - :abbr:`✓ (Available)`
     - :abbr:`✓ (Available)`
   * - :ref:`FeatureWrap <featurewrap-members>`
     - :abbr:`✓ (Available)`
     - :abbr:`— (Not applicable)`
     - :abbr:`✕ (Not implemented)`
     - :abbr:`✕ (Not implemented)`
     - :abbr:`✕ (Not implemented)`
   * - :ref:`SuperTML <supertml-members>`
     - :abbr:`✓ (Available)`
     - :abbr:`— (Not applicable)`
     - :abbr:`✕ (Not implemented)`
     - :abbr:`◐ (Conditional)`
     - :abbr:`◐ (Conditional)`

Queries, raster values and attribution
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

.. list-table::
   :header-rows: 1
   :stub-columns: 1
   :class: api-compat

   * - Encoder
     - :py:meth:`get_feature_coordinates() <TINTOlib.mappingMethod.MappingMethod.get_feature_coordinates>`

       :py:meth:`get_pixel_features() <TINTOlib.mappingMethod.MappingMethod.get_pixel_features>`
     - :py:attr:`~TINTOlib.clusters.Clusters.entity_coordinates_`

       :py:meth:`get_entity_coordinates() <TINTOlib.clusters.Clusters.get_entity_coordinates>`
     - :py:attr:`~TINTOlib.paramImageMethod.ParamImageMethod.feature_relevance_`
     - :py:meth:`get_image_mapping() <TINTOlib.mappingMethod.MappingMethod.get_image_mapping>`
     - :py:meth:`project_attributions() <TINTOlib.mappingMethod.MappingMethod.project_attributions>`
   * - :ref:`TINTO <tinto-members>`
     - :abbr:`✓ (Available)`
     - :abbr:`✕ (Not implemented)`
     - :abbr:`✕ (Not implemented)`
     - :abbr:`✓ (Available)`
     - :abbr:`◐ (Conditional)`
   * - :ref:`IGTD <igtd-members>`
     - :abbr:`✓ (Available)`
     - :abbr:`✕ (Not implemented)`
     - :abbr:`✕ (Not implemented)`
     - :abbr:`✓ (Available)`
     - :abbr:`✓ (Available)`
   * - :ref:`REFINED <refined-members>`
     - :abbr:`✓ (Available)`
     - :abbr:`✕ (Not implemented)`
     - :abbr:`✕ (Not implemented)`
     - :abbr:`✓ (Available)`
     - :abbr:`✓ (Available)`
   * - :ref:`DeepInsight <deepinsight-members>`
     - :abbr:`✓ (Available)`
     - :abbr:`✕ (Not implemented)`
     - :abbr:`◐ (Conditional)`
     - :abbr:`✓ (Available)`
     - :abbr:`✓ (Available)`
   * - :ref:`Fotomics <fotomics-members>`
     - :abbr:`✓ (Available)`
     - :abbr:`✕ (Not implemented)`
     - :abbr:`◐ (Conditional)`
     - :abbr:`✓ (Available)`
     - :abbr:`✓ (Available)`
   * - :ref:`BIE and cBIE <bie-members>`
     - :abbr:`✕ (Not implemented)`
     - :abbr:`✕ (Not implemented)`
     - :abbr:`✕ (Not implemented)`
     - :abbr:`✕ (Not implemented)`
     - :abbr:`✕ (Not implemented)`
   * - :ref:`Clusters <clusters-members>`
     - :abbr:`✕ (Not implemented)`
     - :abbr:`✓ (Available)`
     - :abbr:`✕ (Not implemented)`
     - :abbr:`✕ (Not implemented)`
     - :abbr:`✕ (Not implemented)`
   * - :ref:`BarGraph <bargraph-members>`
     - :abbr:`✕ (Not implemented)`
     - :abbr:`✕ (Not implemented)`
     - :abbr:`✕ (Not implemented)`
     - :abbr:`✕ (Not implemented)`
     - :abbr:`✕ (Not implemented)`
   * - :ref:`DistanceMatrix <distancematrix-members>`
     - :abbr:`✕ (Not implemented)`
     - :abbr:`✕ (Not implemented)`
     - :abbr:`✕ (Not implemented)`
     - :abbr:`✕ (Not implemented)`
     - :abbr:`✕ (Not implemented)`
   * - :ref:`Combination <combination-members>`
     - :abbr:`✕ (Not implemented)`
     - :abbr:`✕ (Not implemented)`
     - :abbr:`✕ (Not implemented)`
     - :abbr:`✕ (Not implemented)`
     - :abbr:`✕ (Not implemented)`
   * - :ref:`FeatureWrap <featurewrap-members>`
     - :abbr:`✕ (Not implemented)`
     - :abbr:`✕ (Not implemented)`
     - :abbr:`✕ (Not implemented)`
     - :abbr:`✕ (Not implemented)`
     - :abbr:`✕ (Not implemented)`
   * - :ref:`SuperTML <supertml-members>`
     - :abbr:`✕ (Not implemented)`
     - :abbr:`✕ (Not implemented)`
     - :abbr:`✕ (Not implemented)`
     - :abbr:`✕ (Not implemented)`
     - :abbr:`✕ (Not implemented)`

.. _encoder-compatibility-notes:

Notes on the tables
~~~~~~~~~~~~~~~~~~~

* **TINTO.** ``project_attributions`` requires PCA, ``submatrix=True`` and no blur.
  With other settings it raises ``NotImplementedError``. The position queries
  also work with blur.
* **DeepInsight and Fotomics.** ``feature_relevance_`` is ``None`` unless the
  encoder applied relocation or uses ``group_method="rev"``. Relocation is applied
  by default when it is admissible. It is a weight of the encoder
  and not the importance of a feature for a predictive model.
* **BIE and cBIE.** Classic BIE draws the features in input order. Supervised
  cBIE draws them in the order learned during ``fit``. If cBIE receives duplicate
  column names, ``get_feature_regions()`` and ``spatial_metadata_`` raise
  ``RuntimeError``.
* **Clusters.** ``intensity_bounds_`` is ``None`` when no active channel has
  learned bounds, as with an RBF bandwidth of zero. A cell represents a learned
  entity. Only KDE has one cell per feature. See :ref:`clusters-inspection`.
* **FeatureWrap.** Its bit-packed layout is not exposed, so there are no
  coordinates or areas to query. ``fitted_state_`` reports ``layout_status`` as
  ``"not_applicable"``, with the reason ``"bit_packed_layout_not_exposed"``.
* **SuperTML.** With equal font (EF) each feature has a fixed cell. With variable
  font (VF), ``get_feature_regions()`` and ``spatial_metadata_`` raise
  ``NotImplementedError`` because the position of the text depends on the
  observation. ``fitted_state_`` then contains the feature importances.
* **Encoders saved with earlier versions.** A member can be unavailable if the
  file lacks its information. See :ref:`inspection-limits`.

.. _encoder-properties-index:

Properties
----------

.. _encoder-state-index:

Learned state
~~~~~~~~~~~~~

.. list-table::
   :header-rows: 1
   :class: api-members

   * - Property
     - Type
     - Content
     - Available in
   * - :py:attr:`encoder.fitted_state_ <TINTOlib.abstractImageMethod.AbstractImageMethod.fitted_state_>`
     - ``dict``
     - Copy of the learned state, with nine keys common to all encoders and the keys of each one.
     - All twelve encoders
   * - :py:attr:`encoder.intensity_bounds_ <TINTOlib.abstractImageMethod.AbstractImageMethod.intensity_bounds_>`
     - ``tuple``, ``dict`` or ``None``
     - Intensity bounds learned on TRAIN. A tuple in IGTD and a dictionary in Clusters. ``None`` in the other ten encoders.
     - All twelve encoders

Example: :ref:`inspect-fitted-state`.

.. _encoder-geometry-index:

Feature layout
~~~~~~~~~~~~~~

.. list-table::
   :header-rows: 1
   :class: api-members

   * - Property
     - Type
     - Content
     - Available in
   * - :py:attr:`encoder.coordinates_ <TINTOlib.mappingMethod.MappingMethod.coordinates_>`
     - ``DataFrame``
     - One row per feature with its pixel.
     - TINTO, IGTD, REFINED, DeepInsight and Fotomics
   * - :py:attr:`encoder.feature_names_ <TINTOlib.mappingMethod.MappingMethod.feature_names_>`
     - ``tuple``
     - Names of the TRAIN features, in order.
     - TINTO, IGTD, REFINED, DeepInsight and Fotomics
   * - :py:attr:`encoder.layout_statistics_ <TINTOlib.mappingMethod.MappingMethod.layout_statistics_>`
     - ``dict``
     - Occupied pixels, collisions and occupancy.
     - TINTO, IGTD, REFINED, DeepInsight and Fotomics
   * - :py:attr:`encoder.spatial_metadata_ <TINTOlib.mappingMethod.MappingMethod.spatial_metadata_>`
     - ``dict``
     - Shape of the grid and settings that define the layout.
     - TINTO, IGTD, REFINED, DeepInsight and Fotomics. With their own content: :py:attr:`BIE <TINTOlib.bie.BIE.spatial_metadata_>`, :py:attr:`Clusters <TINTOlib.clusters.Clusters.spatial_metadata_>`, :py:attr:`BarGraph <TINTOlib.barGraph.BarGraph.spatial_metadata_>`, :py:attr:`DistanceMatrix <TINTOlib.distanceMatrix.DistanceMatrix.spatial_metadata_>`, :py:attr:`Combination <TINTOlib.combination.Combination.spatial_metadata_>` and :py:attr:`SuperTML <TINTOlib.supertml.SuperTML.spatial_metadata_>` with equal font.

Example: :ref:`inspect-geometry`.

.. _encoder-relevance-index:

Relevance and learned entities
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

.. list-table::
   :header-rows: 1
   :class: api-members

   * - Property
     - Type
     - Content
     - Available in
   * - :py:attr:`encoder.feature_relevance_ <TINTOlib.paramImageMethod.ParamImageMethod.feature_relevance_>`
     - ``DataFrame`` or ``None``
     - Weight of each feature when the encoder relocates or combines features.
     - DeepInsight and Fotomics
   * - :py:attr:`encoder.entity_coordinates_ <TINTOlib.clusters.Clusters.entity_coordinates_>`
     - ``DataFrame``
     - One row per learned entity, such as a centroid or a factor, with its cell.
     - Clusters

Guide: :ref:`inspect-relevance` and :ref:`inspect-entities`.

.. _encoder-methods-index:

Methods
-------

.. _encoder-lifecycle-index:

Fit, export and save
~~~~~~~~~~~~~~~~~~~~

These methods change the encoder or write files.

.. list-table::
   :header-rows: 1
   :class: api-members

   * - Method
     - Returns
     - Effect
     - Available in
   * - :py:meth:`encoder.fit(data) <TINTOlib.abstractImageMethod.AbstractImageMethod.fit>`
     - ``None``
     - Learns from TRAIN and updates the encoder. Writes no files.
     - All twelve encoders
   * - :py:meth:`encoder.transform(data, folder) <TINTOlib.abstractImageMethod.AbstractImageMethod.transform>`
     - ``None``
     - Writes the images and their CSV. Does not fit again.
     - All twelve encoders
   * - :py:meth:`encoder.fit_transform(data, folder) <TINTOlib.abstractImageMethod.AbstractImageMethod.fit_transform>`
     - ``None``
     - Learns from TRAIN and writes its images in one call.
     - All twelve encoders
   * - :py:meth:`encoder.saveHyperparameters(filename) <TINTOlib.abstractImageMethod.AbstractImageMethod.saveHyperparameters>`
     - ``None``
     - Writes the configuration and the learned state to a pickle.
     - All twelve encoders
   * - :py:meth:`encoder.loadHyperparameters(filename) <TINTOlib.abstractImageMethod.AbstractImageMethod.loadHyperparameters>`
     - ``None``
     - Replaces the state of the encoder with that of a trusted pickle.
     - All twelve encoders. :py:meth:`Clusters <TINTOlib.clusters.Clusters.loadHyperparameters>` adds its own checks.

Example: :ref:`fit, save, load and export <base-encoder-lifecycle-example>`.

.. _encoder-queries-index:

Find features, areas and entities
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

These methods read the fitted encoder. They change nothing and write no files.

.. list-table::
   :header-rows: 1
   :class: api-members

   * - Method
     - Returns
     - Result
     - Available in
   * - :py:meth:`encoder.get_feature_coordinates(feature, *, by="label") <TINTOlib.mappingMethod.MappingMethod.get_feature_coordinates>`
     - ``DataFrame``
     - One row with the pixel of the feature, found by name or position.
     - TINTO, IGTD, REFINED, DeepInsight and Fotomics
   * - :py:meth:`encoder.get_pixel_features(row, column, *, space="logical") <TINTOlib.mappingMethod.MappingMethod.get_pixel_features>`
     - ``DataFrame``
     - The features at one pixel. Empty if there are none.
     - TINTO, IGTD, REFINED, DeepInsight and Fotomics
   * - ``encoder.get_feature_regions()``
     - ``DataFrame``
     - Area associated with each feature.
     - :py:meth:`BIE <TINTOlib.bie.BIE.get_feature_regions>`, :py:meth:`BarGraph <TINTOlib.barGraph.BarGraph.get_feature_regions>`, :py:meth:`DistanceMatrix <TINTOlib.distanceMatrix.DistanceMatrix.get_feature_regions>`, :py:meth:`Combination <TINTOlib.combination.Combination.get_feature_regions>` and :py:meth:`SuperTML <TINTOlib.supertml.SuperTML.get_feature_regions>` with equal font.
   * - :py:meth:`encoder.get_entity_coordinates(*, include_padding=False, include_empty_channels=False) <TINTOlib.clusters.Clusters.get_entity_coordinates>`
     - ``DataFrame``
     - Same table as ``entity_coordinates_``, with optional padding cells and unused channels.
     - Clusters

Examples: :ref:`inspect-geometry` and :ref:`inspect-regions`.

.. _encoder-raster-index:

Raster values and attribution
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

These methods read the array you supply and the fitted encoder. They change
neither of them.

.. list-table::
   :header-rows: 1
   :class: api-members

   * - Method
     - Returns
     - Result
     - Available in
   * - :py:meth:`encoder.get_image_mapping(image, *, representation, space, max_rows, ...) <TINTOlib.mappingMethod.MappingMethod.get_image_mapping>`
     - ``dict``
     - Relates the values of one raster to the features. The keys are ``pixels``, ``anchors``, ``features`` and ``metadata``.
     - TINTO, IGTD, REFINED, DeepInsight and Fotomics
   * - :py:meth:`encoder.project_attributions(heatmap, *, space, max_items, collision="residual") <TINTOlib.mappingMethod.MappingMethod.project_attributions>`
     - ``dict``
     - Adds an attribution map you supply per feature. The keys are ``features``, ``residual``, ``metadata`` and ``diagnostics``.
     - The same five encoders. TINTO requires PCA, ``submatrix=True`` and no blur.

Examples: :ref:`inspect-raster-mapping` and :ref:`inspect-attribution`.

.. _encoder-helpers-index:

Encoder helpers
~~~~~~~~~~~~~~~

``fit`` and ``transform`` use these methods. Most workflows do not call them
directly.

.. list-table::
   :header-rows: 1
   :class: api-members

   * - Method
     - Returns
     - Effect
     - Available in
   * - :py:meth:`encoder.createImage(x, y, folder) <TINTOlib.clusters.Clusters.createImage>`
     - ``None``
     - Writes images from values that the strategy has already transformed.
     - Clusters
   * - :py:meth:`encoder.check_overlap(x, y, text_width, text_height, positions) <TINTOlib.supertml.SuperTML.check_overlap>`
     - ``bool``
     - Tells whether a text rectangle touches another. Changes nothing.
     - SuperTML
   * - :py:meth:`encoder.calculate_feature_importances(X, y) <TINTOlib.supertml.SuperTML.calculate_feature_importances>`
     - ``None``
     - Fits a Random Forest and stores its feature importances in the encoder.
     - SuperTML

To load, save, convert or scale images, see :ref:`the raster functions <api-raster-io>`
and :ref:`RasterScale <api-raster-scale>`.
