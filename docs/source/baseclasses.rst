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

AbstractImageMethod
-------------------

Abstract base class that defines the common training and image-generation
pipeline for all methods.

.. py:class:: TINTOlib.abstractImageMethod.AbstractImageMethod(problem, verbose, transformer=None, format="png")

**Parameters**

- **problem** (str or None, required)
  The type of problem, defining how the images are grouped.
  Use ``classification``, ``unsupervised``, or ``regression``.
  An explicit ``None`` resolves to ``"classification"``.
- **verbose** (bool or None, required)
  Whether to show execution details in the terminal. An explicit ``None``
  resolves to ``False``.
- **transformer** : transformer or None, default=None
  Preprocessing transformation applied to features. Any scikit-learn
  compatible transformer or a custom implementation inheriting
  ``CustomTransformer``.
- **format** : str, default='png'
  Native output format. Supported values depend on the concrete encoder.
  See :ref:`native-image-export`.

**Attributes**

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

**Methods**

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
      The encoder is unfitted.

   ``TypeError``
      Unsupported data input type, nonnumeric columns or missing values.

   ``ValueError``
      Unsupported native format or a dual destination that is not a
      regular directory or is a symlink.

   ``FileExistsError``
      Dual destination is a nonempty directory.

   .. rubric:: Notes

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
      Unsupported native format or a dual destination that is not a
      regular directory or is a symlink.

   ``FileExistsError``
      Dual destination is a nonempty directory.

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

   ``pickle.UnpicklingError``
      Pickle decoding fails with an unpickling error. Other
      deserialization errors can also propagate.

   .. rubric:: Notes

   Load pickles only from trusted sources. The call updates instance
   attributes and writes no files. Fit before transforming if the restored
   state is unfitted. Clusters overrides this method to validate its saved
   fitted state.

   .. rubric:: Examples

   See :ref:`the shared BIE lifecycle example
   <base-encoder-lifecycle-example>`.

   .. rubric:: See also

   :py:meth:`~TINTOlib.abstractImageMethod.AbstractImageMethod.saveHyperparameters`,
   :py:meth:`~TINTOlib.clusters.Clusters.loadHyperparameters`.

.. _base-encoder-lifecycle-example:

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

**Notes**

- Validates input data (numeric only, no missing values).
- The fit and export methods return ``None``. Export writes raster files
  and a CSV with relative paths.

.. _fitted-state-and-transform-cohorts:

Fitted state and transform cohorts
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

For split-based evaluation, fit the common feature ``transformer``, when
configured, on TRAIN through ``fit`` or ``fit_transform``.
The encoder also learns any method-specific state, such as a feature-to-pixel
layout, during fitting. ``transform`` reapplies that common preprocessing
and reuses the fitted encoder state.

Some encoders also compute quantities from the feature rows supplied to each
``transform``. :doc:`FeatureWrap <featureWrap>` refits its internal
scaling, binning and one-hot encoding, :doc:`IGTD <igtd>` uses the
cohort's extrema to set intensities, and :doc:`TINTO <tinto>` builds a base
raster from the current cohort when ``blur=True``, ``submatrix=False``
and ``train_m=True``. These operations use features. A row's encoded image
can therefore depend on which other rows are transformed alongside it. In
an inductive evaluation, account for that dependence when comparing splits
or assessing whether the evaluation reflects single-observation inference.

MappingMethod
-------------

Abstract base class for methods that map each feature to a pixel location.
Inherits from ``AbstractImageMethod``.

.. py:class:: TINTOlib.mappingMethod.MappingMethod(problem, verbose=False, transformer=None, format="png", zoom=1, cmap=None)

**Parameters**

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

**Attributes**

- **zoom** : int
  Zoom level for output images.
- **cmap** : str or None
  Colormap used by matplotlib.
- **_features_mapping** : pandas.DataFrame or None
  Internal feature-to-pixel mapping table.

**Notes**

- Exports feature-to-pixel coordinates to ``features_positions.csv``.
  The implementation also has an internal ``_get_features_mapping``
  helper for inspecting fitted positions, with optional column selection.
  Its behavior is not a stable public API.

ParamImageMethod
----------------

Abstract base class for parametric mapping methods that first extract feature
coordinates and then assign them to pixels. Inherits from ``MappingMethod``.

.. py:class:: TINTOlib.paramImageMethod.ParamImageMethod(dim, problem=None, transformer=None, verbose=None, assignment_method="bin", relocate=False, algorithm_opt="lsa", group_method="avg", zoom=1, format="png", cmap="gray", random_seed=1)

**Parameters**

- **dim** (int, required)
  Image dimension (square).
- **problem** (str or None, signature default None)
  ``None`` resolves to ``"classification"``.
- **transformer** : transformer or None, default=None
- **verbose** (bool or None, signature default None)
  ``None`` resolves to ``False``.
- **assignment_method** : str, default='bin'
  Technique to map features to pixels. Accepted names are ``bin``,
  ``bin_digitize``, ``quantile_transform`` and ``pixel_centroids_assigner``.
- **relocate** : bool, default=False
  Relocate features so each pixel represents a single feature.
- **algorithm_opt** : str, default='lsa'
  Optimization algorithm for assignment (``lsa`` or ``greedy``).
- **group_method** : str, default='avg'
  Strategy to compute pixel values when multiple features map to one pixel.
- **zoom** : int, default=1
- **format** : str, default='png'
- **cmap** : str, default='gray'
- **random_seed** : int, default=1

**Attributes**

- **_image_dim** : int
  Image dimension.
- **_assignment_method** : str
- **_relocate** : bool
- **_algorithm_opt** : str
- **_group_method** : str
- **_random_seed** : int

**Notes**

- Provides average or relevance-weighted pixel aggregation with ``avg``
  and ``rev``, respectively.
