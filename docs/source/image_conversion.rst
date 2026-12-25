.. _image-conversion:

PNG and NPY conversion
======================

Import the following functions from ``TINTOlib.utils.image_io``.
They operate on encoded rasters. The native format support for each
synthetic image encoder is listed under :ref:`native-image-export`.

.. seealso::

   Tutorial: `From PNG to NumPy and Back: What Each Conversion Keeps <https://www.manuelcastillo.eu/blog/2027/02/20-tintolib-png-npy-conversion/>`__.

.. _io-choose-operation:

Choose the right operation
--------------------------

.. list-table::
   :header-rows: 1
   :widths: 26 23 35 16
   :class: io-guide

   * - What you need
     - Function
     - Result and caution
     - Example
   * - **One file.** Keep the pixels of a PNG
     - :ref:`png_to_npy <io-png-to-npy>`
     - ``uint8`` array with the decoded pixels. It does not recover the encoder values behind them.
     - :ref:`One file <io-conversion-example>`
   * - **One file.** Read PNG pixels from 0 to 1
     - :ref:`png_to_npy <io-png-to-npy>` ``normalized=True``
     - ``float32`` array divided by 255. Do not divide again when loading.
     - :ref:`One file <io-conversion-example>`
   * - **One file.** Return a linear PNG to its scale
     - :ref:`png_to_npy <io-png-to-npy>` ``bounds=(a, b)``
     - Approximate ``float64`` values. It needs a grayscale PNG and the bounds used to write it. Quantization has no exact inverse.
     - :ref:`One file <io-conversion-example>`
   * - **One file.** Write ``uint8`` pixels to PNG
     - :ref:`npy_to_png <io-npy-to-png>` ``mode="pixels"``
     - PNG with the same pixels. It rejects floating-point arrays.
     - :ref:`One file <io-conversion-example>`
   * - **One file.** Write float values with a fixed scale
     - :ref:`npy_to_png <io-npy-to-png>` ``mode="linear"``
     - Grayscale PNG with 256 levels between ``bounds``. A value outside them raises an error unless you set ``out_of_range="clip"``.
     - :ref:`One file <io-conversion-example>`
   * - **One file.** Draw a picture with a colormap
     - :ref:`npy_to_png <io-npy-to-png>` ``mode="legacy"``
     - RGBA picture scaled separately for each file. It is for viewing. The values cannot be recovered.
     - :ref:`One file <io-conversion-example>`
   * - **A folder.** Convert all its files
     - :ref:`convert_images <io-convert-images>`
     - Converted files and a report. The options and cautions are those of the functions above.
     - :ref:`A folder <io-batch-example>`
   * - **Arrays.** Save one in memory
     - :ref:`save_raster <io-save-raster>`
     - PNG or NPY according to the extension. PNG accepts only ``uint8``, so quantize a float array first.
     - :ref:`One file <io-conversion-example>`
   * - **Arrays.** Load one image
     - :ref:`load_image <io-load-image>`
     - Array with its original dtype and no scaling, unless you request a layout, channels, dtype or divisor.
     - :ref:`Loading <io-loading-example>`
   * - **Arrays.** Load a batch
     - :ref:`load_images <io-load-images>`
     - One array in the order of the paths. All images need the same shape and dtype.
     - :ref:`Loading <io-loading-example>`

A conversion starts from an existing file. To keep the values that an encoder computes before the PNG is drawn, export NPY from the encoder, as in :ref:`native-image-export`.

No function replaces a file unless you set ``overwrite=True``. With ``metadata=True``, the writing functions add a JSON file that describes the dtype, the layout and the scale of the output.

Single-file conversion
----------------------

Both functions return the destination as a ``pathlib.Path``. Omit
``destination`` to replace the source extension with the target extension
in the same directory. The destination parent must exist. Sources are
preserved, and an existing destination or requested sidecar raises
``FileExistsError`` by default. With ``metadata=True``, the writer
groups the output with a ``<destination>.json`` sidecar. Raster metadata
includes dtype, shape, layout, representation and, when applicable, the
scale, diagnostics and rounding policy. It describes the output rather than
copying PNG chunks. With ``overwrite=True``, existing regular
outputs may be replaced. If publication fails partway through a group of
files, the writer attempts to restore replaced targets and remove newly
created targets.

