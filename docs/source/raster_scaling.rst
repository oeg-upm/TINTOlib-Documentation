.. _raster-scaling:

Explicit scalar raster scaling
==============================

``RasterScale`` in ``TINTOlib.utils.image_io`` represents frozen
global scalar bounds. Use it after encoding when a workflow requires an
explicit shared intensity scale across splits. It acts on arrays that are
already encoded. To fix the scale of the PNG files that a mapping encoder
draws, use :ref:`png-clipping`. IGTD learns its own intensity bounds on
TRAIN, as described in :ref:`igtd-intensity-scale`.

.. _scale-operations:

RasterScale operations
----------------------

Build the scale, fit it on TRAIN or supply known bounds, then reuse it
for each holdout. You can export and restore its state, or apply the
inverse where the representation retains enough information. Bounds
stay fixed during transformations. The instance is mutable, so an
explicit fit can replace them.

.. list-table::
   :header-rows: 1
   :widths: 25 19 15 41
   :class: io-guide

   * - Step
     - Operation
     - Kind
     - Input and result
   * - **Create.** Start without bounds
     - :ref:`scale-constructor`
     - Constructor
     - No input. New instance that needs one of the three following steps.
   * - **Fit.** TRAIN arrays in memory
     - :ref:`scale-fit`
     - Instance method
     - One raster or a batch. The same instance, with the minimum and maximum of all the cells.
   * - **Fit.** TRAIN files
     - :ref:`scale-fit-files`
     - Instance method
     - NPY paths, read one by one. The same bounds as with the arrays, without loading them together.
   * - **Fit.** Bounds you already know
     - :ref:`scale-from-bounds`
     - Class method
     - A pair ``(a, b)``. New instance ready to use, without data.
   * - **Inspect.** Read the bounds
     - :ref:`scale-bounds`
     - Read-only property
     - Pair of Python floats. It raises ``RuntimeError`` before the fit.
   * - **Apply.** Scale any split
     - :ref:`scale-transform`
     - Instance method
     - An array of the same shape. ``"raw"`` keeps the values. ``"normalized"`` takes the bounds to 0 and 1 without a limit. ``"clipped"`` also limits the result to that range. ``"quantized"`` gives ``uint8`` levels for a PNG. ``return_diagnostics=True`` counts the values out of bounds.
   * - **Return.** Go back to the original scale
     - :ref:`scale-inverse-transform`
     - Instance method
     - Scaled values and their representation. An approximate array. It does not recover clipped values or undo the rounding.
   * - **Save.** Store the bounds
     - :ref:`scale-to-dict`
     - Instance method
     - Dictionary that can be written as JSON.
   * - **Save.** Restore the bounds
     - :ref:`scale-from-dict`
     - Class method
     - That dictionary. New instance with the same bounds.

.. important::

   Fit on TRAIN only. For validation and later data, call ``transform`` with the same instance and do not fit again. This scale is independent of ``png_clip`` and of the bounds that IGTD learns.

:ref:`scale-worked-example` follows these steps with numbers.

Fit on TRAIN
------------

:py:meth:`~TINTOlib.utils.image_io.RasterScale.fit`,
:py:meth:`~TINTOlib.utils.image_io.RasterScale.fit_files` and
:py:meth:`~TINTOlib.utils.image_io.RasterScale.from_bounds` define the bounds.

Pass only caller-selected TRAIN rasters to ``fit`` or ``fit_files``.
``fit`` takes a scalar HW raster or an explicit NHW batch and learns the
minimum and maximum over all cells. ``fit_files`` streams scalar HW NPY
files to compute the same global extrema. Both return the fitted instance.
The caller controls the split. Reuse the fitted scale for validation and
test data. ``transform`` never refits.

``RasterScale.from_bounds((a, b))`` creates a scale from explicit
bounds. The bounds and their positive span must be finite. Empty or
constant training rasters cannot supply a valid span. The ``bounds``
property exposes the fitted pair.

.. _scale-constructor:

Constructor
~~~~~~~~~~~

.. py:class:: TINTOlib.utils.image_io.RasterScale()

   Create an unfitted scale for global scalar raster bounds.

   .. rubric:: Parameters

   No parameters.

   .. rubric:: Returns

   A new unfitted ``RasterScale`` instance.

   .. rubric:: Notes

   No numerical bounds are assigned until fitting or constructing from explicit bounds or serialized state.

   .. rubric:: Examples

   See :ref:`scale-worked-example`.

   .. rubric:: See also

   :ref:`scale-operations`, :ref:`scale-transform`.

