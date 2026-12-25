IGTD
====

Overview
--------

The Image Generator for Tabular Data (IGTD) encodes tabular observations as
synthetic images using a learned feature layout. It ranks pairwise feature
distances using the selected measure, ranks distances between raster
positions, and iteratively rearranges features to reduce disagreement
between the two rankings.

Input requirements
------------------

Use a numeric pandas DataFrame or string CSV path with matching feature names and order. The target is last for classification and regression. Supply only features for unsupervised encoding. The canvas must hold all features: by default ``fit`` chooses the smallest square that does, and an explicit ``image_size`` needs ``height * width`` of at least the number of features. Correlation-based feature distances need varying training columns.

Synthetic image examples
------------------------

.. figure:: /_static/synthetic-images/IGTD_40x40_fEuclidean_iEuclidean_abs_000100_zoom.png
   :width: 200px
   :align: center
   :alt: Synthetic image produced by the IGTD method.
   :class: encoder-illustration

   Existing IGTD illustration of values arranged on the learned feature grid.

Import IGTD
-----------

.. code-block:: python

   from TINTOlib.igtd import IGTD

Inherited base functionality
----------------------------

See :doc:`baseclasses` for fitted state and :ref:`native-image-export` for the feature-position CSV.

Class signature
---------------

.. py:class:: TINTOlib.igtd.IGTD(problem=None, transformer=_DEFAULT_TRANSFORMER, verbose=None, scale=UNSET, fea_dist_method='Pearson', image_dist_method='Euclidean', error='squared', max_step=1000, val_step=50, switch_t=0, min_gain=1e-05, zoom=1, format='png', cmap='gray', random_seed=1, *, png_clip=_DEFAULT_PNG_CLIP, image_size='default')

   ``scale`` is **deprecated**. In this signature, ``UNSET`` means that the argument is omitted.

Hyperparameters & Configuration
-------------------------------

.. warning::

   ``scale`` is deprecated and will be removed in a future version. Both forms work for now, and the old one emits a ``FutureWarning``. Use ``image_size`` in new code and update existing code before the old parameter is removed.

   ``problem="supervised"`` is deprecated and will be removed in a future version. It is accepted for now and emits a ``FutureWarning``. Use ``problem="classification"`` in new code and update existing code before the old value is removed. The problem CSV takes its name from this value, so ``supervised.csv`` becomes ``classification.csv``.

.. code-block:: python

   # Before (deprecated)
   encoder = IGTD(scale=[4, 5])
   encoder = IGTD(problem="supervised")

   # After
   encoder = IGTD(image_size=(4, 5))
   encoder = IGTD(problem="classification")

``scale=[a, b]`` and ``image_size=(a, b)`` give the same result. Passing both raises ``ValueError``. See :ref:`deprecated-parameters-1-4-3`.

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
     - Keyword-only; ``"default"``, ``"squared"``, ``"auto"`` or a tuple ``(height, width)`` of positive integers
     - ``"default"`` → ``"squared"``
     - Canvas in pixels before ``zoom``, decided in ``fit`` on TRAIN and kept by ``transform``. ``"squared"``: the smallest square that holds all features, of side ``ceil(sqrt(n))``. ``"auto"``: the smallest area with ``height <= width <= 2 * height``, ties to the squarest one. A tuple must hold all features, or ``fit`` raises ``ValueError``. A single integer raises ``TypeError``; for a square canvas write ``(n, n)``.
   * - ``fea_dist_method``
     - ['Pearson', 'Spearman', 'set', 'Euclidean', 'Wasserstein', 'Jensen', 'Geodesic', 'Tropical']
     - ``'Pearson'``
     - Method to calculate pairwise distances between features. Any other value raises ``ValueError`` in ``fit``.
   * - ``image_dist_method``
     - ['Euclidean', 'Manhattan']
     - ``'Euclidean'``
     - Method to calculate distances between pixels in the image.
   * - ``error``
     - ['squared', 'abs']
     - ``'squared'``
     - Function to evaluate differences between feature and pixel distance rankings.
   * - ``max_step``
     - integer
     - ``1000``
     - Maximum number of iterations for the algorithm if it does not converge.
   * - ``val_step``
     - integer
     - ``50``
     - Number of steps to check gain on the objective function for convergence.
   * - ``switch_t``
     - integer
     - ``0``
     - Threshold for error change rate to determine if switching features should occur.
   * - ``min_gain``
     - float
     - ``1e-05``
     - Minimum improvement in the objective function to continue optimization.
   * - ``zoom``
     - Positive integer
     - ``1``
     - Multiplication factor determining the size of the saved image relative to the original size.
   * - ``format``
     - str: ``"png"``, ``"npy"``, ``"both"``
     - ``'png'``
     - Native export format. See :ref:`native-image-export` for layouts and files.
   * - ``cmap``
     - Matplotlib colormap name or ``None``
     - ``'gray'``
     - Matplotlib colormap for PNG rendering.
   * - ``random_seed``
     - integer
     - ``1``
     - Seed for reproducibility.
   * - ``png_clip``
     - Keyword-only; ``None``, ``"auto"`` or a tuple ``(lo, hi)`` of finite numbers with ``lo < hi``
     - ``_DEFAULT_PNG_CLIP`` → ``"auto"`` for PNG and dual export, ``None`` for NPY
     - Fixed scale for the PNG only. ``"auto"`` uses 0 to 255. ``None`` scales each PNG separately and does not change the values computed by ``transform``. ``None`` and ``"auto"`` gave similar accuracy in our tests. Use ``"auto"`` when absolute intensity matters or isolated outliers are expected. Consider ``None`` when all features may drift together. See :ref:`png-clipping`.
   * - ``scale``
     - **Deprecated.** List or tuple of two positive integers
     - Omitted
     - Replaced by ``image_size=(rows, columns)``. Deprecated since 1.4.3.