.. _io-png-to-npy:

png_to_npy
~~~~~~~~~~

.. py:function:: TINTOlib.utils.image_io.png_to_npy(source, destination=None, *, normalized=False, dtype=None, bounds=None, channels=None, output_layout=None, drop_opaque_alpha=False, metadata=False, overwrite=False)

   Decode PNG pixels or reconstruct a scalar raster with explicit bounds.

   .. rubric:: Parameters

   .. container:: api-parameters

      ``source``
         Nonempty string or text path-like. **Required**.

         Existing regular ``.png`` file. The source remains on disk.

      ``destination``
         String, text path-like or ``None``. **Default** ``None``.

         Uses the source stem with ``.npy`` in the same directory when
         omitted. The parent must exist, and the destination must differ
         from the source.

      ``normalized``
         Boolean. **Default** ``False``.

         With ``True``, divide decoded pixels by 255 in ``float64`` before
         casting. Mutually exclusive with ``bounds``.

      ``dtype``
         NumPy dtype specifier or ``None``. **Default** ``None``.

         Raw pixels require ``uint8``, including when the dtype is
         explicit. Normalized pixels default to ``float32``; scalar
         reconstruction defaults to ``float64``. Either floating path
         accepts explicit ``float32`` or ``float64``.

      ``bounds``
         Two-element tuple/list, fitted ``RasterScale`` or ``None``.
         **Default** ``None``.

         Reconstructs from an 8-bit L PNG using the same finite bounds and
         finite positive span as quantization. RGB/RGBA cannot be
         reconstructed this way. See :ref:`scale-from-bounds`.

      ``channels``
         Non-Boolean integer ``1``, ``3``, ``4`` or ``None``. **Default**
         ``None``.

         Keeps the channel count after any explicit alpha removal. A
         request for three channels can repeat a single channel. Other
         channel counts must already match.

      ``output_layout``
         ``"HW"``, ``"HWC"``, ``"CHW"`` or ``None``. **Default** ``None``.

         Keeps the decoded layout unless an HW raster is expanded to three
         channels, which defaults to HWC. HW output requires one channel.

      ``drop_opaque_alpha``
         Boolean. **Default** ``False``.

         Removal is allowed only for RGBA ``uint8`` with alpha 255
         throughout. Applying it to grayscale, including a scalar
         reconstruction, raises an error.

      ``metadata``
         Boolean. **Default** ``False``.

         Writes ``<destination>.json`` with raster metadata when enabled.

      ``overwrite``
         Boolean. **Default** ``False``.

         Protects existing output and requested sidecar. When enabled,
         eligible regular files can be replaced.

   .. rubric:: Returns

   ``pathlib.Path`` to the NPY file. Default decoded output is ``uint8``,
   including alpha, with values in [0, 255] and native HW or HWC layout
   unless explicitly changed.

   .. rubric:: Raises

   ``ValueError``
      Unsupported PNG mode, shape, dtype, channel/layout request or
      incompatible normalization and bounds. An unfitted scale raises
      ``RuntimeError`` when used for reconstruction.

   ``FileExistsError``
      Destination or requested sidecar already exists with overwrite
      disabled.

   .. rubric:: Notes

   All arguments after ``destination`` are keyword-only. Channel conversion
   never infers luminance or silently removes alpha. The conversion does
   not delete the source. Requested sidecars and output files use the
   publication policy above.

   .. rubric:: Examples

   See :ref:`io-conversion-example` for the expected ``gray.npy``,
   ``rgba.npy`` and scalar ``reconstructed.npy`` outputs.

   .. rubric:: See also

   :ref:`io-npy-to-png`, :ref:`io-load-image`.

.. _io-npy-to-png:

npy_to_png
~~~~~~~~~~

