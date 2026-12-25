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

.. seealso::

   Tutorial on fitting without data leakage: `Fit on TRAIN, Transform Everything: Leakage-Free Synthetic Images with TINTOlib <https://www.manuelcastillo.eu/blog/2027/01/18-tintolib-train-only-fitting/>`__.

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

The shared operations are grouped by task. :doc:`api` links every signature,
and :doc:`encoder_members` shows which encoders support each member.

.. list-table::
   :header-rows: 1
   :widths: 18 34 30 18
   :class: api-page

   * - Task
     - Operations
     - What to know
     - Reference
   * - Fit, encode and save
     - ``fit``, ``transform``, ``fit_transform``, ``saveHyperparameters``, ``loadHyperparameters``
     - Fit on TRAIN and encode each split into its own folder. Load only pickle files that you trust.
     - :doc:`baseclasses`
   * - Inspect the fitted encoder
     - ``fitted_state_``, ``intensity_bounds_``, ``coordinates_``, ``get_feature_regions()``, ``entity_coordinates_``, ``get_image_mapping()``, ``project_attributions()``
     - Read-only. Availability depends on the encoder.
     - :doc:`model_inspection`
   * - Export and convert
     - The ``format`` parameter, ``png_to_npy``, ``npy_to_png``, ``convert_images``, ``save_raster``
     - Native NPY keeps the values of the encoder. Converting a PNG recovers only its pixels.
     - :ref:`native-image-export`, :ref:`image-conversion`
   * - Load for a model
     - ``load_image``, ``load_images``
     - Layout, channels and divisor are explicit. No normalization is added.
     - :ref:`io-load-images`
   * - Scale with fixed bounds
     - ``RasterScale``: ``fit``, ``fit_files``, ``from_bounds``, ``transform``, ``inverse_transform``, ``to_dict``, ``from_dict``
     - Fit on TRAIN only and reuse the same instance on every other split.
     - :ref:`raster-scaling`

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

* `A Complete, Reproducible Tabular-to-Image Workflow with TINTOlib <https://www.manuelcastillo.eu/blog/2027/03/25-tintolib-complete-workflow/>`__. An experiment with TRAIN-only fitting, tabular baselines, several seeds and one TEST evaluation.
* `What is TINTOlib and why should we transform tabular data into synthetic images? <https://www.manuelcastillo.eu/blog/2026/05/02-what-is-it-tintolib-synthetic-images/>`__. Motivation and basic encoding workflow.
* `Improving Deep Learning by Exploiting Synthetic Images — Part II: From Synthetic Images to Hybrid Neural Networks <https://www.manuelcastillo.eu/blog/2026/06/04-from-synthetic-images-to-hybrid-neural-networks/>`__. How encoded images feed networks with a visual and a tabular branch.

.. toctree::
   :maxdepth: 1

   image_export
   model_integration
