REFINED
=======

Overview
--------

REFINED encodes tabular observations as synthetic images using a learned
feature layout. It initializes feature coordinates with multidimensional
scaling (MDS), assigns features to pixel positions, and refines the
assignment by hill climbing to better approximate the pairwise Euclidean
distances between features in the fitting data.

Input requirements
------------------

Use a numeric pandas DataFrame or string CSV path with matching feature names and order. The target is last for classification and regression. Supply only features for unsupervised encoding. Install a compatible MPI launcher and ``mpi4py`` before fitting. Use enough varying TRAIN observations to estimate relationships between features.

Synthetic image examples
------------------------

.. figure:: /_static/synthetic-images/REFINED_000100_zoom.png
   :width: 200px
   :align: center
   :alt: Example of a synthetic image from the REFINED method, highlighting optimized feature placement.
   :class: encoder-illustration

   Existing REFINED illustration of an optimized pixel assignment.

Import REFINED
--------------

.. code-block:: python

   from TINTOlib.refined import REFINED

Inherited base functionality
----------------------------

See :doc:`baseclasses` for fitted state and :ref:`native-image-export` for the feature-position CSV.

⚠️ Parallel Computation (mpi4py)
--------------------------------

Fit uses the platform MPI launcher described in :ref:`refined-and-the-system-mpi-runtime`. A fitted transform uses the stored mapping.

Class signature
---------------

.. py:class:: TINTOlib.refined.REFINED(problem=None, transformer=_DEFAULT_TRANSFORMER, verbose=None, hcIterations=5, n_processors=8, zoom=1, format='png', cmap='viridis', random_seed=1)

Hyperparameters & Configuration
-------------------------------

.. list-table::
   :header-rows: 1
   :class: wide-reference

   * - Parameter
     - Type and allowed values
     - Default
     - Description and effects
   * - ``problem``
     - str or ``None``: ``"classification"``, ``"regression"``, ``"unsupervised"``
     - ``None`` → ``"classification"``
     - The type of problem, defining how the images are grouped.
   * - ``transformer``
     - Compatible transformer or ``None``
     - ``_DEFAULT_TRANSFORMER`` → a fresh ``MinMaxScaler()``
     - Preprocessing transformations like scaling, normalization, etc. Explicit ``None`` disables the shared preprocessing.
   * - ``verbose``
     - bool or ``None``
     - ``None`` → ``False``
     - Show execution details in the terminal.
   * - ``hcIterations``
     - integer >= 1
     - ``5``
     - Number of iterations for the hill climbing algorithm.
   * - ``n_processors``
     - integer >= 2
     - ``8``
     - The number of processors to use for the algorithm. Must be greater than 1.
   * - ``zoom``
     - Positive integer
     - ``1``
     - Multiplication factor determining the size of the saved image relative to the original size.
   * - ``format``
     - str: ``"png"``, ``"npy"``, ``"both"``
     - ``'png'``
     - Native export format. See :ref:`native-image-export` for layouts and files.
   * - ``cmap``
     - Matplotlib colormap name or ``None``
     - ``'viridis'``
     - Matplotlib colormap for PNG rendering.
   * - ``random_seed``
     - integer
     - ``1``
     - Seed for reproducibility.

Parameter selection and recommended configurations
--------------------------------------------------

Recommended starting configuration
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

Use two MPI processes and a small hill-climbing budget for a teaching run, after verifying the system MPI runtime.

Published configuration / research context
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

The benchmark entry records a generation configuration but does not establish an optimized REFINED process count or hill-climbing budget. Source: `qsar-biodeg <https://github.com/manwestc/TINTOlib-benchmark/blob/22bacf72f33dca154b867c7b80542245a90745d1/configs/image_generation/qsar-biodeg.json>`_ · `student_performance_por <https://github.com/manwestc/TINTOlib-benchmark/blob/22bacf72f33dca154b867c7b80542245a90745d1/configs/image_generation/student_performance_por.json>`_ · `credit-approval_cleaned <https://github.com/manwestc/TINTOlib-benchmark/blob/22bacf72f33dca154b867c7b80542245a90745d1/configs/image_generation/credit-approval_cleaned.json>`_.

When to change these parameters
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

