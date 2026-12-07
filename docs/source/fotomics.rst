Fotomics
========

Overview
--------

The Fotomics method transforms tabular data into synthetic images using the Fourier Transform. It computes the Fourier Transform of the input set, averages the real and imaginary values across samples to determine feature coordinates, and maps them to a 2D grid. This implementation extends the original method by introducing multiple techniques for mapping features to pixels, optimization algorithms for handling feature collisions, and flexible pixel value aggregation strategies including relevance-weighted calculations.

By default Fotomics preprocesses features with ``LogScaler``. During
``fit``, the scaler stores the minimum of each feature and the global
maximum of the log-transformed training values. During ``transform``
it uses the fitted minima to compute
``z = X + abs(min_by_feature) + 1``. Since 1.4.1, finite arguments
below 1 are set to 1 before taking the natural logarithm. This avoids
an undefined logarithm for finite holdout values with ``z <= 0``.
The scaler then divides by the fitted log maximum and clips the result
to [0, 1]. The lower saturation applies to finite values. NaN propagates
and negative infinity is represented as NaN through this step.

Input requirements
------------------

Use a numeric pandas DataFrame or string CSV path with matching feature names and order. The target is last for classification and regression. Supply only features for unsupervised encoding. Supply ``image_dim``, finite inputs and enough variation for the fitted LogScaler and Fourier coordinates. Keep the same columns across splits.

Synthetic image examples
------------------------

.. figure:: /_static/synthetic-images/FOTOMICS_OT19Z_GPAVG_000170_zoom.png
   :width: 200px
   :align: center
   :alt: Image created by the Fotomics method, visualizing data transformed using the Fourier Transform.
   :class: encoder-illustration

   Existing Fotomics illustration of features mapped to a pixel grid.

Import Fotomics
---------------

.. code-block:: python

   from TINTOlib.fotomics import Fotomics

Inherited base functionality
----------------------------

See :doc:`baseclasses` for fitted state and :ref:`native-image-export` for the feature-position CSV.

Class signature
---------------

.. py:class:: TINTOlib.fotomics.Fotomics(image_dim, problem=None, transformer=_DEFAULT_TRANSFORMER, verbose=False, outliers=True, min_percentile=10, max_percentile=90, outliers_treatment='zero', assignment_method='bin_digitize', relocate=False, algorithm_opt='lsa', group_method='avg', zoom=1, format='png', cmap='gray', random_seed=1)

Hyperparameters & Configuration
-------------------------------

.. list-table::
   :header-rows: 1
   :class: wide-reference

   * - Parameter
     - Type and allowed values
     - Default
     - Description and effects
   * - ``image_dim``
     - Positive integer
     - Required
     - Order size for a square matrix image.
   * - ``problem``
     - str or ``None``: ``"classification"``, ``"regression"``, ``"unsupervised"``
     - ``None`` → ``"classification"``
     - The type of problem, defining how the images are grouped.
   * - ``transformer``
     - Compatible transformer or ``None``
     - ``_DEFAULT_TRANSFORMER`` → a fresh ``LogScaler()``
     - Preprocessing transformations like scaling, normalization, etc. Explicit ``None`` disables the shared preprocessing.
   * - ``verbose``
     - bool or ``None``
     - ``False``
     - Show execution details in the terminal.
   * - ``outliers``
     - bool
     - ``True``
     - Treat outliers after Fourier transform.
   * - ``min_percentile``
     - Numeric percentile in [0, 100]
     - ``10``
     - Minimum percentile for outlier detection.
   * - ``max_percentile``
     - Numeric percentile in [0, 100]
     - ``90``
     - Maximum percentile for outlier detection.
   * - ``outliers_treatment``
     - str: ``"zero"``, ``"max/min"``, ``"avg"``
     - ``'zero'``
     - Technique to treat outliers.
   * - ``assignment_method``
     - ['bin', 'bin_digitize', 'quantile_transform', 'pixel_centroids_assigner']
     - ``'bin_digitize'``
     - Technique to map features to pixels.
   * - ``relocate``
     - bool
     - ``False``
     - Relocate features so that each pixel can represent a single feature.
   * - ``algorithm_opt``
     - ['lsa', 'greedy']. The greedy backend requires the ``greedy`` extra.
     - ``'lsa'``
     - Optimization algorithm applied in the pixel assignment stage.
   * - ``group_method``
     - ['avg', 'rev']
     - ``'avg'``
     - Technique to calculate pixel values sharing multiple features.
   * - ``zoom``
     - Positive integer
     - ``1``
     - Multiplication factor determining the size of the saved image relative to the original size.
   * - ``format``
     - str: ``"png"``, ``"npy"``, ``"both"``
     - ``'png'``
     - Native export format. See :ref:`native-image-export` for layouts and files.
   * - ``cmap``
     - Matplotlib colormap name or ``None``
     - ``'gray'``
     - Matplotlib colormap for PNG rendering.
   * - ``random_seed``
     - integer
     - ``1``
     - Seed for reproducibility.

