BIE
===

Overview
--------

Binary Image Encoding (BIE) converts each numeric observation into a
synthetic image of floating-point bits. Correlated Binary Image Encoding
(cBIE) is the default supervised behavior of the same Python class.
Classic BIE is available through ``correlated=False``.

Encoding mechanism
------------------

After feature preprocessing, each raster row encodes one feature as 32 or
64 IEEE-754 bits. A bit of 0 or 1 becomes a raster value of 0 or 255.
``zoom`` repeats rows and columns.

Supervised cBIE computes absolute Pearson correlations between the
preprocessed TRAIN feature columns and the numeric target, aligning
observations by position. The order starts with the feature most
strongly correlated with the target. Each subsequent feature is the
unvisited feature most strongly correlated with the last one selected.
``transform`` uses the ordering learned during ``fit``. Classic
BIE preserves the input order. Unsupervised BIE always preserves the
input order, regardless of ``correlated``.

Input requirements
------------------

Supply finite numeric features as a pandas DataFrame or a string CSV
path. For classification and regression, include a numeric target as the
last column. Unsupervised input contains only features. Preserve feature
names and order across splits, and provide preprocessing that preserves
the feature count. Supervised cBIE requires finite correlations and raises
``ValueError`` when a training feature or target has undefined
correlations, for example because it is constant.

Synthetic image examples
------------------------

.. figure:: /_static/synthetic-images/BIE_000000_zoom.png
   :alt: BIE synthetic image showing black and white rows of floating-point bits.
   :class: encoder-illustration

   Existing BIE illustration, independent of the examples below.

Import BIE
----------

.. code-block:: python

   from TINTOlib.bie import BIE

Class signature
---------------

.. py:class:: TINTOlib.bie.BIE(problem=None, transformer=_DEFAULT_TRANSFORMER, verbose=None, precision=32, zoom=1, correlated=True, *, format="png")

   Binary image encoder with an optional learned feature ordering.
   Parameters before ``*`` can be passed by position or keyword.

Hyperparameters & Configuration
-------------------------------

.. warning::

   ``problem="supervised"`` is deprecated and will be removed in a future version. It is accepted for now and emits a ``FutureWarning``. Use ``problem="classification"`` in new code and update existing code before the old value is removed. The problem CSV takes its name from this value, so ``supervised.csv`` becomes ``classification.csv``.

.. code-block:: python

   # Before (deprecated)
   encoder = BIE(problem="supervised")

   # After
   encoder = BIE(problem="classification")

.. list-table::
   :header-rows: 1
   :class: wide-reference

   * - Parameter
     - Type and allowed values
     - Default
     - Description and effects
   * - ``problem``
     - str or None; classification, regression, unsupervised
     - ``None`` → ``"classification"``
     - Selects target handling and output routes.
   * - ``transformer``
     - Compatible fit/transform object or None
     - ``_DEFAULT_TRANSFORMER`` → a fresh ``MinMaxScaler()``
     - Fits shared feature preprocessing. Explicit ``None`` bypasses it.
   * - ``verbose``
     - bool or None
     - ``None`` → ``False``
     - Controls terminal progress.
   * - ``precision``
     - int; ``32`` or ``64``
     - ``32``
     - IEEE-754 columns per feature before zoom; NPY still uses one byte per cell.
   * - ``zoom``
     - Positive int
     - ``1``
     - Repeats rows and columns. Invalid ``zoom`` or ``precision`` values raise ``ValueError``, and incompatible types raise ``TypeError``.
   * - ``correlated``
     - bool
     - ``True``
     - Selects the supervised correlation order. It has no effect on ordering in unsupervised mode; a non-Boolean raises ``TypeError``.
   * - ``format``
     - Keyword-only str; ``"png"``, ``"npy"``, ``"both"``
     - ``"png"``
     - Selects native export. See :ref:`native-image-export` for layouts and destination requirements.

Parameter selection and recommended configurations
--------------------------------------------------

