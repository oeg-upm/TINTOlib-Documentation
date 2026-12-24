K-means
=======

Overview
--------

The latent vector contains Euclidean distances to the fitted centroids in standardized feature space. The fitted scaler and centroids are reused for validation. Standalone k-means orders centers by proximity before rasterization.

For positive bandwidth :math:`\sigma`, the optional radial basis function
maps distance :math:`d` to :math:`\exp(-d^2/(2\sigma^2))`. The fitted
bandwidth is the average training distance. At zero bandwidth, exact
matches have similarity one and other observations have similarity zero.

Input requirements
------------------

Pass numeric TRAIN and validation DataFrames with the same feature columns, or equivalent CSV paths. For supervised workflows the numeric target is last. Unsupervised workflows receive only features. Clusters fits a StandardScaler before fitting the strategy.

Synthetic image examples
------------------------

.. figure:: /_static/synthetic-images/clusters-strategies/kmeans.png
   :target: _static/synthetic-images/clusters-strategies/kmeans.png
   :alt: A square grayscale grid of centroid-distance levels.
   :class: encoder-illustration

   K-means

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

This is :py:class:`~TINTOlib.clusters.Clusters` with ``algorithm="kmeans"``. The canonical class signature and common output controls are documented in :doc:`clusters`.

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
     - str: ``'kmeans'``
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
   * - ``n_init``
     - Positive integer or ``'auto'``
     - ``None`` → 'auto'
     - Number of initializations for k-means and Gaussian mixtures. Gaussian Mixture resolves ``"auto"`` to 1 initialization.
   * - ``max_iter``
     - integer
     - ``None`` → 300
     - Maximum number of iterations for ``kmeans``, ``gaussianMix``, and ``kmedoids``.
   * - ``algorithmMethod``
     - ['lloyd', 'elkan']
     - ``None`` → 'lloyd'
     - Variant of the k-means algorithm used by ``kmeans``.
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

Use at least as many training observations as centroids. Enable RBF to express proximity as similarity. The bandwidth comes from the fitted distances; zero bandwidth maps zero distances to one and other distances to zero before intensity scaling.

Clustering options
~~~~~~~~~~~~~~~~~~

These options change the learned centroids:

* ``n_clusters`` sets how many values describe each observation. With the default ``image_size``, the side of the image is its square root, rounded up, and a perfect square such as 16 or 25 leaves no empty cells. A larger number gives more detail and takes longer to fit.
* ``n_clusters="auto"`` or a list of integers compares several numbers during ``fit``. It fits six seeds per candidate and measures how stable the images are, not how well a model predicts. See :ref:`clusters-auto-selection`.
* ``algorithmMethod="lloyd"`` computes every distance in each iteration. It is the default. ``"elkan"`` skips distances that cannot change the result and uses more memory. Both minimize the same objective, so the choice mainly affects the running time.
* ``n_init`` is the number of starts with different centroids. The best result is kept. ``"auto"`` uses one start with the k-means++ initialization of scikit-learn. More starts reduce the dependence on the seed and take proportionally longer.
* ``max_iter`` limits the iterations of each start. Increase it if scikit-learn warns that it did not converge.
* ``random_seed`` sets the initial centroids. Another seed can give other groups.

Distance or similarity
~~~~~~~~~~~~~~~~~~~~~~

``RBFMethod`` changes the drawn value without changing the centroids:

* ``RBFMethod=False`` draws the distance to each centroid. A near centroid gives a low value.
* ``RBFMethod=True`` draws a similarity that decreases with the distance, so a near centroid gives a high value. The bandwidth is the mean distance measured on TRAIN. If that mean is zero, ``intensity_bounds_`` is ``None``.

K-means always uses the Euclidean distance and does not admit ``metric``. The cells follow the proximity between centroids.

``format`` and ``npy_dtype`` change only the exported files. ``"uint8"`` stores the same levels as the PNG and ``"float64"`` the values before quantization. See :ref:`native-export-parameters`.

.. _clusters-kmeans-members:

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
     - :ref:`clusters-kmeans-basic-usage`
   * - :py:meth:`transform(data, folder) <TINTOlib.abstractImageMethod.AbstractImageMethod.transform>`
     - Writes the images and their CSV. Does not fit again.
     - :ref:`clusters-kmeans-basic-usage`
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

After fitting, ``entity_coordinates_`` returns one row per centroid. ``intensity_bounds_`` is ``None`` if RBF is active and its bandwidth is zero. :ref:`clusters-members` lists the members shared by the seven strategies.

.. list-table::
   :header-rows: 1
   :widths: 33 38 29
   :class: api-page

   * - Property
     - Value and conditions
     - Example or guide
   * - :py:attr:`~TINTOlib.abstractImageMethod.AbstractImageMethod.fitted_state_`
     - ``dict``. Includes ``cluster_order``, the centroid drawn in each cell, and ``rbf_bandwidths``.
     - :ref:`inspect-fitted-state`
   * - :py:attr:`~TINTOlib.abstractImageMethod.AbstractImageMethod.intensity_bounds_`
     - ``dict`` with the minimum and maximum distance or similarity to each centroid on TRAIN. ``None`` if RBF is active and its bandwidth is zero, or if the saved state lacks them.
     - :ref:`clusters-inspection`
   * - :py:attr:`~TINTOlib.clusters.Clusters.entity_coordinates_`
     - ``DataFrame`` with one row per centroid. ``entity_type`` is ``"centroid"``, an average point that need not be an observation.
     - :ref:`clusters-inspection`
   * - :py:attr:`~TINTOlib.clusters.Clusters.spatial_metadata_`
     - ``dict`` with the shape of the grid and its channels.
     - :ref:`clusters-inspection`

.. _clusters-kmeans-basic-usage:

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
   root = Path(mkdtemp(prefix="clusters_kmeans-"))
   encoder = Clusters(algorithm="kmeans", n_clusters=4, random_seed=42, format="both")
   encoder.fit(train)
   encoder.transform(train, str(root / "train"))
   encoder.transform(validation, str(root / "validation"))

Advanced usage
--------------

Reuse the TRAIN and validation inputs above to fit an alternative configuration and inspect prequantization values.

.. code-block:: python

   alternative = Clusters(
       algorithm="kmeans", n_clusters=4, random_seed=42, RBFMethod=True,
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

.. include:: /_includes/references/additional-lloyd.inc

Describes the iterative algorithm selected by default with ``algorithmMethod="lloyd"`` and computed with scikit-learn.

.. include:: /_includes/references/additional-ssim.inc

Defines SSIM, the index used to compare images across seeds when ``n_clusters`` is selected automatically.
