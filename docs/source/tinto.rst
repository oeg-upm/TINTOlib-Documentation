TINTO
=====

Overview
--------

The TINTO method transforms tabular data into synthetic images by projecting it into a two-dimensional space and applying visualization techniques. It projects features onto a 2D grid (using PCA or t-SNE), finalizes pixel positions, and optionally applies a blurring effect to blend feature values into neighboring pixels.

Input requirements
------------------

Use a numeric pandas DataFrame or string CSV path with matching feature names and order. The target is last for classification and regression. Supply only features for unsupervised encoding. Provide at least two training observations and two features for a two-component PCA. Use a canvas large enough for the features.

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

.. py:class:: TINTOlib.tinto.TINTO(problem=None, transformer=_DEFAULT_TRANSFORMER, verbose=None, pixels=UNSET, algorithm='PCA', blur=False, submatrix=True, amplification=np.pi, distance=2, steps=4, option='mean', times=4, train_m=UNSET, zoom=1, format='png', cmap='binary', random_seed=1, *, png_clip=None, relocate=_OMITTED_RELOCATE, relocate_metric=None, image_size='default')

   ``pixels`` and ``train_m`` are **deprecated**. In this signature, ``UNSET`` and ``_OMITTED_RELOCATE`` mean that the argument is omitted.

Hyperparameters & Configuration
-------------------------------

.. warning::

   ``pixels`` is deprecated and will be removed in a future version. Both forms work for now, and the old one emits a ``FutureWarning``. Use ``image_size`` in new code and update existing code before the old parameter is removed.

   ``train_m`` is also deprecated and will be removed in a future version. It is still accepted for now, and passing either value emits a ``FutureWarning``. Omit it in new code and update existing code before the parameter is removed.

   ``problem="supervised"`` is deprecated and will be removed in a future version. It is accepted for now and emits a ``FutureWarning``. Use ``problem="classification"`` in new code and update existing code before the old value is removed. The problem CSV takes its name from this value, so ``supervised.csv`` becomes ``classification.csv``.

.. code-block:: python

   # Before (deprecated)
   encoder = TINTO(pixels=16)
   encoder = TINTO(blur=True, submatrix=False, train_m=False)
   encoder = TINTO(problem="supervised")

   # After
   encoder = TINTO(image_size=(16, 16))
   encoder = TINTO(blur=True, submatrix=False)
   encoder = TINTO(problem="classification")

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
     - ``"default"`` → ``(20, 20)``
     - Canvas in pixels before ``zoom``; rectangles are allowed. A single integer raises ``TypeError``; for a square canvas write ``(n, n)``. Each axis of the projection is scaled to its own side. With relocation active, both sides must be at least 2 and ``height * width`` at least the number of features.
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
     - integer or float
     - ``2``
     - Only used when ``blur=True``. With ``submatrix=True``, a number of pixels. With ``submatrix=False``, a fraction of the shorter canvas side, ``min(height, width)``; the default then covers the whole canvas.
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
   * - ``png_clip``
     - Keyword-only; ``None``, ``"auto"`` or a tuple ``(lo, hi)`` of finite numbers with ``lo < hi``
     - ``None``
     - Fixed scale for the PNG only. ``None`` scales each image separately. ``None`` and ``"auto"`` gave similar accuracy in our tests. Use ``"auto"`` when absolute intensity matters or isolated outliers are expected. Consider ``None`` when all features may drift together. See :ref:`png-clipping`.
   * - ``relocate``
     - Keyword-only; ``None``, ``"lsa"``, ``"greedy"``
     - Omitted → ``"lsa"`` when admissible
     - Gives every feature its own pixel. Requires ``algorithm='PCA'`` and ``submatrix=True``. Pass ``None`` to keep the original method. ``"greedy"`` runs Native Greedy Assignment (based on Brown et al.) and needs the ``greedy`` extra. See :ref:`feature-relocation`.
   * - ``relocate_metric``
     - Keyword-only; ``None``, ``"manhattan"``, ``"euclidean"``, ``"sqeuclidean"``, ``"chebyshev"`` or ``("minkowski", p)`` with ``1 <= p <= 64``
     - ``None``
     - Cost of moving a feature during ``fit``. ``None`` uses the default cost of the method. Any other value needs relocation: with ``relocate`` omitted it asks for ``"lsa"``, and with ``relocate=None`` it raises ``ValueError``.
   * - ``pixels``
     - **Deprecated.** Positive integer
     - Omitted
     - Replaced by ``image_size=(n, n)``. Deprecated since 1.4.3.
   * - ``train_m``
     - **Deprecated.** bool
     - Omitted → ``False``
     - Only used with ``submatrix=False``. ``True`` starts every image from a base raster built with all the rows passed to ``transform``. Omit it. Deprecated since 1.4.3.