.. py:function:: TINTOlib.utils.image_io.npy_to_png(source, destination=None, *, layout=None, mode="pixels", bounds=None, out_of_range="error", cmap=None, exact=False, metadata=False, overwrite=False)

   Write an 8-bit PNG with an explicit representation policy.

   .. rubric:: Parameters

   .. container:: api-parameters

      ``source``
         Nonempty string or text path-like. **Required**.

         Existing regular ``.npy`` file with supported dtype, layout and
         finite values.

      ``destination``
         String, text path-like or ``None``. **Default** ``None``.

         Uses the source stem with ``.png`` in the same directory when
         omitted. The parent must exist, and the destination must differ
         from the source.

      ``layout``
         ``"HW"``, ``"HWC"``, ``"CHW"`` or ``None``. **Default** ``None``.

         Infers HW for 2D only. For 3D supply HWC or CHW, with 1, 3 or 4
         channels on the specified axis.

      ``mode``
         ``"pixels"``, ``"linear"`` or ``"legacy"``. **Default**
         ``"pixels"``.

         Selects the PNG representation and the permitted options in the
         table below.

      ``bounds``
         Two-element tuple/list, fitted ``RasterScale`` or ``None``.
         **Default** ``None``.

         Required in linear mode. Use finite bounds with finite positive
         span. Leave unset in pixels or legacy mode.

      ``out_of_range``
         ``"error"`` or ``"clip"``. **Default** ``"error"``.

         Rejects values outside linear bounds by default. Explicit clipping
         saturates to the bounds and is available only in linear mode with
         ``exact=False``.

      ``cmap``
         Named Matplotlib colormap or ``None``. **Default** ``None``.

         Supply a registered colormap name in legacy mode only.

      ``exact``
         Boolean. **Default** ``False``.

         In linear mode, requires exact numeric round-trip equality in the
         source float dtype, or in ``float64`` for a ``uint8`` source.
         Pixels mode already preserves decoded values. Legacy requires
         ``False``.

      ``metadata``
         Boolean. **Default** ``False``.

         Writes ``<destination>.json``, including representation details
         such as linear bounds and quantization when applicable.

      ``overwrite``
         Boolean. **Default** ``False``.

         Protects existing output and requested sidecar. When enabled,
         eligible regular files can be replaced.

   .. rubric:: Returns

   ``pathlib.Path`` to the PNG file. The supported shapes, representations
   and pixel modes are compared below.

   .. rubric:: Raises

   ``ValueError``
      Incompatible input layout, dtype or mode options; out-of-range
      values in linear error mode or failure to meet requested linear
      exactness.

   ``FileExistsError``
      Destination or requested sidecar already exists with overwrite
      disabled.

   .. rubric:: Notes

   All arguments after ``destination`` are keyword-only. For singleton
   HWC/CHW arrays, request the channel axis explicitly when decoding the
   resulting L PNG. The conversion keeps the source file. Legacy mode emits
   ``UserWarning``. Requested sidecars and output files use the publication
   policy above.

   .. rubric:: Examples

   See :ref:`io-conversion-example` for pixel-preserving copies and the
   expected linear and legacy outputs.

   .. rubric:: See also

   :ref:`io-png-to-npy`, :ref:`scale-transform`.

.. rubric:: PNG modes

.. list-table::
   :header-rows: 1

   * - Mode
     - Required input and options
     - Output
   * - Pixels
     - ``uint8`` HW/HWC/CHW; no bounds or colormap; ``out_of_range="error"``.
     - 8-bit L for a single channel, RGB for three or RGBA for four. Exact decoded pixels; PNG bytes and chunks can differ.
   * - Linear
     - Scalar HW; explicit bounds, no colormap. See the clipping and exactness options above.
     - 8-bit L with fixed bounds and ties-to-even rounding. In-range scalar reconstruction error is at most :math:`(b-a)/510` plus floating-point error.
   * - Legacy
     - Scalar HW; named colormap, no bounds, ``out_of_range="error"`` and ``exact=False``.
     - Visual 8-bit RGBA with per-image autoscaling and a ``UserWarning``. There is no scalar inverse from the colormap.

.. _io-conversion-example:

Single-file examples
~~~~~~~~~~~~~~~~~~~~

For 8-bit L, RGB and RGBA, the default discrete round trip preserves exact
decoded pixel values, including alpha. PNG compression, chunks and file bytes
can differ. Linear reconstruction of floating-point rasters is generally
approximate, with in-range quantization error at most
:math:`(b-a)/510` plus floating-point error. Scalar reconstruction describes
the encoded raster. Recovering the original tabular variables would require
an inverse of the encoder itself, which this API does not provide.

