.. _migration-1-4-3:

Migrating from 1.4.2 to 1.4.3
=============================

.. meta::
   :description: What changes from TINTOlib 1.4.2 to 1.4.3, how to reproduce the earlier images and which parameters are deprecated.

Version 1.4.3 changes some defaults and behaviors, and deprecates some
parameters. Read the first table before running 1.4.2 code with it.

.. seealso::

   Tutorial with runnable examples: `Migrating to TINTOlib 1.4.3: New Defaults, Deprecated Parameters and Reproducible Images <https://www.manuelcastillo.eu/blog/2027/01/15-tintolib-1-4-3-migration/>`__.

What changes if you change nothing
----------------------------------

.. list-table::
   :header-rows: 1
   :widths: 22 46 32
   :class: wide-reference

   * - Encoder
     - Without any code change
     - To get the 1.4.2 result
   * - TINTO
     - Features are relocated to distinct pixels when this is admissible.
     - ``relocate=None``
   * - TINTO with ``submatrix=False`` and ``blur=True``
     - ``train_m`` is now ``False``, so images no longer depend on the batch.
     - ``train_m=True`` and ``relocate=None``, while ``train_m`` exists
   * - DeepInsight and Fotomics
     - Features that share a pixel are relocated when this is admissible. The canvas can now be omitted and is 20 by 20.
     - ``relocate=None``
   * - IGTD
     - The canvas is the smallest square that holds the features, not 6 by 6.
     - ``image_size=(6, 6)``
   * - REFINED and Clusters
     - The same canvas, with the exception in :ref:`migration-known-limitation`.
     - Nothing to do
   * - SuperTML with variable font
     - The TRAIN rows are shuffled with ``random_seed``, 1 by default.
     - See :ref:`migration-columns-featurewrap-supertml`
   * - FeatureWrap
     - The encoding is learned on TRAIN only. Saved models must be fitted again.
     - See :ref:`migration-columns-featurewrap-supertml`
   * - All twelve encoders
     - ``transform`` requires the feature columns of TRAIN, with the same names and order.
     - Pass the TRAIN columns
   * - All twelve encoders
     - NPY and CSV files of ``format="npy"``, and all files of ``format="both"``, get your usual permissions instead of ``0600`` where it was used.
     - Use ``umask 077`` for owner-only files

.. _relocation-default-1-4-3:

Relocation by default
---------------------

TINTO, DeepInsight and Fotomics now relocate features so that no two of them
share a pixel, using an exact assignment solver (``relocate="lsa"``), whenever
the configuration and the data allow it. Use ``relocate=None`` to reproduce the
original method.

Relocation improved development-set performance in most of our comparisons (97 of 132), but not in every dataset or architecture. The comparisons used 20x20, PCA and no blur; Fotomics was evaluated with MinMax scaling and ``outliers_treatment='max/min'``, not with its defaults (LogScaler and ``'zero'``).

In TINTO the assignment is global, so features that did not share a pixel can
also move. In DeepInsight and Fotomics only features that share a pixel move.

* An **omitted** ``relocate`` behaves as in 1.4.2, without an error or a warning,
  when relocation is not admissible:

  * TINTO with an ``algorithm`` other than ``"PCA"``, with ``submatrix=False``,
    with a canvas side below 2 or with another setting that an active
    ``relocate`` rejects, with duplicated feature names, with non-finite TRAIN
    values, or with fewer than 2 features or samples.
  * DeepInsight with an ``algorithm_rd`` other than ``"PCA"``.
  * DeepInsight and Fotomics when ``algorithm_opt`` is given.
  * All three with more features than pixels.

* An **explicit** ``None``, ``"lsa"`` or ``"greedy"`` behaves as in 1.4.2, with
  its errors. ``relocate_metric`` without ``relocate`` asks for ``"lsa"``.
* The choice is made at each ``fit``. When the argument is omitted, the attribute
  ``relocate`` is ``None`` before ``fit`` and holds the applied value afterwards.
  Assigning it before ``fit`` makes the value explicit.
* There is no automatic size limit. The cost table of TINTO takes about
  8 bytes × features × pixels, for example about 800 MB with a 224 by 224 canvas
  and 2000 features. ``relocate=None`` avoids it.

IGTD canvas
-----------

.. list-table::
   :header-rows: 1

   * - Features
     - 1.4.2
     - 1.4.3 without a size
     - To reproduce 1.4.2
   * - Up to 25
     - 6 by 6
     - Side ``ceil(sqrt(F))``
     - ``image_size=(6, 6)``
   * - 26 to 36
     - 6 by 6
     - 6 by 6
     - Nothing to do
   * - Above 36
     - ``fit`` raised an error
     - Side ``ceil(sqrt(F))``
     - It failed before

An unknown ``fea_dist_method`` now raises ``ValueError``.

.. _deprecated-parameters-1-4-3:

Deprecated parameters
---------------------

.. warning::

   The parameters and values in this table are deprecated and will be removed in a future version. Both the old and the new forms work for now, and the old ones emit a ``FutureWarning``. Use the valid form in new code and update existing code before the old one is removed.

