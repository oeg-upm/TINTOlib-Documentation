TINTO
=====

Overview
--------

The TINTO method transforms tabular data into synthetic images by projecting it into a two-dimensional space and applying visualization techniques. It projects features onto a 2D grid (using PCA or t-SNE), finalizes pixel positions, and optionally applies a blurring effect to blend feature values into neighboring pixels.

Input requirements
------------------

Use a numeric pandas DataFrame or string CSV path with matching feature names and order. The target is last for classification and regression. Supply only features for unsupervised encoding. Provide at least two training observations and two features for a two-component PCA. Use a grid large enough for the features.

Synthetic image examples
------------------------

.. figure:: /_static/synthetic-images/TINTO_blur_maximum_000100_zoom.png
   :width: 200px
   :align: center
   :alt: Synthetic image generated using the TINTO method with maximum blurring.
   :class: encoder-illustration

   Existing TINTO illustration showing the effect of spatial blurring.

Import TINTO
------------

.. code-block:: python

   from TINTOlib.tinto import TINTO

Inherited base functionality
----------------------------

See :doc:`baseclasses` for fitted state and :ref:`native-image-export` for the feature-position CSV.

Class signature
---------------

.. py:class:: TINTOlib.tinto.TINTO(problem=None, transformer=_DEFAULT_TRANSFORMER, verbose=None, pixels=20, algorithm='PCA', blur=False, submatrix=True, amplification=np.pi, distance=2, steps=4, option='mean', times=4, train_m=True, zoom=1, format='png', cmap='binary', random_seed=1)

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
   * - ``pixels``
     - Positive integer
     - ``20``
     - The number of pixels used to create the image (one side). Total pixels = pixels * pixels.
   * - ``algorithm``
     - ['PCA', 't-SNE']
     - ``'PCA'``
     - Select the dimensionality reduction algorithm.
   * - ``blur``
     - bool
     - ``False``
     - Activate or deactivate the blurring option.
   * - ``submatrix``
     - bool
     - ``True``
     - Specifies whether to use a submatrix for blurring.
   * - ``amplification``
     - float
     - ``np.pi``
     - Only used when `blur=True`. Specifies the blurring amplification.
   * - ``distance``
     - integer
     - ``2``
     - Only used when `blur=True`. Specifies the blurring distance (number of pixels).
   * - ``steps``
     - integer
     - ``4``
     - Only used when `blur=True`. Specifies the number of blurring steps.
   * - ``option``
     - ['mean', 'maximum']
     - ``'mean'``
     - Only used when `blur=True`. Technique for handling overlapping pixels.
   * - ``times``
     - integer
     - ``4``
     - Only used when `algorithm='t-SNE'`. Specifies the replication times in t-SNE.
   * - ``train_m``
     - bool
     - ``True``
     - In the non-submatrix blur path, builds a base raster from the current input cohort.
   * - ``zoom``
     - Positive integer
     - ``1``
     - Multiplication factor determining the size of the saved image relative to the original size. Values greater than 1 increase the image size proportionally.
   * - ``format``
     - str: ``"png"``, ``"npy"``, ``"both"``
     - ``'png'``
     - Native export format. See :ref:`native-image-export` for layouts and files.
   * - ``cmap``
     - Matplotlib colormap name or ``None``
     - ``'binary'``
     - Matplotlib colormap for PNG rendering. ``None`` uses Matplotlib's configured default.
   * - ``random_seed``
     - integer
     - ``1``
     - Seed for reproducibility.

Parameter selection and recommended configurations
--------------------------------------------------

Recommended starting configuration
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

PCA with blur disabled makes the fitted layout easy to inspect and avoids the cohort-dependent blur path.

Published configuration / research context
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

The published benchmark JSONs use ``blur=True, option="maximum", pixels=20`` for the TINTO_blur entry. The PCA quickstart disables blur for a compact teaching example. Source: `qsar-biodeg <https://github.com/manwestc/TINTOlib-benchmark/blob/22bacf72f33dca154b867c7b80542245a90745d1/configs/image_generation/qsar-biodeg.json>`_ · `student_performance_por <https://github.com/manwestc/TINTOlib-benchmark/blob/22bacf72f33dca154b867c7b80542245a90745d1/configs/image_generation/student_performance_por.json>`_ · `credit-approval_cleaned <https://github.com/manwestc/TINTOlib-benchmark/blob/22bacf72f33dca154b867c7b80542245a90745d1/configs/image_generation/credit-approval_cleaned.json>`_. The paths label qsar-biodeg and credit-approval_cleaned as binary tasks and student_performance_por as regression.

When to change these parameters
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

With blur enabled, compare the mean and maximum overlap rules on validation. Larger grids or zoom increase storage. The t-SNE route uses perplexity 50 and doubles the transposed fitting inputs once per ``times``; it needs more than 50 resulting feature rows.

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
   from TINTOlib.tinto import TINTO

   rng = np.random.default_rng(42)
   data = pd.DataFrame(rng.uniform(0.1, 0.9, size=(32, 6)), columns=list("abcdef"))
   data["class_id"] = np.arange(len(data)) % 2
   train, validation = data.iloc[:24], data.iloc[24:]
   root = Path(mkdtemp(prefix="tinto-"))

   encoder = TINTO(pixels=16, algorithm="PCA", blur=False, format="both", random_seed=42)
   encoder.fit(train)
   encoder.transform(train, str(root / "train"))
   encoder.transform(validation, str(root / "validation"))

Advanced usage
--------------

Reuse the cohorts and output root above. Fit the alternative configuration on TRAIN before exporting validation.

.. code-block:: python

   alternative = TINTO(pixels=16, blur=True, submatrix=True, option="maximum", format="npy", random_seed=42)
   alternative.fit(train)
   alternative.transform(validation, str(root / "alternative"))

Expected output
---------------

A ``(16, 16)`` HW scalar NPY array is expected per observation. Binary is the default PNG colormap. The mapping encoder writes ``float64`` NPY and Matplotlib PNG. In dual mode the classification CSV points to PNG, ``image_exports.csv`` pairs the formats, and ``features_positions.csv`` records the feature grid. See :ref:`native-image-export` for classification, regression and unsupervised organization.

Limitations and reproducibility
-------------------------------

The combination ``blur=True, submatrix=False, train_m=True`` can use other rows in the transform cohort to construct the base raster. This is a feature-cohort dependency. ``relocate`` is outside the native TINTO 1.4.1 API.

References
----------

.. Historical HTML fragment, local to this page.

.. raw:: html

   <span id="citation"></span>

**Original publications**

.. include:: _includes/references/tinto-apa.inc

The SoftwareX paper introduces the TINTO software. The Information Fusion article describes the blurring-based indoor-localisation application.

**Reference code**

`Original TINTO repository <https://github.com/oeg-upm/TINTO>`__.

`Implementation in TINTOlib 1.4.1 <https://github.com/oeg-upm/TINTOlib/blob/v1.4.1/TINTOlib/tinto.py>`__.

**Cite TINTOlib**

:ref:`primary-software-citation`

.. include:: _includes/references/tintolib-apa.inc

**BibTeX**

.. include:: _includes/references/tinto-bibtex.inc

.. include:: _includes/references/tintolib-bibtex.inc
