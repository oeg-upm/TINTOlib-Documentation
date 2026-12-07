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
     - Number of clusters or latent components used to represent the data. The image side is computed from the square root of this value, rounded up when necessary. It can also be ``'auto'`` or a list of candidate integers for automatic selection based on SSIM stability. This option is not available for ``kde`` or ``aggloKNN``.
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

Parameter selection and recommended configurations
--------------------------------------------------

Recommended starting configuration
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

Use a fixed K of four in the six-feature example to limit fitting cost. Automatic selection is available for this strategy. It fits six seeds per candidate and compares SSIM. See :ref:`clusters-auto-selection` for the cost and candidate rules. No exact published parameter recipe is established here.

When to change these parameters
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

Use at least as many training observations as centroids. Enable RBF to express proximity as similarity. The bandwidth comes from the fitted distances; zero bandwidth maps zero distances to one and other distances to zero before intensity scaling.

Functions
---------

Use :py:meth:`~TINTOlib.abstractImageMethod.AbstractImageMethod.fit` on TRAIN, :py:meth:`~TINTOlib.abstractImageMethod.AbstractImageMethod.transform` to write a split, and :py:meth:`~TINTOlib.abstractImageMethod.AbstractImageMethod.fit_transform` for one fit-and-export call. These methods return ``None``. For fitted state, see :py:meth:`~TINTOlib.abstractImageMethod.AbstractImageMethod.saveHyperparameters` and :py:meth:`~TINTOlib.abstractImageMethod.AbstractImageMethod.loadHyperparameters`.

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

References
----------

.. Historical HTML fragment, local to this page.

.. raw:: html

   <span id="citation"></span>

.. include:: _includes/references/clusters-section.inc

See :doc:`clusters` for the shared class API and :doc:`instance_centric_encoding` for the family overview.
