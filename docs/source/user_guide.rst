User Guide
==========

A synthetic image encoder maps each tabular observation to one encoded
image. Encoding keeps the observation count, even when dual export stores
two file representations of each image. It does not generate additional
tabular samples.

Start with :ref:`installation` for package requirements and prepare numeric
:ref:`input data <input-format>`. For classification or regression, place
the numeric target in the last column. For unsupervised input, supply only
features. Keep the target separate from the model's input features.
To update code written for an earlier version, see the
:ref:`deprecated parameters <deprecated-parameters-1-4-3>` and
:doc:`migration_1_4_3`.

1. Fit the encoder and its supported preprocessing on TRAIN. Reuse its
   fitted state to transform each split into a separate destination.
   ``transform`` requires the feature columns of ``fit``, with the same
   names and order. Only TINTO with the deprecated ``train_m=True`` uses
   the other rows of the batch. See
   :ref:`preprocessing and fitted encoder state <fitted-state-and-transform-cohorts>`.
2. Select native PNG, NPY or both. A native scalar NPY holds encoder raster
   values, a visual PNG can apply a colormap and per-image scaling, and an
   NPY decoded from that PNG holds its pixels.
3. Apply :ref:`raster-scaling` or :ref:`image-conversion` only if the
   workflow calls for it. If you learn intensity bounds, fit on TRAIN
   and reuse them. ``RasterScale.transform`` never fits on holdouts.
4. Load individual rasters or an ordered batch with explicit layout and
   optional channel and dtype conversion. Keep each raster aligned with
   its target and, for hybrid input, the corresponding tabular row.
   See :ref:`model-integration` for CNN, ViT and hybrid models.
5. Inspect the fitted encoder when you need to know where each feature is
   drawn, or to relate a model's attributions to the original features. See
   :doc:`model_inspection`.

.. _user-guide-examples:

Practical examples by goal
--------------------------

Each row links to code that already exists in this manual, or to the section that explains the choice:

.. list-table::
   :header-rows: 1
   :widths: 27 43 30
   :class: api-page

   * - Goal
     - Input and result
     - Example or section
   * - Fit on TRAIN and encode validation
     - Two tables with a class column give one directory per split, with the images and their CSV.
     - :ref:`Quickstart, step 3 <quickstart-fit-export>`, :ref:`cBIE <bie-basic-usage>`
   * - Encode for regression or without a target
     - A continuous target, or only features, gives the images in ``images/`` and the CSV of the problem.
     - :ref:`Regression and unsupervised <quickstart-regression-unsupervised>`
   * - Choose an encoder and its parameters
     - What each encoder lets you query, and how each option changes the image.
     - :ref:`Compatibility <encoder-compatibility>`, :ref:`Clusters strategies <clusters-kmeans>`, :ref:`Relocation <feature-relocation>`
   * - Export PNG and NPY and read the manifest
     - One fitted encoder writes both formats, and ``image_exports.csv`` pairs them.
     - :ref:`Read both formats <export-read-both-formats>`, :ref:`Paths and CSV <export-output-paths>`, :ref:`Fixed PNG scale <png-clipping>`
   * - Convert files without changing their pixels
     - A PNG or NPY file, or a folder, gives the other format. Some options do change the values.
     - :ref:`One file <io-conversion-example>`, :ref:`A folder <io-batch-example>`, :ref:`Which function to use <io-choose-operation>`
   * - Load a batch for a model
     - An ordered list of paths gives one array with the layout, channels and dtype you request.
     - :ref:`Loading examples <io-loading-example>`, :ref:`Quickstart, step 4 <quickstart-load-batch>`
   * - Fix an intensity scale on TRAIN
     - TRAIN rasters give two bounds, which are reused on every other split.
     - :ref:`RasterScale example <scale-worked-example>`
   * - Save a fitted encoder and load it again
     - A fitted encoder gives a pickle that encodes new data without another fit. Load only files you trust.
     - :ref:`BIE <base-encoder-lifecycle-example>`, :ref:`Clusters <clusters-lifecycle-example>`
   * - Feed a CNN, a ViT or a hybrid model
     - The images, and in hybrids the table, give the outputs of the model. Each image must match its row.
     - :ref:`Train a CNN <quickstart-train-classifier>`, :ref:`CNN, ViT and hybrid layers <model-forward-demos>`, :ref:`Alignment <model-hybrid>`
   * - Relate pixels and attributions to features
     - A fitted encoder, and an attribution map if you have one, give tables by feature.
     - :ref:`Positions <inspect-geometry>`, :ref:`Raster values <inspect-raster-mapping>`, :ref:`Attribution <inspect-attribution>`

Cross-cutting API at a glance
-----------------------------

