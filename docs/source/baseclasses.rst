Base classes
============

This section documents the abstract base classes that provide shared behavior
across TINTOlib methods, following a scikit-learn style layout.

Inheritance overview
--------------------

.. list-table::
   :widths: 28 28 44
   :header-rows: 1

   * - Method
     - Inherits from
     - Notes
   * - TINTO
     - MappingMethod
     - Feature-to-pixel mapping + coordinates export
   * - IGTD
     - MappingMethod
     - Feature-to-pixel mapping + coordinates export
   * - REFINED
     - MappingMethod
     - Feature-to-pixel mapping + coordinates export
   * - DeepInsight
     - ParamImageMethod
     - Parametric mapping (coords → pixels) + coordinates export
   * - Fotomics
     - ParamImageMethod
     - Parametric mapping (coords → pixels) + coordinates export
   * - BarGraph
     - AbstractImageMethod
     - Standard fit/transform utilities
   * - DistanceMatrix
     - AbstractImageMethod
     - Standard fit/transform utilities
   * - Combination
     - AbstractImageMethod
     - Standard fit/transform utilities
   * - SuperTML
     - AbstractImageMethod
     - Standard fit/transform utilities
   * - FeatureWrap
     - AbstractImageMethod
     - Standard fit/transform utilities
   * - BIE
     - AbstractImageMethod
     - Binary encoding with optional learned feature order
   * - Clusters
     - AbstractImageMethod
     - Clustering-based raster encoding

The three classes
~~~~~~~~~~~~~~~~~

Each class adds functions to the one above it. The encoders are at the end of each branch:

.. code-block:: text

   AbstractImageMethod
   ├── MappingMethod
   │   ├── TINTO, IGTD, REFINED
   │   └── ParamImageMethod
   │       └── DeepInsight, Fotomics
   └── BIE, Clusters, BarGraph, DistanceMatrix,
       Combination, FeatureWrap, SuperTML

.. list-table::
   :header-rows: 1
   :widths: 29 35 36
   :class: api-page

   * - Class
     - Purpose
     - What it adds
   * - :py:class:`~TINTOlib.abstractImageMethod.AbstractImageMethod`
     - Training, export and saving shared by the twelve encoders.
     - Five methods, ``fitted_state_`` and ``intensity_bounds_``. Its constructor sets ``problem``, ``verbose``, ``transformer`` and ``format``.
   * - :py:class:`~TINTOlib.mappingMethod.MappingMethod`
     - A pixel for each feature, and the queries that locate it.
     - Four properties of the layout and four methods. Its constructor adds ``zoom``, ``cmap`` and ``png_clip``.
   * - :py:class:`~TINTOlib.paramImageMethod.ParamImageMethod`
     - Coordinates that are computed first and then assigned to pixels.
     - ``feature_relevance_``. Its constructor adds the options of assignment, relocation and grouping.

You do not create these classes directly. Use an encoder, or inherit from one of them to write your own.

AbstractImageMethod
-------------------

Abstract base class that defines the common training and image-generation
pipeline for all methods.

.. py:class:: TINTOlib.abstractImageMethod.AbstractImageMethod(problem, verbose, transformer=None, format="png")

AbstractImageMethod parameters
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

- **problem** (str or None, required)
  The type of problem, defining how the images are grouped.
  Use ``classification``, ``unsupervised``, or ``regression``.
  An explicit ``None`` resolves to ``"classification"``.

.. warning::

   ``problem="supervised"`` is deprecated and will be removed in a future version. It is accepted for now and emits a ``FutureWarning``. Use ``problem="classification"`` in new code and update existing code before the old value is removed. The problem CSV takes its name from this value, so ``supervised.csv`` becomes ``classification.csv``.

- **verbose** (bool or None, required)
  Whether to show execution details in the terminal. An explicit ``None``
  resolves to ``False``.
- **transformer** : transformer or None, default=None
  Preprocessing transformation applied to features. Any scikit-learn
  compatible transformer or a custom implementation inheriting
  ``CustomTransformer``.