An opaque RGBA example starts from a small HW grayscale raster. The
first round trip asserts the expected decoded pixel equality. The second keeps the
explicit channel layout and alpha.

.. code-block:: python

   from pathlib import Path
   from tempfile import mkdtemp

   import numpy as np
   from TINTOlib.utils.image_io import load_image, npy_to_png, png_to_npy, save_raster

   root = Path(mkdtemp(prefix="raster-conversion-"))
   gray = np.array([[0, 64], [128, 255]], dtype=np.uint8)
   source = root / "source"
   source.mkdir()
   gray_png = save_raster(gray, source / "gray.png")
   gray_npy = png_to_npy(gray_png, root / "gray.npy", metadata=True)
   preview = npy_to_png(gray_npy, root / "gray_copy.png")
   np.testing.assert_array_equal(load_image(preview), gray)

   rgb = np.repeat(gray[..., None], 3, axis=-1)
   rgba = np.concatenate((rgb, np.full((2, 2, 1), 255, dtype=np.uint8)), axis=-1)
   rgba_png = save_raster(rgba, source / "rgba.png", layout="HWC")
   rgba_chw = png_to_npy(rgba_png, root / "rgba.npy", output_layout="CHW")
   rgba_preview = npy_to_png(rgba_chw, root / "rgba_copy.png", layout="CHW")
   np.testing.assert_array_equal(load_image(rgba_preview), rgba)

The grayscale result is HW ``(2, 2)``. The RGBA NPY is CHW
``(4, 2, 2)``; the decoded PNG is HWC ``(2, 2, 4)``.
The following continuation contrasts fixed-bound quantization with a
colormapped rendering.

.. code-block:: python

   scalar = np.array([[0.0, 0.5], [0.75, 1.0]], dtype=np.float64)
   scalar_path = save_raster(scalar, root / "scalar.npy")
   linear_png = npy_to_png(
       scalar_path, root / "linear.png", mode="linear", bounds=(0.0, 1.0),
   )
   reconstructed = png_to_npy(linear_png, root / "reconstructed.npy", bounds=(0.0, 1.0))
   visual_png = npy_to_png(
       scalar_path, root / "legacy.png", mode="legacy", cmap="viridis",
   )

The expected ``linear.png`` is a ``uint8`` L image of shape ``(2, 2)``
with pixels ``[[0, 128], [191, 255]]``. Ties-to-even rounding maps
``0.5`` to 128. The reconstructed ``float64`` HW raster in
``reconstructed.npy`` spans [0, 1] with midpoint ``128 / 255``.
The legacy call emits a warning and writes ``legacy.png``, a visual
``uint8`` RGBA image with decoded shape ``(2, 2, 4)``.

Batch conversion
----------------

.. _io-convert-images:

convert_images
~~~~~~~~~~~~~~

