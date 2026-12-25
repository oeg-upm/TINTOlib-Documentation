.. _native-image-export:

Native synthetic image export
=============================

Since version 1.4.2 all twelve encoders export PNG, NPY or both through the
``format`` parameter. PNG is the default. A native NPY file stores the raster
that the encoder computed. An NPY file decoded from a PNG with
:ref:`image-conversion` stores the pixels of that PNG, which can differ in
values, data type and channels.

.. figure:: /_static/diagrams/export-formats.svg
   :alt: One tabular row passes through a fitted encoder and is rasterized once. The PNG branch writes rendered pixels, the NPY branch writes the encoder values, and image_exports.csv pairs both files.
   :class: tinto-flow

   Conceptual view of ``format="both"``. Each row is rasterized once and
   written in two representations. The manifest pairs the two files.

.. list-table::
   :header-rows: 1
   :widths: 23 25 27 10 15

   * - Encoder
     - Default PNG rendering
     - Native NPY dtype and layout
     - ``both``
     - Feature positions CSV
   * - :doc:`TINTO <tinto>`
     - Matplotlib ``binary``
     - ``float64``, HW
     - Yes
     - Yes
   * - :doc:`IGTD <igtd>`
     - Matplotlib ``gray``
     - ``float64``, HW
     - Yes
     - Yes
   * - :doc:`REFINED <refined>`
     - Matplotlib ``viridis``
     - ``float64``, HW
     - Yes
     - Yes
   * - :doc:`DeepInsight <deepInsight>`
     - Matplotlib ``gray``
     - ``float64``, HW
     - Yes
     - Yes
   * - :doc:`Fotomics <fotomics>`
     - Matplotlib ``gray``
     - ``float64``, HW
     - Yes
     - Yes
   * - :doc:`BIE / cBIE <bie>`
     - Matplotlib ``gray`` with fixed limits 0 and 1
     - ``uint8``, HW, levels 0 and 255
     - Yes
     - No
   * - :doc:`Clusters <clusters>`
     - Pillow L or RGB
     - ``uint8`` or ``float64``, HW or HWC
     - Yes
     - No
   * - :doc:`BarGraph <bargraph>`
     - Pillow L
     - ``uint8``, HW, levels 0 and 255
     - Yes
     - No
   * - :doc:`DistanceMatrix <distancematrix>`
     - Pillow L
     - ``float64``, HW, values from 0 to 1
     - Yes
     - No
   * - :doc:`Combination <combination>`
     - Pillow RGB
     - ``float64``, HWC with three channels, values from 0 to 1
     - Yes
     - No
   * - :doc:`FeatureWrap <featureWrap>`
     - Matplotlib ``gray``
     - ``uint8``, HW
     - Yes
     - No
   * - :doc:`SuperTML <supertml>`
     - Pillow RGB
     - ``uint8``, HWC with three channels
     - Yes
     - No

In the last five encoders ``format`` is keyword-only and was added in version
1.4.2. DistanceMatrix and Combination divide by the range of each observation.
If all its features are equal the result is not finite, so ``"npy"`` and
``"both"`` raise ``ValueError``. The PNG-only path keeps its earlier behavior
for those rows.

.. _native-export-parameters:

Native export parameters
------------------------

Use the linked encoder pages for constructor signatures and complete
parameter tables. ``data`` and ``folder`` are lifecycle arguments;
the remaining settings belong to constructors that expose them.

