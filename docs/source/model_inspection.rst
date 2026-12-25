.. _model-inspection:

Model Inspection and Spatial Attribution
========================================

.. meta::
   :description: Inspect fitted TINTOlib encoders, find the pixels of each tabular feature and project attribution maps onto features.

Since version 1.4.2, TINTOlib gives read-only access to what an encoder learned and to where it
draws each feature. Use it to check a layout, to interpret a raster or to relate
a model's explanation to the original columns.

.. list-table::
   :header-rows: 1
   :class: api-purpose

   * - Question
     - Use
     - Available in
   * - :ref:`What did the encoder learn? <inspect-fitted-state>`
     - :py:attr:`~TINTOlib.abstractImageMethod.AbstractImageMethod.fitted_state_`, :py:attr:`~TINTOlib.abstractImageMethod.AbstractImageMethod.intensity_bounds_`
     - All twelve encoders
   * - :ref:`Where is each feature? <inspect-geometry>`
     - :py:attr:`~TINTOlib.mappingMethod.MappingMethod.coordinates_`, :py:attr:`~TINTOlib.mappingMethod.MappingMethod.feature_names_`, :py:attr:`~TINTOlib.mappingMethod.MappingMethod.layout_statistics_`, :py:attr:`~TINTOlib.mappingMethod.MappingMethod.spatial_metadata_`, :py:meth:`get_feature_coordinates() <TINTOlib.mappingMethod.MappingMethod.get_feature_coordinates>`, :py:meth:`get_pixel_features() <TINTOlib.mappingMethod.MappingMethod.get_pixel_features>`
     - TINTO, IGTD, REFINED, DeepInsight and Fotomics
   * - :ref:`What weight does the encoder give each feature? <inspect-relevance>`
     - :py:attr:`~TINTOlib.paramImageMethod.ParamImageMethod.feature_relevance_`
     - DeepInsight and Fotomics
   * - :ref:`Which area corresponds to each feature? <inspect-regions>`
     - :ref:`get_feature_regions() <encoder-queries-index>`
     - BIE, BarGraph, DistanceMatrix, Combination and SuperTML with equal font
   * - :ref:`Which cell holds each cluster, component or factor? <inspect-entities>`
     - :py:attr:`~TINTOlib.clusters.Clusters.entity_coordinates_`, :py:meth:`get_entity_coordinates() <TINTOlib.clusters.Clusters.get_entity_coordinates>`
     - Clusters
   * - :ref:`Which feature does a raster value belong to? <inspect-raster-mapping>`
     - :py:meth:`get_image_mapping() <TINTOlib.mappingMethod.MappingMethod.get_image_mapping>`
     - TINTO, IGTD, REFINED, DeepInsight and Fotomics
   * - :ref:`How much attribution does each feature receive? <inspect-attribution>`
     - :py:meth:`project_attributions() <TINTOlib.mappingMethod.MappingMethod.project_attributions>`
     - The same five encoders. TINTO requires PCA, ``submatrix=True`` and no blur.

:ref:`encoder-compatibility` shows the status of each member in each encoder.

.. figure:: /_static/diagrams/inspection-flow.svg
   :alt: Four steps in order. Read the fitted state, find the pixels of each feature, relate raster values to features, and add a signed attribution map per feature with the rest reported as residual.
   :class: tinto-flow

   Conceptual view of the inspection workflow. The last step starts from an
   attribution map that you compute with another tool.

These operations read the fitted encoder. They do not fit it again, change its
layout or write files. Signatures and errors are in :doc:`baseclasses`.

.. _inspect-fitted-state:

Learned state
-------------

The code blocks on this page run in order. This one fits TINTO with four
features on TRAIN and reads its state.

