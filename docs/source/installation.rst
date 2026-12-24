Introduction
============
This documentation provides detailed instructions on how to install, configure, and use TINTOlib—a Python library designed to transform tabular data into synthetic images, enabling the application of advanced vision-based machine learning models on traditional data sets.

.. _installation:

Installation
------------

Quick installation
##################

TINTOlib 1.4.3 declares Python 3.9 or later and lists Python 3.9 through
3.14 in its packaging classifiers. Choose a Python version supported
by the dependency set and platform you intend to use. The release
repository describes the environments used for synthetic validation of
earlier versions. See the tagged `compatibility notes
<https://github.com/oeg-upm/TINTOlib/blob/v1.4.3/README.md#tested-python-314-environments-tintolib-134-140-and-141-synthetic-validation>`_
for the tested versions and scope. Building this manual with Python 3.15
does not validate the library on that interpreter.

Create and activate an isolated environment before installing the package.

.. tab-set::
   :sync-group: operating-system

   .. tab-item:: Windows
      :sync: windows

      In PowerShell, use the selected Python interpreter.

      .. code-block:: powershell

         python -m venv .venv
         .\.venv\Scripts\Activate.ps1

   .. tab-item:: Linux
      :sync: linux

      .. code-block:: bash

         python3 -m venv .venv
         source .venv/bin/activate

   .. tab-item:: macOS
      :sync: macos

      .. code-block:: bash

         python3 -m venv .venv
         source .venv/bin/activate

To install the version described in this manual:

.. code-block:: console

   python -m pip install "TINTOlib==1.4.3"

To reproduce work that records an earlier version, pin that one, for example:

.. code-block:: console

   python -m pip install "TINTOlib==1.4.2"

Some defaults changed in 1.4.3. Read :doc:`migration_1_4_3` before updating
existing code.

To install the latest release available on PyPI, which can be newer than the
one described here:

.. code-block:: console

   python -m pip install TINTOlib

Choose one of these commands. Pip resolves and installs the core
dependencies within the declared ranges. The version in the documentation
identifies the package release covered here. The Read the Docs
``latest`` slug refers to the default documentation branch, and
``stable`` depends on the documentation project's version configuration
and tags.

Core dependencies
#################

The following ranges are declared in the
`v1.4.3 package metadata <https://github.com/oeg-upm/TINTOlib/blob/v1.4.3/pyproject.toml>`_.
Install the package to obtain these dependencies automatically.

.. list-table::
   :widths: 23 25 52
   :header-rows: 1

   * - Package
     - Declared range
     - Purpose
   * - bitstring
     - ``>=4.0,<5``
     - Floating-point bit encoding for BIE and cBIE.
   * - matplotlib
     - ``>=3.7,<4``
     - Raster rendering and colormaps.
   * - numpy
     - ``>=1.24,<3``
     - Arrays, numerical operations and NPY serialization.
   * - pandas
     - ``>=2.0,<3``
     - Tabular input and CSV output.
   * - Pillow
     - ``>=9.5,<13``
     - PNG I/O, image operations and text rendering.
   * - scikit-learn
     - ``>=1.2,<2``
     - Preprocessing and models such as clustering and dimensionality reduction.
   * - scikit-image
     - ``>=0.20,<1``
     - Image operations and metrics, including SSIM for Clusters.
   * - scipy
     - ``>=1.10,<2``
     - Numerical algorithms, distances and assignment.
   * - tqdm
     - ``>=4.65,<5``
     - Progress reporting.

Installation checks
###################

Run these checks in the active environment to identify the interpreter,
package versions and any installed dependency conflicts.

.. code-block:: console

   python --version
   python -m pip --version
   python -m pip show TINTOlib numpy scipy
   python -m pip check
   python -c "from importlib.metadata import version; print(version('TINTOlib'))"
   python -c "import TINTOlib; print(TINTOlib.__version__)"

``TINTOlib.__version__`` returns the installed version.

Optional dependencies
#####################

Choose the extra for the features you need. The ``all`` extra includes
both sets, so choose it once when you need both.

.. code-block:: console

   python -m pip install "TINTOlib[greedy]==1.4.3"
   python -m pip install "TINTOlib[refined]==1.4.3"
   python -m pip install "TINTOlib[all]==1.4.3"