.. list-table::
   :header-rows: 1
   :widths: 15 30 16 39

   * - Parameter
     - Where exposed
     - Default or required
     - Effect and constraints
   * - ``format``
     - All twelve encoders.
     - ``"png"``
     - Accepts ``"png"``, ``"npy"`` and ``"both"``. Pass it by keyword.
   * - ``zoom``
     - The five mapping encoders above, BIE, :doc:`BarGraph <bargraph>`, :doc:`DistanceMatrix <distancematrix>`, :doc:`Combination <combination>` and :doc:`FeatureWrap <featureWrap>`.
     - ``1``
     - Spatial enlargement. Most encoders repeat spatial cells, and BarGraph resizes with nearest-neighbor resampling. Clusters and SuperTML do not expose ``zoom``.
   * - ``cmap``
     - TINTO, IGTD, REFINED, DeepInsight and Fotomics.
     - See rendering defaults above.
     - Matplotlib colormap for PNG output only. It does not change native NPY values. The linked method tables give the defaults and supported settings.
   * - ``png_clip``
     - TINTO, IGTD, REFINED, DeepInsight and Fotomics (keyword-only).
     - ``None``, and a fixed 0 to 255 scale in IGTD
     - Fixed scale for the PNG only. See :ref:`png-clipping`.
   * - ``clip_bars``
     - :doc:`BarGraph <bargraph>` and :doc:`Combination <combination>` (keyword-only).
     - ``False``
     - ``True`` limits bar heights to the drawing area before rasterization, so it affects PNG and NPY. In Combination it acts on the green channel.
   * - ``npy_dtype``
     - :doc:`Clusters <clusters>` (keyword-only).
     - ``"uint8"``
     - The default stores quantized raster values. Use ``"float64"`` with ``format="npy"`` or ``"both"`` for values before quantization.
   * - ``data``
     - Shared ``fit``, ``transform`` and ``fit_transform``.
     - Required
     - Numeric pandas DataFrame or CSV path string. Supply the numeric target as the final column for classification/regression, and only features for unsupervised input.
   * - ``folder``
     - Shared ``transform`` and ``fit_transform``.
     - Required
     - Output directory path. Choose a separate directory for each split. Dual export requires a new or empty regular directory.

Native raster values and layouts
--------------------------------

HW denotes height and width. HWC adds a trailing channel axis. The five
``MappingMethod`` encoders export a two-dimensional scalar raster as
``float64`` NPY. Their PNG writer applies the selected ``cmap`` to render
RGBA pixels. Even a grayscale colormap produces RGBA. The colormap affects PNG
rendering only. TINTO, REFINED, DeepInsight and Fotomics scale each PNG to its
own minimum and maximum unless ``png_clip`` fixes the scale. IGTD uses a
fixed scale from 0 to 255 by default.
These encoders and BIE apply ``zoom`` once by repeating both spatial axes.
BIE's 32- or 64-bit IEEE-754 precision controls the raster width before zoom.
Its NPY storage uses one ``uint8`` per cell.

Clusters stores the exact quantized PNG raster in its default
``npy_dtype="uint8"`` export. Monochrome algorithms produce HW arrays
and ``mixMethod`` produces HWC arrays with three channels. Set
``npy_dtype="float64"`` with ``format="npy"`` or ``format="both"``
to save the values before clipping and rounding to ``uint8``. These
values reflect the fitted ``StandardScaler``, the chosen latent
transformation, and the per-channel intensity scaling fitted on TRAIN. They
include the raster's zero padding and any unused zero-filled RGB channels.
Holdout cells can fall outside [0, 255] before quantization. The PNG branch
continues to use the quantized raster. The float array represents encoded
raster values and provides no inverse to the original tabular observations.

For example, the following Clusters encoder writes both a grayscale PNG
and the pre-quantization scalar NPY for each row in the classification
table created in step 2 of :doc:`quickstart`.

.. code-block:: python

   from TINTOlib.clusters import Clusters

   encoder = Clusters(
       problem="classification", n_clusters=2, format="both",
       npy_dtype="float64", random_seed=1,
   )
   encoder.fit_transform(train, "encoded/clusters_train")

.. _png-clipping:

Fixed PNG scale with png_clip
-----------------------------

With Matplotlib's per-image scaling, the same raster value can have a different
color in two PNG files. ``png_clip`` draws every PNG on one scale and saturates
the values outside it. The NPY raster is never clipped.

.. seealso::

   Tutorial: `Comparable PNG Images in TINTOlib: Fixed Scales with png_clip and clip_bars <https://www.manuelcastillo.eu/blog/2027/02/19-tintolib-png-fixed-scale/>`__.

.. list-table::
   :header-rows: 1

   * - Value
     - Effect on the PNG
     - Condition
   * - ``None``
     - Scales each image to its own minimum and maximum.
     - Default in TINTO, REFINED, DeepInsight and Fotomics.
   * - ``"auto"``
     - Uses the nominal bounds of the method.
     - Requires ``MinMaxScaler`` (its ``feature_range``) or ``LogScaler`` (0 to 1) as the transformer. IGTD always uses 0 to 255.
   * - ``(lo, hi)``
     - Uses the bounds you supply.
     - A tuple of two finite real numbers with ``lo < hi``.