- **format** : str, default='png'
  Native output format: ``png``, ``npy`` or ``both``. All twelve encoders
  support the three values. A custom subclass supports only ``png`` unless it
  implements native export. See :ref:`native-image-export`.

AbstractImageMethod attributes
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

These attributes store the configuration. A name that starts with an underscore is internal and can change between versions. To read what the encoder has learned, use the public properties.

- **problem** : str
  Resolved problem type.
- **verbose** : bool
  Verbosity flag.
- **transformer** : transformer or None
  Preprocessing transformer.
- **format** : str
  Output format used by the method.
- **_fitted** : bool
  Internal fitted-state flag. Indicates whether ``fit`` has been called.

AbstractImageMethod methods
~~~~~~~~~~~~~~~~~~~~~~~~~~~

.. list-table::
   :header-rows: 1
   :widths: 34 37 29
   :class: api-page

   * - Method
     - Result or effect
     - Example or guide
   * - :py:meth:`fit(data) <TINTOlib.abstractImageMethod.AbstractImageMethod.fit>`
     - Learns from TRAIN and updates the encoder. Writes no files.
     - :ref:`BIE <base-encoder-lifecycle-example>`
   * - :py:meth:`transform(data, folder) <TINTOlib.abstractImageMethod.AbstractImageMethod.transform>`
     - Writes the images and their CSV. Does not fit again.
     - :ref:`BIE <base-encoder-lifecycle-example>`
   * - :py:meth:`fit_transform(data, folder) <TINTOlib.abstractImageMethod.AbstractImageMethod.fit_transform>`
     - Learns from TRAIN and writes its images in one call.
     - :ref:`native-image-export`
   * - :py:meth:`saveHyperparameters(filename) <TINTOlib.abstractImageMethod.AbstractImageMethod.saveHyperparameters>`
     - Writes the configuration and the learned state to a pickle.
     - :ref:`Save and load <base-encoder-lifecycle-example>`
   * - :py:meth:`loadHyperparameters(filename) <TINTOlib.abstractImageMethod.AbstractImageMethod.loadHyperparameters>`
     - Replaces the state of the encoder with that of a trusted pickle.
     - :ref:`Save and load <base-encoder-lifecycle-example>`

- Validates input data (numeric only, no missing values).
- The fit and export methods return ``None``. Export writes raster files
  and a CSV with relative paths.

.. py:method:: TINTOlib.abstractImageMethod.AbstractImageMethod.fit(data)

   Fit feature preprocessing and any encoder state.

   .. rubric:: Parameters

   .. container:: api-parameters

      ``data``
         Numeric pandas DataFrame or CSV path string. **Required**.

         For classification or regression use the final column for the
         numeric target. Unsupervised data contains only features. Preserve
         the feature columns and their order across splits.

   .. rubric:: Returns

   ``None``.

   .. rubric:: Raises

   ``TypeError``
      Unsupported data input type, nonnumeric columns or missing values.

   .. rubric:: Notes

   Use TRAIN only. A configured transformer fits on features. No synthetic
   image files are written. A failed refit leaves the encoder unfitted.
   Encoders and transformers may reject additional inputs.

   .. rubric:: Examples

   See :ref:`the shared BIE lifecycle example
   <base-encoder-lifecycle-example>`.

   .. rubric:: See also

   :py:meth:`~TINTOlib.abstractImageMethod.AbstractImageMethod.transform`,
   :ref:`fitted-state-and-transform-cohorts`.