* ``greedy`` adds Numba for greedy pixel assignment in TINTO, DeepInsight
  and Fotomics. The solver itself is part of TINTOlib. Numba is loaded when a
  greedy assignment runs, and a missing installation raises ``ImportError``
  at that point. The extra selects Numba
  ``>=0.60,<0.61`` below Python 3.10, ``>=0.62,<0.63`` on Python
  3.10 through 3.13, and ``>=0.68.1,<0.69`` on Python 3.14 or later.
  Supervised cBIE uses its own greedy feature ordering and needs only
  the core package.
* ``refined`` adds ``mpi4py>=4,<5`` for REFINED. The extra further
  constrains NumPy to ``<2.4`` before Python 3.14 and ``>=2.5,<2.6``
  on Python 3.14 or later, in addition to the base NumPy range.
* ``all`` combines both sets, including the same Python-specific Numba
  and NumPy constraints.

Wheel availability depends on the Python version, operating system and
CPU architecture. If pip cannot resolve an extra, check its markers and
wheel availability for that environment before changing dependency versions.

.. _refined-and-the-system-mpi-runtime:

REFINED and the system MPI runtime
##################################

MPI is a message-passing standard. Open MPI provides a runtime and an
``mpirun`` launcher. ``mpi4py`` supplies the Python bindings.
REFINED uses Open MPI launcher options on Linux and macOS and
calls ``mpiexec`` on Windows. The launcher must be on ``PATH``,
and ``mpi4py`` must be able to load a compatible runtime library
and ABI for the selected interpreter and architecture.

Install the runtime at the system level, then install the extra in the
active virtual environment. If you already installed ``TINTOlib[all]``,
skip the pip command in the selected tab.

.. tab-set::
   :sync-group: operating-system

   .. tab-item:: Windows
      :sync: windows

      Install a runtime supported by `mpi4py on Windows
      <https://mpi4py.readthedocs.io/en/stable/install.html#windows>`_,
      such as `Microsoft MPI <https://learn.microsoft.com/en-us/message-passing-interface/microsoft-mpi>`_
      or Intel MPI. Open a new PowerShell session if the installer changed
      ``PATH`` and activate your virtual environment.
      ``Get-Command`` checks the launcher location. For Microsoft MPI,
      ``mpiexec /?`` displays the launcher banner and options.

      .. code-block:: powershell

         Get-Command mpiexec
         mpiexec /?
         python -m pip install "TINTOlib[refined]==1.4.3"
         python -c "from mpi4py import MPI; print(MPI.Get_library_version())"

      These checks verify launcher discovery and that the Python bindings
      can load the runtime. REFINED compatibility still depends on the
      Windows configuration. For another runtime, use its documented
      equivalent to the Microsoft MPI launcher check.

   .. tab-item:: Linux
      :sync: linux

      On Debian or Ubuntu, the first two commands use system
      administrative privileges. Run the Python commands in the active
      virtual environment.

      .. code-block:: bash

         sudo apt update
         sudo apt install openmpi-bin libopenmpi-dev
         python -m pip install "TINTOlib[refined]==1.4.3"
         mpirun --version
         python -c "from mpi4py import MPI; print(MPI.Get_library_version())"

   .. tab-item:: macOS
      :sync: macos

      With Homebrew available, install Open MPI and use the active
      virtual environment for the Python extra.

      .. code-block:: bash

         brew install open-mpi
         python -m pip install "TINTOlib[refined]==1.4.3"
         mpirun --version
         python -c "from mpi4py import MPI; print(MPI.Get_library_version())"

If the launcher is missing, check the system installation and ``PATH``.
If the launcher is found but the Python import reports missing libraries
or incompatible symbols, check which runtime and architecture each command
uses. For resolver failures involving NumPy or unavailable wheels, use the
constraints above to select a compatible Python environment. See the
`Open MPI installation guide
<https://docs.open-mpi.org/en/main/installing-open-mpi/quickstart.html>`_
and the `mpi4py installation guide
<https://mpi4py.readthedocs.io/en/stable/install.html>`_.

.. _supertml-font:

SuperTML font
#############

SuperTML uses Pillow to load Arial TrueType by the filename
``arial.ttf``. The font is supplied separately from the Python
package. Use a legally installed copy. Variable Font mode
(``feature_importance=True``) also requires numeric targets.
The default Equal Font mode supports unsupervised input.