.. py:function:: TINTOlib.utils.image_io.convert_images(source_dir, destination_dir, *, target_format, recursive=False, overwrite=False, metadata=False, stop_on_error=False, max_files=None, manifest=False, **convert_kwargs)

   Convert a directory between PNG and NPY and return a report dictionary.

   .. rubric:: Parameters

   .. container:: api-parameters

      ``source_dir``
         Nonempty string or text path-like. **Required**.

         Existing directory. Discovery selects the opposite extension to
         ``target_format`` and compares extensions case-insensitively.

      ``destination_dir``
         Nonempty string or text path-like. **Required**.

         Output root. Required directories are created after preflight as
         files are written. A distinct recursive destination cannot be
         inside the source.

      ``target_format``
         ``"png"`` or ``"npy"``. **Required**.

         Selects the converter and output extension.

      ``recursive``
         Boolean. **Default** ``False``.

         Traverse subdirectories and preserve their hierarchy when enabled.
         Stems are preserved in either mode.

      ``overwrite``
         Boolean. **Default** ``False``.

         Protects outputs, requested sidecars and the manifest from
         replacement.

      ``metadata``
         Boolean. **Default** ``False``.

         Passes the sidecar option to the selected converter for every
         file.

      ``stop_on_error``
         Boolean. **Default** ``False``.

         When enabled, raises on the first ordinary per-file failure.
         Otherwise records that failure and continues. Destination security
         failures always abort.

      ``max_files``
         Positive non-Boolean integer or ``None``. **Default** ``None``.

         No limit when omitted. Raises before conversion if discovery
         exceeds the limit, without truncating the plan.

      ``manifest``
         Boolean or explicit ``.json`` string or text path-like.
         **Default** ``False``.

         ``True`` writes ``conversion_report.json`` at the output root. An
         explicit path is checked independently and may be outside the
         root. ``None`` is invalid.

      ``**convert_kwargs``
         Converter-specific keyword options. **No extra options**.

         The selected converter uses its own defaults. The allowed names
         are listed below.

   .. rubric:: Returns

   A dictionary with the fields below. The optional JSON manifest
   serializes that same report. If the call aborts, completed conversions
   remain on disk and a report need not be returned.

   .. rubric:: Raises

   ``FileNotFoundError``
      The source directory does not exist or is not a directory.

   ``FileExistsError``
      Output, sidecar or manifest already exists with overwrite disabled.

   ``ValueError``
      The target format is unsupported, the discovery limit is exceeded,
      a recursive destination is nested under a distinct source, or
      preflight finds a collision or destination security violation.

   .. rubric:: Notes

   All options after the two directories are keyword-only. Forward only
   options for the selected converter. Pass ``metadata`` and ``overwrite``
   as batch arguments. The batch derives ``source`` and ``destination`` for
   every file. Discovery skips symlinks and nonmatching files and sorts the
   plan by relative POSIX path. Case-insensitively colliding output routes
   are rejected. Sources are read without deleting them. Destination
   directories are created on demand, so a batch with no matching files and
   no manifest need not create its root.

   .. rubric:: Examples

   See :ref:`the two-file batch example <io-batch-example>` for expected
   files and report counters.

   .. rubric:: See also

   :ref:`io-png-to-npy`, :ref:`io-npy-to-png`.

.. rubric:: Forwarded options

.. list-table::
   :header-rows: 1

   * - Target
     - Forwarded options
     - Parameter details
   * - ``"npy"``
     - ``normalized``, ``dtype``, ``bounds``, ``channels``, ``output_layout``, ``drop_opaque_alpha``
     - :ref:`io-png-to-npy`
   * - ``"png"``
     - ``layout``, ``mode``, ``bounds``, ``out_of_range``, ``cmap``, ``exact``
     - :ref:`io-npy-to-png`

.. rubric:: Report schema

.. list-table::
   :header-rows: 1

   * - Report fields
     - Meaning
   * - ``schema_version``
     - Integer ``1``.
   * - ``source_dir``, ``destination_dir``
     - Resolved directory paths as strings.
   * - ``source_format``, ``target_format``
     - Extension names without the dot.
   * - ``recursive``, ``overwrite``, ``metadata``
     - Effective Boolean options.
   * - ``total_discovered``, ``converted_count``, ``error_count``
     - Planned matching files, successful conversions and recorded failures, respectively.
   * - ``ignored_count``
     - Symlink entries and regular files with another extension in scanned directories. Subdirectories left unvisited in nonrecursive mode are not counted.
   * - ``records``, ``errors``
     - Ordered attempt records, and the subset of records with errors, respectively.

.. list-table::
   :header-rows: 1

   * - Record fields
     - Meaning
   * - ``index``
     - Zero-based position in the sorted plan.
   * - ``relative_source``, ``relative_destination``
     - POSIX paths relative to their respective roots.
   * - ``source``, ``destination``
     - Full path strings for the input and planned output.
   * - ``status``
     - ``"ok"`` or ``"error"``.
   * - ``error_type``, ``error``
     - Exception class name and message on failure. Both are ``None`` on success.

.. _io-batch-example:

Continue from the two PNG files in ``source`` above. Use a new
destination root.

.. code-block:: python

   from TINTOlib.utils.image_io import convert_images

   report = convert_images(
       source, root / "converted", target_format="npy",
       recursive=True, metadata=True, manifest=True, max_files=2,
   )
   assert report["converted_count"] == 2

