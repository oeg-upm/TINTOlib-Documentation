Combination
===========

Overview
--------

Combination encodes each tabular observation as an RGB synthetic image.
The first (red) channel uses the signed differences
:math:`D_{ij} = x_i - x_j` between preprocessed feature values, with
min–max normalization per observation as in :doc:`distancematrix`.
The green channel encodes feature magnitudes as bars. The blue channel
repeats each feature value across its row and applies min–max normalization
per observation.

Input requirements
------------------

Use a numeric pandas DataFrame or string CSV path with matching feature names and order. The target is last for classification and regression. Supply only features for unsupervised encoding. Provide enough varying numeric features to support the signed-difference normalization and the magnitude normalization.

Synthetic image examples
------------------------

.. figure:: /_static/synthetic-images/Combination_zoom2_005854_zoom.png
   :width: 200px
   :align: center
   :alt: Combination method image, integrating features of the BarGraph and DistanceMatrix methods.
   :class: encoder-illustration

   Existing Combination illustration of a three-channel raster.

Import Combination
------------------

.. code-block:: python

   from TINTOlib.combination import Combination

Class signature
---------------

.. py:class:: TINTOlib.combination.Combination(problem=None, transformer=_DEFAULT_TRANSFORMER, verbose=None, zoom=1)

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
   * - ``zoom``
     - Positive integer
     - ``1``
     - Multiplication factor determining the size of the saved image relative to the original size.

Parameter selection and recommended configurations
--------------------------------------------------

Recommended starting configuration
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

Use the default scaler and unit zoom to inspect the three representations at their native grid size.

Published configuration / research context
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

The historical benchmark entry does not establish an optimized zoom. Source: `qsar-biodeg <https://github.com/manwestc/TINTOlib-benchmark/blob/22bacf72f33dca154b867c7b80542245a90745d1/configs/image_generation/qsar-biodeg.json>`_ · `student_performance_por <https://github.com/manwestc/TINTOlib-benchmark/blob/22bacf72f33dca154b867c7b80542245a90745d1/configs/image_generation/student_performance_por.json>`_ · `credit-approval_cleaned <https://github.com/manwestc/TINTOlib-benchmark/blob/22bacf72f33dca154b867c7b80542245a90745d1/configs/image_generation/credit-approval_cleaned.json>`_.

When to change these parameters
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

Use more than two features to leave vertical space after bar padding. Zoom duplicates spatial cells while preserving channel order.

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
   from TINTOlib.combination import Combination

   rng = np.random.default_rng(42)
   data = pd.DataFrame(rng.uniform(0.1, 0.9, size=(32, 6)), columns=list("abcdef"))
   data["class_id"] = np.arange(len(data)) % 2
   train, validation = data.iloc[:24], data.iloc[24:]
   root = Path(mkdtemp(prefix="combination-"))

   encoder = Combination(zoom=1)
   encoder.fit(train)
   encoder.transform(train, str(root / "train"))
   encoder.transform(validation, str(root / "validation"))

Advanced usage
--------------

Reuse the cohorts and output root above. Fit the alternative configuration on TRAIN before exporting validation.

.. code-block:: python

   alternative = Combination(zoom=2)
   alternative.fit(train)
   alternative.transform(validation, str(root / "alternative"))

Expected output
---------------

The RGB HWC shape is ``(F * zoom, F * zoom, 3)``; the basic example gives ``(6, 6, 3)``. Native export is PNG. The classification CSV contains the relative PNG paths and targets, without a dual manifest or feature-position CSV. Use :ref:`image-conversion` to decode those PNG files as NPY. Decoded pixels are ``uint8``. See :ref:`native-image-export` for classification, regression and unsupervised organization.

Limitations and reproducibility
-------------------------------

A constant preprocessed observation has zero range in the signed-difference and magnitude normalizations. The RGB channels are different encodings, rather than a colormap of a scalar array.

References
----------

.. Historical HTML fragment, local to this page.

.. raw:: html

   <span id="citation"></span>

**Original publications**

.. include:: _includes/references/direct-apa.inc

**Reference code**

`Research code for the three encodings <https://github.com/anuraganands/Non-image-data-classification-with-CNN>`__.

`Implementation in TINTOlib 1.4.1 <https://github.com/oeg-upm/TINTOlib/blob/v1.4.1/TINTOlib/combination.py>`__.

**Cite TINTOlib**

:ref:`primary-software-citation`

.. include:: _includes/references/tintolib-apa.inc

**BibTeX**

.. include:: _includes/references/direct-bibtex.inc

.. include:: _includes/references/tintolib-bibtex.inc
