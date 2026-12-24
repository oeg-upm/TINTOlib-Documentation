DistanceMatrix
==============

Overview
--------

DistanceMatrix is a synthetic image encoder that arranges signed feature
differences in a grayscale raster. For each preprocessed observation
:math:`x`, it computes :math:`D_{ij} = x_i - x_j` and applies min–max
normalization to the matrix for that observation. Swapping the feature
indices reverses the sign before normalization. Pixel intensity encodes the
ordered difference, so the raster does not represent a symmetric proximity
metric.

Input requirements
------------------

Use a numeric pandas DataFrame or string CSV path with matching feature names and order. The target is last for classification and regression. Supply only features for unsupervised encoding. Use at least two feature values, with within-observation variation after preprocessing. A constant row has zero range in min–max normalization.

Synthetic image examples
------------------------

.. figure:: /_static/synthetic-images/DistanceMatrix_zoom2_005854_zoom.png
   :width: 200px
   :align: center
   :alt: DistanceMatrix synthetic image of signed differences between feature values.
   :class: encoder-illustration

   Existing DistanceMatrix illustration of signed pairwise feature differences.

Import DistanceMatrix
---------------------

.. code-block:: python

   from TINTOlib.distanceMatrix import DistanceMatrix

Class signature
---------------

.. py:class:: TINTOlib.distanceMatrix.DistanceMatrix(problem=None, transformer=_DEFAULT_TRANSFORMER, verbose=None, zoom=1, *, format='png')

Hyperparameters & Configuration
-------------------------------

.. warning::

   ``problem="supervised"`` is deprecated and will be removed in a future version. It is accepted for now and emits a ``FutureWarning``. Use ``problem="classification"`` in new code and update existing code before the old value is removed. The problem CSV takes its name from this value, so ``supervised.csv`` becomes ``classification.csv``.

.. code-block:: python

   # Before (deprecated)
   encoder = DistanceMatrix(problem="supervised")

   # After
   encoder = DistanceMatrix(problem="classification")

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
     - Multiplication factor determining the size of the saved image relative to the original size. Booleans and non-integers raise ``TypeError``, and values below 1 raise ``ValueError``.
   * - ``format``
     - Keyword-only str; ``"png"``, ``"npy"``, ``"both"``
     - ``"png"``
     - Selects native export. See :ref:`native-image-export` for layouts and destination requirements.

Parameter selection and recommended configurations
--------------------------------------------------

Recommended starting configuration
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

Use the fitted default MinMaxScaler and unit zoom for a compact signed-difference raster.

Published configuration / research context
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

The historical benchmark entry does not establish an optimized zoom. Source: `qsar-biodeg <https://github.com/manwestc/TINTOlib-benchmark/blob/22bacf72f33dca154b867c7b80542245a90745d1/configs/image_generation/qsar-biodeg.json>`_ · `student_performance_por <https://github.com/manwestc/TINTOlib-benchmark/blob/22bacf72f33dca154b867c7b80542245a90745d1/configs/image_generation/student_performance_por.json>`_ · `credit-approval_cleaned <https://github.com/manwestc/TINTOlib-benchmark/blob/22bacf72f33dca154b867c7b80542245a90745d1/configs/image_generation/credit-approval_cleaned.json>`_.

When to change these parameters
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

Choose zoom to enlarge display cells. Use no preprocessing only when raw feature units and ranges are suitable for pairwise comparison.

Preprocessing and size
~~~~~~~~~~~~~~~~~~~~~~

The image has one row and one column per feature. No option changes the differences themselves:

* The default ``transformer`` puts all features on the TRAIN range from 0 to 1, so no feature dominates because of its units.
* ``transformer=None`` subtracts the original values. A feature with large values then determines the range of the image.
* ``zoom`` repeats each cell. The side becomes ``F * zoom`` and the information stays the same.

.. _distancematrix-members:

Methods
-------

.. raw:: html

   <span id="properties-methods"></span>