.. code-block:: python

   from pathlib import Path
   from tempfile import mkdtemp

   import numpy as np
   import pandas as pd
   from TINTOlib.tinto import TINTO

   train = pd.DataFrame({
       "a": [0.0, 2.0, 5.0, 10.0], "b": [1.0, 4.0, 2.0, 3.0],
       "c": [9.0, 6.0, 3.0, 0.0], "d": [2.0, 8.0, 4.0, 6.0],
   })
   validation = pd.DataFrame({"a": [5.0], "b": [2.5], "c": [4.5], "d": [5.0]})

   encoder = TINTO(
       problem="unsupervised", image_size=(6, 6), zoom=2, relocate="lsa",
       format="npy", random_seed=42,
   )
   encoder.fit(train)

   state = encoder.fitted_state_
   print(state["method"], state["grid_shape"], state["layout_status"])
   print(state["feature_names"])
   print(encoder.intensity_bounds_)

Expected output:

.. code-block:: text

   TINTO (6, 6) available
   ('a', 'b', 'c', 'd')
   None

TINTO does not learn intensity bounds, so ``intensity_bounds_`` is ``None``.

``fitted_state_`` returns a new dictionary on each access. Changing it does not
change the encoder. These keys are present in all twelve encoders:

.. list-table::
   :header-rows: 1

   * - Key
     - Content
   * - ``method``
     - Name of the encoder class.
   * - ``transformer_type``
     - Class of the fitted transformer, or ``None``.
   * - ``feature_names``
     - Names of the TRAIN features, in order.
   * - ``spatial_metadata``
     - Description of the grid, or ``None`` when no layout is available.
   * - ``grid_shape``
     - Shape before ``zoom``.
   * - ``layout_status``
     - ``"available"``, ``"unavailable"`` or ``"not_applicable"``.
   * - ``layout_unavailable_reason``
     - Reason when the layout is not available, or ``None``.
   * - ``intensity_bounds``
     - Same content as ``intensity_bounds_``.
   * - ``intensity_bounds_status``
     - Whether the bounds are available.

Each encoder adds its own keys:

.. list-table::
   :header-rows: 1

   * - Encoder
     - Additional keys
   * - TINTO
     - ``coordinates``, ``layout_statistics``, ``relocate_fit_mode``
   * - IGTD
     - ``coordinates``, ``layout_statistics``, ``selected_permutation``, ``best_record_index``, ``objective_value``
   * - REFINED
     - ``coordinates``, ``layout_statistics``
   * - DeepInsight and Fotomics
     - ``coordinates``, ``layout_statistics``, ``feature_relevance``, ``feature_relevance_status``
   * - BIE
     - ``feature_regions``, ``order_source``, ``feature_order_indices``, ``ordered_feature_names``
   * - BarGraph, DistanceMatrix and Combination
     - ``feature_regions``
   * - SuperTML
     - ``feature_regions``, ``variant``, ``grid_columns``, ``feature_importances``, ``feature_importances_source``
   * - Clusters
     - ``entity_coordinates``, ``algorithm``, ``n_entities_by_channel``, ``cluster_order``, ``rbf_bandwidths``
   * - FeatureWrap
     - None. Its bit-packed layout is not exposed.

``intensity_bounds_`` is a tuple in :ref:`IGTD <igtd-intensity-scale>` and a
dictionary per channel in :ref:`Clusters <clusters-inspection>`. In the other
ten encoders it is always ``None``.

.. _inspect-geometry:

Geometry and coordinates
------------------------

``coordinates_`` has one row per feature. ``row`` and ``column`` refer to the
grid before ``zoom``. ``row_start``, ``row_end``, ``col_start`` and
``col_end`` delimit the same cell in the exported raster. The end is excluded,
as in Python slices.

.. seealso::

   Tutorial: `Where Did Each Feature Go? Coordinates and Fitted State in TINTOlib <https://www.manuelcastillo.eu/blog/2027/03/23-tintolib-coordinates-fitted-state/>`__.

.. code-block:: python

   coordinates = encoder.coordinates_
   statistics = encoder.layout_statistics_
   print(coordinates["feature"].tolist())
   print(statistics["n_anchor_pixels"], statistics["n_collisions"])

   position = encoder.get_feature_coordinates("a").iloc[0]
   found = encoder.get_pixel_features(position["row"], position["column"])
   print(found["feature"].tolist())

Expected output:

.. code-block:: text

   ['a', 'b', 'c', 'd']
   4 0
   ['a']