For the two-file example, the expected report has ``total_discovered=2``,
``converted_count=2``, ``error_count=0`` and ``ignored_count=0``. The
destination contains ``gray.npy``, ``rgba.npy`` and their JSON sidecars
plus ``conversion_report.json``. The grayscale output is HW ``(2, 2)``
and the color output is HWC ``(2, 2, 4)``; both are ``uint8`` decoded
pixels. Setting
``max_files=1`` on these two inputs would raise before either file
was converted.

The destination preflight checks collisions, overwrite policy and symlink
ancestors for output paths, sidecars and manifests. Relative output paths
and the default manifest are confined to the destination root. An explicit
manifest may reside outside that root and is checked independently. In
recursive mode a distinct destination cannot be nested beneath the source
directory. Security failures abort the batch even when
``stop_on_error=False``. These checks address ordinary filesystem use
and do not guarantee isolation from concurrent external filesystem changes.

Explicit saving and loading
---------------------------

.. _io-save-raster:

save_raster
~~~~~~~~~~~

.. py:function:: TINTOlib.utils.image_io.save_raster(raster, destination, *, layout=None, representation="raw", scale=None, dtype=None, metadata=False, overwrite=False)

   Save an explicit raster and return the output path.

   .. rubric:: Parameters

   .. container:: api-parameters

      ``raster``
         Finite nonempty array-like with dtype ``uint8``, ``float32`` or
         ``float64``. **Required**.

         Supplies HW, HWC or CHW values. The supported dtype applies to the
         array obtained from the input.

      ``destination``
         Nonempty string or text path-like. **Required**.

         Existing parent directory and ``.npy`` or ``.png`` suffix. PNG
         requires compatible ``uint8`` pixels.

      ``layout``
         ``"HW"``, ``"HWC"``, ``"CHW"`` or ``None``. **Default** ``None``.

         Infers HW for 2D only. For 3D supply HWC or CHW with 1, 3 or 4
         channels.

      ``representation``
         ``"raw"``, ``"normalized"``, ``"clipped"`` or ``"quantized"``.
         **Default** ``"raw"``.

         Raw saves supplied values unless cast. Controlled representations
         require a fitted scale and scalar HW input.

      ``scale``
         Fitted ``RasterScale`` or ``None``. **Default** ``None``.

         Required for controlled representations and forbidden for raw
         output. See :ref:`scale-transform`.

      ``dtype``
         NumPy dtype specifier or ``None``. **Default** ``None``.

         Raw preserves input dtype unless a compatible dtype is requested.
         F0/F1 resolve to ``float32`` or accept explicit ``float64``; P8
         requires ``uint8``. A raw float cannot cast directly to ``uint8``.

      ``metadata``
         Boolean. **Default** ``False``.

         Writes ``<destination>.json`` with output and source raster
         properties, plus scale and diagnostics for controlled
         representations.

      ``overwrite``
         Boolean. **Default** ``False``.

         Protects existing output and requested sidecar. When enabled,
         eligible regular files can be replaced.

   .. rubric:: Returns

   ``pathlib.Path`` to the PNG or NPY output. NPY retains the requested
   array layout. PNG stores color channels last and a singleton channel as
   L.

   .. rubric:: Raises

   ``ValueError``
      Incompatible dtype, layout, representation, scale or destination
      suffix, including floating-point output requested as PNG.

   ``FileExistsError``
      Destination or requested sidecar already exists with overwrite
      disabled.

   .. rubric:: Notes

   All arguments after ``destination`` are keyword-only. The array is the
   input; the function only writes the destination and requested sidecar.
   Use explicit quantization before saving a floating-point raster as PNG.

   .. rubric:: Examples

   :ref:`io-conversion-example` writes ``gray.png`` as a ``uint8`` HW
   raster of shape ``(2, 2)`` and ``scalar.npy`` as ``float64`` HW with
   values in [0, 1].

   .. rubric:: See also

   :ref:`io-load-image`, :ref:`scale-transform`.

.. _io-load-image:

load_image
~~~~~~~~~~

