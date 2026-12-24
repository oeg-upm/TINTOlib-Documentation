Clusters
========

Overview
--------

Clusters is one synthetic image encoder class with seven internal
strategies. It learns a representation from TRAIN and can encode
classification, regression and unsupervised input.

Encoding mechanism
------------------

A fitted ``StandardScaler`` preprocesses features. The selected
strategy then produces distances, probabilities, densities, factor scores,
or a combination across channels. The encoder applies fitted intensity
scaling and places each vector on a raster, by default the smallest square
that holds it, filling the remaining cells with zeros. Standalone k-means and
k-medoids reorder the representation using proximity between centroids or
medoids. ``mixMethod`` uses one channel per selected strategy in list
order and fills unused channels with zeros.

Input requirements
------------------

Use a numeric pandas DataFrame or a string CSV path with consistent
feature columns across splits. Place the numeric target last for
classification or regression. Supply only features for unsupervised
encoding. Use enough training observations and features for the chosen
strategy and number of components.

Synthetic image examples
------------------------

.. Historical HTML fragment retained without registering a Sphinx label.

.. raw:: html

   <span id="id1"></span>

.. figure:: /_static/synthetic-images/clusters.png
   :name: clusters-historical-figure
   :alt: Existing Clusters illustration of synthetic rasters.
   :class: encoder-illustration

   Maintained Clusters illustration, independent of the examples below.

Import Clusters
---------------

.. code-block:: python

   from TINTOlib.clusters import Clusters

Class signature
---------------

.. py:class:: TINTOlib.clusters.Clusters(problem=None, normalize=None, verbose=None, algorithm="kmeans", n_clusters=None, random_seed=None, n_init=None, max_iter=None, algorithmMethod=None, covariance_type=None, ensamMethod=None, bandwidth=None, kernel=None, metric=None, RBFMethod=None, *, format="png", npy_dtype="uint8", image_size="default")

   ``normalize`` is **deprecated**.

   Instance-centric encoder. Parameters before ``*`` can be passed
   by position or keyword. The constructor uses ``None`` for most
   strategy-specific parameters, then resolves defaults for the strategies
   that use them.

Hyperparameters & Configuration
-------------------------------

The table gives effective values for the applicable strategy. Leave
unrelated options unset. For ``mixMethod``, accepted strategy parameters
come from the selected channels.

.. warning::

   ``normalize`` is deprecated and will be removed in a future version. It is accepted for now and has no effect, and passing ``True`` or ``False`` emits a ``FutureWarning``. Omit it in new code and update existing code before the parameter is removed.

   ``problem="supervised"`` is deprecated and will be removed in a future version. It is accepted for now and emits a ``FutureWarning``. Use ``problem="classification"`` in new code and update existing code before the old value is removed. The problem CSV takes its name from this value, so ``supervised.csv`` becomes ``classification.csv``.

.. code-block:: python

   # Before (deprecated)
   encoder = Clusters(normalize=False)
   encoder = Clusters(problem="supervised")

   # After
   encoder = Clusters()
   encoder = Clusters(problem="classification")

See :ref:`deprecated-parameters-1-4-3`.