Recommended starting configuration
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

Use the default scaler, 32-bit encoding and unit zoom on a training
table with finite, nonconstant features and a nonconstant target for cBIE.

Published configuration / research context
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

The historical BIE generation JSONs set ``precision=64``. These
settings do not identify the feature order of a cBIE run. The paths label qsar-biodeg and
credit-approval_cleaned as binary tasks and student_performance_por as
regression.
`qsar-biodeg <https://github.com/manwestc/TINTOlib-benchmark/blob/22bacf72f33dca154b867c7b80542245a90745d1/configs/image_generation/qsar-biodeg.json>`_ ·
`student_performance_por <https://github.com/manwestc/TINTOlib-benchmark/blob/22bacf72f33dca154b867c7b80542245a90745d1/configs/image_generation/student_performance_por.json>`_ ·
`credit-approval_cleaned <https://github.com/manwestc/TINTOlib-benchmark/blob/22bacf72f33dca154b867c7b80542245a90745d1/configs/image_generation/credit-approval_cleaned.json>`_.

When to change these parameters
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

Choose classic mode for original feature order in a supervised workflow.
Use 64-bit encoding to retain a wider IEEE-754 representation, at the
cost of more raster columns. Increase zoom for visual inspection.

Precision and feature order
~~~~~~~~~~~~~~~~~~~~~~~~~~~

Two parameters define the raster:

* ``precision=32`` writes 32 columns per feature: 1 sign bit, 8 exponent bits and 23 fraction bits. It rounds each value to about seven significant digits. It is the default.
* ``precision=64`` writes 64 columns: 1 sign bit, 11 exponent bits and 52 fraction bits. It keeps the full ``float64`` value and doubles the width of the raster. Rasters of different precision cannot share a model input.
* ``correlated=True`` is cBIE. It starts with the feature most correlated with the target and then adds the one most correlated with the last. It uses absolute Pearson correlation, so the sign does not matter. It needs a target, nonconstant features and a nonconstant target. ``fit`` raises ``ValueError`` if a correlation is undefined.
* ``correlated=False`` is classic BIE. It keeps the order of the columns and does not use the target. Choose it when that order has a meaning, or to compare with unsupervised data, which always keep the input order.

.. _bie-members:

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
     - :ref:`bie-basic-usage`
   * - :py:meth:`transform(data, folder) <TINTOlib.abstractImageMethod.AbstractImageMethod.transform>`
     - Writes the images and their CSV. Does not fit again.
     - :ref:`bie-basic-usage`
   * - :py:meth:`fit_transform(data, folder) <TINTOlib.abstractImageMethod.AbstractImageMethod.fit_transform>`
     - Learns from TRAIN and writes its images in one call.
     - :ref:`native-image-export`
   * - :py:meth:`saveHyperparameters(filename) <TINTOlib.abstractImageMethod.AbstractImageMethod.saveHyperparameters>`
     - Writes the configuration and the learned state to a pickle.
     - :ref:`Save and load <base-encoder-lifecycle-example>`
   * - :py:meth:`loadHyperparameters(filename) <TINTOlib.abstractImageMethod.AbstractImageMethod.loadHyperparameters>`
     - Replaces the state of the encoder with that of a trusted pickle.
     - :ref:`Save and load <base-encoder-lifecycle-example>`
   * - :py:meth:`get_feature_regions() <TINTOlib.bie.BIE.get_feature_regions>`
     - Raster row of each feature.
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
     - ``dict``. Copy of the learned state, with the order of the features and its source.
     - :ref:`inspect-fitted-state`
   * - :py:attr:`~TINTOlib.abstractImageMethod.AbstractImageMethod.intensity_bounds_`
     - ``None``. This encoder learns no intensity bounds.
     - :ref:`inspect-fitted-state`
   * - :py:attr:`~TINTOlib.bie.BIE.spatial_metadata_`
     - ``dict`` with the shape of the grid and its settings.
     - :ref:`inspect-regions`

