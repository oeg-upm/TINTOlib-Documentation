IGTD
====

Overview
--------

The Image Generator for Tabular Data (IGTD) encodes tabular observations as
synthetic images using a learned feature layout. It ranks pairwise feature
distances using the selected measure, ranks distances between raster
positions, and iteratively rearranges features to reduce disagreement
between the two rankings.

Input requirements
------------------

Use a numeric pandas DataFrame or string CSV path with matching feature names and order. The target is last for classification and regression. Supply only features for unsupervised encoding. The product of the two ``scale`` entries must cover all features. Correlation-based feature distances need varying training columns.

Synthetic image examples
------------------------

.. figure:: /_static/synthetic-images/IGTD_40x40_fEuclidean_iEuclidean_abs_000100_zoom.png
   :width: 200px
   :align: center
   :alt: Synthetic image produced by the IGTD method.
   :class: encoder-illustration

   Existing IGTD illustration of values arranged on the learned feature grid.

Import IGTD
-----------

.. code-block:: python

   from TINTOlib.igtd import IGTD

Inherited base functionality
----------------------------

See :doc:`baseclasses` for fitted state and :ref:`native-image-export` for the feature-position CSV.

Class signature
---------------

.. py:class:: TINTOlib.igtd.IGTD(problem=None, transformer=_DEFAULT_TRANSFORMER, verbose=None, scale=[6, 6], fea_dist_method='Pearson', image_dist_method='Euclidean', error='squared', max_step=1000, val_step=50, switch_t=0, min_gain=1e-05, zoom=1, format='png', cmap='gray', random_seed=1)

Hyperparameters & Configuration
-------------------------------

.. list-table::
   :header-rows: 1
   :class: wide-reference

   * - Parameter
     - Type and allowed values
     - Default
     - Description and effects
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
   * - ``scale``
     - Two positive integer dimensions
     - ``[6, 6]``
     - The number of pixel rows and columns in the image. The product (rows x columns) must be greater than or equal to the number of features.
   * - ``fea_dist_method``
     - ['Pearson', 'Spearman', 'set', 'Euclidean', 'Wasserstein', 'Jensen', 'Geodesic', 'Tropical']
     - ``'Pearson'``
     - Method to calculate pairwise distances between features.
   * - ``image_dist_method``
     - ['Euclidean', 'Manhattan']
     - ``'Euclidean'``
     - Method to calculate distances between pixels in the image.
   * - ``error``
     - ['squared', 'abs']
     - ``'squared'``
     - Function to evaluate differences between feature and pixel distance rankings.
   * - ``max_step``
     - integer
     - ``1000``
     - Maximum number of iterations for the algorithm if it does not converge.
   * - ``val_step``
     - integer
     - ``50``
     - Number of steps to check gain on the objective function for convergence.
   * - ``switch_t``
     - integer
     - ``0``
     - Threshold for error change rate to determine if switching features should occur.
   * - ``min_gain``
     - float
     - ``1e-05``
     - Minimum improvement in the objective function to continue optimization.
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

A 3-by-3 grid holds six features with a short optimization budget. Pearson, Euclidean raster distance and squared error are the encoder defaults.

Published configuration / research context
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

The benchmark used ``fea_dist_method="Euclidean", image_dist_method="Euclidean", error="abs", max_step=30000, val_step=500`` in the three generation JSONs. These are historical settings, independent of the current defaults and the smaller teaching budget. Source: `qsar-biodeg <https://github.com/manwestc/TINTOlib-benchmark/blob/22bacf72f33dca154b867c7b80542245a90745d1/configs/image_generation/qsar-biodeg.json>`_ · `student_performance_por <https://github.com/manwestc/TINTOlib-benchmark/blob/22bacf72f33dca154b867c7b80542245a90745d1/configs/image_generation/student_performance_por.json>`_ · `credit-approval_cleaned <https://github.com/manwestc/TINTOlib-benchmark/blob/22bacf72f33dca154b867c7b80542245a90745d1/configs/image_generation/credit-approval_cleaned.json>`_. The paths label qsar-biodeg and credit-approval_cleaned as binary tasks and student_performance_por as regression.

When to change these parameters
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

Increase the grid when its capacity is below the feature count. Increase the step budget for larger runs and inspect convergence. ``val_step`` and ``min_gain`` control the stagnation check, and ``switch_t`` controls the swap threshold.

