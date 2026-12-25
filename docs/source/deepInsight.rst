DeepInsight
===========

Overview
--------

The DeepInsight method transforms non-image tabular data into synthetic images by spatially arranging features based on their similarity. The process begins by applying a dimensionality reduction technique (PCA, t-SNE, or Kernel PCA) to project the feature space into a two-dimensional plane. A convex hull algorithm then identifies the minimum-area rectangle containing the projected points and rotates it to align with the image axes. Finally, feature values are mapped to their corresponding pixel locations. This structured arrangement places related features close together so that convolutional neural networks can exploit local spatial dependencies.

When PCA is selected, DeepInsight can derive feature relevance from the absolute loadings of the first principal component. This relevance can be used to relocate colliding features or to calculate the value of a shared pixel as a relevance-weighted average.

Input requirements
------------------

Use a numeric pandas DataFrame or string CSV path with matching feature names and order. The target is last for classification and regression. Supply only features for unsupervised encoding. Provide enough distinct feature coordinates to form a nondegenerate hull. For t-SNE check its sample/perplexity constraint on the transposed feature matrix.

Synthetic image examples
------------------------

.. figure:: /_static/synthetic-images/DEEPINSIGHT_CENTROIDS_000807_zoom.png
   :width: 200px
   :align: center
   :alt: Image created by the DeepInsight method, visualizing data transformed using dimensionality reduction and convex hull framing.
   :class: encoder-illustration

   Existing DeepInsight illustration of a two-dimensional feature embedding.

Import DeepInsight
------------------

.. code-block:: python

   from TINTOlib.deepInsight import DeepInsight

Inherited base functionality
----------------------------

See :doc:`baseclasses` for fitted state and :ref:`native-image-export` for the feature-position CSV.

Class signature
---------------

.. py:class:: TINTOlib.deepInsight.DeepInsight(image_dim=UNSET, problem=None, transformer=_DEFAULT_TRANSFORMER, verbose=None, algorithm_rd='PCA', assignment_method='bin', relocate=_OMITTED_RELOCATE, algorithm_opt=_DEFAULT_ALGORITHM_OPT, group_method='avg', zoom=1, format='png', cmap='gray', random_seed=1, *, png_clip=None, relocate_metric=None, image_size='default')

   ``image_dim`` and ``algorithm_opt`` are **deprecated**. In this signature, ``UNSET`` and the names that start with an underscore mean that the argument is omitted.

Hyperparameters & Configuration
-------------------------------

.. warning::

   ``image_dim`` is deprecated and will be removed in a future version. Both forms work for now, and the old one emits a ``FutureWarning``. Use ``image_size`` in new code and update existing code before the old parameter is removed.

   ``algorithm_opt`` and Boolean values of ``relocate`` are also deprecated, since 1.4.2, and will be removed in a future version. They are accepted for now and emit a ``FutureWarning``. Use ``relocate=None``, ``"lsa"`` or ``"greedy"``.

   ``problem="supervised"`` is deprecated and will be removed in a future version. It is accepted for now and emits a ``FutureWarning``. Use ``problem="classification"`` in new code and update existing code before the old value is removed. The problem CSV takes its name from this value, so ``supervised.csv`` becomes ``classification.csv``.

.. code-block:: python

   # Before (deprecated)
   encoder = DeepInsight(8, relocate=False)
   encoder = DeepInsight(image_dim=8, relocate=True, algorithm_opt="greedy")
   encoder = DeepInsight(problem="supervised")

   # After
   encoder = DeepInsight(image_size=(8, 8), relocate=None)
   encoder = DeepInsight(image_size=(8, 8), relocate="greedy")
   encoder = DeepInsight(problem="classification")

``image_dim=n``, also as the first positional argument, and ``image_size=(n, n)`` give the same result. Passing both raises ``ValueError``. ``algorithm_opt="greedy"`` without relocation has no exact substitute; see :ref:`relocation-migration`. See also :ref:`deprecated-parameters-1-4-3`.