.. py:function:: TINTOlib.utils.image_io.load_image(path, *, layout=None, output_layout=None, channels=None, divisor=None, dtype=None, drop_opaque_alpha=False, padding=(0, 0), value_range=None)

   Load one raster with explicit layout and optional preprocessing.

   .. rubric:: Parameters

   .. container:: api-parameters

      ``path``
         Nonempty string or text path-like. **Required**.

         Existing regular ``.png`` or ``.npy`` file. Reads without writing
         an output.

      ``layout``
         ``"HW"``, ``"HWC"``, ``"CHW"`` or ``None``. **Default** ``None``.

         PNG fixes HW for L and HWC for color, and an explicit layout must
         match. NPY infers HW for 2D and requires explicit HWC or CHW for
         3D.

      ``output_layout``
         ``"HW"``, ``"HWC"``, ``"CHW"`` or ``None``. **Default** ``None``.

         Preserves the input layout except that expanding HW to three
         channels gives HWC. HW output requires one channel. An explicit
         CHW request can retain a singleton channel.

      ``channels``
         Non-Boolean integer ``1``, ``3``, ``4`` or ``None``. **Default**
         ``None``.

         Keeps channels after any explicit alpha removal. A single channel
         can be repeated to three; otherwise the requested count must
         match.

      ``divisor``
         Finite positive non-Boolean real or ``None``. **Default**
         ``None``.

         No division by default. If supplied, divides in ``float64`` and
         casts afterward.

      ``dtype``
         NumPy dtype specifier or ``None``. **Default** ``None``.

         With division, defaults to ``float32`` and accepts ``float32`` or
         ``float64``. Without division, defaults to the native dtype; a
         compatible explicit cast is allowed, but float-to-``uint8`` needs
         separate quantization.

      ``drop_opaque_alpha``
         Boolean. **Default** ``False``.

         Only removes alpha from ``uint8`` RGBA with every alpha value
         equal to 255. This is checked before casting and division.

      ``padding``
         Two-element tuple/list of nonnegative non-Boolean integers.
         **Default** ``(0, 0)``.

         Adds zero cells at the bottom and right after division or casting.
         It does not resample or crop.

      ``value_range``
         Two-element tuple/list of finite reals or ``None``. **Default**
         ``None``.

         Inclusive ``(lo, hi)`` with ``hi >= lo``. Checks final values
         including padding and raises on violations without clipping.

   .. rubric:: Returns

   A contiguous ``numpy.ndarray`` in the resolved HW, HWC or CHW layout,
   with native dtype by default unless division or casting is requested.

   .. rubric:: Raises

   ``ValueError``
      Unsupported raster format, invalid shape/layout/channel/range
      options, or non-finite arithmetic.

   ``TypeError``
      An explicit divisor is Boolean or not a supported real, or a
      requested channel or padding count is not a supported integer.

   .. rubric:: Notes

   All arguments after ``path`` are keyword-only. The loader writes no
   files. Use a divisor only when justified by the representation. A native
   float NPY does not necessarily use pixel-scale intensities, and pixel
   division belongs in only one stage of the pipeline.

   .. rubric:: Examples

   See :ref:`io-loading-example` for CHW, zero padding and opaque
   RGBA-to-RGB examples.

   .. rubric:: See also

   :ref:`io-load-images`, :ref:`io-save-raster`.

.. _io-load-images:

load_images
~~~~~~~~~~~

