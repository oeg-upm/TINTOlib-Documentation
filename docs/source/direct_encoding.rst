Direct Encoding
===============

These tabular-to-images methods use predefined visual constructions for
feature values, signed differences, bit vectors or text. Some perform
fitted preprocessing or use information from the transform cohort.

.. list-table::
   :header-rows: 1

   * - Encoder
     - Construction
   * - :doc:`BarGraph <bargraph>`
     - Evenly spaced bars derived from feature values.
   * - :doc:`DistanceMatrix <distancematrix>`
     - Signed feature differences normalized per observation.
   * - :doc:`Combination <combination>`
     - An RGB raster with signed differences, bars and feature magnitudes.
   * - :doc:`FeatureWrap <featureWrap>`
     - Numeric features discretized and one-hot encoded into bit vectors.
   * - :doc:`SuperTML <supertml>`
     - Feature values rendered as text at fixed or variable font sizes.

FeatureWrap fits internal encoding steps on each transform cohort.
SuperTML's variable-font mode learns feature importance and requires
targets. For original-order binary rows, see :doc:`classic BIE <bie>`
in Learned Feature Layouts.

Since version 1.4.2 the five encoders export PNG, NPY or both. See
:ref:`native-image-export` for data types and layouts. All except FeatureWrap
and SuperTML's variable-font mode describe the area of each feature with
``get_feature_regions()``. See :ref:`inspect-geometry`.

.. _direct-encoding-gallery:

Synthetic image examples
------------------------

These illustrations come from the project gallery. Their raster values
and presentation settings may differ from the tutorial examples.

.. container:: tinto-grid

   .. container:: tinto-card

      .. figure:: /_static/synthetic-images/BarGraph_zoom2_005854_zoom.png
         :target: _static/synthetic-images/BarGraph_zoom2_005854_zoom.png
         :alt: Image created by the BarGraph method, visualizing data as a series of bars.
         :class: encoder-illustration

         :doc:`BarGraph <bargraph>`

   .. container:: tinto-card

      .. figure:: /_static/synthetic-images/DistanceMatrix_zoom2_005854_zoom.png
         :target: _static/synthetic-images/DistanceMatrix_zoom2_005854_zoom.png
         :alt: DistanceMatrix synthetic image of signed differences between feature values.
         :class: encoder-illustration

         :doc:`DistanceMatrix <distancematrix>`

   .. container:: tinto-card

      .. figure:: /_static/synthetic-images/Combination_zoom2_005854_zoom.png
         :target: _static/synthetic-images/Combination_zoom2_005854_zoom.png
         :alt: Combination method image, integrating features of the BarGraph and DistanceMatrix methods.
         :class: encoder-illustration

         :doc:`Combination <combination>`

   .. container:: tinto-card

      .. figure:: /_static/synthetic-images/FeatureWrap_264844_zoom.png
         :target: _static/synthetic-images/FeatureWrap_264844_zoom.png
         :alt: FeatureWrap method image, encoding features as binary vectors transformed into pixel values.
         :class: encoder-illustration

         :doc:`FeatureWrap <featureWrap>`

   .. container:: tinto-card

      .. figure:: /_static/synthetic-images/SuperTML-EF_005854_zoom.png
         :target: _static/synthetic-images/SuperTML-EF_005854_zoom.png
         :alt: Synthetic image generated using the SuperTML-EF method, featuring uniform font size for all features.
         :class: encoder-illustration

         :doc:`SuperTML <supertml>`

.. toctree::
   :maxdepth: 1

   bargraph
   distancematrix
   combination
   featureWrap
   supertml