.. list-table::
   :header-rows: 1
   :class: wide-reference

   * - Parameter
     - Type and allowed values
     - Default
     - Description and effects
   * - ``image_size``
     - Keyword-only; ``"default"`` or a tuple ``(height, width)`` of positive integers
     - ``"default"`` → ``(20, 20)``
     - Canvas in pixels before ``zoom``; rectangles are allowed. A single integer raises ``TypeError``; for a square canvas write ``(n, n)``. With ``algorithm_rd="t-SNE"``, the perplexity is the shorter side, ``min(height, width)``.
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
   * - ``algorithm_rd``
     - ['PCA', 't-SNE', 'KPCA']
     - ``'PCA'``
     - Dimensionality reduction algorithm to determine feature coordinates.
   * - ``assignment_method``
     - ['bin', 'bin_digitize', 'quantile_transform', 'pixel_centroids_assigner']
     - ``'bin'``
     - Technique to map features to pixels.
   * - ``relocate``
     - ``None``, ``"lsa"``, ``"greedy"``. Boolean values are deprecated.
     - Omitted → ``"lsa"`` when admissible
     - Moves colliding features to free pixels. Requires ``algorithm_rd='PCA'``. Pass ``None`` to keep the original method. ``"greedy"`` runs Native Greedy Assignment (based on Brown et al.) and needs the ``greedy`` extra. See :ref:`feature-relocation`.
   * - ``group_method``
     - ['avg', 'rev']. ``avg`` uses the arithmetic mean; ``rev`` uses a relevance-weighted mean and requires ``algorithm_rd='PCA'``.
     - ``'avg'``
     - Technique to calculate pixel values sharing multiple features.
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
     - ``None``
     - Fixed scale for the PNG only. ``None`` scales each image separately. ``None`` and ``"auto"`` gave similar accuracy in our tests. Use ``"auto"`` when absolute intensity matters or isolated outliers are expected. Consider ``None`` when all features may drift together. See :ref:`png-clipping`.
   * - ``relocate_metric``
     - Keyword-only; ``None``, ``"manhattan"``, ``"euclidean"``, ``"sqeuclidean"``, ``"chebyshev"`` or ``("minkowski", p)`` with ``1 <= p <= 64``
     - ``None``
     - Cost of moving a feature during ``fit``. ``None`` uses the default cost of the method. Any other value needs relocation: with ``relocate`` omitted it asks for ``"lsa"``, and with ``relocate=None`` it raises ``ValueError``.
   * - ``image_dim``
     - **Deprecated.** Positive integer; also the first positional argument
     - Omitted
     - Replaced by ``image_size=(n, n)``. Deprecated since 1.4.3.
   * - ``algorithm_opt``
     - **Deprecated.** ``"lsa"``, ``"greedy"``
     - ``_DEFAULT_ALGORITHM_OPT`` → ``"lsa"``
     - Selects the solver of the initial assignment. Passing it emits a ``FutureWarning``. Replaced by ``relocate``, with the exception described in :ref:`relocation-migration`. Deprecated since 1.4.2.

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
   * - Canvas size
     - ``image_dim`` was required
     - ``image_size`` defaults to ``(20, 20)``
     - Pass the same side as ``image_size=(n, n)``

**Relocation.** Relocation improved development-set performance in most of our comparisons (97 of 132), but not in every dataset or architecture. The comparisons used 20x20, PCA and no blur; Fotomics was evaluated with MinMax scaling and ``outliers_treatment='max/min'``, not with its defaults (LogScaler and ``'zero'``).

In DeepInsight, only features that share a pixel move. Omitting ``relocate`` and passing ``None`` are different: ``None`` keeps the original method, and an explicit ``"lsa"`` or ``"greedy"`` behaves as in 1.4.2, errors included. When ``relocate`` is omitted and ``"lsa"`` is not admissible, DeepInsight behaves as with ``None``, without an error or a warning. :ref:`relocation-default-1-4-3` lists those cases.

