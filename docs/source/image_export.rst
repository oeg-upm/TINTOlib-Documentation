.. _native-image-export:

Native synthetic image export
=============================

The following table defines native capabilities for TINTOlib 1.4.1.
All encoders export PNG by default. For the PNG-only encoders, use
:ref:`image-conversion` to create NPY files from decoded PNG pixels.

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
     - —
     - No
     - No
   * - :doc:`DistanceMatrix <distancematrix>`
     - Pillow L
     - —
     - No
     - No
   * - :doc:`Combination <combination>`
     - Pillow RGB
     - —
     - No
     - No
   * - :doc:`FeatureWrap <featureWrap>`
     - Matplotlib ``gray``
     - —
     - No
     - No
   * - :doc:`SuperTML <supertml>`
     - Pillow RGB
     - —
     - No
     - No

The PNG-only constructors have no ``format`` argument. Assigning ``npy``
or ``both`` to an instance's ``format`` causes export to raise
``ValueError``.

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
     - :doc:`TINTO <tinto>`, :doc:`IGTD <igtd>`, :doc:`REFINED <refined>`, :doc:`DeepInsight <deepInsight>`, :doc:`Fotomics <fotomics>`, :doc:`BIE <bie>` and :doc:`Clusters <clusters>`.
     - ``"png"``
     - The seven classes also accept ``"npy"`` and ``"both"``. Pass by keyword for BIE and Clusters. The other five constructors do not expose this parameter.
   * - ``zoom``
     - The five mapping encoders above, BIE, :doc:`BarGraph <bargraph>`, :doc:`DistanceMatrix <distancematrix>`, :doc:`Combination <combination>` and :doc:`FeatureWrap <featureWrap>`.
     - ``1``
     - Spatial enlargement. Mapping encoders and BIE repeat spatial cells; consult each PNG-only method for its rendering behavior. Clusters and SuperTML do not expose ``zoom``.
   * - ``cmap``
     - TINTO, IGTD, REFINED, DeepInsight and Fotomics.
     - See rendering defaults above.
     - Matplotlib colormap for PNG output only. It does not change native NPY values. The linked method tables give the defaults and supported settings.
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
``float64`` NPY. Their PNG writer applies the selected ``cmap`` and
Matplotlib's per-image scaling to render RGBA pixels. Even a grayscale
colormap produces RGBA. The colormap affects PNG rendering only.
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

Destination and rollback
------------------------

Dual export requires a new or empty regular directory. An existing
symlink or non-directory raises ``ValueError``; an existing non-empty
directory raises ``FileExistsError``. ``fit_transform`` checks the
destination before fitting. File pairs are staged together with overwrite
disabled. Before publishing the problem CSV and manifest, the encoder checks
sample counts, route uniqueness, and matching stems and subfolders. If
export fails, it attempts to remove the files it created and to clean up
empty output directories. This is best-effort filesystem rollback.
Use separate output directories for different splits and export runs.