.. py:method:: TINTOlib.abstractImageMethod.AbstractImageMethod.transform(data, folder)

   Export encoded rasters using fitted state.

   .. rubric:: Parameters

   .. container:: api-parameters

      ``data``
         Numeric pandas DataFrame or CSV path string. **Required**.

         For classification or regression use the final column for the
         numeric target. Unsupervised data contains only features. Preserve
         the feature columns and their order across splits.

      ``folder``
         Output directory path. **Required**.

         Use a separate directory for each split. Dual export requires a
         new or empty regular directory.

   .. rubric:: Returns

   ``None``.

   .. rubric:: Raises

   ``RuntimeError``
      The encoder is unfitted, its saved state lacks required information, or
      a failed dual export could not be fully removed.

   ``TypeError``
      Unsupported data input type, nonnumeric columns or missing values.

   ``ValueError``
      The feature columns differ from those of ``fit`` in number, name or
      order; unsupported native format; a dual destination that is not a
      regular directory or whose path contains ``..`` or a symlink; or an
      NPY destination reached through a symlink.

   ``FileExistsError``
      Dual destination is a nonempty directory.

   .. rubric:: Notes

   The column check runs before the transformer and before anything is
   written. Column labels are compared as values, so a model fitted on
   integer labels rejects the same data read from CSV with string headers.
   Correlated BIE without a ``transformer`` accepts any column order. A
   saved state that does not record the column names is not checked.

   Writes rasters and the problem CSV. Dual export also writes a manifest
   and uses best-effort filesystem rollback. Some methods write a
   feature-position CSV. See :ref:`native-image-export` for paths and
   :ref:`fitted-state-and-transform-cohorts` for transform-cohort
   dependencies.

   .. rubric:: Examples

   See :ref:`the shared BIE lifecycle example
   <base-encoder-lifecycle-example>`.

   .. rubric:: See also

   :py:meth:`~TINTOlib.abstractImageMethod.AbstractImageMethod.fit`,
   :ref:`native-image-export`.

.. py:method:: TINTOlib.abstractImageMethod.AbstractImageMethod.fit_transform(data, folder)

   Fit on ``data`` and export to ``folder`` in one call.

   .. rubric:: Parameters

   .. container:: api-parameters

      ``data``
         Numeric pandas DataFrame or CSV path string. **Required**.

         For classification or regression use the final column for the
         numeric target. Unsupervised data contains only features. Preserve
         the feature columns and their order across splits.

      ``folder``
         Output directory path. **Required**.

         Use a separate directory for each split. Dual export requires a
         new or empty regular directory.

   .. rubric:: Returns

   ``None``.

   .. rubric:: Raises

   ``TypeError``
      Unsupported data input type, nonnumeric columns or missing values.

   ``ValueError``
      Unsupported native format, or a dual destination that is not a
      regular directory or whose path contains ``..`` or a symlink.

   ``FileExistsError``
      Dual destination is a nonempty directory.

   ``RuntimeError``
      A failed dual export could not be fully removed.

   .. rubric:: Notes

   Use TRAIN only. The method clears the fitted flag before preparing the
   destination, then learns the configuration and exports. For dual export,
   the destination is checked before fitting. The files and rollback
   behavior are the same as for ``transform``. Fitting and export errors
   propagate.

   .. rubric:: Examples

   See :ref:`native-image-export` for the Clusters fit-and-export example.

   .. rubric:: See also

   :py:meth:`~TINTOlib.abstractImageMethod.AbstractImageMethod.fit`,
   :py:meth:`~TINTOlib.abstractImageMethod.AbstractImageMethod.transform`.

.. py:method:: TINTOlib.abstractImageMethod.AbstractImageMethod.saveHyperparameters(filename="objs.pkl")

   Write hyperparameters and available fitted state to a pickle.

   .. rubric:: Parameters

   .. container:: api-parameters

      ``filename``
         File path accepted by Python ``open``. **Default** ``"objs.pkl"``.

         Specify the file to write. An existing file at this path is
         overwritten.

   .. rubric:: Returns

   ``None``.

   .. rubric:: Raises

   ``OSError``
      The path cannot be opened or written.

   .. rubric:: Notes

   Saving before fitting stores the configuration without a fitted encoder.
   Transient export destinations and progress state are excluded. The call
   writes the pickle and does not export rasters.

   .. rubric:: Examples

   See :ref:`the shared BIE lifecycle example
   <base-encoder-lifecycle-example>`.

   .. rubric:: See also

   :py:meth:`~TINTOlib.abstractImageMethod.AbstractImageMethod.loadHyperparameters`.