The choice is made at every ``fit``. Before ``fit``, the attribute ``relocate`` is ``None`` when the argument is omitted (``"lsa"`` if ``relocate_metric`` is given); after ``fit`` it holds what was applied. No automatic cost limit applies to the assignment; ``relocate=None`` avoids its cost.

Parameter selection and recommended configurations
--------------------------------------------------

Recommended starting configuration
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

Use PCA, the default bin assignment and average grouping to keep geometry and collision handling easy to interpret.

Published configuration / research context
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

No exact published encoder configuration is established here.

When to change these parameters
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

With ``relocate=None``, use a larger ``image_size`` if too many features share cells. PCA supports relevance-based relocation and weighted grouping. ``relocate="greedy"`` requires the ``greedy`` extra. The base assigner allowlist applies even if a relevance name is mentioned in a subclass check.

PCA relevance options
~~~~~~~~~~~~~~~~~~~~~

With ``algorithm_rd='PCA'``, the absolute loadings of the first principal component are scaled and used as feature relevance scores. Two parameters can use these scores:

* ``group_method='rev'`` computes a relevance-weighted average when multiple features occupy the same pixel. When relocation is applied, no pixel is shared, so the grouping method has no effect.
* ``relocate="lsa"`` or ``relocate="greedy"`` keeps the most relevant feature of each collision in place and multiplies the cost of moving the others by their relevance.

Projection algorithms
~~~~~~~~~~~~~~~~~~~~~

``algorithm_rd`` gives each feature two coordinates. The method then rotates the points to fit the smallest rectangle that contains them:

* ``PCA`` is linear and fast, and it is the only option that provides relevance scores. ``relocate`` and ``group_method="rev"`` require it.
* ``t-SNE`` uses the cosine distance and gives priority to local neighborhoods. Its perplexity equals the shorter side of the canvas, ``min(height, width)``, which must therefore be smaller than the number of features. It is slower and depends on ``random_seed``.
* ``KPCA`` applies PCA with an RBF kernel, which can separate nonlinear relationships between features. It keeps the default kernel width and does not provide relevance scores.

Assignment methods
~~~~~~~~~~~~~~~~~~

``assignment_method`` turns the coordinates of each feature into a pixel. The first three methods can place several features on the same pixel:

* ``bin`` divides each axis into cells of equal width. It preserves relative distances up to the size of a cell.
* ``bin_digitize`` places the cell edges so that only the largest coordinate reaches the last row or column. The other features share a grid with one row and one column fewer.
* ``quantile_transform`` replaces each coordinate with its rank on that axis. It spreads crowded features and reduces collisions, but the distances between pixels no longer reflect the projection.
* ``pixel_centroids_assigner`` assigns each feature to the center of a pixel with the lowest total squared distance. Each feature gets its own pixel if there are enough. Otherwise it first groups the features into as many clusters as pixels. It is the most expensive method on large grids and the only one that uses ``algorithm_opt``.

Collision options
~~~~~~~~~~~~~~~~~

Two parameters decide what happens when several features share a pixel. ``layout_statistics_`` shows whether there are any after ``fit``:

* Omitted, the default: ``"lsa"`` when admissible, and otherwise the behavior of ``None``.
* ``relocate=None`` keeps the features together, and ``group_method`` combines their values.
* ``"lsa"`` finds an assignment with the lowest total cost. Use it as the first option. Its running time grows quickly with the number of features and free pixels.
* ``"greedy"`` improves an initial assignment step by step. The result may not have the lowest cost. It needs the ``greedy`` extra and its search order depends on ``random_seed``. Consider it when ``"lsa"`` takes too long.
* ``group_method="avg"`` draws the arithmetic mean. ``group_method="rev"`` draws a mean weighted by relevance, so the most relevant features dominate the pixel. It requires ``algorithm_rd="PCA"``, as relocation does.
* ``relocate_metric`` sets the cost of a move. ``"manhattan"`` adds the row and column displacements. ``"euclidean"`` is the straight-line distance. ``"sqeuclidean"`` squares it, so one long move costs more than several short ones. ``"chebyshev"`` counts only the larger displacement. ``("minkowski", p)`` equals Manhattan with ``p=1`` and Euclidean with ``p=2``, and approaches Chebyshev as ``p`` grows.

