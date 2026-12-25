Learned Feature Layouts
=======================

These synthetic image encoders learn a spatial arrangement or order of
features from fitting data. A two-dimensional mapping can place related
features near one another. Supervised cBIE learns a one-dimensional
ordering and encodes each feature as a row of floating-point bits.

.. list-table::
   :header-rows: 1

   * - Encoder
     - Layout mechanism
   * - :doc:`TINTO <tinto>`
     - Feature embedding with optional spatial blurring.
   * - :doc:`IGTD <igtd>`
     - Layout optimized to align feature and raster distance rankings.
   * - :doc:`REFINED <refined>`
     - Multidimensional scaling and hill climbing for pixel assignment.
   * - :doc:`DeepInsight <deepInsight>`
     - Dimensionality reduction and parametric pixel assignment.
   * - :doc:`Fotomics <fotomics>`
     - Fourier-derived feature coordinates and parametric pixel assignment.
   * - :doc:`BIE / cBIE <bie>`
     - Supervised cBIE orders features by absolute Pearson correlations.
       Classic and unsupervised BIE preserve the input feature order.

Fit on training observations. Pixel collisions or aggregation can affect
the encoded values, depending on the mapping and settings. With the
deprecated ``train_m=True``, TINTO also uses the rows supplied to
transform, as described in :ref:`fitted-state-and-transform-cohorts`. Use :doc:`model_inspection` to
read the learned positions.

.. _feature-relocation:

Pixel collisions and feature relocation
---------------------------------------

Two features collide when the method places them on the same pixel. IGTD and
REFINED give every feature its own pixel. TINTO, DeepInsight and Fotomics can
produce collisions, and ``relocate`` moves features to free pixels. Since
version 1.4.3 they apply ``"lsa"`` by default when it is admissible; see
:ref:`relocation-default-1-4-3`.

.. seealso::

   Tutorial with worked examples: `When Two Features Share a Pixel: Feature Relocation in TINTOlib <https://www.manuelcastillo.eu/blog/2027/01/17-tintolib-feature-relocation/>`__.

.. figure:: /_static/diagrams/feature-relocation.svg
   :alt: On the left, features A, B and C share a pixel and D has its own. On the right, A and D stay and B and C occupy free pixels. A table gives the cost of the same move under four metrics.
   :class: tinto-flow

   Conceptual example of relocation in DeepInsight and Fotomics. The most
   relevant feature keeps its pixel and the others move.

.. list-table::
   :header-rows: 1

   * - Aspect
     - TINTO
     - DeepInsight and Fotomics
   * - Requirements
     - ``algorithm="PCA"`` and ``submatrix=True``, at least two samples and two features, and unique column names.
     - DeepInsight requires ``algorithm_rd="PCA"``.
   * - Features that move
     - Every feature is assigned a pixel from its projected position.
     - Only colliding features. The most relevant one in each group stays.
   * - Default cost
     - Squared Euclidean distance.
     - Manhattan distance multiplied by the feature's relevance.
   * - Capacity
     - At most ``height * width`` features.
     - At most ``height * width`` features.

With an explicit ``relocate``, more features than pixels make ``fit`` raise
``ValueError`` with the text ``CAPACITY_EXCEEDED``. With ``relocate`` omitted,
no relocation is applied in that case.

**Solvers.** ``relocate="lsa"`` finds a minimum-cost assignment for the cost
matrix with SciPy's ``linear_sum_assignment``. ``relocate="greedy"`` runs
Native Greedy Assignment (based on Brown et al.). It starts from a greedy
assignment and applies swaps and moves to free pixels while they reduce the
same cost. It is a heuristic without a guarantee of optimality and requires the
``greedy`` extra. ``random_seed`` controls its search order without changing
NumPy's global generator. With ``None`` the order can differ in each fit.
Without Numba the solver raises ``ImportError`` and does not switch to
``"lsa"``.

Native Greedy Assignment is TINTOlib code inspired by the heuristic of Brown et
al. It does not reproduce their algorithm exactly. It replaces the external
``asymmetric-greedy-search`` package that DeepInsight and Fotomics used up to
version 1.4.1, which is no longer a dependency.

**Displacement cost.** ``relocate_metric`` accepts ``None`` for the default
cost, ``"manhattan"``, ``"euclidean"``, ``"sqeuclidean"``, ``"chebyshev"`` or
``("minkowski", p)`` with ``1 <= p <= 64``. It changes only the cost of moving a
feature during ``fit``. The projection, the relevance and the drawing stay the
same. Costs from different metrics are not comparable. A metric with
``relocate`` omitted asks for ``"lsa"``; with ``relocate=None`` it raises
``ValueError``.

**Ties.** When costs or relevances tie, the order depends on the content of the
transformed TRAIN columns and then on their labels, not on the column position.
With the same coordinates, relevances, costs, solver and seed, reordering the
columns keeps the assignment. The result can still change if the projection
itself changes with the column order.

**Saved encoders.** ``transform`` and ``loadHyperparameters`` reuse the stored
positions. A new option takes effect only after another ``fit``.

The example places five features on a grid of 16 pixels and checks that none of
them collide.

.. code-block:: python

   import pandas as pd
   from TINTOlib.tinto import TINTO

   train = pd.DataFrame({
       "a": [0.1, 0.4, 0.9, 0.3, 0.7, 0.2], "b": [0.8, 0.1, 0.5, 0.6, 0.2, 0.9],
       "c": [0.3, 0.7, 0.2, 0.9, 0.4, 0.6], "d": [0.5, 0.2, 0.8, 0.1, 0.6, 0.3],
       "e": [0.9, 0.6, 0.1, 0.4, 0.8, 0.7],
   })
   encoder = TINTO(
       problem="unsupervised", image_size=(4, 4), relocate="lsa",
       relocate_metric="euclidean", random_seed=42,
   )
   encoder.fit(train)
   statistics = encoder.layout_statistics_
   print(statistics["n_features"], statistics["n_anchor_pixels"], statistics["n_collisions"])