The attribute ``pixels`` is the side of a square canvas and is ``None`` on a non-square one; read ``spatial_metadata_['logical_shape']`` there.

Defaults changed in 1.4.3
~~~~~~~~~~~~~~~~~~~~~~~~~

.. list-table::
   :header-rows: 1
   :class: wide-reference

   * - Parameter
     - 1.4.2
     - 1.4.3
     - To reproduce the 1.4.2 images
   * - ``relocate``
     - ``None``
     - ``"lsa"`` when the configuration and the data allow it
     - ``relocate=None``
   * - ``train_m``
     - ``True``
     - ``False``
     - ``train_m=True`` and ``relocate=None``, while ``train_m`` exists

**Relocation.** Relocation improved development-set performance in most of our comparisons (97 of 132), but not in every dataset or architecture. The comparisons used 20x20, PCA and no blur; Fotomics was evaluated with MinMax scaling and ``outliers_treatment='max/min'``, not with its defaults (LogScaler and ``'zero'``).

The assignment of TINTO is global, so features that did not share a pixel can also move. Omitting ``relocate`` and passing ``None`` are different: ``None`` keeps the original method, and an explicit ``"lsa"`` or ``"greedy"`` behaves as in 1.4.2, errors included. When ``relocate`` is omitted and ``"lsa"`` is not admissible, TINTO behaves as with ``None``, without an error or a warning. :ref:`relocation-default-1-4-3` lists those cases.

The choice is made at every ``fit``. Before ``fit``, the attribute ``relocate`` is ``None`` when the argument is omitted (``"lsa"`` if ``relocate_metric`` is given); after ``fit`` it holds what was applied. There is no automatic cost limit: the cost table of TINTO takes about 8 bytes × features × pixels, for example about 800 MB with a 224 by 224 canvas and 2000 features. ``relocate=None`` avoids it.

**Blur base raster.** ``train_m`` changes the images only with ``submatrix=False`` and ``blur=True``. With the new default, each image depends only on its own sample; with ``True``, it also depends on the rest of the batch. The reason for the change is this independence between samples.

Parameter selection and recommended configurations
--------------------------------------------------

Recommended starting configuration
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

PCA with blur disabled makes the fitted layout easy to inspect and keeps ``project_attributions`` available.

Published configuration / research context
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

The published benchmark JSONs use ``blur=True``, ``option="maximum"`` and a 20 by 20 canvas for the TINTO_blur entry. They were written before version 1.4.3, so add ``relocate=None`` to reproduce their layout. The PCA quickstart disables blur for a compact teaching example. Source: `qsar-biodeg <https://github.com/manwestc/TINTOlib-benchmark/blob/22bacf72f33dca154b867c7b80542245a90745d1/configs/image_generation/qsar-biodeg.json>`_ · `student_performance_por <https://github.com/manwestc/TINTOlib-benchmark/blob/22bacf72f33dca154b867c7b80542245a90745d1/configs/image_generation/student_performance_por.json>`_ · `credit-approval_cleaned <https://github.com/manwestc/TINTOlib-benchmark/blob/22bacf72f33dca154b867c7b80542245a90745d1/configs/image_generation/credit-approval_cleaned.json>`_. The paths label qsar-biodeg and credit-approval_cleaned as binary tasks and student_performance_por as regression.

