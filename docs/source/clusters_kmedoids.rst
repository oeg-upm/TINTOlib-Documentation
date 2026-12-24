K-medoids
=========

Overview
--------

Medoids are selected from training observations in standardized feature space. A validation observation is represented by its distances to those medoids; the standalone raster orders medoids by proximity.

For positive bandwidth :math:`\sigma`, the optional radial basis function
maps distance :math:`d` to :math:`\exp(-d^2/(2\sigma^2))`. The fitted
bandwidth is the average training distance. At zero bandwidth, exact
matches have similarity one and other observations have similarity zero.

Input requirements
------------------

Pass numeric TRAIN and validation DataFrames with the same feature columns, or equivalent CSV paths. For supervised workflows the numeric target is last. Unsupervised workflows receive only features. Clusters fits a StandardScaler before fitting the strategy.

Synthetic image examples
------------------------

.. figure:: /_static/synthetic-images/clusters-strategies/kmedoids.png
   :target: _static/synthetic-images/clusters-strategies/kmedoids.png
   :alt: A grayscale grid with dark and light medoid-distance cells.
   :class: encoder-illustration

   K-medoids

This panel is cropped from the historical
:ref:`instance-centric-encoding-gallery`. It illustrates the strategy
without representing a result of the examples below or supporting a
comparative performance claim.

Import Clusters
---------------

.. code-block:: python

   from TINTOlib.clusters import Clusters

Class signature
---------------

This is :py:class:`~TINTOlib.clusters.Clusters` with ``algorithm="kmedoids"``. The canonical class signature and common output controls are documented in :doc:`clusters`.

Hyperparameters & Configuration
-------------------------------

.. list-table::
   :header-rows: 1
   :class: wide-reference

   * - Parameter
     - Type and allowed values
     - Default
     - Description and effects
   * - ``algorithm``
     - str: ``'kmedoids'``
     - ``"kmeans"``
     - Select this strategy explicitly.
   * - ``problem``
     - str or ``None``: ['classification', 'unsupervised', 'regression']
     - None (resolves to 'classification')
     - The type of problem, defining how the images are grouped.
   * - ``verbose``
     - bool or ``None``
     - None (resolves to False)
     - Show execution details in the terminal.
   * - ``n_clusters``
     - Positive integer; ``'auto'`` or a list of candidate integers where supported
     - ``None`` → 16
     - Number of clusters or latent components used to represent the data. With the default ``image_size``, the image side is its square root, rounded up. ``'auto'`` or a list of integers selects it automatically.
   * - ``random_seed``
     - Integer
     - ``None`` → 1
     - Seed for reproducibility.
   * - ``max_iter``
     - integer
     - ``None`` → 300
     - Maximum number of iterations for ``kmeans``, ``gaussianMix``, and ``kmedoids``.
   * - ``metric``
     - str: ``"euclidean"``, ``"manhattan"``, ``"chebyshev"``
     - ``None`` → 'euclidean'
     - Selects a distance for supported strategies. The constructor maps ``"manhattan"`` to ``"cityblock"``.
   * - ``RBFMethod``
     - [True, False]
     - ``None`` → False
     - Applies an RBF to centroid or medoid distances in k-means, k-medoids, and their eligible mixMethod channels.
   * - ``format``
     - str: ['png', 'npy', 'both']
     - ``'png'``
     - Keyword-only native export format. See :ref:`native-image-export`.
   * - ``npy_dtype``
     - str: ['uint8', 'float64']
     - ``'uint8'``
     - Keyword-only NPY dtype. The float64 option stores raster values before quantization and requires NPY or dual export.
   * - ``image_size``
     - Keyword-only; ``"default"``, ``"squared"``, ``"auto"`` or a tuple ``(height, width)`` of positive integers
     - ``"default"`` → ``"squared"``
     - Canvas in pixels, decided in ``fit``. It must hold one cell per cluster. See :doc:`clusters`.

Parameter selection and recommended configurations
--------------------------------------------------

Recommended starting configuration
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

Use a fixed K of four in the six-feature example to limit fitting cost. Automatic selection is available for this strategy. It fits six seeds per candidate and compares SSIM. See :ref:`clusters-auto-selection` for the cost and candidate rules. No exact published parameter recipe is established here.

