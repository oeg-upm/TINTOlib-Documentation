DeepInsight
===========

Overview
--------

The DeepInsight method transforms non-image tabular data into synthetic images by spatially arranging features based on their similarity. The process begins by applying a dimensionality reduction technique (PCA, t-SNE, or Kernel PCA) to project the feature space into a two-dimensional plane. A convex hull algorithm then identifies the minimum-area rectangle containing the projected points and rotates it to align with the image axes. Finally, feature values are mapped to their corresponding pixel locations. This structured arrangement places related features close together so that convolutional neural networks can exploit local spatial dependencies.

When PCA is selected, DeepInsight can derive feature relevance from the absolute loadings of the first principal component. This relevance can be used to relocate colliding features or to calculate the value of a shared pixel as a relevance-weighted average.

Input requirements
------------------

Use a numeric pandas DataFrame or string CSV path with matching feature names and order. The target is last for classification and regression. Supply only features for unsupervised encoding. Supply ``image_dim`` and enough distinct feature coordinates to form a nondegenerate hull. For t-SNE check its sample/perplexity constraint on the transposed feature matrix.

Synthetic image examples
------------------------

.. figure:: /_static/synthetic-images/DEEPINSIGHT_CENTROIDS_000807_zoom.png
   :width: 200px
   :align: center
   :alt: Image created by the DeepInsight method, visualizing data transformed using dimensionality reduction and convex hull framing.
   :class: encoder-illustration

   Existing DeepInsight illustration of a two-dimensional feature embedding.

Import DeepInsight
------------------

.. code-block:: python

   from TINTOlib.deepInsight import DeepInsight

Inherited base functionality
----------------------------

See :doc:`baseclasses` for fitted state and :ref:`native-image-export` for the feature-position CSV.

Class signature
---------------

.. py:class:: TINTOlib.deepInsight.DeepInsight(image_dim, problem=None, transformer=_DEFAULT_TRANSFORMER, verbose=None, algorithm_rd='PCA', assignment_method='bin', relocate=False, algorithm_opt='lsa', group_method='avg', zoom=1, format='png', cmap='gray', random_seed=1)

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
     - ``_DEFAULT_TRANSFORMER`` → a fresh ``MinMaxScaler()``
     - Preprocessing transformations like scaling, normalization, etc. Explicit ``None`` disables the shared preprocessing.
   * - ``verbose``
     - bool or ``None``
     - ``None`` → ``False``
     - Show execution details in the terminal.
   * - ``algorithm_rd``
     - ['PCA', 't-SNE', 'KPCA']
     - ``'PCA'``
     - Dimensionality reduction algorithm to determine feature coordinates.
   * - ``assignment_method``
     - ['bin', 'bin_digitize', 'quantile_transform', 'pixel_centroids_assigner']
     - ``'bin'``
     - Technique to map features to pixels.
   * - ``relocate``
     - bool
     - ``False``
     - Relocate features so that each pixel can represent a single feature (only if algorithm_rd is 'PCA').
   * - ``algorithm_opt``
     - ['lsa', 'greedy']. The greedy backend requires the ``greedy`` extra.
     - ``'lsa'``
     - Optimization algorithm applied in the pixel assignment stage.
   * - ``group_method``
     - ['avg', 'rev']. ``avg`` uses the arithmetic mean; ``rev`` uses a relevance-weighted mean and requires ``algorithm_rd='PCA'``.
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

Use PCA, the default bin assignment and average grouping to keep geometry and collision handling easy to interpret.

Published configuration / research context
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

No exact published encoder configuration is established here.

When to change these parameters
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

Increase the grid if too many features share cells. PCA supports relevance-based relocation and weighted grouping. ``algorithm_opt="greedy"`` requires the optional backend. The base assigner allowlist applies even if a relevance name is mentioned in a subclass check.

PCA relevance options
~~~~~~~~~~~~~~~~~~~~~

With ``algorithm_rd='PCA'``, the absolute loadings of the first principal component are scaled and used as feature relevance scores. Two parameters can use these scores:

* ``group_method='rev'`` computes a relevance-weighted average when multiple features occupy the same pixel.
* ``relocate=True`` uses feature relevance in the assignment cost when relocating colliding features. The assignment algorithm is selected with ``algorithm_opt``.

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
   from TINTOlib.deepInsight import DeepInsight

   rng = np.random.default_rng(42)
   data = pd.DataFrame(rng.uniform(0.1, 0.9, size=(32, 6)), columns=list("abcdef"))
   data["class_id"] = np.arange(len(data)) % 2
   train, validation = data.iloc[:24], data.iloc[24:]
   root = Path(mkdtemp(prefix="deepInsight-"))

   encoder = DeepInsight(image_dim=8, algorithm_rd="PCA", format="both", random_seed=42)
   encoder.fit(train)
   encoder.transform(train, str(root / "train"))
   encoder.transform(validation, str(root / "validation"))

Advanced usage
--------------

Reuse the cohorts and output root above. Fit the alternative configuration on TRAIN before exporting validation.

.. code-block:: python

   alternative = DeepInsight(image_dim=8, algorithm_rd="PCA", relocate=True, algorithm_opt="lsa", group_method="rev", format="npy", random_seed=42)
   alternative.fit(train)
   alternative.transform(validation, str(root / "alternative"))

Expected output
---------------

Expect an HW ``(8, 8)`` scalar array with this configuration. The mapping encoder writes ``float64`` NPY and Matplotlib PNG. In dual mode the classification CSV points to PNG, ``image_exports.csv`` pairs the formats, and ``features_positions.csv`` records the feature grid. See :ref:`native-image-export` for classification, regression and unsupervised organization.

Limitations and reproducibility
-------------------------------

Dimensionality reduction and binning depend on the fitting data and the software versions. Relocation requires adequate grid capacity. The recommended settings do not assume predictive gains.

References
----------

.. Historical HTML fragment, local to this page.

.. raw:: html

   <span id="citation"></span>

**Original publications**

.. container:: apa-references

   Sharma, A., Vans, E., Shigemizu, D., Boroevich, K. A., & Tsunoda, T. (2019). DeepInsight: A methodology to transform a non-image data to an image for convolution neural network architecture. *Scientific Reports, 9*\ (1), Article 11399. `https://doi.org/10.1038/s41598-019-47765-6 <https://doi.org/10.1038/s41598-019-47765-6>`__

**Reference code**

`Related pyDeepInsight implementation <https://github.com/alok-ai-lab/pyDeepInsight>`__.

`Implementation in TINTOlib 1.4.1 <https://github.com/oeg-upm/TINTOlib/blob/v1.4.1/TINTOlib/deepInsight.py>`__.

**Cite TINTOlib**

:ref:`primary-software-citation`

.. include:: _includes/references/tintolib-apa.inc

**BibTeX**

.. code-block:: bibtex

   @article{sharma2019deepinsight,
     author = {Sharma, Alok and Vans, Edwin and Shigemizu, Daichi and Boroevich, Keith A. and Tsunoda, Tatsuhiko},
     title = {{DeepInsight}: A methodology to transform a non-image data to an image for convolution neural network architecture},
     year = {2019},
     journal = {Scientific Reports},
     volume = {9},
     number = {1},
     pages = {11399},
     doi = {10.1038/s41598-019-47765-6}
   }

.. include:: _includes/references/tintolib-bibtex.inc