:doc:`encoder_members` lists every encoder property and method and shows which
encoders support it.

Encoder lifecycle
~~~~~~~~~~~~~~~~~

:py:class:`~TINTOlib.abstractImageMethod.AbstractImageMethod` defines
the common lifecycle. :py:class:`~TINTOlib.mappingMethod.MappingMethod`
adds feature-to-pixel assignment and coordinate export, and
:py:class:`~TINTOlib.paramImageMethod.ParamImageMethod` extends it with
parametric pixel assignment. These are shared base classes. Where a
constructor supports a preprocessing transformer, the shared lifecycle
fits it on features and applies its transform to later splits. Consult
the constructor and :doc:`baseclasses` for the supported transformer
contract, and the encoder page for method-specific behavior.

.. list-table::
   :header-rows: 1
   :widths: 24 18 20 23 15

   * - Operation or symbol
     - Purpose
     - Main arguments
     - Result or side effect
     - Detailed reference
   * - ``fit(data)``
     - Learn encoder state on TRAIN.
     - Numeric DataFrame or CSV path string.
     - Returns ``None``; updates fitted state.
     - :py:meth:`~TINTOlib.abstractImageMethod.AbstractImageMethod.fit`
   * - ``transform(data, folder)``
     - Encode an individual split.
     - Split data and its output directory.
     - Returns ``None``; writes rasters and CSVs.
     - :py:meth:`~TINTOlib.abstractImageMethod.AbstractImageMethod.transform`
   * - ``fit_transform(data, folder)``
     - Fit and export TRAIN in one call.
     - Training data and its output directory.
     - Returns ``None``; updates fitted state and writes exports.
     - :py:meth:`~TINTOlib.abstractImageMethod.AbstractImageMethod.fit_transform`
   * - ``saveHyperparameters(filename)``
     - Persist configuration and available fitted state.
     - Pickle path, default ``"objs.pkl"``.
     - Returns ``None``; writes the pickle.
     - :py:meth:`~TINTOlib.abstractImageMethod.AbstractImageMethod.saveHyperparameters`
   * - ``loadHyperparameters(filename)``
     - Restore saved state.
     - Trusted pickle path, default ``"objs.pkl"``.
     - Returns ``None``; updates the instance.
     - :py:meth:`~TINTOlib.abstractImageMethod.AbstractImageMethod.loadHyperparameters`

Fitted state and spatial inspection
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

.. list-table::
   :header-rows: 1
   :widths: 24 26 30 20

   * - Operation or symbol
     - Purpose
     - Available in
     - Detailed reference
   * - ``fitted_state_``
     - Read a snapshot of the learned state.
     - All twelve encoders.
     - :ref:`inspect-fitted-state`
   * - ``intensity_bounds_``
     - Read intensity bounds learned on TRAIN.
     - All twelve encoders. The value is ``None`` except in IGTD and Clusters.
     - :ref:`inspect-fitted-state`
   * - ``coordinates_`` and layout queries
     - Find the pixel of a feature, or the features of a pixel.
     - TINTO, IGTD, REFINED, DeepInsight and Fotomics.
     - :ref:`inspect-geometry`
   * - ``get_feature_regions()``
     - Find the rows, columns or cells of each feature.
     - BIE, BarGraph, DistanceMatrix, Combination and SuperTML with equal font.
     - :ref:`inspect-geometry`
   * - ``entity_coordinates_``
     - Find the cell of each learned center, component or factor.
     - Clusters.
     - :ref:`inspect-geometry`
   * - ``get_image_mapping(...)``
     - Relate raster values to features.
     - TINTO, IGTD, REFINED, DeepInsight and Fotomics.
     - :ref:`inspect-raster-mapping`
   * - ``project_attributions(...)``
     - Sum a signed attribution map per feature.
     - The same five encoders. TINTO requires PCA, ``submatrix=True`` and no blur.
     - :ref:`inspect-attribution`

Native export, conversion and loading
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

