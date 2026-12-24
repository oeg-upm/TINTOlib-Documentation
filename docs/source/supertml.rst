SuperTML
========

Overview
--------

The SuperTML method transforms tabular data into synthetic images by drawing data values directly onto a 3-channel (RGB) image. Each feature is assigned a specific region on the image, depicted as text representing the numerical value. SuperTML offers two distinct variations:

1. **SuperTML_EF (Equal Font)**:
   - This approach assigns equally sized regions for each feature and uses a uniform font size across the image, ensuring that all features are treated equally in terms of visual representation.

2. **SuperTML_VF (Variable Font)**:
   - In this variation, the size of the region and the font size are adjusted based on the feature's importance (calculated via Random Forest). More significant features receive larger regions and font sizes, highlighting key features more prominently.

Input requirements
------------------

Use a numeric pandas DataFrame or string CSV path with matching feature names and order. The target is last for classification and regression. Supply only features for unsupervised encoding. Pillow must resolve ``arial.ttf`` as described in :ref:`supertml-font`. VF requires a numeric target. EF accepts unsupervised input.

Synthetic image examples
------------------------

.. figure:: /_static/synthetic-images/SuperTML-EF_005854_zoom.png
   :width: 200px
   :align: center
   :alt: Synthetic image generated using the SuperTML-EF method, featuring uniform font size for all features.
   :class: encoder-illustration

   Existing SuperTML illustration showing numeric values rendered as text.

Import SuperTML
---------------

.. code-block:: python

   from TINTOlib.supertml import SuperTML

⚠️ Font Requirements
--------------------

See :ref:`supertml-font` for platform-specific Arial setup and verification.

Class signature
---------------

.. py:class:: TINTOlib.supertml.SuperTML(problem=None, transformer=_DEFAULT_TRANSFORMER, verbose=None, pixels=UNSET, feature_importance=False, font_size=10, random_seed=1, *, format='png', image_size='default')

   ``pixels`` is **deprecated**. In this signature, ``UNSET`` means that the argument is omitted.

Hyperparameters & Configuration
-------------------------------

.. warning::

   ``pixels`` is deprecated and will be removed in a future version. Both forms work for now, and the old one emits a ``FutureWarning``. Use ``image_size`` in new code and update existing code before the old parameter is removed.

   ``problem="supervised"`` is deprecated and will be removed in a future version. It is accepted for now and emits a ``FutureWarning``. Use ``problem="classification"`` in new code and update existing code before the old value is removed. The problem CSV takes its name from this value, so ``supervised.csv`` becomes ``classification.csv``.

.. code-block:: python

   # Before (deprecated)
   encoder = SuperTML(pixels=224)
   encoder = SuperTML(problem="supervised")

   # After
   encoder = SuperTML(image_size=(224, 224))
   encoder = SuperTML(problem="classification")

``pixels=n`` and ``image_size=(n, n)`` give the same result. Passing both raises ``ValueError``. See :ref:`deprecated-parameters-1-4-3`.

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
   * - ``image_size``
     - Keyword-only; ``"default"`` or a tuple ``(height, width)`` of positive integers
     - ``"default"`` → ``(224, 224)``
     - Image size in pixels; rectangles are allowed. EF splits the width into columns and the height into rows, and VF places text within both sides. Font and font size do not change with it. A single integer raises ``TypeError``; for a square image write ``(n, n)``.
   * - ``feature_importance``
     - bool
     - ``False``
     - If False, SuperTML-EF (Equal Font) is used. If True, SuperTML-VF (Variable Font) is used, scaling font size by feature importance.
   * - ``font_size``
     - Positive integer
     - ``10``
     - The base size of the font used to render text on the generated images. Booleans and non-integers raise ``TypeError``, and values below 1 raise ``ValueError``.
   * - ``random_seed``
     - integer
     - ``1``
     - Seed for reproducibility.
   * - ``format``
     - Keyword-only str; ``"png"``, ``"npy"``, ``"both"``
     - ``"png"``
     - Selects native export. See :ref:`native-image-export` for layouts and destination requirements.
   * - ``pixels``
     - **Deprecated.** Positive integer
     - Omitted
     - Replaced by ``image_size=(n, n)``. Deprecated since 1.4.3.