Detailed reference
------------------

.. raw:: html

   <span id="functions"></span>

BIE inherits
:py:meth:`~TINTOlib.abstractImageMethod.AbstractImageMethod.fit`,
:py:meth:`~TINTOlib.abstractImageMethod.AbstractImageMethod.transform`,
:py:meth:`~TINTOlib.abstractImageMethod.AbstractImageMethod.fit_transform`,
:py:meth:`~TINTOlib.abstractImageMethod.AbstractImageMethod.saveHyperparameters`
and :py:meth:`~TINTOlib.abstractImageMethod.AbstractImageMethod.loadHyperparameters`.
These methods return ``None``.

.. py:method:: TINTOlib.bie.BIE.get_feature_regions()

   Return the raster area associated with each feature.

   .. rubric:: Returns

   A new ``pandas.DataFrame`` with one row per raster row, in the order in which the features are drawn.

   .. rubric:: Raises

   ``RuntimeError``
      The encoder is not fitted, or a loaded state lacks the information.

   .. rubric:: Notes

   In supervised cBIE the order is the one learned during ``fit``. Duplicate column names make that order ambiguous, so the method raises ``RuntimeError`` and ``fitted_state_`` reports the layout as unavailable.

   .. rubric:: See also

   :ref:`inspect-geometry`.

.. py:property:: TINTOlib.bie.BIE.spatial_metadata_

   Read-only dictionary with the logical and exported shapes, the layout, the
   channels and the settings that define the areas. It has the same
   requirements as ``get_feature_regions()``.

.. _bie-basic-usage:

Basic usage
-----------

Fit the supervised feature order with TRAIN and transform a separate
validation cohort. Use new or empty output directories for dual export.

.. code-block:: python

   import pandas as pd
   from TINTOlib.bie import BIE

   train = pd.DataFrame({
       "a": [0.0, 0.2, 0.7, 0.9],
       "b": [0.9, 0.6, 0.4, 0.1],
       "class_id": [0, 0, 1, 1],
   })
   validation = pd.DataFrame({
       "a": [0.1, 0.8], "b": [0.7, 0.3], "class_id": [0, 1],
   })

   encoder = BIE(format="both")
   encoder.fit(train)
   encoder.transform(train, "bie_train")
   encoder.transform(validation, "bie_validation")

Advanced usage
--------------

Reuse the numeric inputs above to encode the features in their original
order. Here ``transformer=None`` encodes the supplied feature values
directly.

.. code-block:: python

   features = ["a", "b"]
   encoder = BIE(
       problem="unsupervised", correlated=False, transformer=None,
       precision=64, zoom=2, format="npy",
   )
   encoder.fit(train[features])
   encoder.transform(validation[features], "bie_classic_validation")

Expected output structure
-------------------------

The basic example writes one pair per observation. The NPY shape is
``(2, 32)``, with ``uint8`` values of 0 or 255. PNG is rendered by
Matplotlib with the gray colormap and fixed rendering bounds.

.. code-block:: text

   bie_validation/
       png/00/000000.png
       png/01/000001.png
       npy/00/000000.npy
       npy/01/000001.npy
       classification.csv
       image_exports.csv

The problem CSV points to the PNG files and the manifest pairs the two
formats. No feature coordinates CSV is written. The classic example
writes NPY files under ``images/`` with shape ``(4, 128)`` and an
``unsupervised.csv`` with empty target values.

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
   * - State inspection
     - The learned feature order had no public view.
     - ``fitted_state_`` gives the order and its source, and ``get_feature_regions()`` gives the row of each feature.
     - Read-only. The encoding does not change.

In that release, the bit encoding, the Pearson ordering and the export data types were the same as in version 1.4.1, and fitting again was not required.

The checks on ``format="both"`` destinations and the state properties are common to all encoders. See :ref:`dual-export-destination` and :doc:`model_inspection`.

Limitations and reproducibility
-------------------------------