.. py:method:: TINTOlib.abstractImageMethod.AbstractImageMethod.loadHyperparameters(filename="objs.pkl")

   Restore serialized attributes from a trusted pickle.

   .. rubric:: Parameters

   .. container:: api-parameters

      ``filename``
         File path accepted by Python ``open``. **Default** ``"objs.pkl"``.

         Specify a trusted pickle containing the saved state of a
         compatible encoder.

   .. rubric:: Returns

   ``None``.

   .. rubric:: Raises

   ``OSError``
      The path cannot be opened or read.

   ``TypeError``
      The pickle does not contain a dictionary.

   ``ValueError``
      The saved format is not valid for the encoder.

   ``pickle.UnpicklingError``
      Pickle decoding fails with an unpickling error. Other
      deserialization errors can also propagate.

   .. rubric:: Notes

   Load pickles only from trusted sources. The call updates instance
   attributes and writes no files. The saved content is checked before the
   encoder is modified. Learned information missing from the pickle is not
   taken from the receiving encoder. Fit before transforming if the restored
   state is unfitted. Clusters overrides this method to validate its saved
   fitted state. Do not load an encoder saved with a newer version in an
   older one.

   .. rubric:: Examples

   See :ref:`the shared BIE lifecycle example
   <base-encoder-lifecycle-example>`.

   .. rubric:: See also

   :py:meth:`~TINTOlib.abstractImageMethod.AbstractImageMethod.saveHyperparameters`,
   :py:meth:`~TINTOlib.clusters.Clusters.loadHyperparameters`.

AbstractImageMethod properties
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

Read them after ``fit``, without parentheses. Every encoder of TINTOlib implements ``fitted_state_``. A custom subclass has to define its own.

.. list-table::
   :header-rows: 1
   :widths: 33 38 29
   :class: api-page

   * - Property
     - Value and conditions
     - Example or guide
   * - :py:attr:`~TINTOlib.abstractImageMethod.AbstractImageMethod.fitted_state_`
     - ``dict``. Copy of the learned state.
     - :ref:`inspect-fitted-state`
   * - :py:attr:`~TINTOlib.abstractImageMethod.AbstractImageMethod.intensity_bounds_`
     - ``tuple`` in IGTD, ``dict`` in Clusters, or ``None``.
     - :ref:`inspect-fitted-state`

.. py:property:: TINTOlib.abstractImageMethod.AbstractImageMethod.fitted_state_

   Read-only snapshot of the learned state. Each encoder implements it.

   .. rubric:: Returns

   A new dictionary with nine common keys and the keys of the encoder.

   .. rubric:: Raises

   ``RuntimeError``
      The encoder is not fitted.


   .. rubric:: Notes

   Assigning or deleting the property raises ``AttributeError``. The base class
   does not define a default for custom subclasses.

   .. rubric:: See also

   :ref:`inspect-fitted-state`.

.. py:property:: TINTOlib.abstractImageMethod.AbstractImageMethod.intensity_bounds_

   Read-only intensity bounds learned on TRAIN.

   .. rubric:: Returns

   A tuple in IGTD, a dictionary in Clusters, or ``None``.

   .. rubric:: Raises

   ``RuntimeError``
      The encoder is not fitted.


   .. rubric:: Notes

   ``None`` means that the encoder learns no bounds or that a saved state lacks
   them. ``intensity_bounds_status`` in ``fitted_state_`` tells them apart.

   .. rubric:: See also

   :ref:`inspect-fitted-state`.

.. _base-encoder-lifecycle-example:

Shared lifecycle example
~~~~~~~~~~~~~~~~~~~~~~~~

The following example fits classic BIE, saves and reloads the fitted state,
then writes one PNG per feature row and an unsupervised problem CSV.

.. code-block:: python

   import pandas as pd
   from TINTOlib.bie import BIE

   data = pd.DataFrame({"a": [0.2, 0.6], "b": [0.7, 0.3]})
   fitted = BIE(problem="unsupervised", correlated=False)
   fitted.fit(data)
   fitted.saveHyperparameters("bie.pkl")

   restored = BIE()
   restored.loadHyperparameters("bie.pkl")
   restored.transform(data, "encoded")