Expected output:

.. code-block:: text

   5 5 0

The five features occupy five different pixels. The positions themselves depend
on the projection and can be read from ``encoder.coordinates_``.

.. _relocation-migration:

Update calls that use Boolean relocate
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

DeepInsight and Fotomics still accept Boolean ``relocate`` and
``algorithm_opt``. A valid call with either one emits a ``FutureWarning`` in the
constructor. No removal date has been set. Since version 1.4.3, omitting
``relocate`` applies ``"lsa"`` when it is admissible, so the replacement of
``relocate=False`` is an explicit ``relocate=None``. The calls in the second
column also replace the deprecated ``image_dim``.

.. list-table::
   :header-rows: 1

   * - Earlier call
     - Current call
   * - ``DeepInsight(image_dim=8, relocate=True)``
     - ``DeepInsight(image_size=(8, 8), relocate="lsa")``
   * - ``DeepInsight(image_dim=8, relocate=True, algorithm_opt="greedy")``
     - ``DeepInsight(image_size=(8, 8), relocate="greedy")``
   * - ``DeepInsight(image_dim=8, relocate=False)``
     - ``DeepInsight(image_size=(8, 8), relocate=None)``

There is one exception. ``algorithm_opt="greedy"`` without relocation selects
the solver of the initial assignment, for example with
``assignment_method="pixel_centroids_assigner"``. It has no exact substitute:
keep it in that case while it is available. Replacing it with
``relocate="greedy"`` would move features again and could change the layout.

Version 1.4.2 also corrected the relocation cost of both encoders, so fitting
again can give a different layout from 1.4.1 even with an equivalent call.

.. _learned-feature-layouts-gallery:

Synthetic image examples
------------------------

These illustrations come from the project gallery. Their raster values
and presentation settings may differ from the tutorial examples.

.. container:: tinto-grid

   .. container:: tinto-card

      .. figure:: /_static/synthetic-images/TINTO_blur_maximum_000100_zoom.png
         :target: _static/synthetic-images/TINTO_blur_maximum_000100_zoom.png
         :alt: Synthetic image generated using the TINTO method with maximum blurring.
         :class: encoder-illustration

         :doc:`TINTO <tinto>`

   .. container:: tinto-card

      .. figure:: /_static/synthetic-images/IGTD_40x40_fEuclidean_iEuclidean_abs_000100_zoom.png
         :target: _static/synthetic-images/IGTD_40x40_fEuclidean_iEuclidean_abs_000100_zoom.png
         :alt: Synthetic image produced by the IGTD method.
         :class: encoder-illustration

         :doc:`IGTD <igtd>`

   .. container:: tinto-card

      .. figure:: /_static/synthetic-images/REFINED_000100_zoom.png
         :target: _static/synthetic-images/REFINED_000100_zoom.png
         :alt: Example of a synthetic image from the REFINED method, highlighting optimized feature placement.
         :class: encoder-illustration

         :doc:`REFINED <refined>`

   .. container:: tinto-card

      .. figure:: /_static/synthetic-images/DEEPINSIGHT_CENTROIDS_000807_zoom.png
         :target: _static/synthetic-images/DEEPINSIGHT_CENTROIDS_000807_zoom.png
         :alt: Image created by the DeepInsight method, visualizing data transformed using dimensionality reduction and convex hull framing.
         :class: encoder-illustration

         :doc:`DeepInsight <deepInsight>`

   .. container:: tinto-card

      .. figure:: /_static/synthetic-images/FOTOMICS_OT19Z_GPAVG_000170_zoom.png
         :target: _static/synthetic-images/FOTOMICS_OT19Z_GPAVG_000170_zoom.png
         :alt: Image created by the Fotomics method, visualizing data transformed using the Fourier Transform.
         :class: encoder-illustration

         :doc:`Fotomics <fotomics>`

   .. container:: tinto-card

      .. figure:: /_static/synthetic-images/BIE_000000_zoom.png
         :target: _static/synthetic-images/BIE_000000_zoom.png
         :alt: BIE method image, depicting binary encoded floating-point representations as black and white pixels.
         :class: encoder-illustration

         :doc:`BIE <bie>`

Blog & Tutorials
----------------

* `Improving Deep Learning by Exploiting Synthetic Images — Part I: Why Tabular Data Needs Spatial Representations <https://www.manuelcastillo.eu/blog/2026/06/03-improving-deep-learning-exploiting-synthetic-images-part-1/>`__. Reasons for giving tabular features a spatial arrangement.
* `Improving Deep Learning by Exploiting Synthetic Images — Part II: From Synthetic Images to Hybrid Neural Networks <https://www.manuelcastillo.eu/blog/2026/06/04-from-synthetic-images-to-hybrid-neural-networks/>`__. How encoded images feed networks with a visual and a tabular branch.
* `TINTO vs REFINED vs IGTD: Comparing Tabular-to-Image Methods in TINTOlib <https://www.manuelcastillo.eu/blog/2026/06/27-tinto-vs-refined-vs-igtd-comparison/>`__. Compares how the three methods place features. It predates version 1.4.2 and its IGTD intensity scale.
* `From BIE to Correlated BIE in TINTOlib: Floating-Point Encoding and Supervised Feature Ordering <https://www.manuelcastillo.eu/blog/2026/12/12-tintolib-bie-cbie/>`__. IEEE-754 encoding and supervised feature order, written for version 1.4.1.

.. toctree::
   :maxdepth: 1

   tinto
   igtd
   refined
   deepInsight
   fotomics
   BIE / cBIE <bie>