With relocation the four features occupy four pixels, and asking for the pixel
of ``a`` returns only ``a``. A pixel without features returns an empty table.

``anchor_semantics`` describes what the anchor pixel of a feature contains:

.. list-table::
   :header-rows: 1

   * - Value
     - Meaning
   * - ``exact_pixel``
     - The pixel holds this feature only.
   * - ``shared_pixel_last_write``
     - Several features share the pixel and the last one written remains.
   * - ``shared_pixel_avg``
     - Several features share the pixel, which holds their average.
   * - ``shared_pixel_rev``
     - Several features share the pixel, which holds their relevance-weighted average.
   * - ``blur_anchor``
     - The feature also affects neighboring pixels.

.. _inspect-relevance:

Feature relevance
~~~~~~~~~~~~~~~~~

DeepInsight and Fotomics also provide ``feature_relevance_``, the weight that the
encoder uses for relocation or for ``group_method="rev"``. It comes from the
projection of TRAIN and does not measure importance for a predictive model.

.. _inspect-regions:

Feature areas
~~~~~~~~~~~~~

The direct encoders and BIE describe areas instead of pixels. The next example
reads the rows of classic BIE.

.. code-block:: python

   from TINTOlib.bie import BIE

   bits = BIE(problem="unsupervised", precision=32, correlated=False)
   bits.fit(train)
   regions = bits.get_feature_regions()
   print(regions[["feature", "row_start", "row_end"]].values.tolist())

Expected output:

.. code-block:: text

   [['a', 0, 1], ['b', 1, 2], ['c', 2, 3], ['d', 3, 4]]

Each feature occupies one raster row. In supervised cBIE the same call returns
the learned order. ``support_semantics`` states how to read each area, because in
DistanceMatrix and in the red channel of Combination a cell depends on two
features.

.. _inspect-entities:

Learned entities
~~~~~~~~~~~~~~~~

In Clusters, ``entity_coordinates_`` locates learned entities. A cell represents
a cluster, component or factor computed from all the features, so it cannot be
assigned to one of them. KDE is the exception, with one cell per feature.

.. _inspect-raster-mapping:

Relate raster values to features
--------------------------------

``get_image_mapping`` joins a raster you supply with the fitted coordinates. This
block exports the validation row and maps its NPY file.

.. code-block:: python

   root = Path(mkdtemp(prefix="inspection-")).resolve()
   encoder.transform(validation, str(root / "validation"))
   raster = np.load(root / "validation" / "images" / "000000.npy")

   mapping = encoder.get_image_mapping(
       raster, representation="native_scalar", space="exported",
       max_rows=200, sample=validation.iloc[0],
   )
   anchors = mapping["pixels"].query("correspondence == 'anchor'")
   print(raster.shape, len(mapping["pixels"]), len(anchors))
   print(mapping["features"]["raw_value_observed"].tolist())
   print(mapping["metadata"]["image_sample_correspondence"])

Expected output:

.. code-block:: text

   (12, 12) 144 16
   [5.0, 2.5, 4.5, 5.0]
   unverified

The 144 pixels include 16 that belong to a feature, four features in cells of
two by two pixels. The original values come from the row you supply. The method
checks the shape and type of the raster but cannot know whether both belong to
the same observation, which is what ``unverified`` means.

Use ``representation="decoded_png8"`` for a PNG decoded as ``uint8`` with three or
four channels. Its values are display colors, not feature values. ``max_rows``
limits the size of the result and must cover the pixels, the features and the
coordinates returned. ``region`` and ``channel`` select a part of the raster.

.. _inspect-attribution:

Project an attribution map
--------------------------

An explanation method for a vision model usually gives one value per pixel.
``project_attributions`` adds those values per feature. TINTOlib does not compute
the map. You supply an array with one signed value per cell, aligned with the
encoder grid.

