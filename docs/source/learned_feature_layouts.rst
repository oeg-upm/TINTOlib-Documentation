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
the encoded values, depending on the mapping and settings. Some raster
operations also depend on the cohort supplied to transform, as described
in :ref:`fitted-state-and-transform-cohorts`.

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

.. toctree::
   :maxdepth: 1

   tinto
   igtd
   refined
   deepInsight
   fotomics
   BIE / cBIE <bie>