Call the methods with parentheses. The table shortens the signatures, and each name links to the full one.

.. list-table::
   :header-rows: 1
   :widths: 34 37 29
   :class: api-page

   * - Method
     - Result or effect
     - Example or guide
   * - :py:meth:`fit(data) <TINTOlib.abstractImageMethod.AbstractImageMethod.fit>`
     - Learns from TRAIN and updates the encoder. Writes no files.
     - :ref:`distancematrix-basic-usage`
   * - :py:meth:`transform(data, folder) <TINTOlib.abstractImageMethod.AbstractImageMethod.transform>`
     - Writes the images and their CSV. Does not fit again.
     - :ref:`distancematrix-basic-usage`
   * - :py:meth:`fit_transform(data, folder) <TINTOlib.abstractImageMethod.AbstractImageMethod.fit_transform>`
     - Learns from TRAIN and writes its images in one call.
     - :ref:`native-image-export`
   * - :py:meth:`saveHyperparameters(filename) <TINTOlib.abstractImageMethod.AbstractImageMethod.saveHyperparameters>`
     - Writes the configuration and the learned state to a pickle.
     - :ref:`Save and load <base-encoder-lifecycle-example>`
   * - :py:meth:`loadHyperparameters(filename) <TINTOlib.abstractImageMethod.AbstractImageMethod.loadHyperparameters>`
     - Replaces the state of the encoder with that of a trusted pickle.
     - :ref:`Save and load <base-encoder-lifecycle-example>`
   * - :py:meth:`get_feature_regions() <TINTOlib.distanceMatrix.DistanceMatrix.get_feature_regions>`
     - Area associated with each feature.
     - :ref:`inspect-regions`

Properties
----------

Read the properties after ``fit``, without parentheses. Each name links to its
full description. :doc:`encoder_members` compares the twelve encoders.

Before ``fit`` they raise ``RuntimeError``. An encoder saved with an earlier version can lack part of the information. See :ref:`inspection-limits`.

.. list-table::
   :header-rows: 1
   :widths: 33 38 29
   :class: api-page

   * - Property
     - Value and conditions
     - Example or guide
   * - :py:attr:`~TINTOlib.abstractImageMethod.AbstractImageMethod.fitted_state_`
     - ``dict``. Copy of the learned state.
     - :ref:`inspect-fitted-state`
   * - :py:attr:`~TINTOlib.abstractImageMethod.AbstractImageMethod.intensity_bounds_`
     - ``None``. This encoder learns no intensity bounds.
     - :ref:`inspect-fitted-state`
   * - :py:attr:`~TINTOlib.distanceMatrix.DistanceMatrix.spatial_metadata_`
     - ``dict`` with the shape of the grid and its settings.
     - :ref:`inspect-regions`

Detailed reference
------------------

.. raw:: html

   <span id="functions"></span>

Use :py:meth:`~TINTOlib.abstractImageMethod.AbstractImageMethod.fit` on TRAIN, :py:meth:`~TINTOlib.abstractImageMethod.AbstractImageMethod.transform` to write a split, and :py:meth:`~TINTOlib.abstractImageMethod.AbstractImageMethod.fit_transform` for one fit-and-export call. These methods return ``None``. For fitted state, see :py:meth:`~TINTOlib.abstractImageMethod.AbstractImageMethod.saveHyperparameters` and :py:meth:`~TINTOlib.abstractImageMethod.AbstractImageMethod.loadHyperparameters`.

.. py:method:: TINTOlib.distanceMatrix.DistanceMatrix.get_feature_regions()

   Return the raster area associated with each feature.

   .. rubric:: Returns

   A new ``pandas.DataFrame`` with two rows per feature, one for its raster row and one for its raster column.

   .. rubric:: Raises

   ``RuntimeError``
      The encoder is not fitted, or a loaded state lacks the information.

   .. rubric:: Notes

   Each cell belongs to a pair of features, so the areas overlap and no feature owns a cell exclusively.

   .. rubric:: See also

   :ref:`inspect-geometry`.