.. tab-set::
   :sync-group: operating-system

   .. tab-item:: Windows
      :sync: windows

      Check whether Arial is installed in Windows Fonts, then verify
      that Pillow can resolve it.

      .. code-block:: powershell

         python -c "from PIL import ImageFont; ImageFont.truetype('arial.ttf', 10)"

   .. tab-item:: Linux
      :sync: linux

      Install a licensed copy using your system's font facilities or
      use a legally obtained ``arial.ttf`` in the working directory.
      Verify that Pillow can resolve it there.

      .. code-block:: bash

         python -c "from PIL import ImageFont; ImageFont.truetype('arial.ttf', 10)"

   .. tab-item:: macOS
      :sync: macos

      Check Arial in Font Book. The reported macOS ARM64 environment
      had Arial under ``/System/Library/Fonts/Supplemental/``.
      Verify that Pillow can resolve it by filename.

      .. code-block:: bash

         python -c "from PIL import ImageFont; ImageFont.truetype('arial.ttf', 10)"

An ``OSError`` from this check indicates Pillow could not load the
font. Check its availability, filename and readability.

Optional deep learning frameworks
#################################

PyTorch and TensorFlow are optional downstream frameworks. Choose the
framework used by your model and follow its official instructions for
your operating system, Python version and accelerator:
`PyTorch <https://pytorch.org/get-started/locally/>`_ or
`TensorFlow <https://www.tensorflow.org/install/pip>`_. See
:ref:`model-integration` and :ref:`tutorials-and-courses` for context.

Documentation dependencies such as Sphinx, Furo and Sphinx Design are
listed separately in ``docs/requirements.txt`` and are used to build
the manual.

Additional Resources
####################

- `TINTOlib Crash Course <https://github.com/oeg-upm/TINTOlib-Crash_Course/tree/main>`_  
  Hands-on notebooks and slides showing how to use CNNs, ViTs, and Hybrid Neural Networks (HyNNs) with TINTOlib.

- `TINTOlib GitHub Repository <https://github.com/oeg-upm/TINTOlib>`_  
  Main codebase with transformation methods, examples, and full documentation.

Importing Methods
-----------------
Import the synthetic image encoder from the corresponding module.

.. code-block:: python

   from TINTOlib.tinto import TINTO
   from TINTOlib.igtd import IGTD

See :ref:`native-image-export` for the supported formats and output structure.

Available Methods
-----------------
Parameters marked as deprecated still work and will be removed in a future
version. See :ref:`deprecated-parameters-1-4-3`.

