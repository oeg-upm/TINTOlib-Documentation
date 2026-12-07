MixMethod
=========

Overview
--------

Each strategy fits on TRAIN and supplies one channel in the stated list order. Intensity scaling is fitted separately per channel. The output has three channels; every unused channel is zero.

Input requirements
------------------

Pass numeric TRAIN and validation DataFrames with the same feature columns, or equivalent CSV paths. For supervised workflows the numeric target is last. Unsupervised workflows receive only features. Clusters fits a StandardScaler before fitting the strategy.

Synthetic image examples
------------------------

.. figure:: /_static/synthetic-images/clusters-strategies/mixmethod.png
   :target: _static/synthetic-images/clusters-strategies/mixmethod.png
   :alt: A three-by-three RGB grid with green, blue and magenta cells.
   :class: encoder-illustration

   MixMethod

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

This is :py:class:`~TINTOlib.clusters.Clusters` with ``algorithm="mixMethod"``. The canonical class signature and common output controls are documented in :doc:`clusters`.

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
     - str: ``'mixMethod'``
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
   * - ``ensamMethod``
     - ['kmeans', 'gaussianMix', 'aggloKNN', 'kmedoids', 'factor']
     - ``None``; explicit list required for MixMethod
     - List of methods used when ``algorithm='mixMethod'``. Each method corresponds to one image channel. Methods cannot be repeated and the list length must be between 1 and 3. Applies only to the compatible channels.
   * - ``n_clusters``
     - Positive integer; ``'auto'`` or a list of candidate integers where supported
     - ``None`` → 16
     - Shared length of the channel representations before padding.
   * - ``random_seed``
     - Integer
     - ``None`` → 1
     - Seed for reproducibility. Applies only to the compatible channels.
   * - ``n_init``
     - Positive integer or ``'auto'``
     - ``None`` → 'auto'
     - Number of initializations for k-means and Gaussian mixtures. Gaussian Mixture resolves ``"auto"`` to 1 initialization. Applies only to the compatible channels.
   * - ``max_iter``
     - integer
     - ``None`` → 300
     - Maximum number of iterations for ``kmeans``, ``gaussianMix``, and ``kmedoids``. Applies only to the compatible channels.
   * - ``algorithmMethod``
     - ['lloyd', 'elkan']
     - ``None`` → 'lloyd'
     - Variant of the k-means algorithm used by ``kmeans``. Applies only to the compatible channels.
   * - ``covariance_type``
     - ['full', 'tied', 'diag', 'spherical']
     - ``None`` → 'full'
     - Covariance type used by the Gaussian Mixture model. Applies only to the compatible channels.
   * - ``metric``
     - str: ``"euclidean"`` or ``"manhattan"`` when a relevant channel is selected
     - ``None`` → 'euclidean'
     - Selects a distance for supported strategies. The constructor maps ``"manhattan"`` to ``"cityblock"``.
   * - ``RBFMethod``
     - [True, False]
     - ``None`` → False
     - Applies an RBF to centroid or medoid distances in k-means, k-medoids, and their eligible mixMethod channels. Applies only to the compatible channels.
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

Supply one to three distinct strategies from ``"kmeans"``, ``"kmedoids"``, ``"gaussianMix"``, ``"aggloKNN"`` and ``"factor"``. Choose parameters for the union of selected channels only. Covariance requires Gaussian Mixture, RBF requires a distance strategy, and metric applies to agglomerative clustering or k-medoids. Combined geometry requires a shared feasible K. An empty list, repeats or KDE raises an error.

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
   root = Path(mkdtemp(prefix="clusters_mixmethod-"))
   encoder = Clusters(algorithm="mixMethod", ensamMethod=["kmeans", "gaussianMix"], n_clusters=4, random_seed=42, format="both")
   encoder.fit(train)
   encoder.transform(train, str(root / "train"))
   encoder.transform(validation, str(root / "validation"))

Advanced usage
--------------

Reuse the TRAIN and validation inputs above to fit an alternative configuration and inspect prequantization values.

.. code-block:: python

   alternative = Clusters(
       algorithm="mixMethod", ensamMethod=["kmedoids", "factor"], n_clusters=4, random_seed=42, metric="euclidean",
       format="npy", npy_dtype="float64",
   )
   alternative.fit(train)
   alternative.transform(validation, str(root / "alternative"))

Expected output
---------------

The basic example writes one PNG/NPY pair per row with 2 × 2 × 3 HWC geometry. The NPY uses ``uint8``, matching the quantized raster pixel values. Zero padding fills any unused cells. The problem CSV gives PNG paths and targets, and ``image_exports.csv`` pairs the formats. There is no feature-position CSV. The alternative writes scalar or channel-wise ``float64`` prequantization rasters; validation values may extend outside [0, 255]. These are latent raster values after fitted scaling. See :ref:`native-image-export` for directory and CSV conventions.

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