.. _fitted-state-and-transform-cohorts:

Fitted state and transform cohorts
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

For split-based evaluation, fit the common feature ``transformer``, when
configured, on TRAIN through ``fit`` or ``fit_transform``.
The encoder also learns any method-specific state, such as a feature-to-pixel
layout, during fitting. ``transform`` reapplies that common preprocessing
and reuses the fitted encoder state.

Since version 1.4.3, the built-in encoders do not use the other rows supplied
to ``transform``, with one exception: :doc:`TINTO <tinto>` builds a base
raster from the current cohort when ``blur=True``, ``submatrix=False``
and the deprecated ``train_m=True``. In that case a row's encoded image can
depend on which other rows are transformed alongside it, and an inductive
evaluation has to account for that dependence. A custom ``transformer`` that
learns from the rows passed to ``transform`` has the same effect.

Since version 1.4.3, :doc:`FeatureWrap <featureWrap>` learns its internal
encoding during ``fit`` only.

Since version 1.4.2, :doc:`IGTD <igtd>` uses the intensity bounds learned on
TRAIN instead of the extrema of each cohort. See :ref:`igtd-intensity-scale`.

MappingMethod
-------------

Abstract base class for methods that map each feature to a pixel location.
Inherits from ``AbstractImageMethod``.

.. py:class:: TINTOlib.mappingMethod.MappingMethod(problem, verbose=False, transformer=None, format="png", zoom=1, cmap=None, *, png_clip=None)

MappingMethod parameters
~~~~~~~~~~~~~~~~~~~~~~~~

- **problem** (str or None, required)
  An explicit ``None`` resolves to ``"classification"``.
- **verbose** (bool or None, signature default False)
  An explicit ``None`` also resolves to ``False``.
- **transformer** : transformer or None, default=None
- **zoom** : int, default=1
  Multiplication factor for saving images.
- **format** : str, default='png'
- **cmap** : str or None, default=None
  Matplotlib colormap for PNG rendering. ``None`` uses Matplotlib's configured default.
- **png_clip** : None, 'auto' or tuple, default=None
  Fixed scale for PNG rendering. Keyword-only. See :ref:`png-clipping`.

MappingMethod attributes
~~~~~~~~~~~~~~~~~~~~~~~~

These attributes store the configuration. A name that starts with an underscore is internal and can change between versions. To read what the encoder has learned, use the public properties.

- **zoom** : int
  Zoom level for output images.
- **cmap** : str or None
  Colormap used by matplotlib.
- **_features_mapping** : pandas.DataFrame or None
  Internal feature-to-pixel mapping table.

MappingMethod methods
~~~~~~~~~~~~~~~~~~~~~

These methods read the fitted layout and change nothing in the encoder.

.. list-table::
   :header-rows: 1
   :widths: 34 37 29
   :class: api-page

   * - Method
     - Result or effect
     - Example or guide
   * - :py:meth:`get_feature_coordinates(feature) <TINTOlib.mappingMethod.MappingMethod.get_feature_coordinates>`
     - Pixel of one feature.
     - :ref:`inspect-geometry`
   * - :py:meth:`get_pixel_features(row, column) <TINTOlib.mappingMethod.MappingMethod.get_pixel_features>`
     - Features at one pixel.
     - :ref:`inspect-geometry`
   * - :py:meth:`get_image_mapping(image, ...) <TINTOlib.mappingMethod.MappingMethod.get_image_mapping>`
     - Relates the values of one raster to the features.
     - :ref:`inspect-raster-mapping`
   * - :py:meth:`project_attributions(heatmap, ...) <TINTOlib.mappingMethod.MappingMethod.project_attributions>`
     - Adds an attribution map you supply per feature.
     - :ref:`inspect-attribution`