.. rubric:: State summary

.. list-table::
   :header-rows: 1

   * - Result
     - Initial state
   * - ``RasterScale`` instance
     - Unfitted, with no numerical bounds. Use :ref:`scale-fit`, :ref:`scale-fit-files`, :ref:`scale-from-bounds` or :ref:`scale-from-dict` before an operation that needs fitted bounds.

.. _scale-bounds:

Read-only bounds
~~~~~~~~~~~~~~~~

.. py:property:: TINTOlib.utils.image_io.RasterScale.bounds

   Read the fitted scalar bounds without changing state.

   .. rubric:: Parameters

   No parameters.

   .. rubric:: Returns

   A tuple ``(a, b)`` of finite Python floats with a finite positive span.

   .. rubric:: Raises

   ``RuntimeError``
      Bounds are unset.

   .. rubric:: Notes

   This is a read-only property. It has no numerical default and no setter.

   .. rubric:: Examples

   See :ref:`scale-worked-example`.

   .. rubric:: See also

   :ref:`scale-operations`, :ref:`scale-transform`.

.. rubric:: State summary

.. list-table::
   :header-rows: 1

   * - Result
     - Precondition and error
   * - Tuple ``(a, b)`` of finite Python floats with finite positive span.
     - Requires fitted or explicitly supplied bounds. Raises ``RuntimeError`` if there are none. It has no numerical default and no setter.

.. _scale-fit:

Fit from arrays
~~~~~~~~~~~~~~~

.. py:method:: TINTOlib.utils.image_io.RasterScale.fit(rasters, *, layout="HW")

   Learn global scalar bounds from caller-selected TRAIN arrays.

   .. rubric:: Parameters

   .. container:: api-parameters

      ``rasters``
         Nonempty finite array-like of ``uint8``, ``float32`` or
         ``float64``. **Required**.

         Supply one scalar HW raster or an NHW collection, exclusively from
         TRAIN. The caller manages the in-memory array size.

      ``layout``
         ``"HW"`` or ``"NHW"``. **Default** ``"HW"``.

         Keyword-only. HW requires 2D and NHW requires 3D with a leading
         observation axis. The fit has one global pair of bounds, not a
         separate scale per channel or observation.

   .. rubric:: Returns

   The same fitted ``RasterScale`` instance.

   .. rubric:: Raises

   ``ValueError``
      Empty, unsupported or non-finite raster, layout or span. A constant
      TRAIN raster cannot define a positive span.

   .. rubric:: Notes

   The fit clears the previous bounds before learning new ones. A failed
   refit leaves it unfitted. All supplied cells, including padding,
   contribute to the extrema.

   .. rubric:: Examples

   See :ref:`scale-worked-example`.

   .. rubric:: See also

   :ref:`scale-operations`, :ref:`scale-transform`.

.. _scale-fit-files:

Fit from NPY files
~~~~~~~~~~~~~~~~~~

.. py:method:: TINTOlib.utils.image_io.RasterScale.fit_files(train_paths)

   Learn global scalar bounds from a stream of TRAIN files.

   .. rubric:: Parameters

   .. container:: api-parameters

      ``train_paths``
         Nonempty iterable of scalar HW NPY paths. **Required**.

         Supply caller-selected TRAIN files, as strings or text path-like
         objects. This interface takes file paths, not a directory
         shortcut. It reads one file at a time; the files can have
         different HW shapes.

   .. rubric:: Returns

   The same fitted ``RasterScale`` instance.

   .. rubric:: Raises

   ``ValueError``
      Empty path iterable, invalid NPY raster or invalid global span.

   .. rubric:: Notes

   Like :ref:`scale-fit`, this operation clears prior bounds first and
   computes extrema across all supplied cells. The individual file limits
   in :ref:`image-conversion` apply.

   .. rubric:: Examples

   See :ref:`scale-worked-example`.

   .. rubric:: See also

   :ref:`scale-operations`, :ref:`scale-transform`.

.. _scale-from-bounds:

Construct from explicit bounds
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