When to change these parameters
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

The initializer samples medoids without replacement, so K must not exceed the training row count. The update compares within-cluster distances, which can increase the cost on large clusters. RBF changes the encoded quantity to a similarity.

Distance options
~~~~~~~~~~~~~~~~

``metric`` is used to choose the medoids and to measure the distance that each cell draws:

* ``euclidean`` is the straight-line distance and the default. A large difference in one feature weighs more than several small ones.
* ``manhattan`` adds the absolute differences of all features. It is less sensitive to one extreme feature.
* ``chebyshev`` keeps only the largest difference. Use it when one very different feature is enough to separate two observations.

Clustering options
~~~~~~~~~~~~~~~~~~

These options change the learned medoids:

* ``n_clusters`` sets how many values describe each observation. With the default ``image_size``, the side of the image is its square root, rounded up, and a perfect square such as 16 or 25 leaves no empty cells. A larger number gives more detail and takes longer to fit.
* ``n_clusters="auto"`` or a list of integers compares several numbers during ``fit``. It fits six seeds per candidate and measures how stable the images are, not how well a model predicts. See :ref:`clusters-auto-selection`.
* ``max_iter`` limits the updates of the medoids. The search can stop earlier if they no longer change.
* ``random_seed`` chooses the initial medoids. There is a single start, so it is worth comparing seeds.

Distance or similarity
~~~~~~~~~~~~~~~~~~~~~~

``RBFMethod`` changes the drawn value without changing the medoids:

* ``RBFMethod=False`` draws the distance to each medoid. A near medoid gives a low value.
* ``RBFMethod=True`` draws a similarity that decreases with the distance, so a near medoid gives a high value. The bandwidth is the mean distance measured on TRAIN. If that mean is zero, ``intensity_bounds_`` is ``None``.

``format`` and ``npy_dtype`` change only the exported files. ``"uint8"`` stores the same levels as the PNG and ``"float64"`` the values before quantization. See :ref:`native-export-parameters`.

.. _clusters-kmedoids-members:

Methods
-------

.. raw:: html

   <span id="properties-methods"></span>
   <span id="functions"></span>

Call the methods with parentheses. The table shortens the signatures, and each name links to the full one.

Use :py:meth:`~TINTOlib.abstractImageMethod.AbstractImageMethod.fit` on TRAIN, :py:meth:`~TINTOlib.abstractImageMethod.AbstractImageMethod.transform` to write a split, and :py:meth:`~TINTOlib.abstractImageMethod.AbstractImageMethod.fit_transform` for one fit-and-export call. These methods return ``None``. For fitted state, see :py:meth:`~TINTOlib.abstractImageMethod.AbstractImageMethod.saveHyperparameters` and :py:meth:`~TINTOlib.abstractImageMethod.AbstractImageMethod.loadHyperparameters`.

.. list-table::
   :header-rows: 1
   :widths: 34 37 29
   :class: api-page

   * - Method
     - Result or effect
     - Example or guide
   * - :py:meth:`fit(data) <TINTOlib.abstractImageMethod.AbstractImageMethod.fit>`
     - Learns from TRAIN and updates the encoder. Writes no files.
     - :ref:`clusters-kmedoids-basic-usage`
   * - :py:meth:`transform(data, folder) <TINTOlib.abstractImageMethod.AbstractImageMethod.transform>`
     - Writes the images and their CSV. Does not fit again.
     - :ref:`clusters-kmedoids-basic-usage`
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

After fitting, ``entity_coordinates_`` returns one row per medoid. ``intensity_bounds_`` is ``None`` if RBF is active and its bandwidth is zero. :ref:`clusters-members` lists the members shared by the seven strategies.