The attribute ``scale`` stays readable as ``[rows, columns]``. With ``"squared"`` or ``"auto"`` it is ``None`` until ``fit``.

Canvas size
~~~~~~~~~~~

``"auto"`` can produce a rectangle. A network that needs square inputs, or the patch size of a Vision Transformer, may not accept it. It is geometry only and optimizes no metric. See :ref:`choose-image-size`.

.. list-table::
   :header-rows: 1

   * - Features
     - ``"squared"``
     - ``"auto"``
   * - 10
     - 4 × 4
     - 3 × 4
   * - 30
     - 6 × 6
     - 5 × 6
   * - 50
     - 8 × 8
     - 5 × 10

Default changed in 1.4.3
~~~~~~~~~~~~~~~~~~~~~~~~

The default canvas was a fixed 6 by 6 in 1.4.2 and is ``"squared"`` in 1.4.3. The reason is that the size adapts to the data; it is not a performance claim. To reproduce the 1.4.2 image, pass ``image_size=(6, 6)``.

.. list-table::
   :header-rows: 1
   :class: wide-reference

   * - Features
     - 1.4.2
     - 1.4.3 default
   * - 25 or fewer
     - 6 × 6
     - Smaller than 6 × 6
   * - 26 to 36
     - 6 × 6
     - 6 × 6, the same canvas
   * - More than 36
     - ``fit`` raised an error
     - A square that holds all features

Parameter selection and recommended configurations
--------------------------------------------------

Recommended starting configuration
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

For six features, the default canvas is 3 by 3; the examples use it with a short optimization budget. Pearson, Euclidean raster distance and squared error are the encoder defaults.

Published configuration / research context
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

The benchmark used ``fea_dist_method="Euclidean", image_dist_method="Euclidean", error="abs", max_step=30000, val_step=500`` in the three generation JSONs. These are historical settings, independent of the current defaults and the smaller teaching budget. Source: `qsar-biodeg <https://github.com/manwestc/TINTOlib-benchmark/blob/22bacf72f33dca154b867c7b80542245a90745d1/configs/image_generation/qsar-biodeg.json>`_ · `student_performance_por <https://github.com/manwestc/TINTOlib-benchmark/blob/22bacf72f33dca154b867c7b80542245a90745d1/configs/image_generation/student_performance_por.json>`_ · `credit-approval_cleaned <https://github.com/manwestc/TINTOlib-benchmark/blob/22bacf72f33dca154b867c7b80542245a90745d1/configs/image_generation/credit-approval_cleaned.json>`_. The paths label qsar-biodeg and credit-approval_cleaned as binary tasks and student_performance_por as regression.

When to change these parameters
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

The default canvas adapts to the feature count. With an explicit ``image_size``, enlarge it when its capacity is below that count. Increase the step budget for larger runs and inspect convergence. ``val_step`` and ``min_gain`` control the stagnation check, and ``switch_t`` controls the swap threshold.

Feature-distance methods
~~~~~~~~~~~~~~~~~~~~~~~~

``fea_dist_method`` determines how relationships between columns are represented before IGTD optimizes their pixel positions:

* ``Pearson`` uses one minus the linear correlation. Features that grow together are placed close, and features with a strong negative correlation are placed far apart. It is the default. A constant column has no defined correlation.
* ``Spearman`` uses one minus the rank correlation. Choose it when the relationship is monotonic but not linear, or when outliers distort Pearson. It has the same limit with constant columns.
* ``set`` uses one minus the Jaccard index. That is the share of rows in which only one of the two features is active, among those in which at least one is. It is intended for binary features without all-zero columns.
* ``Euclidean`` compares the values row by row, so it also reflects differences in level and spread. It depends on the transformer.
* ``Wasserstein`` compares the distributions of the two features and ignores which row each value comes from. Two features with the same values in a different order have distance zero.
* ``Jensen`` uses the Jensen-Shannon distance after treating each column as a probability vector over the rows. It needs nonnegative values with a positive sum, which the default ``MinMaxScaler`` provides for nonconstant columns.
* ``Geodesic`` embeds the features with Isomap in three dimensions and measures the Euclidean distance there. It follows curved structures through a graph of five neighbors, so it needs at least six features.
* ``Tropical`` uses the range of the row-by-row differences between two features. Two features that differ only by a constant have distance zero. A single extreme row can determine the result.

Pixel distance and error
~~~~~~~~~~~~~~~~~~~~~~~~

IGTD compares the ranking of the feature distances with the ranking of the pixel distances. Only the order of the pixel distances matters:

* ``image_dist_method="Euclidean"`` ranks a diagonal neighbor (1.41) as nearer than a pixel two cells away in the same row (2).
* ``image_dist_method="Manhattan"`` ties both at 2, because it adds the row and column steps.
* ``error="squared"`` penalizes a few large rank differences more. ``error="abs"`` weighs all differences in proportion and is less sensitive to them. The values of the two objectives cannot be compared.

Optimization settings
~~~~~~~~~~~~~~~~~~~~~

Each step takes one feature and compares swapping it with every other feature. The final layout is the one with the lowest error found:

* ``max_step`` is the maximum number of steps. More steps allow a lower error and take longer.
* ``val_step`` is the number of recent steps used to detect stagnation, and ``min_gain`` the relative improvement they must reach. A larger ``val_step`` or a smaller ``min_gain`` stops later.
* ``switch_t`` is the largest relative change of the error accepted in a swap. ``0`` rejects swaps that increase the error. A negative value demands an improvement. A positive value admits some worse swaps, which can help to leave a local minimum.
* ``random_seed`` decides which feature comes next when several have waited equally long, so different seeds can end in different layouts.
* ``image_size`` sets the rows and columns. The features fill the grid row by row and the remaining cells stay empty.

.. _igtd-members:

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
     - :ref:`igtd-basic-usage`
   * - :py:meth:`transform(data, folder) <TINTOlib.abstractImageMethod.AbstractImageMethod.transform>`
     - Writes the images and their CSV. Does not fit again.
     - :ref:`igtd-basic-usage`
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
     - Adds an attribution map you supply per feature.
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
     - ``tuple`` ``(lo, hi)`` learned on TRAIN. ``None`` in an encoder saved without its range, which must be fitted again.
     - :ref:`igtd-intensity-scale`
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

.. _igtd-intensity-scale:

Intensity scale learned on TRAIN
--------------------------------

``fit`` applies the transformer to TRAIN and stores the smallest and largest
resulting values, ``lo`` and ``hi``. ``transform`` uses those two values for
every observation:

.. math::

   v = 255 - \frac{x - lo}{hi - lo} \cdot 255

A larger feature value gives a darker pixel. Cells without a feature are 255. A
feature equal to ``lo`` is also 255, so use ``coordinates_`` to tell them apart.

.. figure:: /_static/diagrams/igtd-intensity-scale.svg
   :alt: The same value 0.5 gives 127.5 or 255 with the earlier batch scale, depending on the other rows. With bounds learned on TRAIN it always gives 127.5. Values outside the TRAIN range stay outside 0 to 255 in the NPY and saturate in the PNG.
   :class: tinto-flow

   Conceptual comparison with ``lo = 0`` and ``hi = 1``. The numbers follow
   from the formula and are not results of an experiment.

New data can lie outside the TRAIN range. The NPY then holds values below 0 or
above 255, and the default PNG draws them as black or white.

The example fits five features on TRAIN and encodes the same validation row
alone and together with another row.