.. list-table::
   :header-rows: 1
   :class: wide-reference

   * - Parameter
     - Type and allowed values
     - Default
     - Description and effects
     - Strategy
   * - ``problem``
     - str or ``None``: ['classification', 'unsupervised', 'regression']
     - None (resolves to 'classification')
     - The type of problem, defining how the images are grouped.
     - All
   * - ``verbose``
     - bool or ``None``
     - None (resolves to False)
     - Show execution details in the terminal.
     - All
   * - ``algorithm``
     - str: ['kmeans', 'gaussianMix', 'aggloKNN', 'mixMethod', 'kde', 'kmedoids', 'factor']
     - ``'kmeans'``
     - Algorithm / technique used to generate the latent representation that is later converted into an image.
     - All
   * - ``n_clusters``
     - Positive integer; ``'auto'`` or a list of candidate integers where supported
     - ``None`` → 16
     - Number of clusters or latent components used to represent the data. With the default ``image_size``, the canvas is the smallest square that holds one cell per cluster or component. It can also be ``'auto'`` or a list of candidate integers for automatic selection based on SSIM stability. Automatic selection is not available for ``aggloKNN``, and ``kde`` does not use this parameter.
     - ['kmeans', 'gaussianMix', 'aggloKNN', 'mixMethod', 'kmedoids', 'factor']
   * - ``random_seed``
     - Integer
     - ``None`` → 1
     - Seed for reproducibility.
     - ['kmeans', 'kmedoids', 'gaussianMix', 'factor', 'mixMethod']
   * - ``n_init``
     - Positive integer or ``'auto'``
     - ``None`` → 'auto'
     - Number of initializations for k-means and Gaussian mixtures. Gaussian Mixture resolves ``"auto"`` to 1 initialization.
     - ['kmeans', 'gaussianMix', 'mixMethod']
   * - ``max_iter``
     - integer
     - ``None`` → 300
     - Maximum number of iterations for ``kmeans``, ``gaussianMix``, and ``kmedoids``.
     - ['kmeans', 'gaussianMix', 'mixMethod', 'kmedoids']
   * - ``algorithmMethod``
     - ['lloyd', 'elkan']
     - ``None`` → 'lloyd'
     - Variant of the k-means algorithm used by ``kmeans``.
     - ['kmeans', 'mixMethod']
   * - ``covariance_type``
     - ['full', 'tied', 'diag', 'spherical']
     - ``None`` → 'full'
     - Covariance type used by the Gaussian Mixture model.
     - ['gaussianMix', 'mixMethod']
   * - ``ensamMethod``
     - ['kmeans', 'gaussianMix', 'aggloKNN', 'kmedoids', 'factor']
     - ``None``; explicit list required for MixMethod
     - List of methods used when ``algorithm='mixMethod'``. Each method corresponds to one image channel. Methods cannot be repeated and the list length must be between 1 and 3.
     - ['mixMethod']
   * - ``bandwidth``
     - float
     - ``None`` → 1.0
     - Bandwidth used in kernel density estimation.
     - ['kde']
   * - ``kernel``
     - ['gaussian', 'tophat', 'epanechnikov', 'exponential', 'linear', 'cosine']
     - ``None`` → 'gaussian'
     - Kernel type used by the KDE algorithm.
     - ['kde']
   * - ``metric``
     - For ``kmedoids`` and ``kde``: ['euclidean', 'manhattan', 'chebyshev']; for ``aggloKNN``: ['euclidean', 'manhattan', 'cosine']; for ``mixMethod``: ['euclidean', 'manhattan']
     - ``None`` → 'euclidean'
     - Selects a distance for supported strategies. The constructor maps ``"manhattan"`` to ``"cityblock"``.
     - ['kde', 'aggloKNN', 'kmedoids', 'mixMethod']
   * - ``RBFMethod``
     - [True, False]
     - ``None`` → False
     - Applies an RBF to centroid or medoid distances in k-means, k-medoids, and their eligible mixMethod channels.
     - ['kmeans', 'kmedoids', 'mixMethod']
   * - ``format``
     - str: ['png', 'npy', 'both']
     - ``'png'``
     - Keyword-only native export format. See :ref:`native-image-export`.
     - All
   * - ``npy_dtype``
     - str: ['uint8', 'float64']
     - ``'uint8'``
     - Keyword-only NPY dtype. The float64 option stores raster values before quantization and requires NPY or dual export.
     - All
   * - ``image_size``
     - Keyword-only; ``"default"``, ``"squared"``, ``"auto"`` or a tuple ``(height, width)`` of positive integers
     - ``"default"`` → ``"squared"``
     - Canvas in pixels, decided in ``fit``. It must hold one cell per cluster, per feature in ``kde`` or per fitted component in ``factor``, or ``fit`` raises ``ValueError``. ``"squared"`` is the smallest square that holds them. ``"auto"`` is the smallest area with ``height <= width <= 2 * height``, ties to the squarest one. A single integer raises ``TypeError``. It does not change how ``n_clusters="auto"`` or a list picks the number of clusters.
     - All
   * - ``normalize``
     - **Deprecated.** Supplying any non-None value emits ``FutureWarning``.
     - ``None``
     - Deprecated since 1.3.3; omit it. It has no effect, because Clusters always uses its fitted StandardScaler.
     - All