If you omit ``png_clip`` in IGTD, it is ``"auto"`` with PNG or dual export and
``None`` with NPY. An active ``png_clip`` with ``format="npy"`` raises
``ValueError``. This also happens if you build an encoder for PNG and later
assign ``encoder.format = "npy"``, because the active value is kept. Build the
encoder with ``format="npy"`` or set ``encoder.png_clip = None`` first. A list
raises ``TypeError``, and subclasses of the two transformers need explicit
bounds.

``None`` and ``"auto"`` gave similar accuracy in our tests. Use ``"auto"`` when
absolute intensity matters or isolated outliers are expected. Consider ``None``
when all features may drift together.

The following example draws all PNG files of TRAIN and validation on the 0 to 1
scale of the fitted ``MinMaxScaler``.

.. code-block:: python

   from pathlib import Path
   from tempfile import mkdtemp

   import numpy as np
   import pandas as pd
   from TINTOlib.tinto import TINTO

   train = pd.DataFrame({
       "a": [0.0, 2.0, 5.0, 10.0], "b": [1.0, 4.0, 2.0, 3.0],
       "c": [9.0, 6.0, 3.0, 0.0],
   })
   validation = pd.DataFrame({"a": [12.0], "b": [2.0], "c": [3.0]})
   root = Path(mkdtemp(prefix="png-clip-")).resolve()

   encoder = TINTO(
       problem="unsupervised", image_size=(4, 4), relocate="lsa",
       format="both", png_clip="auto", random_seed=42,
   )
   encoder.fit(train)
   encoder.transform(validation, str(root / "validation"))

   raster = np.load(root / "validation" / "npy" / "images" / "000000.npy")
   position = encoder.get_feature_coordinates("a").iloc[0]
   print(raster.dtype, raster.shape)
   print(round(float(raster[position["row"], position["column"]]), 6))

Expected output:

.. code-block:: text

   float64 (4, 4)
   1.2

The validation value 12 lies above the TRAIN maximum of 10, so the scaler gives
1.2. The NPY keeps 1.2 and the PNG draws that pixel with the color of 1.0.

:ref:`raster-scaling` is a separate tool. It transforms arrays after export,
whereas ``png_clip`` only changes how the encoder draws PNG files.

.. _export-output-paths:

Output paths and CSV files
--------------------------

Single-format exports preserve the historical relative paths. For example,
the first sample in class ``0`` goes under ``00/000000.png`` or
``00/000000.npy``. In dual mode, both representations are rendered from
one per-sample rasterization. ``fit_transform`` fits once and then
exports. ``transform`` uses the existing fitted state.

.. code-block:: text

   output/
       png/00/000000.png
       npy/00/000000.npy
       classification.csv
       image_exports.csv
       features_positions.csv   # MappingMethod subclasses only

With regression or unsupervised input, paths use ``images/`` in place
of the class directory (for example ``png/images/000000.png``).
The root problem CSV is ``classification.csv``, ``regression.csv``,
or ``unsupervised.csv``, with columns ``images``, ``values``,
and the original input feature columns. ``values`` holds the target. For unsupervised output, it is generally empty;
TINTO and Clusters write a zero placeholder. Classification uses integer class
folder names derived from the numeric target, padded to at least two digits.
In dual mode, ``images`` points to the relative PNG path and
``image_exports.csv`` supplies the zero-based ``sample_index``,
``png`` and ``npy`` relative routes. Use that manifest to read both
representations. Only the five mapping encoders write
``features_positions.csv`` during export. Its coordinates refer to the
encoder grid before zoom. The mapping CSV columns are ``feature``,
``row`` and ``column``.

Examples by encoder family
--------------------------

The :doc:`quickstart` shows native dual export for TINTO, including
the feature-position CSV. The :ref:`BIE basic usage <bie-basic-usage>`
shows dual export for a ``uint8`` HW raster without that CSV. The
Clusters example above writes a scalar float64 NPY beside its quantized
PNG. For an RGB raster and channel order, see :doc:`clusters_mixmethod`.

Example rows for the first class-zero sample in a dual export:

.. code-block:: text

   classification.csv: images,values,<original feature columns>
   example route and label: png/00/000000.png,0

   image_exports.csv:
   sample_index,png,npy
   0,png/00/000000.png,npy/00/000000.npy

The classification example shows only the route and label of the row;
the feature columns follow them.

.. _export-read-both-formats:

Read one observation in both formats
------------------------------------

This example exports two rows with DistanceMatrix and reads the first pair back
through the manifest.