.. py:method:: TINTOlib.mappingMethod.MappingMethod.get_feature_coordinates(feature, *, by="label")

   Return the pixel of one feature.

   .. rubric:: Parameters

   .. container:: api-parameters

      ``feature``
         Column name or integer position. **Required**.

         Names are compared with their type, so ``1`` and ``"1"`` differ.

      ``by``
         ``"label"`` or ``"index"``. **Default** ``"label"``.

         Interpret ``feature`` as a name or as a position.

   .. rubric:: Returns

   A one-row ``pandas.DataFrame`` with the columns of ``coordinates_``.

   .. rubric:: Raises

   ``KeyError``
      The name does not exist.

   ``IndexError``
      The position is out of range.

   ``ValueError``
      The name is duplicated.

   ``RuntimeError``
      The encoder is not fitted, or its state has no valid layout.

   .. rubric:: See also

   :ref:`inspect-geometry`.

.. py:method:: TINTOlib.mappingMethod.MappingMethod.get_pixel_features(row, column, *, space="logical")

   Return the features at one pixel.

   .. rubric:: Parameters

   .. container:: api-parameters

      ``row, column``
         Integers. **Required**.

         Pixel to query.

      ``space``
         ``"logical"`` or ``"exported"``. **Default** ``"logical"``.

         Grid before or after ``zoom``.

   .. rubric:: Returns

   A ``pandas.DataFrame``, empty if the pixel holds no feature.

   .. rubric:: Raises

   ``IndexError``
      The pixel is outside the grid.

   ``RuntimeError``
      The encoder is not fitted, or its state has no valid layout.

   .. rubric:: See also

   :ref:`inspect-geometry`.

.. py:method:: TINTOlib.mappingMethod.MappingMethod.get_image_mapping(image, *, representation, space, max_rows, region=None, channel=None, sample=None, effective_sample=None)

   Relate the values of a raster to the fitted features.

   .. rubric:: Parameters

   .. container:: api-parameters

      ``image``
         NumPy array. **Required**.

         One raster exported by this encoder.

      ``representation``
         ``"native_scalar"`` or ``"decoded_png8"``. **Required**.

         A ``float64`` HW raster, or an exported ``uint8`` HWC raster with three
         or four channels.

      ``space``
         ``"logical"`` or ``"exported"``. **Required**.

         Grid before or after ``zoom``.

      ``max_rows``
         Positive integer. **Required**.

         Maximum number of pixel, feature and coordinate rows to return.

      ``region``
         Tuple ``(row0, row1, column0, column1)`` or ``None``. **Default** ``None``.

         Rectangle to return, with excluded ends.

      ``channel``
         Integer or ``None``. **Default** ``None``.

         Channel to return.

      ``sample, effective_sample``
         ``pandas.Series`` or ``None``. **Default** ``None``.

         Original and transformed values of the observation, with the same labels
         and order as TRAIN.

   .. rubric:: Returns

   A dictionary with ``pixels``, ``anchors``, ``features`` and ``metadata``.

   .. rubric:: Raises

   ``TypeError``
      An argument has an unsupported type.

   ``ValueError``
      The raster does not match the encoder, contains nonfinite values or
      needs more rows than ``max_rows``.

   ``IndexError``
      ``region`` or ``channel`` is out of range.

   ``RuntimeError``
      The encoder is not fitted, or its state has no valid layout.

   .. rubric:: Notes

   The method cannot verify that the raster and the samples belong to the same
   observation.

   .. rubric:: See also

   :ref:`inspect-raster-mapping`.

.. py:method:: TINTOlib.mappingMethod.MappingMethod.project_attributions(heatmap, *, space, max_items, collision="residual")

   Add a signed attribution map per feature.

   .. rubric:: Parameters

   .. container:: api-parameters

      ``heatmap``
         NumPy array, ``float32`` or ``float64``. **Required**.

         Finite HW map aligned with the encoder grid.

      ``space``
         ``"logical"`` or ``"exported"``. **Required**.

         Grid before or after ``zoom``.

      ``max_items``
         Integer from 1 to 1,000,000. **Required**.

         Limit for the number of pixels plus features.

      ``collision``
         ``"residual"`` or ``"uniform"``. **Default** ``"residual"``.

         Report the attribution of shared pixels separately or divide it equally.

   .. rubric:: Returns

   A dictionary with ``features``, ``residual``, ``metadata`` and
   ``diagnostics``.

   .. rubric:: Raises

   ``NotImplementedError``
      The encoder is a custom subclass, or TINTO with blur, t-SNE or
      ``submatrix=False``.

   ``TypeError``
      The map has an unsupported type.

   ``ValueError``
      The map has a wrong shape, contains nonfinite values or exceeds
      ``max_items``.

   ``RuntimeError``
      The encoder is not fitted, or its state has no valid layout.

   .. rubric:: Notes

   It supports up to 16,384 features. The result is not a causal explanation.

   .. rubric:: See also

   :ref:`inspect-attribution`.