The constructor rejects ``n_processors < 2``. Raise the hill-climbing budget only when resources permit. Changing ``cmap`` changes PNG rendering; the scalar NPY representation is unaffected.

Functions
---------

Use :py:meth:`~TINTOlib.abstractImageMethod.AbstractImageMethod.fit` on TRAIN, :py:meth:`~TINTOlib.abstractImageMethod.AbstractImageMethod.transform` to write a split, and :py:meth:`~TINTOlib.abstractImageMethod.AbstractImageMethod.fit_transform` for one fit-and-export call. These methods return ``None``. For fitted state, see :py:meth:`~TINTOlib.abstractImageMethod.AbstractImageMethod.saveHyperparameters` and :py:meth:`~TINTOlib.abstractImageMethod.AbstractImageMethod.loadHyperparameters`.

Basic usage
-----------

Use a small numeric TRAIN cohort and a separate validation cohort. This seeded example is illustrative.

.. code-block:: python

   from pathlib import Path
   from tempfile import mkdtemp

   import numpy as np
   import pandas as pd
   from TINTOlib.refined import REFINED

   rng = np.random.default_rng(42)
   data = pd.DataFrame(rng.uniform(0.1, 0.9, size=(32, 6)), columns=list("abcdef"))
   data["class_id"] = np.arange(len(data)) % 2
   train, validation = data.iloc[:24], data.iloc[24:]
   root = Path(mkdtemp(prefix="refined-"))

   encoder = REFINED(n_processors=2, hcIterations=2, format="both", random_seed=42)
   encoder.fit(train)
   encoder.transform(train, str(root / "train"))
   encoder.transform(validation, str(root / "validation"))

Advanced usage
--------------

Reuse the cohorts and output root above. Fit the alternative configuration on TRAIN before exporting validation.

.. code-block:: python

   alternative = REFINED(n_processors=2, hcIterations=3, cmap="gray", format="both", random_seed=42)
   alternative.fit(train)
   alternative.transform(validation, str(root / "alternative"))

Expected output
---------------

The default PNG colormap is viridis. The six-feature example uses a square of side ``ceil(sqrt(6))``; NPY stores an HW scalar raster. The mapping encoder writes ``float64`` NPY and Matplotlib PNG. In dual mode the classification CSV points to PNG, ``image_exports.csv`` pairs the formats, and ``features_positions.csv`` records the feature grid. See :ref:`native-image-export` for classification, regression and unsupervised organization.

Limitations and reproducibility
-------------------------------

Fitting launches an MPI subprocess and uses temporary intermediate files in the working directory. Use a writable isolated directory and avoid overlapping fits there. Record the MPI runtime and library versions.

References
----------

.. Historical HTML fragment, local to this page.

.. raw:: html

   <span id="citation"></span>

**Original publications**

.. container:: apa-references

   Bazgir, O., Zhang, R., Dhruba, S. R., Rahman, R., Ghosh, S., & Pal, R. (2020). Representation of features as images with neighborhood dependencies for compatibility with convolutional neural networks. *Nature Communications, 11*\ (1), Article 4391. `https://doi.org/10.1038/s41467-020-18197-y <https://doi.org/10.1038/s41467-020-18197-y>`__

**Reference code**

`Original REFINED repository <https://github.com/omidbazgirTTU/REFINED>`__.

`Implementation in TINTOlib 1.4.1 <https://github.com/oeg-upm/TINTOlib/blob/v1.4.1/TINTOlib/refined.py>`__.

**Cite TINTOlib**

:ref:`primary-software-citation`

.. include:: _includes/references/tintolib-apa.inc

**BibTeX**

.. code-block:: bibtex

   @article{bazgir2020refined,
     author = {Bazgir, Omid and Zhang, Ruibo and Dhruba, Saugato Rahman and Rahman, Raziur and Ghosh, Souparno and Pal, Ranadip},
     title = {Representation of features as images with neighborhood dependencies for compatibility with convolutional neural networks},
     year = {2020},
     journal = {Nature Communications},
     volume = {11},
     number = {1},
     pages = {4391},
     doi = {10.1038/s41467-020-18197-y}
   }

.. include:: _includes/references/tintolib-bibtex.inc