.. code-block:: python

   from pathlib import Path
   from tempfile import mkdtemp

   import numpy as np
   import pandas as pd
   from TINTOlib.igtd import IGTD

   train = pd.DataFrame({
       "a": [0.0, 2.0, 5.0, 10.0], "b": [1.0, 4.0, 2.0, 3.0],
       "c": [9.0, 6.0, 3.0, 0.0], "d": [2.0, 8.0, 4.0, 6.0],
       "e": [5.0, 1.0, 3.0, 9.0],
   })
   validation = pd.DataFrame({
       "a": [5.0, 12.0], "b": [2.0, 3.0], "c": [3.0, 6.0],
       "d": [4.0, 6.0], "e": [3.0, 5.0],
   })
   root = Path(mkdtemp(prefix="igtd-scale-")).resolve()

   encoder = IGTD(
       problem="unsupervised", image_size=(2, 3), max_step=40, val_step=10,
       format="npy", random_seed=42,
   )
   encoder.fit(train)
   encoder.transform(validation, str(root / "both_rows"))
   encoder.transform(validation.iloc[[0]], str(root / "one_row"))

   both = np.load(root / "both_rows" / "images" / "000000.npy")
   alone = np.load(root / "one_row" / "images" / "000000.npy")
   second = np.load(root / "both_rows" / "images" / "000001.npy")
   pixel = encoder.get_feature_coordinates("a").iloc[0]
   print(encoder.intensity_bounds_)
   print(np.array_equal(both, alone))
   print(round(float(both[pixel["row"], pixel["column"]]), 6))
   print(round(float(second[pixel["row"], pixel["column"]]), 6))

Expected output:

.. code-block:: text

   (0.0, 1.0)
   True
   127.5
   -51.0

The first row is encoded in the same way in both calls. The second row has
``a = 12``, above the TRAIN maximum of 10, so its value is below 0.

This guarantee covers IGTD's own scaling. If you supply a transformer that
learns from the rows passed to ``transform``, the encoding can still depend on
the batch.

``fit`` requires finite numeric data that are not all equal after the
transformer. It accepts ``float32``, ``float64`` and integers between
``-2**53`` and ``2**53``, and raises ``ValueError`` for other ranges or for more
features than cells. ``zoom`` must be an integer. A NumPy array for the deprecated ``scale`` or
a value such as ``zoom=1.0`` can pass ``fit`` and fail in ``transform``.

.. _igtd-basic-usage:

Basic usage
-----------

Use a small numeric TRAIN cohort and a separate validation cohort. This seeded example is illustrative.

.. code-block:: python

   from pathlib import Path
   from tempfile import mkdtemp

   import numpy as np
   import pandas as pd
   from TINTOlib.igtd import IGTD

   rng = np.random.default_rng(42)
   data = pd.DataFrame(rng.uniform(0.1, 0.9, size=(32, 6)), columns=list("abcdef"))
   data["class_id"] = np.arange(len(data)) % 2
   train, validation = data.iloc[:24], data.iloc[24:]
   root = Path(mkdtemp(prefix="igtd-"))

   encoder = IGTD(image_size=(3, 3), max_step=40, val_step=10, format="both", random_seed=42)
   encoder.fit(train)
   encoder.transform(train, str(root / "train"))
   encoder.transform(validation, str(root / "validation"))

Advanced usage
--------------

Reuse the cohorts and output root above. Fit the alternative configuration on TRAIN before exporting validation.

.. code-block:: python

   alternative = IGTD(image_size=(3, 3), fea_dist_method="Euclidean", image_dist_method="Euclidean", error="abs", max_step=80, val_step=20, format="npy", random_seed=42)
   alternative.fit(train)
   alternative.transform(validation, str(root / "alternative"))

Expected output
---------------

With ``image_size=(3, 3)`` and ``zoom=1``, each numerical raster has HW shape ``(3, 3)``. The mapping encoder writes ``float64`` NPY and Matplotlib PNG. In dual mode the classification CSV points to PNG, ``image_exports.csv`` pairs the formats, and ``features_positions.csv`` records the feature grid. See :ref:`native-image-export` for classification, regression and unsupervised organization.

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
   * - Intensity scale
     - The minimum and maximum came from the rows in each ``transform`` call.
     - The range is learned once on TRAIN and reused.
     - A row no longer depends on the others through this scale. Values for new data can differ from 1.4.1.
   * - PNG scale
     - Each PNG was scaled again to its own minimum and maximum.
     - PNG files use a fixed 0 to 255 scale by default.
     - Colors are comparable between images. ``png_clip=None`` restores only the per-image drawing.
   * - Layout optimizer
     - The absolute and squared errors used two copies of the algorithm and updated row errors one by one.
     - Both share one routine that updates only the affected row errors with array operations. Grid positions are generated directly.
     - Less repeated computation per swap. No speed measurement is published. The distance convention and the layout geometry are kept.
   * - Saved encoders
     - No intensity range was stored.
     - An encoder saved without a range can be loaded and inspected.
     - ``transform`` raises ``RuntimeError`` until it is fitted again on the original TRAIN data.
   * - State inspection
     - Feature positions were available in ``features_positions.csv``.
     - ``fitted_state_``, ``coordinates_`` and layout queries expose them directly.
     - Read-only. The encoding does not change.