``"auto"`` can produce a rectangle. A network that needs square inputs, or the patch size of a Vision Transformer, may not accept it. It is geometry only and optimizes no metric. See :ref:`choose-image-size`.

.. list-table::
   :header-rows: 1

   * - Cells
     - ``"squared"``
     - ``"auto"``
   * - 10
     - 4 × 4
     - 3 × 4
   * - 30
     - 6 × 6
     - 5 × 6
   * - 50
     - 8 × 8
     - 5 × 10

Parameter selection and recommended configurations
--------------------------------------------------

Recommended starting configuration
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

Start with a fixed component count compatible with the sample count and
the meaning of the representation. A small fixed count limits cost and
makes construction predictable. The effective count of 16 for strategies
that use it is a constructor choice. Select changes on TRAIN/validation.
The seven strategy guides under :doc:`instance_centric_encoding` give
strategy-specific examples.

Published configuration / research context
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

No exact published configuration is established for these teaching
examples. See :ref:`clusters-preprint` for current research context.

When to change these parameters
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

Change component count, distance, covariance or channel composition
according to the selected latent quantity and available TRAIN data.
The notes below distinguish applicable options and the cost of automatic
component selection.

Choose a strategy
~~~~~~~~~~~~~~~~~

``algorithm`` decides what a cell of the image measures. Each guide explains its options one by one:

* ``kmeans`` measures the distance to the mean point of each group. It is the default and suits compact groups. See :doc:`clusters_kmeans`.
* ``kmedoids`` measures the distance to a real TRAIN observation of each group. It admits other distances and is less sensitive to outliers than a mean. See :doc:`clusters_kmedoids`.
* ``gaussianMix`` gives the probability of each component. Use it for groups that overlap or have different shapes. See :doc:`clusters_gaussian_mixture`.
* ``aggloKNN`` gives the share of neighbors that belong to each hierarchical group. It has no random component and does not admit automatic selection. See :doc:`clusters_agglomerative_knn`.
* ``kde`` gives the density of each feature at the observed value. It is the only strategy with one cell per feature, and it does not use ``n_clusters``. See :doc:`clusters_kde`.
* ``factor`` gives the score of each latent factor, which can be negative before scaling. The number of factors must be smaller than the number of features. See :doc:`clusters_factor_analysis`.
* ``mixMethod`` combines one to three of the other strategies, except ``kde``, as RGB channels. See :doc:`clusters_mixmethod`.

The constructor raises ``ValueError`` if you set an option that the selected strategy does not use.

.. _clusters-members:

Methods
-------

.. raw:: html

   <span id="properties-methods"></span>

Call the methods with parentheses. The table shortens the signatures, and each name links to the full one.

.. list-table::
   :header-rows: 1
   :widths: 34 37 29
   :class: api-page

   * - Method
     - Result or effect
     - Example or guide
   * - :py:meth:`fit(data) <TINTOlib.abstractImageMethod.AbstractImageMethod.fit>`
     - Learns from TRAIN and updates the encoder. Writes no files.
     - :ref:`Basic usage <clusters-lifecycle-example>`
   * - :py:meth:`transform(data, folder) <TINTOlib.abstractImageMethod.AbstractImageMethod.transform>`
     - Writes the images and their CSV. Does not fit again.
     - :ref:`Basic usage <clusters-lifecycle-example>`
   * - :py:meth:`fit_transform(data, folder) <TINTOlib.abstractImageMethod.AbstractImageMethod.fit_transform>`
     - Learns from TRAIN and writes its images in one call.
     - :ref:`native-image-export`
   * - :py:meth:`saveHyperparameters(filename) <TINTOlib.abstractImageMethod.AbstractImageMethod.saveHyperparameters>`
     - Writes the configuration and the learned state to a pickle.
     - :ref:`Basic usage <clusters-lifecycle-example>`
   * - :py:meth:`loadHyperparameters(filename) <TINTOlib.clusters.Clusters.loadHyperparameters>`
     - Replaces the state of the encoder with that of a trusted pickle.
     - :ref:`Basic usage <clusters-lifecycle-example>`
   * - :py:meth:`get_entity_coordinates(...) <TINTOlib.clusters.Clusters.get_entity_coordinates>`
     - Same table as ``entity_coordinates_``, with optional padding cells and unused channels.
     - :ref:`clusters-inspection`
   * - :py:meth:`createImage(x, y, folder) <TINTOlib.clusters.Clusters.createImage>`
     - Writes images from values that the strategy has already transformed.
     - :ref:`Basic usage <clusters-lifecycle-example>`

