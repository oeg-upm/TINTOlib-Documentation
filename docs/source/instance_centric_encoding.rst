Instance-Centric Encoding
=========================

The :py:class:`~TINTOlib.clusters.Clusters` class fits a
``StandardScaler`` on TRAIN before learning a representation. At
transform time each standardized observation is mapped through the fitted
strategy and then through fitted intensity scaling. MixMethod fits
a separate intensity scaler for each channel. Vectors are padded with
zeros to square rasters. The seven strategies are internal modes of one
public class.

.. list-table::
   :header-rows: 1

   * - Strategy
     - Encoded quantity
     - Geometry (side before padding uses representation length)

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

.. toctree::
   :maxdepth: 1

   K-means <clusters_kmeans>
   K-medoids <clusters_kmedoids>
   Gaussian Mixture <clusters_gaussian_mixture>
   Agglomerative Clustering + KNN <clusters_agglomerative_knn>
   Kernel Density Estimation <clusters_kde>
   Factor Analysis <clusters_factor_analysis>
   MixMethod <clusters_mixmethod>