MappingMethod properties
~~~~~~~~~~~~~~~~~~~~~~~~

- Exports feature-to-pixel coordinates to ``features_positions.csv``.
  Use the properties and methods below to read fitted positions. The internal
  ``_get_features_mapping`` helper is not a stable public API.

.. list-table::
   :header-rows: 1
   :widths: 33 38 29
   :class: api-page

   * - Property
     - Value and conditions
     - Example or guide
   * - :py:attr:`~TINTOlib.mappingMethod.MappingMethod.coordinates_`
     - ``DataFrame`` with the pixel of each feature.
     - :ref:`inspect-geometry`
   * - :py:attr:`~TINTOlib.mappingMethod.MappingMethod.feature_names_`
     - ``tuple`` with the names of the TRAIN features, in order.
     - :ref:`inspect-geometry`
   * - :py:attr:`~TINTOlib.mappingMethod.MappingMethod.layout_statistics_`
     - ``dict`` with occupied pixels, collisions and occupancy.
     - :ref:`inspect-geometry`
   * - :py:attr:`~TINTOlib.mappingMethod.MappingMethod.spatial_metadata_`
     - ``dict`` with the shape of the grid and the collision rule.
     - :ref:`inspect-geometry`

.. py:property:: TINTOlib.mappingMethod.MappingMethod.coordinates_

   Read-only table with the pixel of each feature.

   .. rubric:: Returns

   A new ``pandas.DataFrame`` with one row per feature.

   .. rubric:: Raises

   ``RuntimeError``
      The encoder is not fitted, or its state has no valid layout.


   .. rubric:: Notes

   Its columns are ``feature_index``, ``feature``, ``row``, ``column``,
   ``row_start``, ``row_end``, ``col_start``, ``col_end``, ``channel``,
   ``logical_height``, ``logical_width``, ``collision_group_size`` and
   ``anchor_semantics``.

   .. rubric:: See also

   :ref:`inspect-geometry`.

.. py:property:: TINTOlib.mappingMethod.MappingMethod.spatial_metadata_

   Read-only description of the grid, the layout and the collision rule.

   .. rubric:: Returns

   A new dictionary.

   .. rubric:: Raises

   ``RuntimeError``
      The encoder is not fitted, or its state has no valid layout.


   .. rubric:: Notes

   It includes ``logical_shape``, ``exported_shape``, ``zoom``,
   ``has_anchor_collisions`` and ``collision_rule``.

   .. rubric:: See also

   :ref:`inspect-geometry`.

.. py:property:: TINTOlib.mappingMethod.MappingMethod.feature_names_

   Read-only names of the TRAIN features, in order.

   .. rubric:: Returns

   A tuple.

   .. rubric:: Raises

   ``RuntimeError``
      The encoder is not fitted, or its state has no valid layout.


   .. rubric:: Notes

   Names keep their original type.

   .. rubric:: See also

   :ref:`inspect-geometry`.

.. py:property:: TINTOlib.mappingMethod.MappingMethod.layout_statistics_

   Read-only counts of occupied pixels and collisions.

   .. rubric:: Returns

   A new dictionary.

   .. rubric:: Raises

   ``RuntimeError``
      The encoder is not fitted, or its state has no valid layout.


   .. rubric:: Notes

   ``n_collisions`` is the number of features minus the number of occupied
   pixels. ``occupancy`` is the fraction of occupied pixels.

   .. rubric:: See also

   :ref:`inspect-geometry`.

ParamImageMethod
----------------