Properties
----------

Read the properties after ``fit``, without parentheses. Each name links to its
full description. :doc:`encoder_members` compares the twelve encoders.

Before ``fit`` they raise ``RuntimeError``. An encoder saved with an earlier version can lack part of the information. See :ref:`inspection-limits`.

The seven strategies share these members. The page of each strategy says what a
cell represents.

.. list-table::
   :header-rows: 1
   :widths: 33 38 29
   :class: api-page

   * - Property
     - Value and conditions
     - Example or guide
   * - :py:attr:`~TINTOlib.abstractImageMethod.AbstractImageMethod.fitted_state_`
     - ``dict``. Copy of the learned state, with the strategy and the entities of each channel.
     - :ref:`inspect-fitted-state`
   * - :py:attr:`~TINTOlib.abstractImageMethod.AbstractImageMethod.intensity_bounds_`
     - ``dict`` with the bounds of each active channel. ``None`` if no channel has them, as with a zero RBF bandwidth.
     - :ref:`clusters-inspection`
   * - :py:attr:`~TINTOlib.clusters.Clusters.entity_coordinates_`
     - ``DataFrame`` with the cell of each learned entity.
     - :ref:`clusters-inspection`
   * - :py:attr:`~TINTOlib.clusters.Clusters.spatial_metadata_`
     - ``dict`` with the shape of the grid and its channels.
     - :ref:`clusters-inspection`

Algorithm Notes
---------------

.. _clusters-kmeans:

K-means
~~~~~~~

See :doc:`clusters_kmeans` for the strategy-specific example and parameter table.

``algorithm="kmeans"`` encodes distances to fitted centroids.
Set ``n_clusters``, ``random_seed``, ``n_init``,
``max_iter``, or ``algorithmMethod`` as needed.
``RBFMethod=True`` converts distances to similarities with a fitted
bandwidth. With zero fitted bandwidth, zero-distance cells map to one
and other distances map to zero before intensity scaling.

.. _clusters-kmedoids:

K-medoids
~~~~~~~~~

See :doc:`clusters_kmedoids` for the strategy-specific example and parameter table.

``algorithm="kmedoids"`` uses a PAM-like fitting procedure and
encodes distances to the resulting medoids. The relevant options are
``n_clusters``, ``random_seed``, ``max_iter``, ``metric``
and ``RBFMethod``.

.. _clusters-gaussian-mixture:

Gaussian Mixture
~~~~~~~~~~~~~~~~

See :doc:`clusters_gaussian_mixture` for the strategy-specific example and parameter table.

``algorithm="gaussianMix"`` encodes posterior probabilities for
the fitted components. Use ``n_clusters`` to set the component count.
Control fitting with ``random_seed``, ``n_init``, ``max_iter``
and ``covariance_type``.

.. _clusters-agglomerative-knn:

Agglomerative Clustering + KNN
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

See :doc:`clusters_agglomerative_knn` for the strategy-specific example and parameter table.

``algorithm="aggloKNN"`` applies L2 normalization and fits
agglomerative clustering with complete linkage and a nearest-neighbor
connectivity graph. A KNN classifier trained on those cluster labels
provides probabilities for the raster. Select a fixed ``n_clusters``
and a supported ``metric``. The cluster labels come from fitting on
features.

.. _clusters-kde:

Kernel Density Estimation
~~~~~~~~~~~~~~~~~~~~~~~~~

See :doc:`clusters_kde` for the strategy-specific example and parameter table.

``algorithm="kde"`` estimates one density per feature and evaluates
it for each observation. The default raster size depends on the number of
input features. Configure ``bandwidth``, ``kernel`` and ``metric``.
Use a positive numeric bandwidth. This strategy does not use a cluster
count and is unavailable as a MixMethod channel.

.. _clusters-factor-analysis:

Factor Analysis
~~~~~~~~~~~~~~~

See :doc:`clusters_factor_analysis` for the strategy-specific example and parameter table.