.. py:function:: TINTOlib.utils.image_io.load_images(paths, *, max_batch_bytes=2 * 1024 ** 3, **kwargs)

   Load an ordered sequence of rasters as a stacked NumPy batch.

   .. rubric:: Parameters

   .. container:: api-parameters

      ``paths``
         Nonempty ordered iterable of PNG/NPY paths. **Required**.

         Reads each path in supplied order. All resulting rasters must have
         identical shapes and dtypes.

      ``max_batch_bytes``
         Keyword-only positive integer or ``None``. **Default** 2 GiB.

         Largest size in bytes of the stacked batch. ``None`` disables the
         limit.

      ``**kwargs``
         Keyword options to :ref:`io-load-image`. **No extra options**.

         Applies the same options and defaults independently to every
         raster.

   .. rubric:: Returns

   A stacked ``numpy.ndarray`` with a leading N axis (NHW, NHWC or NCHW)
   and the dtype shared by all loaded arrays.

   .. rubric:: Raises

   ``ValueError``
      An empty iterable, incompatible output shapes or dtypes, or a batch
      larger than ``max_batch_bytes``. The message of the last case says how
      many images fit.

   .. rubric:: Notes

   The forwarded names are ``layout``, ``output_layout``, ``channels``,
   ``divisor``, ``dtype``, ``drop_opaque_alpha``, ``padding`` and
   ``value_range``. The loader writes no files and adds no labels or
   implicit preprocessing. The input and expansion limits of
   :ref:`io-load-image`, including 16,777,216 elements, apply to each image,
   not to the batch. The batch size is checked after the first image has been
   loaded and converted, before the others are read, and the batch array is
   then filled in place.

   .. rubric:: Examples

   See :ref:`io-loading-example` for expected NCHW and NHWC arrays.

   .. rubric:: See also

   :ref:`io-load-image`, :ref:`scale-transform`.

.. _io-loading-example:

Loading examples
~~~~~~~~~~~~~~~~

Continue from the grayscale and opaque RGBA PNGs above.

.. code-block:: python

   from TINTOlib.utils.image_io import load_images

   one = load_image(
       gray_png, output_layout="CHW", channels=1, padding=(1, 0),
       divisor=255, value_range=(0.0, 1.0),
   )
   color = load_image(rgba_png, drop_opaque_alpha=True, output_layout="HWC")
   nchw = load_images([gray_png, preview], output_layout="CHW", channels=1)
   nhwc = load_images([rgba_png, rgba_preview], output_layout="HWC", drop_opaque_alpha=True)

The expected single grayscale output is ``float32 (1, 3, 2)`` in
[0, 1], with a zero-filled bottom row. Removing fully opaque alpha gives
``uint8 (2, 2, 3)``. The batches are ``uint8 (2, 1, 2, 2)``
and ``uint8 (2, 2, 2, 3)``, respectively. Stacking the raw
grayscale and RGBA files together would fail because their shapes differ.

Layouts, channels and input checks
----------------------------------

* HW is two-dimensional. HWC and CHW put channels last or first,
  respectively. NPY functions infer HW for two dimensions and require an
  explicit layout for three dimensions, with 1, 3 or 4 channels.
  Decoded PNG layout is HW for L and HWC for RGB/RGBA.
* ``channels=3`` can repeat a single channel. Otherwise the requested
  count must match the available count after any explicit alpha removal.
  ``drop_opaque_alpha=True`` requires RGBA ``uint8`` with alpha 255
  at every cell. Color rasters have no implicit luminance conversion.
* The readers accept 8-bit, single-frame L, RGB and RGBA PNGs. Palette,
  grayscale plus alpha, sub-byte, 16-bit, animated and ``tRNS`` PNGs
  are unsupported. NPY reads disable pickle and validate headers and
  exact payload lengths. NPY header versions 1.0 and 2.0 are supported.
  Supported raster dtypes are ``uint8``,
  ``float32`` and ``float64``. Invalid shapes, unsupported dtypes,
  NaN, Inf and invalid conversion options raise errors.
* Disk reads check file size (256 MiB) and cell count (16,777,216 elements
  including channels) before loading a payload. Array expansion also checks
  the element count of each raster, and ``load_images`` limits the bytes of
  the whole batch. In-memory arrays passed
  directly to :ref:`raster-scaling` are caller-managed and do not have
  these disk or expansion limits.

Blog & Tutorials
----------------

* `Beyond PNG: Native Numerical Image Export with TINTOlib <https://www.manuelcastillo.eu/blog/2026/12/13-tintolib-native-image-export/>`__. Native NPY and dual export in version 1.4.1, when seven encoders supported them. Since version 1.4.2 all twelve do.
* `Understanding Pixel Values, Precision and Data Types in TINTOlib <https://www.manuelcastillo.eu/blog/2026/12/14-tintolib-pixel-values-precision/>`__. Pixel values, precision and data types in version 1.4.1. It describes the earlier batch-dependent IGTD scale, which version 1.4.2 replaces with bounds learned on TRAIN.
