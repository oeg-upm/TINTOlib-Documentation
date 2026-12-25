Quickstart
==========

This tutorial fits TINTO on synthetic numeric training data and feeds
the encoded rasters to a small PyTorch classifier. It is a CPU teaching
example with a fixed seed and a validation split.

1. Prepare the environment
--------------------------

Follow :ref:`installation` for TINTOlib 1.4.3 and the optional PyTorch
installation. The encoder uses the core dependencies. PyTorch is needed
only for the model steps below. To update code written for 1.4.2, see
:doc:`migration_1_4_3` and the :ref:`deprecated parameters
<deprecated-parameters-1-4-3>`.

2. Create and split tabular data
--------------------------------

Keep feature names and order consistent. Put the integer class ID last
for classification. The split preserves class proportions and resets
row indices because export indices are local positions within each split.

.. code-block:: python

   from pathlib import Path
   from tempfile import mkdtemp

   import numpy as np
   import pandas as pd
   from sklearn.datasets import make_classification
   from sklearn.model_selection import train_test_split
   from TINTOlib.tinto import TINTO
   from TINTOlib.utils.image_io import load_images

   seed = 42
   features, labels = make_classification(
       n_samples=128, n_features=12, n_informative=6, n_redundant=0,
       n_classes=2, random_state=seed,
   )
   columns = [f"feature_{i:02}" for i in range(features.shape[1])]
   data = pd.DataFrame(features, columns=columns).assign(class_id=labels)
   train, validation = train_test_split(
       data, test_size=0.25, stratify=data["class_id"], random_state=seed,
   )
   train = train.reset_index(drop=True)
   validation = validation.reset_index(drop=True)

.. _quickstart-fit-export:

3. Fit once and export each split
---------------------------------

.. code-block:: python

   root = Path(mkdtemp(prefix="tintolib-quickstart-")).resolve()
   train_dir = root / "train"
   validation_dir = root / "validation"

   encoder = TINTO(
       problem="classification", image_size=(16, 16), algorithm="PCA",
       blur=False, zoom=1, format="both", random_seed=seed,
   )
   encoder.fit(train)
   encoder.transform(train, str(train_dir))
   encoder.transform(validation, str(validation_dir))

This configuration applies the fitted preprocessor and feature layout to
both splits. Fitting on TRAIN keeps validation observations out of the
layout and preprocessing fit. With the default ``relocate``, this
configuration gives every feature its own pixel. Only the deprecated
``train_m=True`` of TINTO uses
:ref:`transform-cohort statistics <fitted-state-and-transform-cohorts>`.
Dual export uses separate new destinations and writes raster paths
relative to the split directory. ``resolve()`` gives the canonical path
that the :ref:`destination checks <dual-export-destination>` expect.

.. code-block:: text

   train/
       png/00/…png
       png/01/…png
       npy/00/…npy
       npy/01/…npy
       classification.csv
       image_exports.csv
       features_positions.csv

The classification CSV references PNG files and keeps target and feature
columns. The manifest pairs PNG with NPY by ``sample_index``.
The mapping CSV gives fitted feature positions. PNG uses a visualization
colormap and autoscaling, while NPY contains the scalar raster.

.. _quickstart-load-batch:

4. Load and check the raster batch
----------------------------------

.. code-block:: python

   def load_split(folder, original):
       problem = pd.read_csv(folder / "classification.csv")
       exports = pd.read_csv(folder / "image_exports.csv").sort_values("sample_index")
       row_ids = exports["sample_index"].to_numpy()
       np.testing.assert_array_equal(row_ids, np.arange(len(original)))
       if len(problem) != len(original):
           raise ValueError("The problem CSV has the wrong number of rows")
       np.testing.assert_array_equal(problem["images"].to_numpy(), exports["png"].to_numpy())
       if exports["png"].duplicated().any() or exports["npy"].duplicated().any():
           raise ValueError("Duplicate raster routes")
       for png, npy in zip(exports["png"], exports["npy"]):
           expected = Path("npy") / Path(png).relative_to("png").with_suffix(".npy")
           if Path(npy) != expected:
               raise ValueError("PNG and NPY routes do not match")
       targets = problem["values"].to_numpy()
       np.testing.assert_array_equal(targets, original["class_id"].to_numpy())
       tabular = problem[columns].to_numpy(dtype=np.float64)
       np.testing.assert_allclose(tabular, original[columns].to_numpy())

       inputs = load_images(
           [folder / route for route in exports["npy"]],
           output_layout="CHW", channels=1, dtype=np.float32,
       )
       if inputs.shape != (len(original), 1, 16, 16) or not np.isfinite(inputs).all():
           raise ValueError("Unexpected NCHW shape or non-finite scalar raster")
       return inputs, targets.astype(np.int64)

   x_train, y_train = load_split(train_dir, train)
   x_validation, y_validation = load_split(validation_dir, validation)

.. list-table::
   :header-rows: 1

   * - Array
     - Expected shape
     - Dtype
   * - Training rasters
     - ``(96, 1, 16, 16)``
     - ``float32``
   * - Validation rasters
     - ``(32, 1, 16, 16)``
     - ``float32``
   * - Training and validation targets
     - ``(96,)`` and ``(32,)``
     - ``int64``

Leave ``divisor`` unset for this floating-point raster. If a separate
scaling policy is needed, fit :ref:`raster-scaling` on TRAIN only and
reuse its bounds on validation. The tabular feature columns used for the
alignment check exclude the target.