``algorithm="factor"`` encodes continuous latent component scores.
Set ``n_clusters`` to the number of components and use
``random_seed`` to control fitting. For a fixed count in standalone
Factor Analysis, fitting rejects values greater than the feature count
minus one. Automatic selection filters candidates to values strictly
below the feature count minus one, including when MixMethod uses Factor
Analysis.

.. _clusters-mixmethod:

MixMethod
~~~~~~~~~

See :doc:`clusters_mixmethod` for the strategy-specific example and parameter table.

``algorithm="mixMethod"`` yields a three-channel raster.
``ensamMethod`` must contain one to three distinct strategy names
from ``"kmeans"``, ``"kmedoids"``, ``"gaussianMix"``,
``"aggloKNN"`` and ``"factor"``. The selected strategies share a
component count, with channel-specific representation and intensity
scaling. The channel list order determines the RGB order. Use only
parameters applicable to those channels. In particular, ``metric``
is available with agglomerative clustering or k-medoids and accepts
``"euclidean"`` or ``"manhattan"`` in this combined mode.

.. _clusters-auto-selection:

Automatic component selection
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

For k-means, k-medoids, Gaussian Mixture, Factor Analysis and MixMethod,
``n_clusters="auto"`` evaluates the default candidates
``[9, 16, 25, 36, 49, 64, 81]`` before any Factor Analysis filter.
A list of integer candidates replaces the default set. The selector
fits with six seeds per candidate and compares generated images using
SSIM. Up to 10,000 rows per candidate are used, or 2,000 for MixMethod.
The full default set entails 42 candidate fits before the final fit.
Provide a fixed count or a short feasible list when the cost matters.
SSIM in this procedure measures representation stability across seeds.

Detailed reference
------------------

.. raw:: html

   <span id="functions"></span>

The shared methods
:py:meth:`~TINTOlib.abstractImageMethod.AbstractImageMethod.fit`,
:py:meth:`~TINTOlib.abstractImageMethod.AbstractImageMethod.transform`,
:py:meth:`~TINTOlib.abstractImageMethod.AbstractImageMethod.fit_transform`
and :py:meth:`~TINTOlib.abstractImageMethod.AbstractImageMethod.saveHyperparameters`
return ``None``. Clusters defines the following additional public
method and load override.

.. py:method:: TINTOlib.clusters.Clusters.loadHyperparameters(filename="objs.pkl")

   Restore and validate Clusters state from a trusted pickle.

   .. rubric:: Parameters

   .. container:: api-parameters

      ``filename``
         File path accepted by Python ``open``. **Default** ``"objs.pkl"``.

         Specify a trusted pickle containing the saved state of a
         compatible encoder.

   .. rubric:: Returns

   ``None``.

   .. rubric:: Raises

   ``TypeError``
      The saved state is not a dictionary.

   ``ValueError``
      The fitted flag is not Boolean or the saved NPY dtype is invalid.

   ``RuntimeError``
      A fitted state lacks a compatible, fitted instance-specific
      StandardScaler.

   .. rubric:: Notes

   This override validates the state before updating attributes. Older
   states without ``npy_dtype`` use ``"uint8"``. A fitted legacy state
   missing its fitted scaler requires retraining. States without ``format``
   load with ``"png"``; set ``format`` after loading if you relied on another
   value. The call writes no files.

   .. rubric:: Examples

   See :ref:`the Clusters usage example <clusters-lifecycle-example>`.

   .. rubric:: See also

   :py:meth:`~TINTOlib.abstractImageMethod.AbstractImageMethod.saveHyperparameters`,
   :py:meth:`~TINTOlib.abstractImageMethod.AbstractImageMethod.loadHyperparameters`.