Parameter selection and recommended configurations
--------------------------------------------------

Recommended starting configuration
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

Use the fitted LogScaler, default percentile treatment and average grouping for a first inspection of the Fourier-derived layout.

Published configuration / research context
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

No exact published encoder configuration is established here.

When to change these parameters
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

Use percentiles in increasing order within 0 to 100. Outlier treatment acts on Fourier coordinates during fitting and differs from clipping raster intensities. Inspect collisions before choosing relocation or relevance-weighted grouping.

Functions
---------

Use :py:meth:`~TINTOlib.abstractImageMethod.AbstractImageMethod.fit` on TRAIN, :py:meth:`~TINTOlib.abstractImageMethod.AbstractImageMethod.transform` to write a split, and :py:meth:`~TINTOlib.abstractImageMethod.AbstractImageMethod.fit_transform` for one fit-and-export call. These methods return ``None``. For fitted state, see :py:meth:`~TINTOlib.abstractImageMethod.AbstractImageMethod.saveHyperparameters` and :py:meth:`~TINTOlib.abstractImageMethod.AbstractImageMethod.loadHyperparameters`.

Basic usage
-----------

Use a small numeric TRAIN cohort and a separate validation cohort. This seeded example is illustrative.

.. code-block:: python

   from pathlib import Path
   from tempfile import mkdtemp

   import numpy as np
   import pandas as pd
   from TINTOlib.fotomics import Fotomics

   rng = np.random.default_rng(42)
   data = pd.DataFrame(rng.uniform(0.1, 0.9, size=(32, 6)), columns=list("abcdef"))
   data["class_id"] = np.arange(len(data)) % 2
   train, validation = data.iloc[:24], data.iloc[24:]
   root = Path(mkdtemp(prefix="fotomics-"))

   encoder = Fotomics(image_dim=8, format="both", random_seed=42)
   encoder.fit(train)
   encoder.transform(train, str(root / "train"))
   encoder.transform(validation, str(root / "validation"))

Advanced usage
--------------

Reuse the cohorts and output root above. Fit the alternative configuration on TRAIN before exporting validation.

.. code-block:: python

   alternative = Fotomics(image_dim=8, outliers=False, assignment_method="bin_digitize", format="npy", random_seed=42)
   alternative.fit(train)
   alternative.transform(validation, str(root / "alternative"))

Expected output
---------------

Expect an HW ``(8, 8)`` scalar array with this configuration. The mapping encoder writes ``float64`` NPY and Matplotlib PNG. In dual mode the classification CSV points to PNG, ``image_exports.csv`` pairs the formats, and ``features_positions.csv`` records the feature grid. See :ref:`native-image-export` for classification, regression and unsupervised organization.

Limitations and reproducibility
-------------------------------

The LogScaler uses TRAIN minima and a fitted log maximum. Version 1.4.1 saturates finite low logarithm arguments at one. This handles that specific lower-domain case and leaves non-finite input handling outside the contract.

References
----------

.. Historical HTML fragment, local to this page.

.. raw:: html

   <span id="citation"></span>

**Original publications**

.. container:: apa-references

   Zandavi, S. M., Liu, D., Chung, V., Anaissi, A., & Vafaee, F. (2023). Fotomics: Fourier transform-based omics imagification for deep learning-based cell-identity mapping using single-cell omics profiles. *Artificial Intelligence Review, 56*\ (7), 7263–7278. `https://doi.org/10.1007/s10462-022-10357-4 <https://doi.org/10.1007/s10462-022-10357-4>`__

**Reference code**

`Original Fotomics repository <https://github.com/VafaeeLab/Fotomics-Imagification>`__.

`Implementation in TINTOlib 1.4.1 <https://github.com/oeg-upm/TINTOlib/blob/v1.4.1/TINTOlib/fotomics.py>`__.

**Cite TINTOlib**

:ref:`primary-software-citation`

.. include:: _includes/references/tintolib-apa.inc

**BibTeX**

.. code-block:: bibtex

   @article{zandavi2023fotomics,
     author = {Zandavi, Seid Miad and Liu, Derong and Chung, Vera and Anaissi, Ali and Vafaee, Fatemeh},
     title = {{Fotomics}: Fourier transform-based omics imagification for deep learning-based cell-identity mapping using single-cell omics profiles},
     year = {2023},
     journal = {Artificial Intelligence Review},
     volume = {56},
     number = {7},
     pages = {7263--7278},
     doi = {10.1007/s10462-022-10357-4}
   }

.. include:: _includes/references/tintolib-bibtex.inc