.. list-table::
   :widths: 25 25 50
   :header-rows: 1

   * - Models
     - Class
     - Hyperparameters
   * - `TINTO <https://github.com/oeg-upm/TINTO>`_
     - ``TINTO()``
     - `problem`, `transformer`, `verbose`, `image_size`, `algorithm`, `blur`, `submatrix`, `amplification`, `distance`, `steps`, `option`, `times`, `zoom`, `format`, `cmap`, `random_seed`, `png_clip`, `relocate`, `relocate_metric`. Deprecated: `pixels`, `train_m`
   * - `IGTD <https://github.com/zhuyitan/igtd>`_
     - ``IGTD()``
     - `problem`, `transformer`, `verbose`, `image_size`, `fea_dist_method`, `image_dist_method`, `error`, `max_step`, `val_step`, `switch_t`, `min_gain`, `zoom`, `format`, `cmap`, `random_seed`, `png_clip`. Deprecated: `scale`
   * - `REFINED <https://github.com/omidbazgirTTU/REFINED>`_
     - ``REFINED()``
     - `problem`, `transformer`, `verbose`, `hcIterations`, `n_processors`, `image_size`, `zoom`, `format`, `cmap`, `random_seed`, `png_clip`
   * - `BarGraph <https://github.com/anuraganands/Non-image-data-classification-with-CNN/>`_
     - ``BarGraph()``
     - `problem`, `transformer`, `verbose`, `pixel_width`, `gap`, `zoom`, `format`, `clip_bars`
   * - `DistanceMatrix <https://github.com/anuraganands/Non-image-data-classification-with-CNN/>`_
     - ``DistanceMatrix()``
     - `problem`, `transformer`, `verbose`, `zoom`, `format`
   * - `Combination <https://github.com/anuraganands/Non-image-data-classification-with-CNN/>`_
     - ``Combination()``
     - `problem`, `transformer`, `verbose`, `zoom`, `format`, `clip_bars`
   * - `SuperTML <https://github.com/GilesStrong/SuperTML_HiggsML_Test>`_
     - ``SuperTML()``
     - `problem`, `transformer`, `verbose`, `image_size`, `feature_importance`, `font_size`, `random_seed`, `format`. Deprecated: `pixels`
   * - `FeatureWrap <https://link.springer.com/chapter/10.1007/978-3-319-70139-4_87>`_
     - ``FeatureWrap()``
     - `problem`, `transformer`, `verbose`, `image_size`, `bins`, `zoom`, `format`. Deprecated: `size`
   * - `BIE <https://ieeexplore.ieee.org/document/10278393>`_
     - ``BIE()``
     - `problem`, `transformer`, `verbose`, `precision`, `zoom`, `correlated`, `format`
   * - `Fotomics <https://github.com/VafaeeLab/Fotomics-Imagification>`_
     - ``Fotomics()``
     - `problem`, `transformer`, `verbose`, `image_size`, `outliers`, `min_percentile`, `max_percentile`, `outliers_treatment`, `assignment_method`, `relocate`, `group_method`, `zoom`, `format`, `cmap`, `random_seed`, `png_clip`, `relocate_metric`. Deprecated: `image_dim`, `algorithm_opt`
   * - `DeepInsight <https://github.com/alok-ai-lab/pyDeepInsight>`_
     - ``DeepInsight()``
     - `problem`, `transformer`, `verbose`, `image_size`, `algorithm_rd`, `assignment_method`, `relocate`, `group_method`, `zoom`, `format`, `cmap`, `random_seed`, `png_clip`, `relocate_metric`. Deprecated: `image_dim`, `algorithm_opt`
   * - :doc:`Clusters <clusters>`
     - ``Clusters()``
     - `problem`, `verbose`, `algorithm`, `n_clusters`, `random_seed`, `n_init`, `max_iter`, `algorithmMethod`, `covariance_type`, `ensamMethod`, `bandwidth`, `kernel`, `metric`, `RBFMethod`, `format`, `npy_dtype`, `image_size`. Deprecated: `normalize`

.. _input-format:

Input Format
------------
TINTOlib supports two primary data input formats:

Pandas DataFrame
################
- Use a Pandas DataFrame with numeric features. For classification and regression, place the numeric target in the **last column**. For unsupervised input, supply only feature columns.
- Follow the `Tidy Data <https://www.jstatsoft.org/article/view/v059i10>`_ principles.

CSV Files
#########
- Format your CSV with commas as separators and follow the same target-column convention as for a DataFrame.
- Ensure the first row contains feature names and all data is numerical.

**Example Usage:**

.. code-block:: python

   from TINTOlib.tinto import TINTO

   model = TINTO(image_size=(20, 20))
   model.fit_transform("training.csv", "encoded/train")

Generating Synthetic Images
---------------------------
To generate synthetic images, TINTOlib provides `fit`, `transform`, and `fit_transform` methods:

**Fitting the Model:**
The `fit` method trains the model on the tabular data:

.. code-block:: python

   model.fit(data)

**Generating Synthetic Images:**
After fitting, use `transform` to generate and save images:

.. code-block:: python

   model.transform(data, folder)

**Combining Fit and Transform:**
The `fit_transform` method combines training and image generation:

.. code-block:: python

   model.fit_transform(data, folder)

**Parameters for Methods:**
- **data**: A path to a CSV file or a Pandas DataFrame containing numeric features and, for supervised problems, a numeric target in the last column.
- **folder**: Path where the synthetic images will be saved.

Output Format
-------------
Classification outputs use numeric class subfolders. Regression and
unsupervised outputs use an ``images/`` subfolder. See
:ref:`native-image-export` for CSV schemas and paired paths.

Example Generated Synthetic Images using TINTOlib
-------------------------------------------------

This section provides visual examples of synthetic images generated by different methods in TINTOlib.

Browse existing illustrations grouped by encoding family.

* :ref:`Learned Feature Layouts <learned-feature-layouts-gallery>`
* :ref:`Instance-Centric Encoding <instance-centric-encoding-gallery>`
* :ref:`Direct Encoding <direct-encoding-gallery>`