The attribute ``image_pixels`` is the side of a square image and is ``None`` on a non-square one; read ``spatial_metadata_['logical_shape']`` there.

Behavior changed in 1.4.3
~~~~~~~~~~~~~~~~~~~~~~~~~

* VF orders the TRAIN rows with a generator seeded with ``random_seed``, without using or changing NumPy's global generator. The order is the one that 1.4.2 produced after ``np.random.seed(random_seed)``. A 1.4.2 run without that call was not reproducible.
* VF emits one ``UserWarning`` per ``transform`` when some texts do not fit in the image.
* EF raises ``ValueError`` when the image is too small for its cells.
* ``pixels`` and ``font_size`` are validated as positive integers.

Parameter selection and recommended configurations
--------------------------------------------------

Recommended starting configuration
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

Start with equal font size (EF) once Arial is available. EF supports feature-only data in unsupervised mode.

Published configuration / research context
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

The public generation JSONs use ``font_size=10``. This setting describes historical rendering, without certifying a universal font choice. Source: `qsar-biodeg <https://github.com/manwestc/TINTOlib-benchmark/blob/22bacf72f33dca154b867c7b80542245a90745d1/configs/image_generation/qsar-biodeg.json>`_ · `student_performance_por <https://github.com/manwestc/TINTOlib-benchmark/blob/22bacf72f33dca154b867c7b80542245a90745d1/configs/image_generation/student_performance_por.json>`_ · `credit-approval_cleaned <https://github.com/manwestc/TINTOlib-benchmark/blob/22bacf72f33dca154b867c7b80542245a90745d1/configs/image_generation/credit-approval_cleaned.json>`_. The paths label qsar-biodeg and credit-approval_cleaned as binary tasks and student_performance_por as regression.

When to change these parameters
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

Use a larger ``image_size`` or adjust the font size if the texts overlap. Variable-font (VF) mode fits a supervised random forest on TRAIN and uses its feature importance for text size.

Font modes and size
~~~~~~~~~~~~~~~~~~~

``feature_importance`` selects between the two modes and changes the meaning of ``font_size``:

* ``feature_importance=False`` is EF. Every feature has a fixed cell and the same font size. It accepts unsupervised data, and ``get_feature_regions()`` describes the cells.
* ``feature_importance=True`` is VF. ``fit`` trains a random forest on TRAIN, a classifier or a regressor according to ``problem``. The features are then drawn from most to least important in the first free place, so the position depends on the observation. A text without a free place is not drawn, and each ``transform`` call reports them in one ``UserWarning``. It requires a target. If every feature importance is zero, it raises ``ValueError``.
* ``font_size`` is the size of every text in EF and the size of the most important feature in VF. The others shrink in proportion to their importance, down to 1. Larger text is easier to resolve, but it can invade the next cell in EF and leave features out in VF.
* A larger ``image_size`` gives the texts more room. Memory and storage grow with ``height * width``. In EF, an image too small for its grid of cells raises ``ValueError`` in ``fit`` and ``transform``.
* ``random_seed`` controls the random forest and the order of the TRAIN rows that it receives. It has no effect in EF.

Both modes write each value with three decimals, so smaller differences do not appear in the image.