.. py:method:: TINTOlib.utils.image_io.RasterScale.from_bounds(bounds)
   :classmethod:

   Construct a fitted scale with explicit scalar bounds.

   .. rubric:: Parameters

   .. container:: api-parameters

      ``bounds``
         Two-element tuple/list ``(a, b)`` of finite non-Boolean reals.
         **Required**.

         Requires ``b > a`` and a finite positive ``b - a``. Stored as a
         pair of Python floats.

   .. rubric:: Returns

   A new fitted ``RasterScale`` instance.

   .. rubric:: Raises

   ``ValueError``
      The pair is malformed, a value is non-finite or the span is not
      positive and finite.

   ``TypeError``
      A bound is Boolean or not a supported real value.

   .. rubric:: Notes

   This method does not inspect any raster or fit on holdouts.

   .. rubric:: Examples

   See :ref:`scale-worked-example`.

   .. rubric:: See also

   :ref:`scale-operations`, :ref:`scale-transform`.

Representations
---------------

:py:meth:`~TINTOlib.utils.image_io.RasterScale.transform` computes the selected representation.

For each finite scalar cell :math:`z`, define
:math:`u = (z - a) / (b - a)` and
:math:`v = \min(1, \max(0, u))`. The affine computation uses
``float64`` before casting the result. Both HW and NHW preserve their
input shape.

.. list-table::
   :header-rows: 1

   * - Representation
     - Cell value
     - Output dtype
   * - ``raw``
     - :math:`z`
     - Input dtype by default, optionally ``float32`` or ``float64``
   * - ``normalized`` (F0)
     - :math:`u`, possibly outside [0, 1]
     - ``float32`` by default or ``float64``
   * - ``clipped`` (F1)
     - :math:`v`
     - ``float32`` by default or ``float64``
   * - ``quantized`` (P8)
     - ``np.rint(255 * v)``, nearest integer with ties to even
     - ``uint8``

.. _scale-transform:

Transform with fixed bounds
~~~~~~~~~~~~~~~~~~~~~~~~~~~

.. py:method:: TINTOlib.utils.image_io.RasterScale.transform(rasters, *, layout="HW", representation="normalized", dtype=None, return_diagnostics=False)

   Apply the selected representation without refitting bounds.

   .. rubric:: Parameters

   .. container:: api-parameters

      ``rasters``
         Nonempty finite array-like of ``uint8``, ``float32`` or
         ``float64``. **Required**.

         Supplies scalar cells. There is no implicit support mask or
         per-channel scaling.

      ``layout``
         ``"HW"`` or ``"NHW"``. **Default** ``"HW"``.

         HW expects 2D and NHW expects 3D. Output preserves the input
         shape.

      ``representation``
         ``"raw"``, ``"normalized"``, ``"clipped"`` or ``"quantized"``.
         **Default** ``"normalized"``.

         F0 is normalized without clipping. F1 clips to [0, 1]; P8 clips
         and quantizes with nearest ties-to-even rounding. F0, F1 and P8
         need fitted bounds.

      ``dtype``
         NumPy dtype specifier or ``None``. **Default** ``None``.

         Raw preserves the input dtype or applies a compatible explicit
         cast. It rejects float-to-``uint8`` casts. F0/F1 resolve to
         ``float32`` and allow ``float64``. P8 requires ``uint8``.

      ``return_diagnostics``
         Boolean. **Default** ``False``.

         When enabled, returns the array and the diagnostics below. Even
         raw requires fitted bounds with diagnostics.

   .. rubric:: Returns

   A ``numpy.ndarray`` or ``(array, diagnostics)``, preserving the input
   shape. The representation determines the output dtype. See the table
   below for diagnostics.

   .. rubric:: Raises

   ``RuntimeError``
      Bounds are unset for a controlled representation or raw with
      diagnostics.

   ``ValueError``
      Unsupported representation, invalid raster or dtype, or non-finite
      intermediate or cast results.

   .. rubric:: Notes

   All arguments after ``rasters`` are keyword-only. The operation writes
   no files. Bare raw can run before fitting. Diagnostics use unclipped
   values, so exceedance is reported even without clipping.

   .. rubric:: Examples

   See :ref:`scale-worked-example`.

   .. rubric:: See also

   :ref:`scale-operations`, :ref:`scale-inverse-transform`.

.. rubric:: Diagnostics