5. Inspect a synthetic image
-----------------------------

.. code-block:: python

   import matplotlib.pyplot as plt

   plt.imshow(x_train[0, 0], cmap="gray")
   plt.title("First TRAIN synthetic image")
   plt.axis("off")
   plt.show()

.. figure:: /_static/synthetic-images/TINTO_blur_maximum_000100_zoom.png
   :alt: Historical TINTO synthetic image with blurred feature regions.
   :class: encoder-illustration

   Historical TINTO illustration from a blurred encoding. The tutorial
   uses a separate synthetic dataset and disables blur.

.. _quickstart-train-classifier:

6. Train a small classifier and evaluate on validation
-------------------------------------------------------

.. code-block:: python

   import torch
   from torch import nn
   from torch.utils.data import DataLoader, TensorDataset

   torch.manual_seed(seed)
   train_data = TensorDataset(torch.from_numpy(x_train), torch.from_numpy(y_train))
   validation_data = TensorDataset(torch.from_numpy(x_validation), torch.from_numpy(y_validation))
   train_batches = DataLoader(
       train_data, batch_size=16, shuffle=True, generator=torch.Generator().manual_seed(seed),
   )
   validation_batches = DataLoader(validation_data, batch_size=16, shuffle=False)

   model = nn.Sequential(
       nn.Conv2d(1, 8, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),
       nn.Conv2d(8, 16, 3, padding=1), nn.ReLU(), nn.AdaptiveAvgPool2d((2, 2)),
       nn.Flatten(), nn.Linear(16 * 2 * 2, 2),
   )
   loss_fn = nn.CrossEntropyLoss()
   optimizer = torch.optim.Adam(model.parameters(), lr=1e-3)

   for epoch in range(3):
       model.train()
       for rasters, targets in train_batches:
           optimizer.zero_grad()
           loss = loss_fn(model(rasters), targets)
           loss.backward()
           optimizer.step()

       model.eval()
       total_loss, correct = 0.0, 0
       with torch.no_grad():
           for rasters, targets in validation_batches:
               logits = model(rasters)
               total_loss += loss_fn(logits, targets).item() * targets.numel()
               correct += (logits.argmax(dim=1) == targets).sum().item()
       print(epoch + 1, total_loss / len(validation_data), correct / len(validation_data))

Each forward pass returns ``(batch_size, 2)`` logits. Cross-entropy
takes logits directly and integer class indices. The reported validation
loss averages over observations and accuracy is the fraction classified
correctly. Numerical values depend on execution and are outside the
tutorial contract.

Classification with cBIE
------------------------

For the alternative binary encoding workflow, see :doc:`bie`. It includes
a supervised TRAIN/validation example and classic BIE configuration.

.. _quickstart-regression-unsupervised:

Regression and unsupervised input
---------------------------------

Regression uses a numeric continuous target in the final column. A
regression model typically uses one output and a regression loss such
as mean squared error. Unsupervised encoding starts with a feature-only
table and writes encoded observations without a supervised learning
objective. These examples reuse the training and validation tables above.

.. code-block:: python

   regression = TINTO(problem="regression", image_size=(16, 16), format="npy", random_seed=seed)
   regression.fit(train[columns].assign(response=train[columns[0]] + 0.25))
   regression.transform(
       validation[columns].assign(response=validation[columns[0]] + 0.25),
       str(root / "regression_validation"),
   )

   unsupervised = TINTO(problem="unsupervised", image_size=(16, 16), format="npy", random_seed=seed)
   unsupervised.fit(train[columns])
   unsupervised.transform(validation[columns], str(root / "unsupervised_validation"))

Both write one raster per observation in ``images/`` and the
corresponding problem CSV. See :ref:`native-image-export` for details.

To see which pixel each feature occupies and how the encoder reached that
layout, continue with :doc:`model_inspection`.

Blog & Tutorials
----------------

* `A Complete, Reproducible Tabular-to-Image Workflow with TINTOlib <https://www.manuelcastillo.eu/blog/2027/03/25-tintolib-complete-workflow/>`__. An experiment with TRAIN-only fitting, tabular baselines, several seeds and one TEST evaluation.
* `Fit on TRAIN, Transform Everything: Leakage-Free Synthetic Images with TINTOlib <https://www.manuelcastillo.eu/blog/2027/01/18-tintolib-train-only-fitting/>`__. Fitting on TRAIN only, batch independence and cross-validation without leakage.
* `Introduction to TINTOlib: Unlocking the Power of Vision Architectures for Tabular Data <https://www.manuelcastillo.eu/blog/2026/05/01-introduction-to-tintolib-tabular-to-image/>`__. Conceptual introduction to the library and to vision models for tabular data.
* `What is TINTOlib and why should we transform tabular data into synthetic images? <https://www.manuelcastillo.eu/blog/2026/05/02-what-is-it-tintolib-synthetic-images/>`__. Motivation and basic encoding workflow.
* `Hands-on Hybrid Neural Networks with TINTOlib — Part I: From Tabular Data to CNNs, ViTs and Hybrid Models <https://www.manuelcastillo.eu/blog/2026/10/28-tintolib-hands-on-hybrid-networks-part-1/>`__. Notebook walkthrough of CNN, ViT and hybrid models, run before version 1.4.2.