.. _supertml-members:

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
     - :ref:`supertml-basic-usage`
   * - :py:meth:`transform(data, folder) <TINTOlib.abstractImageMethod.AbstractImageMethod.transform>`
     - Writes the images and their CSV. Does not fit again.
     - :ref:`supertml-basic-usage`
   * - :py:meth:`fit_transform(data, folder) <TINTOlib.abstractImageMethod.AbstractImageMethod.fit_transform>`
     - Learns from TRAIN and writes its images in one call.
     - :ref:`native-image-export`
   * - :py:meth:`saveHyperparameters(filename) <TINTOlib.abstractImageMethod.AbstractImageMethod.saveHyperparameters>`
     - Writes the configuration and the learned state to a pickle.
     - :ref:`Save and load <base-encoder-lifecycle-example>`
   * - :py:meth:`loadHyperparameters(filename) <TINTOlib.abstractImageMethod.AbstractImageMethod.loadHyperparameters>`
     - Replaces the state of the encoder with that of a trusted pickle.
     - :ref:`Save and load <base-encoder-lifecycle-example>`
   * - :py:meth:`get_feature_regions() <TINTOlib.supertml.SuperTML.get_feature_regions>`
     - Cell of each feature. Only with equal font.
     - :ref:`inspect-regions`
   * - :py:meth:`check_overlap(...) <TINTOlib.supertml.SuperTML.check_overlap>`
     - Tells whether a text rectangle touches another. Changes nothing.
     - :ref:`Variable font <supertml-vf-example>`
   * - :py:meth:`calculate_feature_importances(X, y) <TINTOlib.supertml.SuperTML.calculate_feature_importances>`
     - Fits a Random Forest and stores its feature importances in the encoder.
     - :ref:`Variable font <supertml-vf-example>`

Properties
----------

Read the properties after ``fit``, without parentheses. Each name links to its
full description. :doc:`encoder_members` compares the twelve encoders.

Before ``fit`` they raise ``RuntimeError``. An encoder saved with an earlier version can lack part of the information. See :ref:`inspection-limits`.

With variable font the members marked "Only with equal font" raise
``NotImplementedError``.

.. list-table::
   :header-rows: 1
   :widths: 33 38 29
   :class: api-page

   * - Property
     - Value and conditions
     - Example or guide
   * - :py:attr:`~TINTOlib.abstractImageMethod.AbstractImageMethod.fitted_state_`
     - ``dict``. Copy of the learned state. In VF it contains the feature importances.
     - :ref:`inspect-fitted-state`
   * - :py:attr:`~TINTOlib.abstractImageMethod.AbstractImageMethod.intensity_bounds_`
     - ``None``. This encoder learns no intensity bounds.
     - :ref:`inspect-fitted-state`
   * - :py:attr:`~TINTOlib.supertml.SuperTML.spatial_metadata_`
     - ``dict`` with the shape of the grid and its settings. In VF it raises ``NotImplementedError``.
     - :ref:`inspect-regions`

Detailed reference
------------------

.. raw:: html

   <span id="functions"></span>

Use :py:meth:`~TINTOlib.abstractImageMethod.AbstractImageMethod.fit` on TRAIN, :py:meth:`~TINTOlib.abstractImageMethod.AbstractImageMethod.transform` to write a split, and :py:meth:`~TINTOlib.abstractImageMethod.AbstractImageMethod.fit_transform` for one fit-and-export call. These methods return ``None``. For fitted state, see :py:meth:`~TINTOlib.abstractImageMethod.AbstractImageMethod.saveHyperparameters` and :py:meth:`~TINTOlib.abstractImageMethod.AbstractImageMethod.loadHyperparameters`.

