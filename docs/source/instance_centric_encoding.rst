Instance-Centric Encoding
=========================

The :py:class:`~TINTOlib.clusters.Clusters` class fits a
``StandardScaler`` on TRAIN before learning a representation. At
transform time each standardized observation is mapped through the fitted
strategy and then through fitted intensity scaling. MixMethod fits
a separate intensity scaler for each channel. By default, vectors are
padded with zeros to the smallest square raster that holds them;
``image_size`` can set another canvas, also a rectangular one. The seven
strategies are internal modes of one public class.

.. list-table::
   :header-rows: 1

   * - Strategy
     - Encoded quantity
     - Default geometry (side before padding uses representation length)

   * - :doc:`K-means <clusters_kmeans>`
     - One distance or RBF similarity per centroid.
     - HW, side ``ceil(sqrt(K))`` for K latent coordinates.
   * - :doc:`K-medoids <clusters_kmedoids>`
     - One distance or RBF similarity per medoid.
     - HW, side ``ceil(sqrt(K))`` for K latent coordinates.
   * - :doc:`Gaussian Mixture <clusters_gaussian_mixture>`
     - Posterior probability for each fitted mixture component.
     - HW, side ``ceil(sqrt(K))`` for K latent coordinates.
   * - :doc:`Agglomerative Clustering + KNN <clusters_agglomerative_knn>`
     - Neighbor-based probabilities for hierarchical cluster labels.
     - HW, side ``ceil(sqrt(K))`` for K latent coordinates.
   * - :doc:`Kernel Density Estimation <clusters_kde>`
     - One estimated density per input feature.
     - HW, side ``ceil(sqrt(F))`` for F features.
   * - :doc:`Factor Analysis <clusters_factor_analysis>`
     - One latent score per retained factor.
     - HW, side ``ceil(sqrt(K))`` for K latent coordinates.
   * - :doc:`MixMethod <clusters_mixmethod>`
     - One supported representation per channel, in list order.
     - HWC RGB with three channels and side ``ceil(sqrt(K))``.

.. _instance-centric-encoding-gallery:

Synthetic image examples
------------------------

This project illustration demonstrates several raster patterns and
channel configurations. It is separate from the teaching examples and
does not establish comparable performance.

.. figure:: /_static/synthetic-images/clusters.png
   :target: _static/synthetic-images/clusters.png
   :alt: Illustration of grayscale and multi-channel synthetic images from Clusters strategies.
   :class: clusters-family-illustration

   :doc:`Clusters <clusters>`

Read the learned cells
----------------------

``entity_coordinates_`` lists the cell of each centroid, medoid, component,
feature density or factor, and ``intensity_bounds_`` gives the intensity bounds
learned per channel. See :ref:`clusters-inspection`.

Blog & Tutorials
----------------

* `Part 1 - From Clusters to Pixels: Unsupervised Synthetic Image Generation in TINTOlib <https://www.manuelcastillo.eu/blog/2026/07/20-clusters-to-pixels-unsupervised-synthetic-images/>`__. Foundations of the Clusters strategies and how to choose one.
* `Part 2 — Distance-Based Encodings in TINTOlib: k-Means, k-Medoids and aggloKNN <https://www.manuelcastillo.eu/blog/2026/07/24-distance-based-encodings-kmeans-kmedoids-aggloknn/>`__. Explains the k-means, k-medoids and aggloKNN encodings.
* `Part 3 — Probabilities, Densities and Latent Factors in TINTOlib: gaussianMix, KDE and Factor Analysis <https://www.manuelcastillo.eu/blog/2026/08/06-probabilities-densities-latent-factors-gaussianmix-kde-factor/>`__. Explains mixture probabilities, feature densities and latent factor scores.
* `Part 4 — RGB Fusion and Structural Stability in TINTOlib: mixMethod and SSIM-Based Automatic Selection <https://www.manuelcastillo.eu/blog/2026/08/08-rgb-fusion-structural-stability-mixmethod-ssim/>`__. Explains channel fusion and the SSIM criterion behind ``n_clusters="auto"``.

.. toctree::
   :maxdepth: 1

   Clusters <clusters>
   K-means <clusters_kmeans>
   K-medoids <clusters_kmedoids>
   Gaussian Mixture <clusters_gaussian_mixture>
   Agglomerative Clustering + KNN <clusters_agglomerative_knn>
   Kernel Density Estimation <clusters_kde>
   Factor Analysis <clusters_factor_analysis>
   MixMethod <clusters_mixmethod>