The class does not impute undefined correlations. The numeric encoding of
classification labels can change the learned layout. Keep the preprocessor,
feature columns and label coding fixed when comparing outputs. The
floating-point representation describes values after any configured
preprocessing. ``transform`` requires the columns of ``fit``, with the same
names and in the same order, with one exception: correlated BIE without a
``transformer`` selects its columns by name and accepts any order.

Blog & Tutorials
----------------

* `From BIE to Correlated BIE in TINTOlib: Floating-Point Encoding and Supervised Feature Ordering <https://www.manuelcastillo.eu/blog/2026/12/12-tintolib-bie-cbie/>`__. IEEE-754 encoding and supervised feature order, written for version 1.4.1.
* `Understanding Pixel Values, Precision and Data Types in TINTOlib <https://www.manuelcastillo.eu/blog/2026/12/14-tintolib-pixel-values-precision/>`__. Pixel values, precision and data types in version 1.4.1. It describes the earlier batch-dependent IGTD scale, which version 1.4.2 replaces with bounds learned on TRAIN.

References
----------

.. Historical HTML fragment, local to this page.

.. raw:: html

   <span id="citation"></span>

**Original publications**

.. container:: apa-references

   Briner, N., Cullen, D., Halladay, J., Miller, D., Primeau, R., Avila, A., Basnet, R., & Doleck, T. (2023). Tabular-to-image transformations for the classification of anonymous network traffic using deep residual networks. *IEEE Access, 11*, 113100–113113. `https://doi.org/10.1109/ACCESS.2023.3323927 <https://doi.org/10.1109/ACCESS.2023.3323927>`__

   Halladay, J., Cullen, D., Briner, N., Miller, D., Primeau, R., Avila, A., Watson, W., Basnet, R., & Doleck, T. (2025). BIE: Binary image encoding for the classification of tabular data. *Journal of Data Science, 23*\ (1), 109–129. `https://doi.org/10.6339/24-JDS1122 <https://doi.org/10.6339/24-JDS1122>`__

The 2023 IEEE Access article introduces BIE. The 2025 Journal of Data Science article describes BIE and correlated BIE (cBIE).

**Reference code**

`IEEE Xplore record for the original BIE article <https://ieeexplore.ieee.org/document/10278393>`__.

`Journal of Data Science supplementary code <https://jds-online.org/journal/JDS/article/1360/file/12976>`__.

`Implementation in TINTOlib 1.4.3 <https://github.com/oeg-upm/TINTOlib/blob/v1.4.3/TINTOlib/bie.py>`__.

**Cite TINTOlib**

:ref:`primary-software-citation`

.. include:: _includes/references/tintolib-apa.inc

**BibTeX**

.. code-block:: bibtex

   @article{briner2023bie,
     author = {Briner, Nathan and Cullen, Drake and Halladay, James and Miller, Darrin and Primeau, Riley and Avila, Abraham and Basnet, Ram and Doleck, Tenzin},
     title = {Tabular-to-image transformations for the classification of anonymous network traffic using deep residual networks},
     year = {2023},
     journal = {IEEE Access},
     volume = {11},
     pages = {113100--113113},
     doi = {10.1109/ACCESS.2023.3323927}
   }

   @article{halladay2025bie,
     author = {Halladay, James and Cullen, Drake and Briner, Nathan and Miller, Darrin and Primeau, Riley and Avila, Abraham and Watson, Warin and Basnet, Ram and Doleck, Tenzin},
     title = {{BIE}: Binary image encoding for the classification of tabular data},
     year = {2025},
     journal = {Journal of Data Science},
     volume = {23},
     number = {1},
     pages = {109--129},
     doi = {10.6339/24-JDS1122}
   }

.. include:: _includes/references/tintolib-bibtex.inc

Additional references
---------------------

.. include:: /_includes/references/additional-ieee.inc

Defines the binary32 and binary64 formats whose sign, exponent and fraction bits form each raster row.