When to change these parameters
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

With blur enabled, compare the mean and maximum overlap rules on validation. A larger ``image_size`` or ``zoom`` increases storage. The t-SNE route uses perplexity 50 and doubles the transposed fitting inputs once per ``times``; it needs more than 50 resulting feature rows.

By default, relocation gives every feature its own pixel when it is admissible. With ``relocate=None``, several features can fall on the same pixel; without blur, the last feature written then determines that pixel.

Projection algorithms
~~~~~~~~~~~~~~~~~~~~~

``algorithm`` turns each feature into a point, which is then placed on the grid:

* ``PCA`` projects the features onto two principal components. It is linear and fast, and it is the only option compatible with ``relocate`` and ``project_attributions``. Use it as the starting point.
* ``t-SNE`` gives priority to local neighborhoods, so the distance between separate groups has little meaning. It is slower and depends on ``random_seed``. ``times`` doubles the rows of features that many times and averages the positions of the copies. With ``F`` features, ``F * 2**times`` must be at least 51. Each extra unit doubles the size of the problem.

Blur options
~~~~~~~~~~~~

``blur=False`` writes each value in its own pixel. ``blur=True`` also spreads it over the pixels around it, so one pixel can combine several features and ``project_attributions`` is not available. ``amplification``, ``distance``, ``steps`` and ``option`` have no effect without blur.

* ``submatrix=True`` draws a disk of radius ``distance * steps`` pixels around each feature. The image of an observation depends only on that observation and the fitted state. Use positive integers for ``distance`` and ``steps``. A zero in ``distance``, ``steps`` or ``amplification`` turns the blur off.
* ``submatrix=False`` keeps an earlier drawing path. It swaps the rows and columns of the image and multiplies ``distance`` by the shorter side of the canvas, so the default ``distance=2`` already reaches every pixel. It is not compatible with relocation: an omitted ``relocate`` stays inactive, and an explicit value raises ``ValueError``. Use it only to reproduce earlier images.
* The deprecated ``train_m`` applies only with ``submatrix=False``. Omit it: each image then depends only on its own sample. ``True`` starts every image from a base raster built with the rows passed to ``transform``, so an image depends on the other rows.
* ``distance`` and ``steps`` widen the blurred area as they grow. In a small grid the disks overlap and hide the position of each feature.
* ``amplification`` raises the intensity of the surrounding pixels. That intensity decreases with the square of the radius and never exceeds the value of the feature.
* ``option="mean"`` averages the values that reach a pixel, which softens the overlaps. ``option="maximum"`` keeps the largest, so a high value stays visible next to low ones.

Relocation options
~~~~~~~~~~~~~~~~~~

``relocate`` decides what happens when several features fall on the same pixel. Both solvers need PCA, ``submatrix=True``, at least as many pixels as features and unique column names:

* Omitted, the default: ``"lsa"`` when admissible, and otherwise the behavior of ``None``.
* ``None`` keeps the shared pixel. Without blur, only the last feature written remains visible.
* ``"lsa"`` finds an assignment with the lowest total cost. Use it as the first option. Its running time grows quickly with the number of features and free pixels.
* ``"greedy"`` improves an initial assignment step by step. The result may not have the lowest cost. It needs the ``greedy`` extra and its search order depends on ``random_seed``. Consider it when ``"lsa"`` takes too long.
* ``relocate_metric`` sets the cost of a move. ``"manhattan"`` adds the row and column displacements. ``"euclidean"`` is the straight-line distance. ``"sqeuclidean"`` squares it, so one long move costs more than several short ones. ``"chebyshev"`` counts only the larger displacement. ``("minkowski", p)`` equals Manhattan with ``p=1`` and Euclidean with ``p=2``, and approaches Chebyshev as ``p`` grows.