The batch-dependent scale belonged to the TINTOlib adaptation, not to the
original IGTD method. The fixed 0 to 255 gray scale with a white background
follows the authors' published code. Learning the range on TRAIN is a TINTOlib
adaptation for encoding new data. Javier López contributed the changes to the
layout optimizer.

There is no option to restore the earlier batch scale. To reproduce an
experiment that used it, install the version recorded with that experiment.

The checks on ``format="both"`` destinations and the state properties are common to all encoders. See :ref:`dual-export-destination` and :doc:`model_inspection`.

Limitations and reproducibility
-------------------------------

The feature mapping and the intensity range are fitted on TRAIN. Optimization
depends on ``random_seed`` and on the iteration budget. An encoder built for PNG
keeps ``png_clip="auto"``, so changing ``encoder.format`` to ``"npy"`` afterwards
raises ``ValueError``. Build it with ``format="npy"`` or set
``encoder.png_clip = None``.

Blog & Tutorials
----------------

* `Choosing the Image Size in TINTOlib: Fixed, Square and Compact Canvases <https://www.manuelcastillo.eu/blog/2027/01/16-tintolib-image-size/>`__. How ``image_size`` and ``zoom`` define the canvas, and how to prepare it for CNNs and ViTs.
* `Comparable PNG Images in TINTOlib: Fixed Scales with png_clip and clip_bars <https://www.manuelcastillo.eu/blog/2027/02/19-tintolib-png-fixed-scale/>`__. When two PNG files are comparable and what clipping removes.
* `TINTO vs REFINED vs IGTD: Comparing Tabular-to-Image Methods in TINTOlib <https://www.manuelcastillo.eu/blog/2026/06/27-tinto-vs-refined-vs-igtd-comparison/>`__. Compares how the three methods place features. It predates version 1.4.2 and its IGTD intensity scale.
* `Understanding Pixel Values, Precision and Data Types in TINTOlib <https://www.manuelcastillo.eu/blog/2026/12/14-tintolib-pixel-values-precision/>`__. Pixel values, precision and data types in version 1.4.1. It describes the earlier batch-dependent IGTD scale, which version 1.4.2 replaces with bounds learned on TRAIN.

References
----------

.. Historical HTML fragment, local to this page.

.. raw:: html

   <span id="citation"></span>

**Original publications**

.. container:: apa-references

   Zhu, Y., Brettin, T., Xia, F., Partin, A., Shukla, M., Yoo, H., Evrard, Y. A., Doroshow, J. H., & Stevens, R. L. (2021). Converting tabular data into images for deep learning with convolutional neural networks. *Scientific Reports, 11*\ (1), Article 11325. `https://doi.org/10.1038/s41598-021-90923-y <https://doi.org/10.1038/s41598-021-90923-y>`__

**Reference code**

`Original IGTD repository <https://github.com/zhuyitan/igtd>`__.

`Implementation in TINTOlib 1.4.3 <https://github.com/oeg-upm/TINTOlib/blob/v1.4.3/TINTOlib/igtd.py>`__.

**Cite TINTOlib**

:ref:`primary-software-citation`

.. include:: _includes/references/tintolib-apa.inc

**BibTeX**

.. code-block:: bibtex

   @article{zhu2021igtd,
     author = {Zhu, Yitan and Brettin, Thomas and Xia, Fangfang and Partin, Alexander and Shukla, Maulik and Yoo, Hyunseung and Evrard, Yvonne A. and Doroshow, James H. and Stevens, Rick L.},
     title = {Converting tabular data into images for deep learning with convolutional neural networks},
     year = {2021},
     journal = {Scientific Reports},
     volume = {11},
     number = {1},
     pages = {11325},
     doi = {10.1038/s41598-021-90923-y}
   }

.. include:: _includes/references/tintolib-bibtex.inc

Additional references
---------------------

.. include:: /_includes/references/additional-isomap.inc

Defines Isomap, computed with scikit-learn only when ``fea_dist_method="Geodesic"``.
