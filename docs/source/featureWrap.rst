FeatureWrap
===========

Overview
--------

FeatureWrap is a synthetic image encoder that represents numeric features
as binary vectors. It concatenates and pads the vectors, then groups their
bits into pixel values from 0 to 255. The public API validates input through
``AbstractImageMethod`` and requires numeric columns. Encode any text
categories as numeric features before passing them to the encoder.

During each ``transform``, FeatureWrap fits an internal
``MinMaxScaler``, a uniform ``KBinsDiscretizer``, and a
``OneHotEncoder`` to the supplied cohort, feature by feature. The
one-hot categories are the configured bin indices. This internal step also
runs during ``fit_transform`` and is independent of the common
``transformer``, which is fitted during ``fit`` when configured.
Consequently, a feature value can fall into different bins in different
splits, or when other rows are added to or removed from the same
transformation call. Comparisons across splits should account for this
cohort dependence, especially when an inductive evaluation requires a
fixed transformation for each unseen observation.

Input requirements
------------------

Use a numeric pandas DataFrame or string CSV path with matching feature names and order. The target is last for classification and regression. Supply only features for unsupervised encoding. Supply numeric columns. The implementation uses each transform cohort to fit its internal scaling, discretization and one-hot encoding.

Synthetic image examples
------------------------

.. figure:: /_static/synthetic-images/FeatureWrap_264844_zoom.png
   :width: 200px
   :align: center
   :alt: FeatureWrap method image, encoding features as binary vectors transformed into pixel values.
   :class: encoder-illustration

   Existing FeatureWrap illustration showing bit vectors grouped into pixels.

Import FeatureWrap
------------------

.. code-block:: python

   from TINTOlib.featureWrap import FeatureWrap

Class signature
---------------

.. py:class:: TINTOlib.featureWrap.FeatureWrap(problem=None, transformer=_DEFAULT_TRANSFORMER, verbose=None, size=(8, 8), bins=10, zoom=1, *, format='png')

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
   * - ``size``
     - tuple of two positive integers
     - ``(8, 8)``
     - The width and height of the final image, in pixels (rows x columns).
   * - ``bins``
     - integer > 1
     - ``10``
     - The number of bins or intervals used for grouping numeric data.
   * - ``zoom``
     - Positive integer
     - ``1``
     - Multiplication factor determining the size of the saved image relative to the original size.
   * - ``format``
     - Keyword-only str; ``"png"``, ``"npy"``, ``"both"``
     - ``"png"``
     - Selects native export. See :ref:`native-image-export` for layouts and destination requirements.

Parameter selection and recommended configurations
--------------------------------------------------

Recommended starting configuration
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

Start with ten bins and an 8-by-8 raster for the six-feature teaching input.

Published configuration / research context
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

The benchmark used ``size=[8, 8]`` for qsar-biodeg and credit-approval_cleaned and ``size=[9, 9]`` for student_performance_por. Source: `qsar-biodeg <https://github.com/manwestc/TINTOlib-benchmark/blob/22bacf72f33dca154b867c7b80542245a90745d1/configs/image_generation/qsar-biodeg.json>`_ · `student_performance_por <https://github.com/manwestc/TINTOlib-benchmark/blob/22bacf72f33dca154b867c7b80542245a90745d1/configs/image_generation/student_performance_por.json>`_ · `credit-approval_cleaned <https://github.com/manwestc/TINTOlib-benchmark/blob/22bacf72f33dca154b867c7b80542245a90745d1/configs/image_generation/credit-approval_cleaned.json>`_. The paths label qsar-biodeg and credit-approval_cleaned as binary tasks and student_performance_por as regression.

When to change these parameters
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

Increase the target size or reduce the bins if the concatenated encoding exceeds the available bit capacity. Preserve feature order and account for the per-cohort quantization.

Capacity and precision
~~~~~~~~~~~~~~~~~~~~~~

Each feature takes ``bins`` bits and each pixel holds 8. With ``F`` features the image needs ``size[0] * size[1] * 8 >= F * bins``. Otherwise ``transform`` raises an error:

* ``bins`` is the number of equal-width intervals per feature. More intervals distinguish closer values and use more bits. Fewer intervals allow a smaller image and merge more values.
* ``size`` sets the rows and columns. Bits that are left over are filled with zeros, so a size far above the need adds a black area.
* ``transformer`` acts before the internal scaling, which is fitted again on the rows of each ``transform``. It does not fix the intervals learned on TRAIN.
* ``zoom`` repeats each cell. It does not add capacity.

.. _featurewrap-members:

Methods
-------

.. raw:: html

   <span id="properties-methods"></span>
   <span id="functions"></span>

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
     - :ref:`featurewrap-basic-usage`
   * - :py:meth:`transform(data, folder) <TINTOlib.abstractImageMethod.AbstractImageMethod.transform>`
     - Writes the images and their CSV. Does not fit again.
     - :ref:`featurewrap-basic-usage`
   * - :py:meth:`fit_transform(data, folder) <TINTOlib.abstractImageMethod.AbstractImageMethod.fit_transform>`
     - Learns from TRAIN and writes its images in one call.
     - :ref:`native-image-export`
   * - :py:meth:`saveHyperparameters(filename) <TINTOlib.abstractImageMethod.AbstractImageMethod.saveHyperparameters>`
     - Writes the configuration and the learned state to a pickle.
     - :ref:`Save and load <base-encoder-lifecycle-example>`
   * - :py:meth:`loadHyperparameters(filename) <TINTOlib.abstractImageMethod.AbstractImageMethod.loadHyperparameters>`
     - Replaces the state of the encoder with that of a trusted pickle.
     - :ref:`Save and load <base-encoder-lifecycle-example>`

