REFINED
=======

Overview
--------

REFINED encodes tabular observations as synthetic images using a learned
feature layout. It initializes feature coordinates with multidimensional
scaling (MDS), assigns features to pixel positions, and refines the
assignment by hill climbing to better approximate the pairwise Euclidean
distances between features in the fitting data.

Input requirements
------------------

Use a numeric pandas DataFrame or string CSV path with matching feature names and order. The target is last for classification and regression. Supply only features for unsupervised encoding. Install a compatible MPI launcher and ``mpi4py`` before fitting. Use enough varying TRAIN observations to estimate relationships between features.

Synthetic image examples
------------------------

.. figure:: /_static/synthetic-images/REFINED_000100_zoom.png
   :width: 200px
   :align: center
   :alt: Example of a synthetic image from the REFINED method, highlighting optimized feature placement.
   :class: encoder-illustration

   Existing REFINED illustration of an optimized pixel assignment.

Import REFINED
--------------

.. code-block:: python

   from TINTOlib.refined import REFINED

Inherited base functionality
----------------------------

See :doc:`baseclasses` for fitted state and :ref:`native-image-export` for the feature-position CSV.

⚠️ Parallel Computation (mpi4py)
--------------------------------

Fit uses the platform MPI launcher described in :ref:`refined-and-the-system-mpi-runtime`. A fitted transform uses the stored mapping.

Class signature
---------------

.. py:class:: TINTOlib.refined.REFINED(problem=None, transformer=_DEFAULT_TRANSFORMER, verbose=None, hcIterations=5, n_processors=8, zoom=1, format='png', cmap='viridis', random_seed=1, *, png_clip=None, image_size='default')

Hyperparameters & Configuration
-------------------------------

.. warning::

   ``problem="supervised"`` is deprecated and will be removed in a future version. It is accepted for now and emits a ``FutureWarning``. Use ``problem="classification"`` in new code and update existing code before the old value is removed. The problem CSV takes its name from this value, so ``supervised.csv`` becomes ``classification.csv``.

.. code-block:: python

   # Before (deprecated)
   encoder = REFINED(problem="supervised")

   # After
   encoder = REFINED(problem="classification")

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
   * - ``hcIterations``
     - integer >= 1
     - ``5``
     - Number of iterations for the hill climbing algorithm.
   * - ``n_processors``
     - integer >= 2
     - ``8``
     - The number of processors to use for the algorithm. Must be greater than 1.
   * - ``image_size``
     - Keyword-only; ``"default"``, ``"squared"``, ``"auto"`` or a tuple ``(height, width)`` of positive integers
     - ``"default"`` → ``"squared"``
     - Canvas in pixels before ``zoom``, decided in ``fit`` on TRAIN and kept by ``transform``. ``"squared"``: the smallest square that holds all features, of side ``ceil(sqrt(n))``. ``"auto"``: the smallest area with ``height <= width <= 2 * height``, ties to the squarest one. A tuple must hold all features, or ``fit`` raises ``ValueError``. A single integer raises ``TypeError``; for a square canvas write ``(n, n)``.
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
     - ``'viridis'``
     - Matplotlib colormap for PNG rendering.
   * - ``random_seed``
     - integer
     - ``1``
     - Seed for reproducibility.
   * - ``png_clip``
     - Keyword-only; ``None``, ``"auto"`` or a tuple ``(lo, hi)`` of finite numbers with ``lo < hi``
     - ``None``
     - Fixed scale for the PNG only. ``None`` scales each image separately. ``None`` and ``"auto"`` gave similar accuracy in our tests. Use ``"auto"`` when absolute intensity matters or isolated outliers are expected. Consider ``None`` when all features may drift together. See :ref:`png-clipping`.

Parameter selection and recommended configurations
--------------------------------------------------

Recommended starting configuration
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

Use two MPI processes and a small hill-climbing budget for a teaching run, after verifying the system MPI runtime.

Published configuration / research context
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

The benchmark entry records a generation configuration but does not establish an optimized REFINED process count or hill-climbing budget. Source: `qsar-biodeg <https://github.com/manwestc/TINTOlib-benchmark/blob/22bacf72f33dca154b867c7b80542245a90745d1/configs/image_generation/qsar-biodeg.json>`_ · `student_performance_por <https://github.com/manwestc/TINTOlib-benchmark/blob/22bacf72f33dca154b867c7b80542245a90745d1/configs/image_generation/student_performance_por.json>`_ · `credit-approval_cleaned <https://github.com/manwestc/TINTOlib-benchmark/blob/22bacf72f33dca154b867c7b80542245a90745d1/configs/image_generation/credit-approval_cleaned.json>`_.

When to change these parameters
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

The constructor rejects ``n_processors < 2``. Raise the hill-climbing budget only when resources permit. Changing ``cmap`` changes PNG rendering; the scalar NPY representation is unaffected.

Optimization settings
~~~~~~~~~~~~~~~~~~~~~

``image_size`` sets the grid. The default is the canvas of earlier versions: a square whose side is the square root of the number of features, rounded up. Every feature has its own pixel.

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

The other options control the search for the layout:

* ``hcIterations`` is the number of passes of the hill climbing. Each pass looks for better swaps between neighboring pixels. More passes take longer and can stop improving at a local minimum.
* ``n_processors`` is the number of MPI processes. One coordinates and the others evaluate swaps, so ``2`` leaves a single process evaluating. It affects the running time. The MPI runtime must offer that many slots.
* ``random_seed`` controls the starting point of the multidimensional scaling, from which the hill climbing begins. Different seeds can give different layouts.