.. list-table::
   :header-rows: 1

   * - Diagnostic field
     - Counter or value
   * - ``cells``
     - Number of input scalar cells, including any padding.
   * - ``below_zero``, ``above_one``
     - Number of cells with unclipped :math:`u < 0` or :math:`u > 1`, respectively.
   * - ``exact_zero``, ``exact_one``
     - Number with unclipped :math:`u = 0` or :math:`u = 1`, respectively.
   * - ``clipped_count``
     - Sum of the below-zero and above-one counts.
   * - ``clipped_fraction``
     - Fraction of cells outside [0, 1] before clipping. It measures exceedance even for raw and F0.
   * - ``scope``
     - ``"all native raster cells; no support mask inferred"``.

State and inverse
-----------------

``to_dict()`` exports JSON-compatible state with ``schema_version``,
``kind="scalar_minmax"`` and ``bounds``.
``RasterScale.from_dict(state)`` validates and restores that state.

:py:meth:`~TINTOlib.utils.image_io.RasterScale.inverse_transform` reverses the affine step where information permits.

The inverse computes :math:`a + w(b-a)`, where :math:`w` is the
input for normalized or clipped float rasters and the input divided by 255
for quantized ``uint8`` rasters. Output defaults to ``float64`` and
can be requested as ``float32``. The inverse supports F0, F1 and P8.
Clipping loses out-of-range magnitudes and quantization introduces in-range
error of at most :math:`(b-a)/510` plus floating-point error. The inverse
operates on raster intensities. It cannot undo colormaps or recover tabular
variables.

.. _scale-inverse-transform:

Inverse transform
~~~~~~~~~~~~~~~~~

.. py:method:: TINTOlib.utils.image_io.RasterScale.inverse_transform(values, *, layout="HW", representation="normalized", dtype=np.float64)

   Reconstruct approximate original-scale scalar raster values.

   .. rubric:: Parameters

   .. container:: api-parameters

      ``values``
         Nonempty finite array-like. **Required**.

         F0/F1 require ``float32`` or ``float64``; P8 requires ``uint8``.
         The array must match the specified scalar layout.

      ``layout``
         ``"HW"`` or ``"NHW"``. **Default** ``"HW"``.

         HW expects 2D and NHW expects 3D. Output preserves the input
         shape.

      ``representation``
         ``"normalized"``, ``"clipped"`` or ``"quantized"``. **Default**
         ``"normalized"``.

         Identifies the input scale. Raw is unsupported. Float input is not
         clamped or checked for membership in [0, 1].

      ``dtype``
         ``float32`` or ``float64`` NumPy dtype specifier, or ``None``.
         **Default** ``np.float64``.

         Explicit ``None`` also resolves to ``float64``. Arithmetic uses
         ``float64`` before casting.

   .. rubric:: Returns

   A ``numpy.ndarray`` in the requested floating-point dtype and the input
   shape.

   .. rubric:: Raises

   ``RuntimeError``
      No fitted bounds.

   ``ValueError``
      Unsupported representation, incompatible shape or dtype, or
      non-finite arithmetic or result.

   .. rubric:: Notes

   All arguments after ``values`` are keyword-only. The inverse writes no
   files. It cannot restore information lost to clipping or quantization,
   or recover tabular variables.

   .. rubric:: Examples

   See :ref:`scale-worked-example`.

   .. rubric:: See also

   :ref:`scale-operations`, :ref:`scale-transform`.

.. _scale-to-dict:

Export scale state
~~~~~~~~~~~~~~~~~~

.. py:method:: TINTOlib.utils.image_io.RasterScale.to_dict()

   Export the fitted state as a JSON-compatible dictionary.

   .. rubric:: Parameters

   No parameters.

   .. rubric:: Returns

   A JSON-compatible dictionary. See the schema summary below.

   .. rubric:: Raises

   ``RuntimeError``
      Bounds are unset.

   .. rubric:: Notes

   The dict is returned in memory. The caller chooses whether and where to serialize it.

   .. rubric:: Examples

   See :ref:`scale-worked-example`.

   .. rubric:: See also

   :ref:`scale-operations`, :ref:`scale-transform`.

.. rubric:: State summary

.. list-table::
   :header-rows: 1

   * - Result
     - Precondition and side effects
   * - A JSON-compatible dictionary with exactly ``schema_version=1``, ``kind="scalar_minmax"`` and ``bounds=[a, b]``.
     - Requires fitted bounds; otherwise raises ``RuntimeError``. It writes no files. The caller decides whether and where to serialize the dictionary.

.. _scale-from-dict:

Restore scale state
~~~~~~~~~~~~~~~~~~~