Properties
----------

Read the properties after ``fit``, without parentheses. Each name links to its
full description. :doc:`encoder_members` compares the twelve encoders.

Before ``fit`` they raise ``RuntimeError``. An encoder saved with an earlier version can lack part of the information. See :ref:`inspection-limits`.

FeatureWrap offers ``fitted_state_`` and ``intensity_bounds_`` but no feature areas, because the position of a bit depends on the rows passed to ``transform``. Its ``layout_status`` is ``"not_applicable"``.

.. list-table::
   :header-rows: 1
   :widths: 33 38 29
   :class: api-page

   * - Property
     - Value and conditions
     - Example or guide
   * - :py:attr:`~TINTOlib.abstractImageMethod.AbstractImageMethod.fitted_state_`
     - ``dict``. Copy of the learned state. Its ``layout_status`` is ``"not_applicable"``.
     - :ref:`inspect-fitted-state`
   * - :py:attr:`~TINTOlib.abstractImageMethod.AbstractImageMethod.intensity_bounds_`
     - ``None``. This encoder learns no intensity bounds.
     - :ref:`inspect-fitted-state`

.. _featurewrap-basic-usage:

Basic usage
-----------

Use a small numeric TRAIN cohort and a separate validation cohort. This seeded example is illustrative.

.. code-block:: python

   from pathlib import Path
   from tempfile import mkdtemp

   import numpy as np
   import pandas as pd
   from TINTOlib.featureWrap import FeatureWrap

   rng = np.random.default_rng(42)
   data = pd.DataFrame(rng.uniform(0.1, 0.9, size=(32, 6)), columns=list("abcdef"))
   data["class_id"] = np.arange(len(data)) % 2
   train, validation = data.iloc[:24], data.iloc[24:]
   root = Path(mkdtemp(prefix="featureWrap-"))

   encoder = FeatureWrap(size=(8, 8), bins=10, zoom=1, format="both")
   encoder.fit(train)
   encoder.transform(train, str(root / "train"))
   encoder.transform(validation, str(root / "validation"))

Advanced usage
--------------

Reuse the cohorts and output root above. Fit the alternative configuration on TRAIN before exporting validation.

.. code-block:: python

   alternative = FeatureWrap(size=(9, 9), bins=12, zoom=1, format="npy")
   alternative.fit(train)
   alternative.transform(validation, str(root / "alternative"))

Expected output
---------------

Expect an 8-by-8 grayscale visualization in the basic example. PNG rendering uses Matplotlib and may be decoded as RGBA. The NPY is ``uint8`` HW with the packed byte of each cell. The basic example writes PNG and NPY files and the alternative writes only NPY. In dual mode the classification CSV points to PNG and ``image_exports.csv`` pairs the formats. There is no feature-position CSV. See :ref:`native-image-export` for classification, regression and unsupervised organization.

Implementation improvements in 1.4.2
------------------------------------

.. list-table::
   :header-rows: 1
   :class: wide-reference

   * - Aspect
     - Version 1.4.1
     - Version 1.4.2
     - Effect on use
   * - Native export
     - Only PNG. An NPY had to be decoded from it.
     - ``format`` adds NPY and dual export with the ``uint8`` bytes before the colormap.
     - Optional. PNG remains the default.
   * - State inspection
     - No public view of the fitted state.
     - ``fitted_state_`` reports the transformer and why no layout is available.
     - Read-only. The encoding does not change.

The binary encoding is unchanged. The internal scaling, binning and one-hot steps are still fitted on each ``transform`` cohort.

The checks on ``format="both"`` destinations and the state properties are common to all encoders. See :ref:`dual-export-destination` and :doc:`model_inspection`.

Limitations and reproducibility
-------------------------------

Identical observations can be encoded differently when their transform cohort changes. Assess that dependency explicitly in split-based comparisons.

References
----------

.. Historical HTML fragment, local to this page.

.. raw:: html

   <span id="citation"></span>

**Related research**

.. container:: apa-references

   Li, Z., Qin, Z., Huang, K., Yang, X., & Ye, S. (2017). Intrusion detection using convolutional neural networks for representation learning. In D. Liu, S. Xie, Y. Li, D. Zhao, & E.-S. M. El-Alfy (Eds.), *Neural information processing: 24th International Conference, ICONIP 2017, Proceedings, Part V* (Vol. 10638, pp. 858–866). Springer. `https://doi.org/10.1007/978-3-319-70139-4_87 <https://doi.org/10.1007/978-3-319-70139-4_87>`__

**Reference code**

`Related tabular-to-images software: TINTO <https://github.com/oeg-upm/TINTO>`__.

`Implementation in TINTOlib 1.4.2 <https://github.com/oeg-upm/TINTOlib/blob/v1.4.2/TINTOlib/featureWrap.py>`__.

**Cite TINTOlib**

:ref:`primary-software-citation`

.. include:: _includes/references/tintolib-apa.inc

**BibTeX**

.. code-block:: bibtex

   @incollection{li2017intrusion,
     author = {Li, Zhipeng and Qin, Zheng and Huang, Kai and Yang, Xiao and Ye, Shuxiong},
     title = {Intrusion detection using convolutional neural networks for representation learning},
     year = {2017},
     booktitle = {Neural information processing: 24th International Conference, {ICONIP} 2017, Proceedings, Part V},
     editor = {Liu, Derong and Xie, Shengli and Li, Yuanqing and Zhao, Dongbin and El-Alfy, El-Sayed M.},
     series = {Lecture Notes in Computer Science},
     volume = {10638},
     pages = {858--866},
     publisher = {Springer},
     doi = {10.1007/978-3-319-70139-4_87}
   }

.. include:: _includes/references/tintolib-bibtex.inc