Abstract base class for parametric mapping methods that first extract feature
coordinates and then assign them to pixels. Inherits from ``MappingMethod``.

.. py:class:: TINTOlib.paramImageMethod.ParamImageMethod(dim, problem=None, transformer=None, verbose=None, assignment_method="bin", relocate=None, algorithm_opt=_DEFAULT_ALGORITHM_OPT, group_method="avg", zoom=1, format="png", cmap="gray", random_seed=1, *, png_clip=None, relocate_metric=None)

ParamImageMethod parameters
~~~~~~~~~~~~~~~~~~~~~~~~~~~

- **dim** (int or None, required)
  Side of a square canvas. :doc:`DeepInsight <deepInsight>` and
  :doc:`Fotomics <fotomics>` set the canvas from ``image_size`` and pass
  ``None`` when it is a rectangle.
- **problem** (str or None, signature default None)
  ``None`` resolves to ``"classification"``.
- **transformer** : transformer or None, default=None
- **verbose** (bool or None, signature default None)
  ``None`` resolves to ``False``.
- **assignment_method** : str, default='bin'
  Technique to map features to pixels. Accepted names are ``bin``,
  ``bin_digitize``, ``quantile_transform`` and ``pixel_centroids_assigner``.
- **relocate** : None, 'lsa' or 'greedy', default=None
  Move colliding features to free pixels with the named solver. Boolean values
  are deprecated. See :ref:`feature-relocation`.
- **algorithm_opt** : str, deprecated
  Solver of the initial assignment (``lsa`` or ``greedy``). If omitted it is
  ``lsa``. See :ref:`relocation-migration`.
- **group_method** : str, default='avg'
  Strategy to compute pixel values when multiple features map to one pixel.
- **zoom** : int, default=1
- **format** : str, default='png'
- **cmap** : str, default='gray'
- **random_seed** : int, default=1
- **png_clip** : None, 'auto' or tuple, default=None
  Keyword-only. See :ref:`png-clipping`.
- **relocate_metric** : None, str or tuple, default=None
  Displacement cost for relocation. Keyword-only. See
  :ref:`feature-relocation`.

ParamImageMethod attributes
~~~~~~~~~~~~~~~~~~~~~~~~~~~

These attributes store the configuration. A name that starts with an underscore is internal and can change between versions. To read what the encoder has learned, use the public properties.

- **_image_dim** : int or None
  Side of a square canvas, or ``None`` for a rectangular one.
- **_assignment_method** : str
- **_relocate** : None or str
- **_algorithm_opt** : str
- **_group_method** : str
- **_random_seed** : int

ParamImageMethod methods
~~~~~~~~~~~~~~~~~~~~~~~~

This class adds no public methods to document here. It inherits the five of ``AbstractImageMethod`` and the four of ``MappingMethod``.

ParamImageMethod properties
~~~~~~~~~~~~~~~~~~~~~~~~~~~

- Provides average or relevance-weighted pixel aggregation with ``avg``
  and ``rev``, respectively.

.. list-table::
   :header-rows: 1
   :widths: 33 38 29
   :class: api-page

   * - Property
     - Value and conditions
     - Example or guide
   * - :py:attr:`~TINTOlib.paramImageMethod.ParamImageMethod.feature_relevance_`
     - ``DataFrame`` with the weight of each feature, or ``None`` when no relocation was applied and ``group_method`` is not ``"rev"``.
     - :ref:`inspect-relevance`

.. py:property:: TINTOlib.paramImageMethod.ParamImageMethod.feature_relevance_

   Read-only weights that the encoder uses to relocate or combine features.

   .. rubric:: Returns

   A ``pandas.DataFrame`` with ``feature_index``, ``feature`` and
   ``encoder_relevance``, or ``None``.

   .. rubric:: Raises

   ``RuntimeError``
      The encoder is not fitted, or its state has no valid layout.


   .. rubric:: Notes

   It is ``None`` when no relocation was applied and ``group_method`` is not
   ``"rev"``, or when a saved state does not record how the weights were
   computed.

   .. rubric:: See also

   :ref:`inspect-geometry`.