.. code-block:: python

   from pathlib import Path
   from tempfile import mkdtemp

   import numpy as np
   import pandas as pd
   from PIL import Image
   from TINTOlib.distanceMatrix import DistanceMatrix

   train = pd.DataFrame({
       "a": [0.0, 10.0], "b": [10.0, 0.0], "c": [0.0, 10.0], "class_id": [0, 1],
   })
   validation = pd.DataFrame({
       "a": [0.0, 10.0], "b": [5.0, 5.0], "c": [10.0, 0.0], "class_id": [0, 1],
   })
   root = Path(mkdtemp(prefix="dual-export-")).resolve()

   encoder = DistanceMatrix(format="both")
   encoder.fit(train)
   encoder.transform(validation, str(root / "validation"))

   manifest = pd.read_csv(root / "validation" / "image_exports.csv")
   first = manifest.iloc[0]
   native = np.load(root / "validation" / first["npy"])
   with Image.open(root / "validation" / first["png"]) as png:
       pixels = np.asarray(png)
   print(native.dtype, native.shape, native[0].tolist())
   print(pixels.dtype, pixels.shape, pixels[0].tolist())

Expected output:

.. code-block:: text

   float64 (3, 3) [0.5, 0.25, 0.0]
   uint8 (3, 3) [127, 63, 0]

The first row holds the differences between ``a`` and each feature, scaled
from 0 to 1 for this observation. The NPY keeps the exact fractions. The PNG
multiplies them by 255 and drops the decimals.

.. _dual-export-destination:

Destination and rollback
------------------------

Use a separate new directory for each split and export run. Dual export checks
the destination before fitting or writing:

* The directory must be new or empty. A nonempty directory raises
  ``FileExistsError``, and a path that is not a directory raises
  ``ValueError``.
* The path must not contain ``..`` or symbolic links, including its parent
  directories. Both raise ``ValueError``. The macOS system links ``/tmp``,
  ``/var`` and ``/etc`` are accepted as parent directories.
* Hard links are used to publish each pair without overwriting, but they are
  not required. On a file system without them, for example exFAT, each file is
  created exclusively and written directly under its final name. Another process
  can see it half written, and it can be left incomplete if the process dies. An
  existing file is never replaced.
* The files get your usual permissions (the umask default), as ``format="png"``
  does. Use ``umask 077`` for owner-only files.

``Path(folder).resolve()`` returns a path without links or ``..``, as in the
examples of this manual.

Before publishing the problem CSV and the manifest, the encoder checks sample
counts, route uniqueness, and matching stems and subfolders. If export fails, it
removes the files and directories it created, including the missing parent
folders if they are still empty. If something cannot be removed, it raises
``RuntimeError`` with the affected paths, and a file whose identity changed
during the export is left in place. On a file system without hard links, this
cleanup checks the identity of each file before deleting it, but it does not
protect against another process that modifies the folder at the same time.

In all twelve encoders, an export with ``format="npy"`` checks the path before
``fit`` and before creating directories. An output folder, subfolder or file
reached through a symbolic link raises ``ValueError``, and the macOS links
``/tmp``, ``/var`` and ``/etc`` are accepted. Each NPY file is written
atomically, without flushing it to disk, with your usual permissions. An
existing regular file is overwritten, and a read-only one is not replaced.

TINTO, IGTD, REFINED, DeepInsight, Fotomics, BIE and Clusters gained these
checks in 1.4.3 and still accept ``..`` in the output folder where it is safe.
Their problem CSV is written atomically, and so is the feature-position CSV of
the mapping encoders.

Blog & Tutorials
----------------

* `From BIE to Correlated BIE in TINTOlib: Floating-Point Encoding and Supervised Feature Ordering <https://www.manuelcastillo.eu/blog/2026/12/12-tintolib-bie-cbie/>`__. IEEE-754 encoding and supervised feature order, written for version 1.4.1.
* `Beyond PNG: Native Numerical Image Export with TINTOlib <https://www.manuelcastillo.eu/blog/2026/12/13-tintolib-native-image-export/>`__. Native NPY and dual export in version 1.4.1, when seven encoders supported them. Since version 1.4.2 all twelve do.
* `Understanding Pixel Values, Precision and Data Types in TINTOlib <https://www.manuelcastillo.eu/blog/2026/12/14-tintolib-pixel-values-precision/>`__. Pixel values, precision and data types in version 1.4.1. It describes the earlier batch-dependent IGTD scale, which version 1.4.2 replaces with bounds learned on TRAIN.