Feature-distance methods
~~~~~~~~~~~~~~~~~~~~~~~~

``fea_dist_method`` determines how relationships between columns are represented before IGTD optimizes their pixel positions:

* ``Pearson`` and ``Spearman`` use linear and rank correlation, respectively.
* ``set`` uses the Jaccard index and is intended for binary features without all-zero columns.
* ``Euclidean`` uses the Euclidean distance between feature vectors.
* ``Wasserstein`` compares the empirical distributions of pairs of features using the Wasserstein distance.
* ``Jensen`` uses the Jensen-Shannon distance between feature vectors.
* ``Geodesic`` embeds the features with Isomap and measures Euclidean distance in the resulting three-dimensional manifold representation.
* ``Tropical`` uses tropical distance, which is based on the range of coordinate-wise differences between two feature vectors.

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
   from TINTOlib.igtd import IGTD

   rng = np.random.default_rng(42)
   data = pd.DataFrame(rng.uniform(0.1, 0.9, size=(32, 6)), columns=list("abcdef"))
   data["class_id"] = np.arange(len(data)) % 2
   train, validation = data.iloc[:24], data.iloc[24:]
   root = Path(mkdtemp(prefix="igtd-"))

   encoder = IGTD(scale=[3, 3], max_step=40, val_step=10, format="both", random_seed=42)
   encoder.fit(train)
   encoder.transform(train, str(root / "train"))
   encoder.transform(validation, str(root / "validation"))

Advanced usage
--------------

Reuse the cohorts and output root above. Fit the alternative configuration on TRAIN before exporting validation.

.. code-block:: python

   alternative = IGTD(scale=[3, 3], fea_dist_method="Euclidean", image_dist_method="Euclidean", error="abs", max_step=80, val_step=20, format="npy", random_seed=42)
   alternative.fit(train)
   alternative.transform(validation, str(root / "alternative"))

Expected output
---------------

With ``scale=[3, 3]`` and ``zoom=1``, each numerical raster has HW shape ``(3, 3)``. The mapping encoder writes ``float64`` NPY and Matplotlib PNG. In dual mode the classification CSV points to PNG, ``image_exports.csv`` pairs the formats, and ``features_positions.csv`` records the feature grid. See :ref:`native-image-export` for classification, regression and unsupervised organization.

Limitations and reproducibility
-------------------------------

The feature mapping is fitted on TRAIN. Raster intensity uses the extrema of each transform cohort, so splitting the same observations into different batches can change their encoded values. In the exported scalar raster, larger
preprocessed values map towards 0 and unoccupied cells are filled with
255. An input cohort with zero global range cannot yield meaningful
intensity scaling.

References
----------

.. Historical HTML fragment, local to this page.

.. raw:: html

   <span id="citation"></span>

**Original publications**

.. container:: apa-references

   Zhu, Y., Brettin, T., Xia, F., Partin, A., Shukla, M., Yoo, H., Evrard, Y. A., Doroshow, J. H., & Stevens, R. L. (2021). Converting tabular data into images for deep learning with convolutional neural networks. *Scientific Reports, 11*\ (1), Article 11325. `https://doi.org/10.1038/s41598-021-90923-y <https://doi.org/10.1038/s41598-021-90923-y>`__

**Reference code**

`Original IGTD repository <https://github.com/zhuyitan/igtd>`__.

`Implementation in TINTOlib 1.4.1 <https://github.com/oeg-upm/TINTOlib/blob/v1.4.1/TINTOlib/igtd.py>`__.

**Cite TINTOlib**

:ref:`primary-software-citation`

.. include:: _includes/references/tintolib-apa.inc

**BibTeX**

.. code-block:: bibtex

   @article{zhu2021igtd,
     author = {Zhu, Yitan and Brettin, Thomas and Xia, Fangfang and Partin, Alexander and Shukla, Maulik and Yoo, Hyunseung and Evrard, Yvonne A. and Doroshow, James H. and Stevens, Rick L.},
     title = {Converting tabular data into images for deep learning with convolutional neural networks},
     year = {2021},
     journal = {Scientific Reports},
     volume = {11},
     number = {1},
     pages = {11325},
     doi = {10.1038/s41598-021-90923-y}
   }

.. include:: _includes/references/tintolib-bibtex.inc
