Gaussian Mixture
================

Overview
--------

Each coordinate before raster scaling is the posterior probability of one fitted mixture component given the standardized observation. The raster cells after intensity scaling are encoded values rather than a probability vector.

Input requirements
------------------

Pass numeric TRAIN and validation DataFrames with the same feature columns, or equivalent CSV paths. For supervised workflows the numeric target is last. Unsupervised workflows receive only features. Clusters fits a StandardScaler before fitting the strategy.

Synthetic image examples
------------------------

.. figure:: /_static/synthetic-images/clusters-strategies/gaussian-mixture.png
   :target: _static/synthetic-images/clusters-strategies/gaussian-mixture.png
   :alt: A grayscale grid with a bright upper-right cell and dark cells below.
   :class: encoder-illustration

   Gaussian Mixture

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

This is :py:class:`~TINTOlib.clusters.Clusters` with ``algorithm="gaussianMix"``. The canonical class signature and common output controls are documented in :doc:`clusters`.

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
     - str: ``'gaussianMix'``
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
   * - ``covariance_type``
     - ['full', 'tied', 'diag', 'spherical']
     - ``None`` → 'full'
     - Covariance type used by the Gaussian Mixture model.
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
     - Canvas in pixels, decided in ``fit``. It must hold one cell per mixture component. See :doc:`clusters`.

Parameter selection and recommended configurations
--------------------------------------------------

Recommended starting configuration
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

Use a fixed K of four in the six-feature example to limit fitting cost. Automatic selection is available for this strategy. It fits six seeds per candidate and compares SSIM. See :ref:`clusters-auto-selection` for the cost and candidate rules. No exact published parameter recipe is established here.

When to change these parameters
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

The diagonal covariance is a conservative teaching choice for limited TRAIN data. Full covariance fits more terms. Use enough varied observations per component; ``n_init="auto"`` resolves to one initialization for Gaussian Mixture.

Covariance types
~~~~~~~~~~~~~~~~

``covariance_type`` sets the shape that each component can take. More freedom needs more TRAIN observations:

* ``full`` gives each component its own ellipsoid, in any direction. It is the default and learns the most parameters.
* ``tied`` uses one ellipsoid of any direction for all components. Use it when the groups have a similar shape.
* ``diag`` gives each component one variance per feature and ignores the correlation between features within it. It suits many features or few observations.
* ``spherical`` gives each component a single variance. It is the most restrictive and the closest to K-means.

Fitting options
~~~~~~~~~~~~~~~

These options change the number of components and the search:

* ``n_clusters`` sets how many values describe each observation. With the default ``image_size``, the side of the image is its square root, rounded up, and a perfect square such as 16 or 25 leaves no empty cells. A larger number gives more detail and takes longer to fit.
* ``n_clusters="auto"`` or a list of integers compares several numbers during ``fit``. It fits six seeds per candidate and measures how stable the images are, not how well a model predicts. See :ref:`clusters-auto-selection`.
* ``n_init`` is the number of starts. The one with the best likelihood is kept. ``"auto"`` means one start. More starts take proportionally longer.
* ``max_iter`` limits the iterations of each start. Increase it if scikit-learn warns that it did not converge.
* ``random_seed`` sets the initial components. Another seed can give another mixture.

``format`` and ``npy_dtype`` change only the exported files. ``"uint8"`` stores the same levels as the PNG and ``"float64"`` the values before quantization. See :ref:`native-export-parameters`.

.. _clusters-gaussian-mixture-members:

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
     - :ref:`clusters-gaussian-mixture-basic-usage`
   * - :py:meth:`transform(data, folder) <TINTOlib.abstractImageMethod.AbstractImageMethod.transform>`
     - Writes the images and their CSV. Does not fit again.
     - :ref:`clusters-gaussian-mixture-basic-usage`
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

After fitting, ``entity_coordinates_`` returns one row per mixture component. :ref:`clusters-members` lists the members shared by the seven strategies.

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
     - ``dict`` with the minimum and maximum probability of each component on TRAIN. ``None`` if the saved state lacks them.
     - :ref:`clusters-inspection`
   * - :py:attr:`~TINTOlib.clusters.Clusters.entity_coordinates_`
     - ``DataFrame`` with one row per component. ``entity_type`` is ``"gmm_component"``.
     - :ref:`clusters-inspection`
   * - :py:attr:`~TINTOlib.clusters.Clusters.spatial_metadata_`
     - ``dict`` with the shape of the grid and its channels.
     - :ref:`clusters-inspection`

.. _clusters-gaussian-mixture-basic-usage:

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
   root = Path(mkdtemp(prefix="clusters_gaussian_mixture-"))
   encoder = Clusters(algorithm="gaussianMix", n_clusters=4, random_seed=42, covariance_type="diag", format="both")
   encoder.fit(train)
   encoder.transform(train, str(root / "train"))
   encoder.transform(validation, str(root / "validation"))

Advanced usage
--------------

Reuse the TRAIN and validation inputs above to fit an alternative configuration and inspect prequantization values.

.. code-block:: python

   alternative = Clusters(
       algorithm="gaussianMix", n_clusters=4, random_seed=42, covariance_type="full", n_init=2,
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

.. include:: /_includes/references/additional-em.inc

Describes the EM algorithm that scikit-learn uses to fit the mixture whose posterior probabilities are encoded.

.. include:: /_includes/references/additional-ssim.inc

Defines SSIM, the index used to compare images across seeds when ``n_clusters`` is selected automatically.
