BarGraph
========

Overview
--------

BarGraph is a tabular-to-images encoder that represents each observation as
a grayscale synthetic image. It draws evenly spaced bars whose heights
depend on the preprocessed feature values.

Input requirements
------------------

Use a numeric pandas DataFrame or string CSV path with matching feature names and order. The target is last for classification and regression. Supply only features for unsupervised encoding. For interpretable heights, supply values scaled into a suitable range through the transformer. Validation values can extend beyond fitted TRAIN bounds.

Synthetic image examples
------------------------

.. figure:: /_static/synthetic-images/BarGraph_zoom2_005854_zoom.png
   :width: 200px
   :align: center
   :alt: Image created by the BarGraph method, visualizing data as a series of bars.
   :class: encoder-illustration

   Existing BarGraph illustration with feature values drawn as bars.

Import BarGraph
---------------

.. code-block:: python

   from TINTOlib.barGraph import BarGraph

Class signature
---------------

.. py:class:: TINTOlib.barGraph.BarGraph(problem=None, transformer=_DEFAULT_TRANSFORMER, verbose=None, pixel_width=1, gap=0, zoom=1)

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
   * - ``pixel_width``
     - integer > 0
     - ``1``
     - The width of each bar in pixels.
   * - ``gap``
     - integer >= 0
     - ``0``
     - The gap between bars in pixels.
   * - ``zoom``
     - Positive integer
     - ``1``
     - Multiplication factor determining the size of the saved image relative to the original size.

Parameter selection and recommended configurations
--------------------------------------------------

Recommended starting configuration
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

A one-pixel bar with a one-pixel gap provides space between the six features.

Published configuration / research context
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

The historical benchmark entry does not establish an optimized width, gap or zoom. Source: `qsar-biodeg <https://github.com/manwestc/TINTOlib-benchmark/blob/22bacf72f33dca154b867c7b80542245a90745d1/configs/image_generation/qsar-biodeg.json>`_ · `student_performance_por <https://github.com/manwestc/TINTOlib-benchmark/blob/22bacf72f33dca154b867c7b80542245a90745d1/configs/image_generation/student_performance_por.json>`_ · `credit-approval_cleaned <https://github.com/manwestc/TINTOlib-benchmark/blob/22bacf72f33dca154b867c7b80542245a90745d1/configs/image_generation/credit-approval_cleaned.json>`_.

When to change these parameters
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

Tune bar width and spacing to make magnitudes legible. Zoom enlarges the saved raster with nearest-neighbor resampling. Use a nonnegative gap for valid geometry.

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
   from TINTOlib.barGraph import BarGraph

   rng = np.random.default_rng(42)
   data = pd.DataFrame(rng.uniform(0.1, 0.9, size=(32, 6)), columns=list("abcdef"))
   data["class_id"] = np.arange(len(data)) % 2
   train, validation = data.iloc[:24], data.iloc[24:]
   root = Path(mkdtemp(prefix="bargraph-"))

   encoder = BarGraph(pixel_width=1, gap=1, zoom=1)
   encoder.fit(train)
   encoder.transform(train, str(root / "train"))
   encoder.transform(validation, str(root / "validation"))

Advanced usage
--------------

Reuse the cohorts and output root above. Fit the alternative configuration on TRAIN before exporting validation.

.. code-block:: python

   alternative = BarGraph(pixel_width=2, gap=1, zoom=2)
   alternative.fit(train)
   alternative.transform(validation, str(root / "alternative"))

Expected output
---------------

The grayscale side before zoom is ``pixel_width * F + gap * (F + 1)``. The basic example gives HW ``(13, 13)`` pixels. Native export is PNG. The classification CSV contains the relative PNG paths and targets, without a dual manifest or feature-position CSV. Use :ref:`image-conversion` to decode those PNG files as NPY. Decoded pixels are ``uint8``. See :ref:`native-image-export` for classification, regression and unsupervised organization.

Limitations and reproducibility
-------------------------------

Small feature counts or incompatible spacing can leave little vertical room for bars. Preserve feature order when comparing the same bar positions across splits.

References
----------

.. Historical HTML fragment, local to this page.

.. raw:: html

   <span id="citation"></span>

**Original publications**

.. include:: _includes/references/direct-apa.inc

**Reference code**

`Research code for the three encodings <https://github.com/anuraganands/Non-image-data-classification-with-CNN>`__.

`Implementation in TINTOlib 1.4.1 <https://github.com/oeg-upm/TINTOlib/blob/v1.4.1/TINTOlib/barGraph.py>`__.

**Cite TINTOlib**

:ref:`primary-software-citation`

.. include:: _includes/references/tintolib-apa.inc

**BibTeX**

.. include:: _includes/references/direct-bibtex.inc

.. include:: _includes/references/tintolib-bibtex.inc
