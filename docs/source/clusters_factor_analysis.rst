Factor Analysis
===============

Overview
--------

Factor Analysis projects standardized observations onto fitted latent factors. The resulting coordinates are continuous scores, and the same fit is reused on validation.

Input requirements
------------------

Pass numeric TRAIN and validation DataFrames with the same feature columns, or equivalent CSV paths. For supervised workflows the numeric target is last. Unsupervised workflows receive only features. Clusters fits a StandardScaler before fitting the strategy.

Synthetic image examples
------------------------

.. figure:: /_static/synthetic-images/clusters-strategies/factor-analysis.png
   :target: _static/synthetic-images/clusters-strategies/factor-analysis.png
   :alt: A grayscale grid with two brighter upper cells and dark lower cells.
   :class: encoder-illustration

   Factor Analysis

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

This is :py:class:`~TINTOlib.clusters.Clusters` with ``algorithm="factor"``. The canonical class signature and common output controls are documented in :doc:`clusters`.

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
     - str: ``'factor'``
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
     - Canvas in pixels, decided in ``fit``. It must hold one cell per fitted factor. See :doc:`clusters`.

Parameter selection and recommended configurations
--------------------------------------------------

Recommended starting configuration
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

Use a fixed K of four in the six-feature example to limit fitting cost. Automatic selection is available for this strategy. It fits six seeds per candidate and compares SSIM. See :ref:`clusters-auto-selection` for the cost and candidate rules. No exact published parameter recipe is established here.

When to change these parameters
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

Standalone fixed K may be at most the feature count minus one. Automatic candidates are filtered strictly below that threshold, also when a MixMethod channel uses Factor Analysis. Choose a smaller K to obtain a shorter projection and keep the fitting cohort fixed when comparing factor scores.

Number of factors and seed
~~~~~~~~~~~~~~~~~~~~~~~~~~

This strategy has few options because the factors are estimated without groups or distances:

* ``n_clusters`` sets how many values describe each observation. With the default ``image_size``, the side of the image is the square root of the number of fitted factors, rounded up; there is at most one factor per TRAIN observation. A larger number gives more detail and takes longer to fit.
* ``n_clusters="auto"`` or a list of integers compares several numbers during ``fit``. It fits six seeds per candidate and measures how stable the images are, not how well a model predicts. See :ref:`clusters-auto-selection`.
* ``n_clusters`` defaults to 16, which fails with 16 features or fewer. Set a smaller number in that case.
* ``random_seed`` controls the approximate decomposition used in the estimation. Its effect is usually small, but the sign and order of a factor have no meaning on their own.

``format`` and ``npy_dtype`` change only the exported files. ``"uint8"`` stores the same levels as the PNG and ``"float64"`` the values before quantization. See :ref:`native-export-parameters`.

.. _clusters-factor-analysis-members:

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
     - :ref:`clusters-factor-analysis-basic-usage`
   * - :py:meth:`transform(data, folder) <TINTOlib.abstractImageMethod.AbstractImageMethod.transform>`
     - Writes the images and their CSV. Does not fit again.
     - :ref:`clusters-factor-analysis-basic-usage`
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

After fitting, ``entity_coordinates_`` returns one row per latent factor. :ref:`clusters-members` lists the members shared by the seven strategies.

.. list-table::
   :header-rows: 1
   :widths: 33 38 29
   :class: api-page

   * - Property
     - Value and conditions
     - Example or guide
   * - :py:attr:`~TINTOlib.abstractImageMethod.AbstractImageMethod.fitted_state_`
     - ``dict``. Copy of the learned state. ``cluster_order`` and ``rbf_bandwidths`` are ``None`` in this strategy.
     - :ref:`inspect-fitted-state`
   * - :py:attr:`~TINTOlib.abstractImageMethod.AbstractImageMethod.intensity_bounds_`
     - ``dict`` with the minimum and maximum score of each factor on TRAIN. ``None`` if the saved state lacks them.
     - :ref:`clusters-inspection`
   * - :py:attr:`~TINTOlib.clusters.Clusters.entity_coordinates_`
     - ``DataFrame`` with one row per latent factor. ``entity_type`` is ``"latent_factor"``.
     - :ref:`clusters-inspection`
   * - :py:attr:`~TINTOlib.clusters.Clusters.spatial_metadata_`
     - ``dict`` with the shape of the grid and its channels.
     - :ref:`clusters-inspection`

.. _clusters-factor-analysis-basic-usage:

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
   root = Path(mkdtemp(prefix="clusters_factor_analysis-"))
   encoder = Clusters(algorithm="factor", n_clusters=4, random_seed=42, format="both")
   encoder.fit(train)
   encoder.transform(train, str(root / "train"))
   encoder.transform(validation, str(root / "validation"))

Advanced usage
--------------

Reuse the TRAIN and validation inputs above to fit an alternative configuration and inspect prequantization values.

.. code-block:: python

   alternative = Clusters(
       algorithm="factor", n_clusters=2, random_seed=42,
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

* `Part 3 — Probabilities, Densities and Latent Factors in TINTOlib: gaussianMix, KDE and Factor Analysis <https://www.manuelcastillo.eu/blog/2026/08/06-probabilities-densities-latent-factors-gaussianmix-kde-factor/>`__. Explains mixture probabilities, feature densities and latent factor scores.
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

.. include:: /_includes/references/additional-barber.inc

Algorithm 21.1 is the reference that scikit-learn cites for the factor analysis fit used by this strategy.

.. include:: /_includes/references/additional-ssim.inc

Defines SSIM, the index used to compare images across seeds when ``n_clusters`` is selected automatically.