.. py:method:: TINTOlib.clusters.Clusters.createImage(x, y, folder)

   Rasterize already transformed strategy values using fitted intensity
   scalers.

   .. rubric:: Parameters

   .. container:: api-parameters

      ``x``
         2D NumPy array or nonempty list of 2D NumPy arrays. **Required**.

         Supply strategy-transformed values before intensity scaling. For
         MixMethod supply channel arrays with equal row counts.

      ``y``
         One-dimensional array-like, single-column table or ``None``.
         **Required**.

         Supply matching target rows, or ``None`` where no class directory
         is needed.

      ``folder``
         Output directory path in the public signature. **Required**.

         The writer uses the destination state established by the enclosing
         transform and does not select the output directory from this
         argument.

   .. rubric:: Returns

   ``None``.

   .. rubric:: Raises

   ``ValueError``
      An empty channel list, a non-2D array, unequal channel row counts
      or invalid target dimensions or length.

   .. rubric:: Notes

   Writes rasters, using fitted scalers and the encoder export state. Use
   ``transform(data, folder)`` for the public split workflow, including
   destination validation, route tracking, CSVs and rollback.

   .. rubric:: Examples

   The :ref:`Clusters usage example <clusters-lifecycle-example>` uses the
   enclosing transform workflow.

   .. rubric:: See also

   :py:meth:`~TINTOlib.abstractImageMethod.AbstractImageMethod.transform`,
   :ref:`native-image-export`.

.. _clusters-inspection:

Inspect the learned cells
~~~~~~~~~~~~~~~~~~~~~~~~~

Each cell of a Clusters raster represents a learned entity, such as a centroid
or a factor. Only KDE cells correspond to one input feature.

.. py:property:: TINTOlib.clusters.Clusters.entity_coordinates_

   Read-only ``pandas.DataFrame`` with one row per learned entity in the
   active channels. It is equivalent to ``get_entity_coordinates()``.

.. py:method:: TINTOlib.clusters.Clusters.get_entity_coordinates(*, include_padding=False, include_empty_channels=False)

   Return the cell of each learned entity.

   .. rubric:: Parameters

   .. container:: api-parameters

      ``include_padding``
         ``bool``. **Default** ``False``.

         Add the zero-filled cells that complete the canvas.

      ``include_empty_channels``
         ``bool``. **Default** ``False``.

         Add the unused RGB channels of MixMethod.

   .. rubric:: Returns

   A new ``pandas.DataFrame``. Its columns include ``channel``,
   ``cell_status``, ``row``, ``column``, ``entity_id``, ``entity_type`` and
   ``score_semantics``. ``feature`` has a value only for KDE.

   .. rubric:: Raises

   ``RuntimeError``
      The encoder is not fitted, or its state is incomplete or inconsistent.

   .. rubric:: See also

   :ref:`inspect-geometry`.

.. py:property:: TINTOlib.clusters.Clusters.spatial_metadata_

   Read-only dictionary with the grid shape, the layout, the NPY data type and
   the channels.

``intensity_bounds_`` contains the minimum and maximum of each entity before
intensity scaling, as learned on TRAIN. It is a dictionary with one entry per
active channel. A channel with a zero RBF bandwidth has no learned bounds.
``intensity_bounds_`` is ``None`` when no active channel has them.

Basic usage
-----------

.. _clusters-lifecycle-example:

Fit on a small training cohort, save the fitted configuration, and
restore it on a separate instance before exporting validation rasters.

.. code-block:: python

   import pandas as pd
   from TINTOlib.clusters import Clusters

   train = pd.DataFrame({
       "a": [0.0, 0.1, 0.2, 0.8, 0.9, 1.0],
       "b": [0.2, 0.0, 0.4, 0.6, 1.0, 0.8],
       "class_id": [0, 0, 0, 1, 1, 1],
   })
   validation = pd.DataFrame({
       "a": [0.15, 0.85], "b": [0.3, 0.7], "class_id": [0, 1],
   })

   encoder = Clusters(n_clusters=2, random_seed=1, format="both")
   encoder.fit(train)
   encoder.saveHyperparameters("clusters.pkl")

   restored = Clusters()
   restored.loadHyperparameters("clusters.pkl")
   restored.transform(validation, "clusters_validation")

Advanced usage
--------------

Reuse the numeric training and validation tables above. The first
channel encodes k-means distances and the second encodes mixture
probabilities. The third is zero-filled.

.. code-block:: python

   mixed = Clusters(
       algorithm="mixMethod", ensamMethod=["kmeans", "gaussianMix"],
       n_clusters=2, random_seed=1, format="both", npy_dtype="float64",
   )
   mixed.fit_transform(train, "mixed_train")
   mixed.transform(validation, "mixed_validation")

Expected output structure
-------------------------

With two fitted components, each raster is padded to two rows and two
columns. The basic example writes ``uint8`` HW arrays and grayscale
PNG files. The mixed example writes RGB PNG files and ``float64``
arrays of shape ``(2, 2, 3)`` in HWC layout.