``zoom``, ``format``, ``cmap`` and ``png_clip`` change only the exported files. See :ref:`native-export-parameters`.

.. _refined-members:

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
     - :ref:`refined-basic-usage`
   * - :py:meth:`transform(data, folder) <TINTOlib.abstractImageMethod.AbstractImageMethod.transform>`
     - Writes the images and their CSV. Does not fit again.
     - :ref:`refined-basic-usage`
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

.. _refined-basic-usage:

Basic usage
-----------

Use a small numeric TRAIN cohort and a separate validation cohort. This seeded example is illustrative.

.. code-block:: python

   from pathlib import Path
   from tempfile import mkdtemp

   import numpy as np
   import pandas as pd
   from TINTOlib.refined import REFINED

   rng = np.random.default_rng(42)
   data = pd.DataFrame(rng.uniform(0.1, 0.9, size=(32, 6)), columns=list("abcdef"))
   data["class_id"] = np.arange(len(data)) % 2
   train, validation = data.iloc[:24], data.iloc[24:]
   root = Path(mkdtemp(prefix="refined-"))

   encoder = REFINED(n_processors=2, hcIterations=2, format="both", random_seed=42)
   encoder.fit(train)
   encoder.transform(train, str(root / "train"))
   encoder.transform(validation, str(root / "validation"))

Advanced usage
--------------

Reuse the cohorts and output root above. Fit the alternative configuration on TRAIN before exporting validation.

.. code-block:: python

   alternative = REFINED(n_processors=2, hcIterations=3, cmap="gray", format="both", random_seed=42)
   alternative.fit(train)
   alternative.transform(validation, str(root / "alternative"))

Expected output
---------------

The default PNG colormap is viridis. The six-feature example uses the default canvas, a square of side ``ceil(sqrt(6))``; NPY stores an HW scalar raster. The mapping encoder writes ``float64`` NPY and Matplotlib PNG. In dual mode the classification CSV points to PNG, ``image_exports.csv`` pairs the formats, and ``features_positions.csv`` records the feature grid. See :ref:`native-image-export` for classification, regression and unsupervised organization.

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
   * - PNG scale
     - Each PNG was scaled to its own minimum and maximum.
     - ``png_clip`` can fix one scale for all images.
     - Optional. The default and the NPY values stay the same.
   * - State inspection
     - Feature positions were available in ``features_positions.csv``.
     - ``fitted_state_``, ``coordinates_`` and layout queries expose them directly.
     - Read-only. The encoding does not change.

In that release, the multidimensional scaling, the hill climbing and the use of
MPI were the same as in version 1.4.1. Fitting again is not required for these options, except to
change the layout itself.

The checks on ``format="both"`` destinations and the state properties are common to all encoders. See :ref:`dual-export-destination` and :doc:`model_inspection`.

Limitations and reproducibility
-------------------------------

Fitting launches an MPI subprocess and exchanges intermediate files with it in its own temporary directory, which is removed afterwards, also when the fit fails. Concurrent fits do not share files, and the working directory is left untouched. ``transform`` requires the columns of ``fit``, with the same names and order. Record the MPI runtime and library versions.

Blog & Tutorials
----------------

* `Choosing the Image Size in TINTOlib: Fixed, Square and Compact Canvases <https://www.manuelcastillo.eu/blog/2027/01/16-tintolib-image-size/>`__. How ``image_size`` and ``zoom`` define the canvas, and how to prepare it for CNNs and ViTs.
* `TINTO vs REFINED vs IGTD: Comparing Tabular-to-Image Methods in TINTOlib <https://www.manuelcastillo.eu/blog/2026/06/27-tinto-vs-refined-vs-igtd-comparison/>`__. Compares how the three methods place features. It predates version 1.4.2 and its IGTD intensity scale.

References
----------

.. Historical HTML fragment, local to this page.

.. raw:: html

   <span id="citation"></span>

**Original publications**

.. container:: apa-references

   Bazgir, O., Zhang, R., Dhruba, S. R., Rahman, R., Ghosh, S., & Pal, R. (2020). Representation of features as images with neighborhood dependencies for compatibility with convolutional neural networks. *Nature Communications, 11*\ (1), Article 4391. `https://doi.org/10.1038/s41467-020-18197-y <https://doi.org/10.1038/s41467-020-18197-y>`__

**Reference code**

`Original REFINED repository <https://github.com/omidbazgirTTU/REFINED>`__.

`Implementation in TINTOlib 1.4.3 <https://github.com/oeg-upm/TINTOlib/blob/v1.4.3/TINTOlib/refined.py>`__.

**Cite TINTOlib**

:ref:`primary-software-citation`

.. include:: _includes/references/tintolib-apa.inc

**BibTeX**

.. code-block:: bibtex

   @article{bazgir2020refined,
     author = {Bazgir, Omid and Zhang, Ruibo and Dhruba, Saugato Rahman and Rahman, Raziur and Ghosh, Souparno and Pal, Ranadip},
     title = {Representation of features as images with neighborhood dependencies for compatibility with convolutional neural networks},
     year = {2020},
     journal = {Nature Communications},
     volume = {11},
     number = {1},
     pages = {4391},
     doi = {10.1038/s41467-020-18197-y}
   }

.. include:: _includes/references/tintolib-bibtex.inc

Additional references
---------------------

.. include:: /_includes/references/additional-mds.inc

Reference for the metric multidimensional scaling computed with scikit-learn for the initial feature positions. The later hill climbing belongs to REFINED.