Relocation moves only the colliding features and needs at least as many pixels as features. The default cost is the Manhattan distance multiplied by the relevance. See :ref:`feature-relocation` and, for Boolean ``relocate`` and ``algorithm_opt``, :ref:`relocation-migration`.

.. seealso::

   Tutorial: `When Two Features Share a Pixel: Feature Relocation in TINTOlib <https://www.manuelcastillo.eu/blog/2027/01/17-tintolib-feature-relocation/>`__.

.. _deepinsight-members:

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
     - :ref:`deepinsight-basic-usage`
   * - :py:meth:`transform(data, folder) <TINTOlib.abstractImageMethod.AbstractImageMethod.transform>`
     - Writes the images and their CSV. Does not fit again.
     - :ref:`deepinsight-basic-usage`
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
   * - :py:attr:`~TINTOlib.paramImageMethod.ParamImageMethod.feature_relevance_`
     - ``DataFrame`` with the weight of each feature, or ``None`` when no relocation was applied and ``group_method`` is not ``"rev"``.
     - :ref:`inspect-relevance`

.. _deepinsight-basic-usage:

Basic usage
-----------

Use a small numeric TRAIN cohort and a separate validation cohort. This seeded example is illustrative.

.. code-block:: python

   from pathlib import Path
   from tempfile import mkdtemp

   import numpy as np
   import pandas as pd
   from TINTOlib.deepInsight import DeepInsight

   rng = np.random.default_rng(42)
   data = pd.DataFrame(rng.uniform(0.1, 0.9, size=(32, 6)), columns=list("abcdef"))
   data["class_id"] = np.arange(len(data)) % 2
   train, validation = data.iloc[:24], data.iloc[24:]
   root = Path(mkdtemp(prefix="deepInsight-"))

   encoder = DeepInsight(image_size=(8, 8), algorithm_rd="PCA", format="both", random_seed=42)
   encoder.fit(train)
   encoder.transform(train, str(root / "train"))
   encoder.transform(validation, str(root / "validation"))

Advanced usage
--------------

Reuse the cohorts and output root above. Fit the alternative configuration on TRAIN before exporting validation.

.. code-block:: python

   alternative = DeepInsight(image_size=(8, 8), algorithm_rd="PCA", relocate="lsa", group_method="rev", format="npy", random_seed=42)
   alternative.fit(train)
   alternative.transform(validation, str(root / "alternative"))

Expected output
---------------

Expect an HW ``(8, 8)`` scalar array with this configuration. The mapping encoder writes ``float64`` NPY and Matplotlib PNG. In dual mode the classification CSV points to PNG, ``image_exports.csv`` pairs the formats, and ``features_positions.csv`` records the feature grid. See :ref:`native-image-export` for classification, regression and unsupervised organization.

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
   * - Relocation cost
     - The feature index was used as the weight by mistake.
     - The Manhattan distance is multiplied by the relevance of the feature.
     - New fits with collisions can give a different layout with either solver. Fits without collisions or relocation are not affected.
   * - Capacity
     - With more features than pixels, ``"lsa"`` returned remaining collisions and ``"greedy"`` failed inside its dependency.
     - ``fit`` raises ``ValueError`` before running a solver.
     - Use a larger canvas.
   * - Greedy solver
     - It used the external ``asymmetric-greedy-search`` package.
     - TINTOlib includes Native Greedy Assignment (based on Brown et al.) and needs only Numba.
     - ``random_seed`` now controls its order. Layouts can differ from 1.4.1 after fitting again.
   * - Relocation options
     - Boolean ``relocate`` combined with ``algorithm_opt``.
     - ``relocate`` names the solver, and ``relocate_metric`` selects the cost.
     - See :ref:`relocation-migration` to update existing calls.
   * - PNG scale
     - Each PNG was scaled to its own minimum and maximum.
     - ``png_clip`` can fix one scale for all images.
     - Optional. The default and the NPY values stay the same.
   * - State inspection
     - Feature positions were available in ``features_positions.csv``.
     - ``fitted_state_``, ``coordinates_`` and layout queries expose them directly.
     - Read-only. The encoding does not change.