.. code-block:: text

   clusters_validation/
       png/00/000000.png
       png/01/000001.png
       npy/00/000000.npy
       npy/01/000001.npy
       classification.csv
       image_exports.csv

The problem CSV points to PNG files. The manifest pairs PNG and NPY
routes. Clusters writes no feature coordinates CSV. Dual export requires
new or empty destinations. See :ref:`native-image-export` for the
single-format and dual layouts and rollback behavior.

Implementation improvements in 1.4.2
------------------------------------

Historical comparison between versions 1.4.1 and 1.4.2.

.. list-table::
   :header-rows: 1
   :class: wide-reference

   * - Aspect
     - Version 1.4.1
     - Version 1.4.2
     - Effect on use
   * - State inspection
     - The fitted models had no public view of cells or bounds.
     - ``entity_coordinates_``, ``spatial_metadata_``, ``intensity_bounds_`` and ``fitted_state_`` describe them.
     - Read-only. The encoding does not change.
   * - Changes after fitting
     - Editing ``algorithm``, ``metric`` or related settings on a fitted encoder went unnoticed.
     - ``fitted_state_`` and ``intensity_bounds_`` raise ``RuntimeError`` when the settings contradict the fitted model.
     - Fit again after changing the configuration.

In that release, the seven strategies, their intensity scaling and the export data types were the same as in version 1.4.1, and fitting again was not required.

The checks on ``format="both"`` destinations and the state properties are common to all encoders. See :ref:`dual-export-destination` and :doc:`model_inspection`.

Limitations and reproducibility
-------------------------------

The ``float64`` export retains raster values after fitted latent
and intensity transformations and before clipping and rounding. Holdout
values may fall outside [0, 255]. These arrays encode transformed values
and padding. Recovery of the original tabular variables is outside the
raster export contract. The default ``uint8`` arrays contain the
quantized PNG raster values. Keep the seed, training cohort, component
selection and channel order fixed when comparing outputs. ``transform``
requires the columns of ``fit``, with the same names and order. Saved states
that do not record the column names are not checked.

Blog & Tutorials
----------------

* `Part 1 - From Clusters to Pixels: Unsupervised Synthetic Image Generation in TINTOlib <https://www.manuelcastillo.eu/blog/2026/07/20-clusters-to-pixels-unsupervised-synthetic-images/>`__. Foundations of the Clusters strategies and how to choose one.
* `Part 2 — Distance-Based Encodings in TINTOlib: k-Means, k-Medoids and aggloKNN <https://www.manuelcastillo.eu/blog/2026/07/24-distance-based-encodings-kmeans-kmedoids-aggloknn/>`__. Explains the k-means, k-medoids and aggloKNN encodings.
* `Part 3 — Probabilities, Densities and Latent Factors in TINTOlib: gaussianMix, KDE and Factor Analysis <https://www.manuelcastillo.eu/blog/2026/08/06-probabilities-densities-latent-factors-gaussianmix-kde-factor/>`__. Explains mixture probabilities, feature densities and latent factor scores.
* `Part 4 — RGB Fusion and Structural Stability in TINTOlib: mixMethod and SSIM-Based Automatic Selection <https://www.manuelcastillo.eu/blog/2026/08/08-rgb-fusion-structural-stability-mixmethod-ssim/>`__. Explains channel fusion and the SSIM criterion behind ``n_clusters="auto"``.
* `Understanding Pixel Values, Precision and Data Types in TINTOlib <https://www.manuelcastillo.eu/blog/2026/12/14-tintolib-pixel-values-precision/>`__. Pixel values, precision and data types in version 1.4.1. It describes the earlier batch-dependent IGTD scale, which version 1.4.2 replaces with bounds learned on TRAIN.

.. _clusters-citation:

References
----------

.. Historical HTML fragment, local to this page.

.. raw:: html

   <span id="citation"></span>

.. include:: _includes/references/clusters-section.inc

See :doc:`instance_centric_encoding` for the strategy guides.

Additional references
---------------------

.. include:: /_includes/references/additional-ssim.inc

Defines SSIM, the index used to compare images across seeds when ``n_clusters`` is selected automatically.