.. py:property:: TINTOlib.distanceMatrix.DistanceMatrix.spatial_metadata_

   Read-only dictionary with the logical and exported shapes, the layout, the
   channels and the settings that define the areas. It has the same
   requirements as ``get_feature_regions()``.

.. _distancematrix-basic-usage:

Basic usage
-----------

Use a small numeric TRAIN cohort and a separate validation cohort. This seeded example is illustrative.

.. code-block:: python

   from pathlib import Path
   from tempfile import mkdtemp

   import numpy as np
   import pandas as pd
   from TINTOlib.distanceMatrix import DistanceMatrix

   rng = np.random.default_rng(42)
   data = pd.DataFrame(rng.uniform(0.1, 0.9, size=(32, 6)), columns=list("abcdef"))
   data["class_id"] = np.arange(len(data)) % 2
   train, validation = data.iloc[:24], data.iloc[24:]
   root = Path(mkdtemp(prefix="distancematrix-"))

   encoder = DistanceMatrix(zoom=1, format="both")
   encoder.fit(train)
   encoder.transform(train, str(root / "train"))
   encoder.transform(validation, str(root / "validation"))

Advanced usage
--------------

Reuse the cohorts and output root above. Fit the alternative configuration on TRAIN before exporting validation.

.. code-block:: python

   alternative = DistanceMatrix(zoom=2, transformer=None, format="npy")
   alternative.fit(train)
   alternative.transform(validation, str(root / "alternative"))

Expected output
---------------

The grayscale HW side is ``F * zoom``; the basic example gives ``(6, 6)``. The NPY is ``float64`` with values from 0 to 1. The PNG multiplies them by 255 and drops the decimals. The basic example writes PNG and NPY files and the alternative writes only NPY. In dual mode the classification CSV points to PNG and ``image_exports.csv`` pairs the formats. There is no feature-position CSV. See :ref:`native-image-export` for classification, regression and unsupervised organization.

Implementation improvements in 1.4.2
------------------------------------

Historical comparison between versions 1.4.1 and 1.4.2.

.. list-table::
   :header-rows: 1
   :class: wide-reference

   * - Aspect
     - Version 1.4.1
     - Version 1.4.2
     - Effect on use
   * - Native export
     - Only PNG. An NPY had to be decoded from it.
     - ``format`` adds NPY and dual export with the ``float64`` values before quantization.
     - Optional. PNG remains the default.
   * - State inspection
     - The area of each feature had to be derived from the parameters.
     - ``get_feature_regions()`` and ``spatial_metadata_`` describe it.
     - Read-only. The encoding does not change.

The signed differences and their normalization per observation are unchanged.

The checks on ``format="both"`` destinations and the state properties are common to all encoders. See :ref:`dual-export-destination` and :doc:`model_inspection`.

Limitations and reproducibility
-------------------------------

Reversing the feature order of a pair reverses the signed difference. Min–max normalization is performed separately per observation, so absolute magnitudes are not comparable across rasters. If all features of an observation are equal, the range is zero. NPY and dual export raise ``ValueError`` in that case, and the PNG-only result depends on the platform. ``transform`` requires the columns of ``fit``, with the same names and in the same order, and raises ``ValueError`` before writing anything otherwise.

References
----------

.. Historical HTML fragment, local to this page.

.. raw:: html

   <span id="citation"></span>

**Original publications**

.. include:: _includes/references/direct-apa.inc

**Reference code**

`Research code for the three encodings <https://github.com/anuraganands/Non-image-data-classification-with-CNN>`__.

`Implementation in TINTOlib 1.4.3 <https://github.com/oeg-upm/TINTOlib/blob/v1.4.3/TINTOlib/distanceMatrix.py>`__.

**Cite TINTOlib**

:ref:`primary-software-citation`

.. include:: _includes/references/tintolib-apa.inc

**BibTeX**

.. include:: _includes/references/direct-bibtex.inc

.. include:: _includes/references/tintolib-bibtex.inc