.. py:method:: TINTOlib.supertml.SuperTML.check_overlap(x, y, text_width, text_height, positions)

   Check whether a proposed text rectangle meets an existing rectangle.

   .. rubric:: Parameters

   .. container:: api-parameters

      ``x``
         Numeric coordinate or length supporting addition and comparison.
         **Required**.

         Horizontal origin of the proposed rectangle.

      ``y``
         Numeric coordinate or length supporting addition and comparison.
         **Required**.

         Vertical origin of the proposed rectangle.

      ``text_width``
         Numeric coordinate or length supporting addition and comparison.
         **Required**.

         Width used to compute the right boundary.

      ``text_height``
         Numeric coordinate or length supporting addition and comparison.
         **Required**.

         Height used to compute the bottom boundary.

      ``positions``
         Iterable of ``(x, y, width, height)`` tuples. **Required**.

         Rectangles already placed. Touching boundaries count as overlap.

   .. rubric:: Returns

   ``bool``, ``True`` if any rectangle touches or intersects the proposal.

   .. rubric:: Notes

   This geometry helper does not require fitted state, add any positions or
   write files. The caller supplies correctly formed rectangles.

   .. rubric:: Examples

   See :ref:`the SuperTML-VF workflow <supertml-vf-example>` that uses the
   placement helper during rendering.

   .. rubric:: See also

   :py:meth:`~TINTOlib.abstractImageMethod.AbstractImageMethod.transform`.

.. py:method:: TINTOlib.supertml.SuperTML.calculate_feature_importances(X, y)

   Fit a Random Forest for the configured supervised task and store feature
   importances.

   The tagged implementation signature is
   ``calculate_feature_importances(X: np.ndarray, y: np.ndarray) -> None``.

   .. rubric:: Parameters

   .. container:: api-parameters

      ``X``
         2D numeric ``numpy.ndarray``. **Required**.

         Prepared feature matrix, with one row per observation.

      ``y``
         Numeric ``numpy.ndarray``. **Required**.

         Prepared target vector aligned with the rows of ``X``.

   .. rubric:: Returns

   ``None``.

   .. rubric:: Notes

   Updates ``feature_importances`` but does not fit preprocessing, mark the
   encoder fitted or write files. The method permutes rows with a local
   generator and fits on at most 100,000 rows. ``random_seed`` seeds both the
   forest and that permutation; NumPy's global generator is not used or
   changed. Invalid training data can be rejected by the
   underlying estimator. Use ``fit`` for the full VF workflow.

   .. rubric:: Examples

   See :ref:`the SuperTML-VF workflow <supertml-vf-example>`.

   .. rubric:: See also

   :py:meth:`~TINTOlib.abstractImageMethod.AbstractImageMethod.fit`.

.. py:method:: TINTOlib.supertml.SuperTML.get_feature_regions()

   Return the raster area associated with each feature.

   .. rubric:: Returns

   A new ``pandas.DataFrame`` with the grid cell of each feature in equal-font mode.

   .. rubric:: Raises

   ``RuntimeError``
      The encoder is not fitted, or a loaded state lacks the information.

   ``NotImplementedError``
      The encoder uses variable-font mode, where text positions depend on
      the observation and the font.

   .. rubric:: Notes

   A cell is the space reserved for a feature, not the exact outline of its text, which can exceed the cell with a large font.

   .. rubric:: See also

   :ref:`inspect-geometry`.

.. py:property:: TINTOlib.supertml.SuperTML.spatial_metadata_

   Read-only dictionary with the logical and exported shapes, the layout, the
   channels and the settings that define the areas. It has the same
   requirements as ``get_feature_regions()``.

.. _supertml-basic-usage:

Basic usage
-----------

Use a small numeric TRAIN cohort and a separate validation cohort. This seeded example is illustrative.

.. code-block:: python

   from pathlib import Path
   from tempfile import mkdtemp

   import numpy as np
   import pandas as pd
   from TINTOlib.supertml import SuperTML

   rng = np.random.default_rng(42)
   data = pd.DataFrame(rng.uniform(0.1, 0.9, size=(32, 6)), columns=list("abcdef"))
   data["class_id"] = np.arange(len(data)) % 2
   train, validation = data.iloc[:24], data.iloc[24:]
   root = Path(mkdtemp(prefix="supertml-"))

   encoder = SuperTML(image_size=(224, 224), feature_importance=False, font_size=10, random_seed=42, format="both")
   encoder.fit(train)
   encoder.transform(train, str(root / "train"))
   encoder.transform(validation, str(root / "validation"))

Advanced usage
--------------

.. _supertml-vf-example:

Reuse the cohorts and output root above. Fit the alternative configuration on TRAIN before exporting validation.

.. code-block:: python

   alternative = SuperTML(image_size=(224, 224), feature_importance=True, font_size=10, random_seed=42, format="npy")
   alternative.fit(train)
   alternative.transform(validation, str(root / "alternative"))

Expected output
---------------

Expect an RGB PNG with HWC shape ``(224, 224, 3)``. The NPY is ``uint8`` with the same shape and pixels. The basic example writes PNG and NPY files and the alternative writes only NPY. In dual mode the classification CSV points to PNG and ``image_exports.csv`` pairs the formats. There is no feature-position CSV. See :ref:`native-image-export` for classification, regression and unsupervised organization.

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
     - ``format`` adds NPY and dual export with the ``uint8`` RGB pixels.
     - Optional. PNG remains the default.
   * - State inspection
     - No public view of the cells or of the fitted variant.
     - Equal-font mode describes its cells. In variable-font mode, ``fitted_state_`` includes the feature importances.
     - Read-only. The encoding does not change.

Text placement and the random forest were unchanged in that release.

The checks on ``format="both"`` destinations and the state properties are common to all encoders. See :ref:`dual-export-destination` and :doc:`model_inspection`.

Limitations and reproducibility
-------------------------------

An unavailable font causes Pillow to raise ``OSError``. VF can leave out texts when no space remains in the image; it reports them with a ``UserWarning``. It raises ``ValueError`` with unsupervised data in every format. With the default ``max_batch_bytes`` of :ref:`io-load-images`, one batch holds up to 14,266 RGB ``uint8`` images of 224 by 224 pixels. ``transform`` requires the columns of ``fit``, with the same names and order.

References
----------

.. Historical HTML fragment, local to this page.

.. raw:: html

   <span id="citation"></span>

**Original publications**

.. container:: apa-references

   Sun, B., Yang, L., Zhang, W., Lin, M., Dong, P., Young, C., & Dong, J. (2019). SuperTML: Two-dimensional word embedding for the precognition on structured tabular data. In *2019 IEEE/CVF Conference on Computer Vision and Pattern Recognition Workshops (CVPRW)* (pp. 2973–2981). IEEE. `https://doi.org/10.1109/CVPRW.2019.00360 <https://doi.org/10.1109/CVPRW.2019.00360>`__

**Reference code**

`CVF proceedings: SuperTML paper <https://openaccess.thecvf.com/content_CVPRW_2019/papers/Precognition/Sun_SuperTML_Two-Dimensional_Word_Embedding_for_the_Precognition_on_Structured_Tabular_CVPRW_2019_paper.pdf>`__.

`Related SuperTML HiggsML implementation <https://github.com/GilesStrong/SuperTML_HiggsML_Test>`__.

`Implementation in TINTOlib 1.4.3 <https://github.com/oeg-upm/TINTOlib/blob/v1.4.3/TINTOlib/supertml.py>`__.

**Cite TINTOlib**

:ref:`primary-software-citation`

.. include:: _includes/references/tintolib-apa.inc

**BibTeX**

.. code-block:: bibtex

   @inproceedings{sun2019supertml,
     author = {Sun, Baohua and Yang, Lin and Zhang, Wenhan and Lin, Michael and Dong, Patrick and Young, Charles and Dong, Jason},
     title = {{SuperTML}: Two-dimensional word embedding for the precognition on structured tabular data},
     year = {2019},
     booktitle = {2019 {IEEE/CVF} Conference on Computer Vision and Pattern Recognition Workshops ({CVPRW})},
     pages = {2973--2981},
     publisher = {IEEE},
     doi = {10.1109/CVPRW.2019.00360}
   }

.. include:: _includes/references/tintolib-bibtex.inc

Additional references
---------------------

.. include:: /_includes/references/additional-breiman.inc

Defines random forests. The variable-font mode uses the feature importances of a scikit-learn forest to choose text sizes.