.. py:method:: TINTOlib.utils.image_io.RasterScale.from_dict(state)
   :classmethod:

   Construct a fitted scale from validated serialized state.

   .. rubric:: Parameters

   .. container:: api-parameters

      ``state``
         Dictionary with exactly ``schema_version``, ``kind`` and
         ``bounds``. **Required**.

         The schema version must be the Python integer ``1``, the kind must
         be ``"scalar_minmax"`` and the bounds must satisfy
         :ref:`scale-from-bounds`. Missing or extra keys and malformed or
         unsupported states are rejected.

   .. rubric:: Returns

   A new fitted ``RasterScale`` instance.

   .. rubric:: Raises

   ``ValueError``
      Unsupported or malformed state, including missing or extra keys,
      wrong schema version or kind, or invalid bounds.

   ``TypeError``
      A bound is Boolean or not a supported real value.

   .. rubric:: Notes

   The method performs no file I/O. For bounds ``(0.0, 1.0)``, the state
   has the form shown below. The worked example restores it with
   ``RasterScale.from_dict(scale.to_dict())``.

   .. rubric:: Examples

   See :ref:`scale-worked-example`.

   .. rubric:: See also

   :ref:`scale-operations`, :ref:`scale-transform`.

.. code-block:: json

   {"schema_version": 1, "kind": "scalar_minmax", "bounds": [0.0, 1.0]}

.. _scale-worked-example:

Worked example
~~~~~~~~~~~~~~

.. code-block:: python

   from pathlib import Path
   from tempfile import mkdtemp

   import numpy as np
   from TINTOlib.utils.image_io import RasterScale, save_raster

   root = Path(mkdtemp(prefix="raster-scale-"))
   train = np.array([[0.0, 0.25], [0.75, 1.0]], dtype=np.float64)
   validation = np.array([[-0.25, 0.5], [1.0, 1.25]], dtype=np.float64)
   scale = RasterScale().fit(train)
   train_path = save_raster(train, root / "train.npy")
   streamed = RasterScale().fit_files([train_path])
   declared = RasterScale.from_bounds((0.0, 1.0))
   frozen = RasterScale.from_dict(scale.to_dict())
   assert streamed.bounds == declared.bounds == frozen.bounds == (0.0, 1.0)

   raw = frozen.transform(validation, representation="raw")
   f0 = frozen.transform(validation, representation="normalized")
   f1 = frozen.transform(validation, representation="clipped", dtype=np.float64)
   p8, diagnostics = frozen.transform(
       validation, representation="quantized", return_diagnostics=True,
   )
   restored = frozen.inverse_transform(p8, representation="quantized")
   save_raster(p8, root / "validation_pixels.png")

The analytically expected values for the example are listed below.

.. list-table::
   :header-rows: 1

   * - Representation
     - Expected HW values
     - dtype
   * - Raw
     - ``[[-0.25, 0.5], [1.0, 1.25]]``
     - ``float64``
   * - F0
     - ``[[-0.25, 0.5], [1.0, 1.25]]``
     - ``float32``
   * - F1
     - ``[[0.0, 0.5], [1.0, 1.0]]``
     - ``float64`` (explicit)
   * - P8
     - ``[[0, 128], [255, 255]]``
     - ``uint8``

All arrays here have HW shape ``(2, 2)``. Raw retains
``float64``; F0 preserves the out-of-range values as ``float32``.
F1 clips them as ``float64``. P8 is ``uint8``, with the midpoint
rounded to 128 because ``np.rint(127.5)`` rounds to the even integer.
The diagnostics count one cell below zero and one above one, for a
clipped fraction of ``0.5``. The inverse returns a ``float64``
array with midpoint ``128 / 255`` and cannot restore values lost
through saturation. Controlled quantization uses the same fixed bounds
across splits. :ref:`image-conversion` also describes legacy colormapping,
which scales for display per image.

Load F0 and F1 without a divisor. For P8, use ``divisor=255`` only if
the model expects unit-range floating-point pixels and the downstream
pipeline applies no further division. See :ref:`model-integration`.

Blog & Tutorials
----------------

* `Understanding Pixel Values, Precision and Data Types in TINTOlib <https://www.manuelcastillo.eu/blog/2026/12/14-tintolib-pixel-values-precision/>`__. Pixel values, precision and data types in version 1.4.1. It describes the earlier batch-dependent IGTD scale, which version 1.4.2 replaces with bounds learned on TRAIN.