The projection, the bounding rectangle and the initial pixel assignment were not
changed in that release. The corrected cost belonged to the TINTOlib relocation step,
which is an extension of the published method. Saved encoders keep their stored
positions.

The checks on ``format="both"`` destinations and the state properties are common to all encoders. See :ref:`dual-export-destination` and :doc:`model_inspection`.

Limitations and reproducibility
-------------------------------

Dimensionality reduction and binning depend on the fitting data and the software versions. An explicit ``relocate`` needs at least as many pixels as features. ``transform`` requires the columns of ``fit``, with the same names and order. The recommended settings do not assume predictive gains.

References
----------

.. Historical HTML fragment, local to this page.

.. raw:: html

   <span id="citation"></span>

**Original publications**

.. container:: apa-references

   Sharma, A., Vans, E., Shigemizu, D., Boroevich, K. A., & Tsunoda, T. (2019). DeepInsight: A methodology to transform a non-image data to an image for convolution neural network architecture. *Scientific Reports, 9*\ (1), Article 11399. `https://doi.org/10.1038/s41598-019-47765-6 <https://doi.org/10.1038/s41598-019-47765-6>`__

**Reference code**

`Related pyDeepInsight implementation <https://github.com/alok-ai-lab/pyDeepInsight>`__.

`Implementation in TINTOlib 1.4.3 <https://github.com/oeg-upm/TINTOlib/blob/v1.4.3/TINTOlib/deepInsight.py>`__.

**Cite TINTOlib**

:ref:`primary-software-citation`

.. include:: _includes/references/tintolib-apa.inc

**BibTeX**

.. code-block:: bibtex

   @article{sharma2019deepinsight,
     author = {Sharma, Alok and Vans, Edwin and Shigemizu, Daichi and Boroevich, Keith A. and Tsunoda, Tatsuhiko},
     title = {{DeepInsight}: A methodology to transform a non-image data to an image for convolution neural network architecture},
     year = {2019},
     journal = {Scientific Reports},
     volume = {9},
     number = {1},
     pages = {11399},
     doi = {10.1038/s41598-019-47765-6}
   }

.. include:: _includes/references/tintolib-bibtex.inc

Additional references
---------------------

.. include:: /_includes/references/additional-jolliffe.inc

Explains the principal component projection, computed with scikit-learn, that gives each feature its two-dimensional position.

.. include:: /_includes/references/additional-tsne.inc

Defines t-SNE, the alternative projection computed with scikit-learn.

.. include:: /_includes/references/additional-kpca.inc

Defines kernel PCA, selected with ``algorithm_rd="KPCA"`` and computed with scikit-learn using an RBF kernel.

.. include:: /_includes/references/additional-qhull.inc

Describes the algorithm in SciPy's ``ConvexHull``. TINTOlib uses the hull to find the minimum-area rectangle around the projected features.

.. include:: /_includes/references/additional-crouse.inc

Describes the modified Jonker–Volgenant algorithm that SciPy uses in ``linear_sum_assignment``. ``relocate="lsa"`` calls that function on the cost matrix built by TINTOlib.

.. include:: /_includes/references/additional-brown17.inc

Methodological basis of Native Greedy Assignment (based on Brown et al.), the solver behind ``relocate="greedy"``. TINTOlib uses its own implementation with its own tie, refresh and seed rules, so it does not reproduce the published algorithm exactly.

.. include:: /_includes/references/additional-brown16.inc

Earlier work by the same group that introduces the assignment heuristic. It is cited for the heuristic, not for its protein-alignment application.
