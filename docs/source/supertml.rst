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

.. py:class:: TINTOlib.supertml.SuperTML(problem=None, transformer=_DEFAULT_TRANSFORMER, verbose=None, pixels=224, feature_importance=False, font_size=10, random_seed=1)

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
     - ``224``
     - The number of pixels used to create the image (one side). Total pixels = pixels * pixels.
   * - ``feature_importance``
     - bool
     - ``False``
     - If False, SuperTML-EF (Equal Font) is used. If True, SuperTML-VF (Variable Font) is used, scaling font size by feature importance.
   * - ``font_size``
     - Positive integer
     - ``10``
     - The base size of the font used to render text on the generated images.
   * - ``random_seed``
     - integer
     - ``1``
     - Seed for reproducibility.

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

Use a larger canvas or adjust font size if the texts overlap. Variable-font (VF) mode fits a supervised random forest on TRAIN and uses its feature importance for text size.

Functions
---------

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
   encoder fitted or write files. The method permutes rows with NumPy and
   fits on at most 100,000 rows. ``random_seed`` configures the forest, not
   that permutation. Invalid training data can be rejected by the
   underlying estimator. Use ``fit`` for the full VF workflow.

   .. rubric:: Examples

   See :ref:`the SuperTML-VF workflow <supertml-vf-example>`.

   .. rubric:: See also

   :py:meth:`~TINTOlib.abstractImageMethod.AbstractImageMethod.fit`.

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

   encoder = SuperTML(pixels=224, feature_importance=False, font_size=10, random_seed=42)
   encoder.fit(train)
   encoder.transform(train, str(root / "train"))
   encoder.transform(validation, str(root / "validation"))

Advanced usage
--------------

.. _supertml-vf-example:

Reuse the cohorts and output root above. Fit the alternative configuration on TRAIN before exporting validation.

.. code-block:: python

   alternative = SuperTML(pixels=224, feature_importance=True, font_size=10, random_seed=42)
   alternative.fit(train)
   alternative.transform(validation, str(root / "alternative"))

Expected output
---------------

Expect an RGB PNG with HWC shape ``(224, 224, 3)``. Native export is PNG. The classification CSV contains the relative PNG paths and targets, without a dual manifest or feature-position CSV. Use :ref:`image-conversion` to decode those PNG files as NPY. Decoded pixels are ``uint8``. See :ref:`native-image-export` for classification, regression and unsupervised organization.

Limitations and reproducibility
-------------------------------

An unavailable font causes Pillow to raise ``OSError``. VF shuffles rows with NumPy before selecting up to 100,000 rows, so ``random_seed`` controls the forest but does not seed this sampling step by itself.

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

`Implementation in TINTOlib 1.4.1 <https://github.com/oeg-upm/TINTOlib/blob/v1.4.1/TINTOlib/supertml.py>`__.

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