The default cost is the squared Euclidean distance. See :ref:`feature-relocation` for the full contract.

.. _tinto-members:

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
     - :ref:`tinto-basic-usage`
   * - :py:meth:`transform(data, folder) <TINTOlib.abstractImageMethod.AbstractImageMethod.transform>`
     - Writes the images and their CSV. Does not fit again.
     - :ref:`tinto-basic-usage`
   * - :py:meth:`fit_transform(data, folder) <TINTOlib.abstractImageMethod.AbstractImageMethod.fit_transform>`
     - Learns from TRAIN and writes its images in one call.
     - :ref:`native-image-export`
   * - :py:meth:`saveHyperparameters(filename) <TINTOlib.abstractImageMethod.AbstractImageMethod.saveHyperparameters>`
     - Writes the configuration and the learned state to a pickle.
     - :ref:`Save and load <base-encoder-lifecycle-example>`
   * - :py:meth:`loadHyperparameters(filename) <TINTOlib.abstractImageMethod.AbstractImageMethod.loadHyperparameters>`
     - Replaces the state of the encoder with that of a trusted pickle.
     - :ref:`Save and load <base-encoder-lifecycle-example>`
   * - :py:meth:`get_feature_coordinates(feature) <TINTOlib.mappingMethod.MappingMethod.get_feature_coordinates>`
     - Pixel of one feature.
     - :ref:`inspect-geometry`
   * - :py:meth:`get_pixel_features(row, column) <TINTOlib.mappingMethod.MappingMethod.get_pixel_features>`
     - Features at one pixel.
     - :ref:`inspect-geometry`
   * - :py:meth:`get_image_mapping(image, ...) <TINTOlib.mappingMethod.MappingMethod.get_image_mapping>`
     - Relates the values of one raster to the features.
     - :ref:`inspect-raster-mapping`
   * - :py:meth:`project_attributions(heatmap, ...) <TINTOlib.mappingMethod.MappingMethod.project_attributions>`
     - Adds an attribution map you supply per feature. Requires PCA, ``submatrix=True`` and no blur.
     - :ref:`inspect-attribution`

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
   * - :py:attr:`~TINTOlib.mappingMethod.MappingMethod.coordinates_`
     - ``DataFrame`` with the pixel of each feature.
     - :ref:`inspect-geometry`
   * - :py:attr:`~TINTOlib.mappingMethod.MappingMethod.feature_names_`
     - ``tuple`` with the names of the TRAIN features, in order.
     - :ref:`inspect-geometry`
   * - :py:attr:`~TINTOlib.mappingMethod.MappingMethod.layout_statistics_`
     - ``dict`` with occupied pixels, collisions and occupancy.
     - :ref:`inspect-geometry`
   * - :py:attr:`~TINTOlib.mappingMethod.MappingMethod.spatial_metadata_`
     - ``dict`` with the shape of the grid and the collision rule.
     - :ref:`inspect-geometry`

.. _tinto-basic-usage:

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

   encoder = TINTO(image_size=(16, 16), algorithm="PCA", blur=False, format="both", random_seed=42)
   encoder.fit(train)
   encoder.transform(train, str(root / "train"))
   encoder.transform(validation, str(root / "validation"))

Advanced usage
--------------

Reuse the cohorts and output root above. Fit the alternative configuration on TRAIN before exporting validation.

.. code-block:: python

   alternative = TINTO(image_size=(16, 16), blur=True, submatrix=True, option="maximum", format="npy", random_seed=42)
   alternative.fit(train)
   alternative.transform(validation, str(root / "alternative"))

Expected output
---------------

A ``(16, 16)`` HW scalar NPY array is expected per observation. Binary is the default PNG colormap. The mapping encoder writes ``float64`` NPY and Matplotlib PNG. In dual mode the classification CSV points to PNG, ``image_exports.csv`` pairs the formats, and ``features_positions.csv`` records the feature grid. See :ref:`native-image-export` for classification, regression and unsupervised organization.

