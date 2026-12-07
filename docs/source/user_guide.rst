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

1. Fit the encoder and its supported preprocessing on TRAIN. Reuse its
   fitted state to transform each split into a separate destination.
   Some encoders also use statistics or refit internal encoding steps
   within the transform cohort. See
   :ref:`preprocessing and fitted encoder state <fitted-state-and-transform-cohorts>`.
2. Select native PNG, NPY or both where supported. A native scalar NPY
   holds encoder raster values, a visual PNG can apply a colormap and
   per-image scaling, and an NPY decoded from that PNG holds its pixels.
3. Apply :ref:`raster-scaling` or :ref:`image-conversion` only if the
   workflow calls for it. If you learn intensity bounds, fit on TRAIN
   and reuse them. ``RasterScale.transform`` never fits on holdouts.
4. Load individual rasters or an ordered batch with explicit layout and
   optional channel and dtype conversion. Keep each raster aligned with
   its target and, for hybrid input, the corresponding tabular row.
   See :ref:`model-integration` for CNN, ViT and hybrid models.

Cross-cutting API at a glance
-----------------------------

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
     - Constructor options ``format``, ``zoom``, ``cmap`` and Clusters ``npy_dtype``, where exposed.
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
     - Ordered paths and loader options.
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
  with ``format="npy"`` or ``"both"`` on a supported encoder.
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

See :doc:`api` for the canonical signatures.

.. toctree::
   :maxdepth: 1

   image_export
   image_conversion
   raster_scaling
   model_integration