.. list-table::
   :header-rows: 1
   :widths: 20 22 24 20 14

   * - Operation or symbol
     - Purpose
     - Main arguments
     - Result or side effect
     - Detailed reference
   * - Native export
     - Write the representation the encoder supports.
     - Constructor options ``format``, ``zoom``, ``cmap``, ``png_clip`` and Clusters ``npy_dtype``, where exposed.
     - Rasters and CSVs; dual output also writes a manifest.
     - :ref:`native-export-parameters`
   * - ``png_to_npy``
     - Decode PNG or reconstruct from linear grayscale.
     - PNG path, optional destination, normalization or bounds.
     - ``Path`` to an NPY file.
     - :ref:`io-png-to-npy`
   * - ``npy_to_png``
     - Write pixels, quantize with fixed bounds, or render for display.
     - NPY path, layout and conversion mode.
     - ``Path`` to a PNG file.
     - :ref:`io-npy-to-png`
   * - ``convert_images``
     - Convert a directory of existing rasters.
     - Source/destination roots, target format and converter options.
     - Report dictionary; writes converted rasters and optional JSON.
     - :ref:`io-convert-images`
   * - ``save_raster``
     - Write values already held in memory.
     - Array, destination and optional representation.
     - ``Path`` to PNG or NPY.
     - :ref:`io-save-raster`
   * - ``load_image``
     - Read one raster with explicit preprocessing.
     - Path, optional output axes, channels, division and padding.
     - Contiguous ``numpy.ndarray``.
     - :ref:`io-load-image`
   * - ``load_images``
     - Read and stack a batch in supplied order.
     - Ordered paths, ``max_batch_bytes`` and loader options.
     - ``numpy.ndarray`` with a leading observation axis.
     - :ref:`io-load-images`

Fixed-bounds scaling
~~~~~~~~~~~~~~~~~~~~

.. list-table::
   :header-rows: 1
   :widths: 19 24 25 18 14

   * - Operation or symbol
     - Purpose
     - Main arguments
     - Result or side effect
     - Detailed reference
   * - ``RasterScale()``
     - Create a scale.
     - None.
     - New unfitted instance.
     - :ref:`scale-constructor`
   * - ``fit``
     - Learn global extrema from TRAIN arrays.
     - Scalar rasters and HW or NHW layout.
     - Same fitted instance.
     - :ref:`scale-fit`
   * - ``fit_files``
     - Learn global extrema from TRAIN files.
     - Nonempty iterable of scalar HW NPY paths.
     - Same fitted instance.
     - :ref:`scale-fit-files`
   * - ``from_bounds``
     - Supply bounds directly.
     - Pair ``(a, b)``.
     - New fitted instance.
     - :ref:`scale-from-bounds`
   * - ``bounds``
     - Inspect frozen bounds.
     - Read-only property.
     - Tuple of two Python floats.
     - :ref:`scale-bounds`
   * - ``transform``
     - Apply a scalar representation.
     - Rasters, layout, representation, dtype and diagnostics option.
     - Array or array/diagnostics pair.
     - :ref:`scale-transform`
   * - ``inverse_transform``
     - Reconstruct the original raster scale approximately.
     - Scaled values, layout, representation and dtype.
     - Floating-point array.
     - :ref:`scale-inverse-transform`
   * - ``to_dict``
     - Export fitted state.
     - None.
     - JSON-compatible dictionary; no file is written.
     - :ref:`scale-to-dict`
   * - ``from_dict``
     - Restore fitted state.
     - Validated state dictionary.
     - New fitted instance.
     - :ref:`scale-from-dict`

Choose the representation and workflow
--------------------------------------

Which operation should I use?

* **Preserve numerical values from the encoder.** Use :ref:`native-image-export`
  with ``format="npy"`` or ``"both"``.
* **Preserve the pixels of an existing PNG.** Use :ref:`io-png-to-npy`
  with its defaults. The decoded values are preserved independently of
  PNG compression and metadata.
* **Compare formats with identical decoded pixels.** Save the same
  ``uint8`` raster as PNG and NPY with :ref:`io-save-raster`. Load both
  with the same explicit options and channel layout.
* **Quantize a scalar float raster.** Use :ref:`io-npy-to-png` with
  ``mode="linear"`` and explicit bounds, or transform to
  ``representation="quantized"`` and save the resulting ``uint8`` array.
* **Reuse TRAIN intensity bounds across splits.** Use :ref:`scale-fit` or
  :ref:`scale-fit-files`, then :ref:`scale-transform` without refitting.
* **Prepare a neural-network batch.** Use :ref:`io-load-images` with
  ordered paths, a model-compatible layout and any intended divisor. Keep
  labels separate and avoid applying the same scaling twice.
* **Relate pixels to features.** Use :doc:`model_inspection` to query the
  fitted layout or to project an attribution map onto features.

See :doc:`api` for the canonical signatures.

Blog & Tutorials
----------------

* `What is TINTOlib and why should we transform tabular data into synthetic images? <https://www.manuelcastillo.eu/blog/2026/05/02-what-is-it-tintolib-synthetic-images/>`__. Motivation and basic encoding workflow.
* `Improving Deep Learning by Exploiting Synthetic Images — Part II: From Synthetic Images to Hybrid Neural Networks <https://www.manuelcastillo.eu/blog/2026/06/04-from-synthetic-images-to-hybrid-neural-networks/>`__. How encoded images feed networks with a visual and a tabular branch.

.. toctree::
   :maxdepth: 1

   image_export
   model_integration