Implementation improvements in 1.4.2
------------------------------------

Historical comparison between versions 1.4.1 and 1.4.2. The defaults that it mentions are those of 1.4.2.

.. list-table::
   :header-rows: 1
   :class: wide-reference

   * - Aspect
     - Version 1.4.1
     - Version 1.4.2
     - Effect on use
   * - Feature collisions
     - Features projected onto the same pixel shared it, and the last value written remained.
     - ``relocate`` assigns each feature a different pixel from its PCA position.
     - Optional. ``None`` keeps the earlier layout. Fit again on TRAIN to use it.
   * - PNG scale
     - Each PNG was scaled to its own minimum and maximum.
     - ``png_clip`` can fix one scale for all images.
     - Optional. The default and the NPY values stay the same.
   * - State inspection
     - Feature positions were available in ``features_positions.csv``.
     - ``fitted_state_``, ``coordinates_`` and layout queries expose them directly.
     - Read-only. The encoding does not change.

The PCA and t-SNE projections and the blurring operation were unchanged in that release.
Relocation is a TINTOlib extension and is not part of the TINTO publications.

The checks on ``format="both"`` destinations and the state properties are common to all encoders. See :ref:`dual-export-destination` and :doc:`model_inspection`.

Limitations and reproducibility
-------------------------------

With the deprecated ``train_m=True``, the combination ``blur=True, submatrix=False`` uses the other rows passed to ``transform`` to construct the base raster; with the default, each image depends only on its own sample. ``relocate`` accepts only the listed names; a Boolean raises ``TypeError``. ``transform`` requires the columns of ``fit``, with the same names and order, and raises ``ValueError`` before writing anything otherwise. Changing ``relocate`` after fitting requires another ``fit``.

Blog & Tutorials
----------------

* `When Two Features Share a Pixel: Feature Relocation in TINTOlib <https://www.manuelcastillo.eu/blog/2027/01/17-tintolib-feature-relocation/>`__. Pixel collisions in TINTO, DeepInsight and Fotomics, and the ``relocate`` options.
* `TINTO vs REFINED vs IGTD: Comparing Tabular-to-Image Methods in TINTOlib <https://www.manuelcastillo.eu/blog/2026/06/27-tinto-vs-refined-vs-igtd-comparison/>`__. Compares how the three methods place features. It predates version 1.4.2 and its IGTD intensity scale.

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

`Implementation in TINTOlib 1.4.3 <https://github.com/oeg-upm/TINTOlib/blob/v1.4.3/TINTOlib/tinto.py>`__.

**Cite TINTOlib**

:ref:`primary-software-citation`

.. include:: _includes/references/tintolib-apa.inc

**BibTeX**

.. include:: _includes/references/tinto-bibtex.inc

.. include:: _includes/references/tintolib-bibtex.inc

Additional references
---------------------

.. include:: /_includes/references/additional-jolliffe.inc

Explains the principal component projection, computed with scikit-learn, that gives each feature its two-dimensional position.

.. include:: /_includes/references/additional-tsne.inc

Defines t-SNE, the alternative projection computed with scikit-learn.

.. include:: /_includes/references/additional-crouse.inc

Describes the modified Jonker–Volgenant algorithm that SciPy uses in ``linear_sum_assignment``. ``relocate="lsa"`` calls that function on the cost matrix built by TINTOlib.

.. include:: /_includes/references/additional-brown17.inc

Methodological basis of Native Greedy Assignment (based on Brown et al.), the solver behind ``relocate="greedy"``. TINTOlib uses its own implementation with its own tie, refresh and seed rules, so it does not reproduce the published algorithm exactly.

.. include:: /_includes/references/additional-brown16.inc

Earlier work by the same group that introduces the assignment heuristic. It is cited for the heuristic, not for its protein-alignment application.