.. list-table::
   :header-rows: 1
   :widths: 20 32 30 18
   :class: wide-reference

   * - Encoder
     - Deprecated
     - Valid form
     - Deprecated since
   * - :doc:`TINTO <tinto>`
     - ``pixels=n``
     - ``image_size=(n, n)``
     - 1.4.3
   * - :doc:`SuperTML <supertml>`
     - ``pixels=n``
     - ``image_size=(n, n)``
     - 1.4.3
   * - :doc:`IGTD <igtd>`
     - ``scale=[height, width]``
     - ``image_size=(height, width)``
     - 1.4.3
   * - :doc:`DeepInsight <deepInsight>` and :doc:`Fotomics <fotomics>`
     - ``image_dim=n``, also as the first positional argument, as in ``DeepInsight(20)``
     - ``image_size=(n, n)``
     - 1.4.3
   * - :doc:`FeatureWrap <featureWrap>`
     - ``size=(height, width)``
     - ``image_size=(height, width)``
     - 1.4.3
   * - :doc:`TINTO <tinto>`
     - ``train_m=True`` or ``False``
     - Omit it
     - 1.4.3
   * - :doc:`DeepInsight <deepInsight>` and :doc:`Fotomics <fotomics>`
     - ``relocate=True`` or ``False``, and ``algorithm_opt``
     - ``relocate=None``, ``"lsa"`` or ``"greedy"``
     - 1.4.2
   * - :doc:`Clusters <clusters>`
     - ``normalize=True`` or ``False``
     - Omit it. It has no effect.
     - 1.3.3
   * - All encoders
     - ``problem="supervised"``
     - ``problem="classification"``
     - Earlier versions

A deprecated size parameter and the equivalent ``image_size`` give the same
result. Passing both raises ``ValueError``.

.. code-block:: python

   from TINTOlib.tinto import TINTO
   from TINTOlib.igtd import IGTD
   from TINTOlib.deepInsight import DeepInsight

   # Before (deprecated)
   tinto = TINTO(problem="supervised", pixels=16)
   igtd = IGTD(scale=[4, 5])
   deep = DeepInsight(20, relocate=False)

   # After
   tinto = TINTO(problem="classification", image_size=(16, 16))
   igtd = IGTD(image_size=(4, 5))
   deep = DeepInsight(image_size=(20, 20), relocate=None)

Three cases need care:

* ``problem`` gives its name to the problem CSV. After replacing
  ``"supervised"``, the file is ``classification.csv`` instead of
  ``supervised.csv``.
* ``algorithm_opt="greedy"`` without relocation selects the solver of the initial
  assignment and has no exact substitute. Do not replace it with
  ``relocate="greedy"``, which adds relocation. See :ref:`relocation-migration`.
* ``train_m=True`` is the only way to get the earlier batch-dependent images
  while the parameter exists.

.. _migration-columns-featurewrap-supertml:

Feature columns, FeatureWrap and SuperTML
-----------------------------------------

**Columns.** ``transform`` raises ``ValueError``, before writing anything, if the
feature columns differ from those of ``fit`` in number, name or order. Labels
are compared as values, so a model fitted on integer labels rejects the same
data read from CSV with string headers. Correlated BIE without a transformer
still accepts any order.

**FeatureWrap.** ``fit`` learns the scaling, the limits and the vocabularies.
``fit_transform`` on the same data gives the 1.4.2 images, but ``transform`` on
new data can differ, and the batch-dependent result of 1.4.2 cannot be
reproduced.

.. warning::

   Fit again on TRAIN the FeatureWrap models saved with 1.4.2 or earlier. Otherwise ``transform`` raises ``RuntimeError``.

**SuperTML, variable font.** Version 1.4.2 shuffled the rows with the global
generator of NumPy. If you called ``np.random.seed(s)`` before fitting,
``random_seed=s`` gives the same order; ``random_seed`` also seeds the random
forest. Runs of 1.4.2 without that call cannot be reproduced.

**SuperTML, equal font.** An image that cannot give every cell at least one pixel
now raises ``ValueError`` in ``fit``, for example ``image_size=(1, 80)`` with 4
features. Version 1.4.2 wrote unusable images with overlapping texts.

Saved models
------------

* Models keep their canvas, layout, ``relocate`` and ``train_m``, with no warning
  and no new fit, except FeatureWrap. Fitting a loaded 1.4.2 model again keeps
  ``relocate`` and ``train_m`` as they were saved.
* The column check uses the names that the old state already holds. States that
  hold none, for example Clusters other than ``kde``, are not checked.
* A Clusters state without ``format`` now loads with ``"png"``. Set ``format``
  after loading if you relied on the value of the receiving encoder.
* Models saved with 1.4.3 are not supported by earlier versions.

Files and loading
-----------------

* ``load_images`` applies the element limit to each image and limits the batch to
  2 GiB with ``max_batch_bytes``. ``None`` disables that limit. See
  :ref:`io-load-images`.
* With ``format="npy"``, files are no longer flushed to disk, an existing
  read-only NPY is not replaced, and output paths through symbolic links are
  refused.
* ``format="both"`` now works on file systems without hard links, for example
  exFAT, and never replaces an existing file. There each file is written directly
  under its final name: another process can see it half written, and it can be
  left incomplete if the process dies. The cleanup after a failure checks the
  identity of each file before deleting it, but does not protect against another
  process that modifies the folder at the same time. See
  :ref:`dual-export-destination`.

.. _migration-known-limitation:

Known limitation
----------------

Clusters with ``algorithm="mixMethod"``, ``ensamMethod=["factor"]`` and fewer
TRAIN samples than ``n_clusters`` can give a canvas larger than in 1.4.2, with
more padding and no loss of information.