.. code-block:: python

   heatmap = np.zeros((6, 6), dtype=np.float64)
   pixel_a = encoder.get_feature_coordinates("a").iloc[0]
   pixel_b = encoder.get_feature_coordinates("b").iloc[0]
   heatmap[pixel_a["row"], pixel_a["column"]] = 0.6
   heatmap[pixel_b["row"], pixel_b["column"]] = -0.2

   occupied = set(zip(coordinates["row"], coordinates["column"]))
   empty = next(
       (row, column) for row in range(6) for column in range(6)
       if (row, column) not in occupied
   )
   heatmap[empty] = 0.1

   result = encoder.project_attributions(heatmap, space="logical", max_items=100)
   print(result["features"][["feature", "signed"]].values.tolist())
   print(result["residual"][["category", "signed"]].values.tolist())
   print(round(result["diagnostics"]["assigned_mass_coverage"], 3))

Expected output:

.. code-block:: text

   [['a', 0.6], ['b', -0.2], ['c', 0.0], ['d', 0.0]]
   [['no_anchor', 0.1], ['ambiguous_anchor', 0.0]]
   0.889

Feature ``a`` receives 0.6 and ``b`` receives -0.2. The 0.1 placed on an empty
pixel belongs to no feature and stays in the residual. The features therefore
collect 0.8 of the total absolute attribution of 0.9, about 89%. These values
are invented for the example and do not come from a model.

.. seealso::

   Tutorial: `From Image Heatmaps to Feature Attributions with project_attributions <https://www.manuelcastillo.eu/blog/2027/03/24-tintolib-feature-attributions/>`__.

.. list-table::
   :header-rows: 1

   * - Part of the result
     - Content
   * - ``features``
     - ``signed``, ``positive``, ``negative`` and ``absolute`` totals per feature. ``negative`` is given as a positive amount.
   * - ``residual``
     - The same totals for pixels without a feature and for shared pixels.
   * - ``diagnostics``
     - Totals, coverage and rounding error, to check that nothing is lost.
   * - ``metadata``
     - Encoder, grid and collision rule used.

If several features share a pixel, its attribution goes to
``ambiguous_anchor``. ``collision="uniform"`` divides it equally among them. That
division is a convention and does not reveal which feature the model used.

For maps with the size of the exported raster, use ``space="exported"``. If your
model resized the image, bring the map back to one of the two sizes first.

.. _inspection-limits:

Limits and migration
--------------------

* **Not causal.** The result depends on the explanation method and on the
  alignment of the map. TINTOlib checks the shape of the map, not its alignment,
  and reports ``alignment_verified`` and ``causal_attribution_guaranteed`` as
  ``False``.
* **Available encoders.** ``project_attributions`` raises ``NotImplementedError``
  for custom subclasses, for TINTO with blur, t-SNE or ``submatrix=False``, and
  the method does not exist in the other seven encoders.
* **No layout to query.** FeatureWrap does not expose its bit-packed layout, and
  SuperTML with variable font does not have one area per feature that holds for
  every observation. Their ``layout_status`` is
  ``"not_applicable"``.
* **Before fitting.** The properties raise ``RuntimeError`` before ``fit`` and
  after a failed fit. They cannot be assigned.
* **Encoders saved with earlier versions.** Information that was not stored is
  reported as unavailable and is not reconstructed. Fit again on the original
  TRAIN data to obtain it. A saved IGTD without intensity bounds also needs this
  before ``transform``.
* **Internal attributes.** Replace private attributes or
  ``_get_features_mapping`` with the properties on this page.

Blog & Tutorials
----------------

* `Hands-on Hybrid Neural Networks with TINTOlib — Part II: Reliable Evaluation and Explainability <https://www.manuelcastillo.eu/blog/2026/10/28-tintolib-hands-on-hybrid-networks-part-2/>`__. Evaluation and explainability of those models. Its results belong to its own protocol, and it predates ``project_attributions``.
* `Understanding Pixel Values, Precision and Data Types in TINTOlib <https://www.manuelcastillo.eu/blog/2026/12/14-tintolib-pixel-values-precision/>`__. Pixel values, precision and data types in version 1.4.1. It describes the earlier batch-dependent IGTD scale, which version 1.4.2 replaces with bounds learned on TRAIN.
