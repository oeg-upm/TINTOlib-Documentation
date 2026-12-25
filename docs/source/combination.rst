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

.. py:class:: TINTOlib.combination.Combination(problem=None, transformer=_DEFAULT_TRANSFORMER, verbose=None, zoom=1, *, format='png', clip_bars=False)

Hyperparameters & Configuration
-------------------------------

.. warning::

   ``problem="supervised"`` is deprecated and will be removed in a future version. It is accepted for now and emits a ``FutureWarning``. Use ``problem="classification"`` in new code and update existing code before the old value is removed. The problem CSV takes its name from this value, so ``supervised.csv`` becomes ``classification.csv``.

.. code-block:: python

   # Before (deprecated)
   encoder = Combination(problem="supervised")

   # After
   encoder = Combination(problem="classification")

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
   * - ``clip_bars``
     - Keyword-only bool
     - ``False``
     - ``True`` limits the bars of the green channel to the drawing area. The red and blue channels do not change.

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

Channels and clipping
~~~~~~~~~~~~~~~~~~~~~

The three channels are fixed. The options change the values they receive and the size of the image:

* The default ``transformer`` puts all features on the TRAIN range from 0 to 1, which the bars of the green channel need. With ``transformer=None``, supply values already in that range.
* ``clip_bars=False`` keeps the drawing of earlier versions. Values outside 0 to 1 can leave the bar area.
* ``clip_bars=True`` limits the green bars to their area. Use it when validation data can exceed the TRAIN range. The red and blue channels do not change.
* ``zoom`` repeats each cell in the three channels. The side becomes ``F * zoom`` and the information stays the same.

.. seealso::

   Tutorial: `Comparable PNG Images in TINTOlib: Fixed Scales with png_clip and clip_bars <https://www.manuelcastillo.eu/blog/2027/02/19-tintolib-png-fixed-scale/>`__.

.. _combination-members:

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
     - :ref:`combination-basic-usage`
   * - :py:meth:`transform(data, folder) <TINTOlib.abstractImageMethod.AbstractImageMethod.transform>`
     - Writes the images and their CSV. Does not fit again.
     - :ref:`combination-basic-usage`
   * - :py:meth:`fit_transform(data, folder) <TINTOlib.abstractImageMethod.AbstractImageMethod.fit_transform>`
     - Learns from TRAIN and writes its images in one call.
     - :ref:`native-image-export`
   * - :py:meth:`saveHyperparameters(filename) <TINTOlib.abstractImageMethod.AbstractImageMethod.saveHyperparameters>`
     - Writes the configuration and the learned state to a pickle.
     - :ref:`Save and load <base-encoder-lifecycle-example>`
   * - :py:meth:`loadHyperparameters(filename) <TINTOlib.abstractImageMethod.AbstractImageMethod.loadHyperparameters>`
     - Replaces the state of the encoder with that of a trusted pickle.
     - :ref:`Save and load <base-encoder-lifecycle-example>`
   * - :py:meth:`get_feature_regions() <TINTOlib.combination.Combination.get_feature_regions>`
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
   * - :py:attr:`~TINTOlib.combination.Combination.spatial_metadata_`
     - ``dict`` with the shape of the grid and its settings.
     - :ref:`inspect-regions`

Detailed reference
------------------

.. raw:: html

   <span id="functions"></span>

Use :py:meth:`~TINTOlib.abstractImageMethod.AbstractImageMethod.fit` on TRAIN, :py:meth:`~TINTOlib.abstractImageMethod.AbstractImageMethod.transform` to write a split, and :py:meth:`~TINTOlib.abstractImageMethod.AbstractImageMethod.fit_transform` for one fit-and-export call. These methods return ``None``. For fitted state, see :py:meth:`~TINTOlib.abstractImageMethod.AbstractImageMethod.saveHyperparameters` and :py:meth:`~TINTOlib.abstractImageMethod.AbstractImageMethod.loadHyperparameters`.

.. py:method:: TINTOlib.combination.Combination.get_feature_regions()

   Return the raster area associated with each feature.

   .. rubric:: Returns

   A new ``pandas.DataFrame`` with four rows per feature. The red channel has one for the raster row and one for the raster column. The green and blue channels have one each.

   .. rubric:: Raises

   ``RuntimeError``
      The encoder is not fitted, or a loaded state lacks the information.

   .. rubric:: Notes

   Red cells belong to pairs of features. Green areas are the full columns available to the bars. Blue areas are the rows that repeat each feature.

   .. rubric:: See also

   :ref:`inspect-geometry`.

.. py:property:: TINTOlib.combination.Combination.spatial_metadata_

   Read-only dictionary with the logical and exported shapes, the layout, the
   channels and the settings that define the areas. It has the same
   requirements as ``get_feature_regions()``.

.. _combination-basic-usage:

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

   encoder = Combination(zoom=1, format="both", clip_bars=True)
   encoder.fit(train)
   encoder.transform(train, str(root / "train"))
   encoder.transform(validation, str(root / "validation"))

Advanced usage
--------------

Reuse the cohorts and output root above. Fit the alternative configuration on TRAIN before exporting validation.

.. code-block:: python

   alternative = Combination(zoom=2, format="npy")
   alternative.fit(train)
   alternative.transform(validation, str(root / "alternative"))

Expected output
---------------

The RGB HWC shape is ``(F * zoom, F * zoom, 3)``; the basic example gives ``(6, 6, 3)``. The NPY is ``float64`` with values from 0 to 1 in the channel order red, green, blue. The basic example writes PNG and NPY files and the alternative writes only NPY. In dual mode the classification CSV points to PNG and ``image_exports.csv`` pairs the formats. There is no feature-position CSV. See :ref:`native-image-export` for classification, regression and unsupervised organization.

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
   * - Bars out of range
     - Values below 0 or above 1 after the transformer could draw outside the bar area of the green channel.
     - ``clip_bars=True`` limits the heights to that area.
     - Optional. ``False`` keeps the earlier images.
   * - State inspection
     - The area of each feature had to be derived from the parameters.
     - ``get_feature_regions()`` and ``spatial_metadata_`` describe it.
     - Read-only. The encoding does not change.

The construction of the three channels was unchanged in that release. ``clip_bars`` is a TINTOlib option.

The checks on ``format="both"`` destinations and the state properties are common to all encoders. See :ref:`dual-export-destination` and :doc:`model_inspection`.

Limitations and reproducibility
-------------------------------

A constant preprocessed observation has zero range in the signed-difference and magnitude normalizations. NPY and dual export raise ``ValueError`` in that case, and the PNG-only result depends on the platform. With ``clip_bars=False``, values below the TRAIN minimum can wrap around in the green channel. The RGB channels are different encodings, rather than a colormap of a scalar array. ``transform`` requires the columns of ``fit``, with the same names and in the same order, and raises ``ValueError`` before writing anything otherwise.

References
----------

.. Historical HTML fragment, local to this page.

.. raw:: html

   <span id="citation"></span>

**Original publications**

.. include:: _includes/references/direct-apa.inc

**Reference code**

`Research code for the three encodings <https://github.com/anuraganands/Non-image-data-classification-with-CNN>`__.

`Implementation in TINTOlib 1.4.3 <https://github.com/oeg-upm/TINTOlib/blob/v1.4.3/TINTOlib/combination.py>`__.

**Cite TINTOlib**

:ref:`primary-software-citation`

.. include:: _includes/references/tintolib-apa.inc

**BibTeX**

.. include:: _includes/references/direct-bibtex.inc

.. include:: _includes/references/tintolib-bibtex.inc
