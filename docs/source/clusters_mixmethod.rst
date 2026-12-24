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
   * - ``image_size``
     - Keyword-only; ``"default"``, ``"squared"``, ``"auto"`` or a tuple ``(height, width)`` of positive integers
     - ``"default"`` → ``"squared"``
     - Canvas in pixels, decided in ``fit``. It must hold one cell per cluster or component; all channels share it. See :doc:`clusters`.

Parameter selection and recommended configurations
--------------------------------------------------

Recommended starting configuration
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

Use a fixed K of four in the six-feature example to limit fitting cost. Automatic selection is available for this strategy. It fits six seeds per candidate and compares SSIM. See :ref:`clusters-auto-selection` for the cost and candidate rules. No exact published parameter recipe is established here.

When to change these parameters
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

Supply one to three distinct strategies from ``"kmeans"``, ``"kmedoids"``, ``"gaussianMix"``, ``"aggloKNN"`` and ``"factor"``. Choose parameters for the union of selected channels only. Covariance requires Gaussian Mixture, RBF requires a distance strategy, and metric applies to agglomerative clustering or k-medoids. Combined geometry requires a shared feasible K. An empty list, repeats or KDE raises an error.

Channel composition
~~~~~~~~~~~~~~~~~~~

``ensamMethod`` lists the strategies. The first goes to the red channel, the second to the green and the third to the blue:

* With one or two strategies, the unused channels are filled with zeros. The image always has three channels.
* All channels share ``n_clusters`` and therefore the grid. The same cell of two channels does not represent the same group.
* Changing the order moves the information between channels, so it creates a different input for a model.

Options of each channel
~~~~~~~~~~~~~~~~~~~~~~~

An option applies to every selected strategy that uses it. The constructor raises ``ValueError`` if none does:

* ``n_clusters`` sets how many values describe each observation. With the default ``image_size``, the side of the image is its square root, rounded up, and a perfect square such as 16 or 25 leaves no empty cells. A larger number gives more detail and takes longer to fit.
* ``n_clusters="auto"`` or a list of integers compares candidates through the three-channel images. With ``factor``, the number must be smaller than the number of features. See :ref:`clusters-auto-selection`.
* ``metric`` applies to ``aggloKNN`` and ``kmedoids``, and both share it. Only ``euclidean`` and ``manhattan`` are valid here. ``cosine`` and ``chebyshev`` are available only in the separate strategies.
* ``RBFMethod`` applies to ``kmeans`` and ``kmedoids``. Each channel learns its own bandwidth.
* ``algorithmMethod`` applies to ``kmeans`` and ``covariance_type`` to ``gaussianMix``. :doc:`clusters_kmeans` and :doc:`clusters_gaussian_mixture` explain their values.
* ``n_init`` applies to ``kmeans`` and ``gaussianMix``, and ``max_iter`` also to ``kmedoids``. ``random_seed`` applies to every strategy except ``aggloKNN``.

The cells of each channel keep the order of the fitted model. The proximity order of the separate K-means and K-medoids strategies is not applied.

``format`` and ``npy_dtype`` change only the exported files. ``"uint8"`` stores the same levels as the PNG and ``"float64"`` the values before quantization. See :ref:`native-export-parameters`.

.. _clusters-mixmethod-members:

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
     - :ref:`clusters-mixmethod-basic-usage`
   * - :py:meth:`transform(data, folder) <TINTOlib.abstractImageMethod.AbstractImageMethod.transform>`
     - Writes the images and their CSV. Does not fit again.
     - :ref:`clusters-mixmethod-basic-usage`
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

After fitting, ``entity_coordinates_`` returns the entities of each active channel, and ``intensity_bounds_`` their bounds. Use ``get_entity_coordinates(include_empty_channels=True)`` to include the unused RGB channels. :ref:`clusters-members` lists the members shared by the seven strategies.

.. list-table::
   :header-rows: 1
   :widths: 33 38 29
   :class: api-page

   * - Property
     - Value and conditions
     - Example or guide
   * - :py:attr:`~TINTOlib.abstractImageMethod.AbstractImageMethod.fitted_state_`
     - ``dict``. Includes ``n_entities_by_channel`` and, with RBF, the bandwidth of each channel.
     - :ref:`inspect-fitted-state`
   * - :py:attr:`~TINTOlib.abstractImageMethod.AbstractImageMethod.intensity_bounds_`
     - ``dict`` with one entry per active channel. A channel with a zero RBF bandwidth has no bounds. ``None`` if no channel has them.
     - :ref:`clusters-inspection`
   * - :py:attr:`~TINTOlib.clusters.Clusters.entity_coordinates_`
     - ``DataFrame`` with one row per channel and entity. The same cell of two channels holds different entities.
     - :ref:`clusters-inspection`
   * - :py:attr:`~TINTOlib.clusters.Clusters.spatial_metadata_`
     - ``dict`` with the shape of the grid and the strategy of each RGB channel.
     - :ref:`clusters-inspection`

.. _clusters-mixmethod-basic-usage:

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

**Known limitation.** With ``ensamMethod=["factor"]`` and fewer TRAIN observations than ``n_clusters``, the canvas can be larger than in 1.4.2, with more padding and no loss of information.

Each cell can be identified with ``entity_coordinates_``, added in version 1.4.2. That version did not change the encoding of this strategy with respect to 1.4.1. See :ref:`clusters-inspection`.

Blog & Tutorials
----------------

* `Part 4 — RGB Fusion and Structural Stability in TINTOlib: mixMethod and SSIM-Based Automatic Selection <https://www.manuelcastillo.eu/blog/2026/08/08-rgb-fusion-structural-stability-mixmethod-ssim/>`__. Explains channel fusion and the SSIM criterion behind ``n_clusters="auto"``.
* `Part 1 - From Clusters to Pixels: Unsupervised Synthetic Image Generation in TINTOlib <https://www.manuelcastillo.eu/blog/2026/07/20-clusters-to-pixels-unsupervised-synthetic-images/>`__. Foundations of the Clusters strategies and how to choose one.

References
----------

.. Historical HTML fragment, local to this page.

.. raw:: html

   <span id="citation"></span>

.. include:: _includes/references/clusters-section.inc

See :doc:`clusters` for the shared class API and :doc:`instance_centric_encoding` for the family overview.

Additional references
---------------------

.. include:: /_includes/references/additional-ssim.inc

Defines SSIM, the index used to compare images across seeds when ``n_clusters`` is selected automatically.