.. list-table::
   :header-rows: 1
   :widths: 33 38 29
   :class: api-page

   * - Property
     - Value and conditions
     - Example or guide
   * - :py:attr:`~TINTOlib.abstractImageMethod.AbstractImageMethod.fitted_state_`
     - ``dict``. Includes ``cluster_order``, the medoid drawn in each cell, and ``rbf_bandwidths``.
     - :ref:`inspect-fitted-state`
   * - :py:attr:`~TINTOlib.abstractImageMethod.AbstractImageMethod.intensity_bounds_`
     - ``dict`` with the minimum and maximum distance or similarity to each medoid on TRAIN. ``None`` if RBF is active and its bandwidth is zero, or if the saved state lacks them.
     - :ref:`clusters-inspection`
   * - :py:attr:`~TINTOlib.clusters.Clusters.entity_coordinates_`
     - ``DataFrame`` with one row per medoid. ``entity_type`` is ``"medoid"``, and ``train_row_position`` gives its TRAIN row.
     - :ref:`clusters-inspection`
   * - :py:attr:`~TINTOlib.clusters.Clusters.spatial_metadata_`
     - ``dict`` with the shape of the grid and its channels.
     - :ref:`clusters-inspection`

.. _clusters-kmedoids-basic-usage:

Basic usage
-----------

.. code-block:: python

   from pathlib import Path
   from tempfile import mkdtemp

   import numpy as np
   import pandas as pd
   from TINTOlib.clusters import Clusters

   rng = np.random.default_rng(42)
   data = pd.DataFrame(rng.normal(size=(48, 6)), columns=list("abcdef"))
   data["class_id"] = np.arange(len(data)) % 2
   train, validation = data.iloc[:36], data.iloc[36:]
   root = Path(mkdtemp(prefix="clusters_kmedoids-"))
   encoder = Clusters(algorithm="kmedoids", n_clusters=4, random_seed=42, metric="euclidean", format="both")
   encoder.fit(train)
   encoder.transform(train, str(root / "train"))
   encoder.transform(validation, str(root / "validation"))

Advanced usage
--------------

Reuse the TRAIN and validation inputs above to fit an alternative configuration and inspect prequantization values.

.. code-block:: python

   alternative = Clusters(
       algorithm="kmedoids", n_clusters=4, random_seed=42, metric="manhattan", RBFMethod=True,
       format="npy", npy_dtype="float64",
   )
   alternative.fit(train)
   alternative.transform(validation, str(root / "alternative"))

Expected output
---------------

The basic example writes one PNG/NPY pair per row with 2 × 2 HW geometry. The NPY uses ``uint8``, matching the quantized raster pixel values. Zero padding fills any unused cells. The problem CSV gives PNG paths and targets, and ``image_exports.csv`` pairs the formats. There is no feature-position CSV. The alternative writes scalar or channel-wise ``float64`` prequantization rasters; validation values may extend outside [0, 255]. These are latent raster values after fitted scaling. See :ref:`native-image-export` for directory and CSV conventions.

Limitations and reproducibility
-------------------------------

Record the training cohort, strategy parameters, allowed random seed and dependency versions. The examples describe expected encoding structure. See :doc:`clusters` for persistence and fitted-state errors.

Each cell can be identified with ``entity_coordinates_``, added in version 1.4.2. That version did not change the encoding of this strategy with respect to 1.4.1. See :ref:`clusters-inspection`.

Blog & Tutorials
----------------

* `Part 2 — Distance-Based Encodings in TINTOlib: k-Means, k-Medoids and aggloKNN <https://www.manuelcastillo.eu/blog/2026/07/24-distance-based-encodings-kmeans-kmedoids-aggloknn/>`__. Explains the k-means, k-medoids and aggloKNN encodings.
* `Part 4 — RGB Fusion and Structural Stability in TINTOlib: mixMethod and SSIM-Based Automatic Selection <https://www.manuelcastillo.eu/blog/2026/08/08-rgb-fusion-structural-stability-mixmethod-ssim/>`__. Explains channel fusion and the SSIM criterion behind ``n_clusters="auto"``.

References
----------

.. Historical HTML fragment, local to this page.

.. raw:: html

   <span id="citation"></span>

.. include:: _includes/references/clusters-section.inc

See :doc:`clusters` for the shared class API and :doc:`instance_centric_encoding` for the family overview.

Additional references
---------------------

.. include:: /_includes/references/additional-pam.inc

Describes partitioning around medoids. TINTOlib uses its own PAM-like procedure to find the medoids.

.. include:: /_includes/references/additional-ssim.inc

Defines SSIM, the index used to compare images across seeds when ``n_clusters`` is selected automatically.
