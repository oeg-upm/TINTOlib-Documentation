Resources
=========

Benchmarks
----------

* `TINTOlib benchmark website <https://oeg-upm.github.io/TINTOlib/>`_
* `TINTOlib benchmark repository <https://github.com/manwestc/TINTOlib-benchmark>`_

.. _tutorials-and-courses:

Tutorials and Courses
---------------------

* `Blog & Tutorials <https://www.manuelcastillo.eu/blog/>`__
* `TINTOlib Crash Course <https://github.com/oeg-upm/TINTOlib-Crash_Course>`_
* `Video tutorial course in English and Spanish <https://github.com/oeg-upm/TINTOlib-Crash_Course/blob/main/5_TINTOlib%20Videotutorial%20course/README.md>`_
* `TINTOlib course on Udemy (Spanish) <https://www.udemy.com/course/tintolib-deep-learning-tabutar-data-con-imagenes-sinteticas/?referralCode=16B7C59C2E3B0BD249D0>`_
* `PyTorch and TensorFlow notebooks in the documentation repository <https://github.com/oeg-upm/TINTOlib-Documentation/tree/main/Notebooks>`_

Articles by topic
-----------------

Each article states the version it was written for. For current parameters and
return values, use the pages of this manual.

Version 1.4.3 and data splits
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

* `Migrating to TINTOlib 1.4.3: New Defaults, Deprecated Parameters and Reproducible Images <https://www.manuelcastillo.eu/blog/2027/01/15-tintolib-1-4-3-migration/>`__. New defaults, exact replacements for deprecated parameters and the settings that reproduce 1.4.2 images.
* `Choosing the Image Size in TINTOlib: Fixed, Square and Compact Canvases <https://www.manuelcastillo.eu/blog/2027/01/16-tintolib-image-size/>`__. How ``image_size`` and ``zoom`` define the canvas, and how to prepare it for CNNs and ViTs.
* `When Two Features Share a Pixel: Feature Relocation in TINTOlib <https://www.manuelcastillo.eu/blog/2027/01/17-tintolib-feature-relocation/>`__. Pixel collisions in TINTO, DeepInsight and Fotomics, and the ``relocate`` options.
* `Fit on TRAIN, Transform Everything: Leakage-Free Synthetic Images with TINTOlib <https://www.manuelcastillo.eu/blog/2027/01/18-tintolib-train-only-fitting/>`__. Fitting on TRAIN only, batch independence and cross-validation without leakage.

Introduction and motivation
~~~~~~~~~~~~~~~~~~~~~~~~~~~

* `Introduction to TINTOlib: Unlocking the Power of Vision Architectures for Tabular Data <https://www.manuelcastillo.eu/blog/2026/05/01-introduction-to-tintolib-tabular-to-image/>`__. Conceptual introduction to the library and to vision models for tabular data.
* `What is TINTOlib and why should we transform tabular data into synthetic images? <https://www.manuelcastillo.eu/blog/2026/05/02-what-is-it-tintolib-synthetic-images/>`__. Motivation and basic encoding workflow.
* `Improving Deep Learning by Exploiting Synthetic Images — Part I: Why Tabular Data Needs Spatial Representations <https://www.manuelcastillo.eu/blog/2026/06/03-improving-deep-learning-exploiting-synthetic-images-part-1/>`__. Reasons for giving tabular features a spatial arrangement.
* `Improving Deep Learning by Exploiting Synthetic Images — Part II: From Synthetic Images to Hybrid Neural Networks <https://www.manuelcastillo.eu/blog/2026/06/04-from-synthetic-images-to-hybrid-neural-networks/>`__. How encoded images feed networks with a visual and a tabular branch.

Encoding methods
~~~~~~~~~~~~~~~~

* `TINTO vs REFINED vs IGTD: Comparing Tabular-to-Image Methods in TINTOlib <https://www.manuelcastillo.eu/blog/2026/06/27-tinto-vs-refined-vs-igtd-comparison/>`__. Compares how the three methods place features. It predates version 1.4.2 and its IGTD intensity scale.
* `From BIE to Correlated BIE in TINTOlib: Floating-Point Encoding and Supervised Feature Ordering <https://www.manuelcastillo.eu/blog/2026/12/12-tintolib-bie-cbie/>`__. IEEE-754 encoding and supervised feature order, written for version 1.4.1.
* `Writing Your Own Tabular-to-Image Encoder with TINTOlib <https://www.manuelcastillo.eu/blog/2027/04/26-tintolib-custom-encoder/>`__. A new encoder on the base classes, with export, persistence and batch independence tests.

Clusters series
~~~~~~~~~~~~~~~

* `Part 1 - From Clusters to Pixels: Unsupervised Synthetic Image Generation in TINTOlib <https://www.manuelcastillo.eu/blog/2026/07/20-clusters-to-pixels-unsupervised-synthetic-images/>`__. Foundations of the Clusters strategies and how to choose one.
* `Part 2 — Distance-Based Encodings in TINTOlib: k-Means, k-Medoids and aggloKNN <https://www.manuelcastillo.eu/blog/2026/07/24-distance-based-encodings-kmeans-kmedoids-aggloknn/>`__. Explains the k-means, k-medoids and aggloKNN encodings.
* `Part 3 — Probabilities, Densities and Latent Factors in TINTOlib: gaussianMix, KDE and Factor Analysis <https://www.manuelcastillo.eu/blog/2026/08/06-probabilities-densities-latent-factors-gaussianmix-kde-factor/>`__. Explains mixture probabilities, feature densities and latent factor scores.
* `Part 4 — RGB Fusion and Structural Stability in TINTOlib: mixMethod and SSIM-Based Automatic Selection <https://www.manuelcastillo.eu/blog/2026/08/08-rgb-fusion-structural-stability-mixmethod-ssim/>`__. Explains channel fusion and the SSIM criterion behind ``n_clusters="auto"``.

Export and pixel values
~~~~~~~~~~~~~~~~~~~~~~~

* `Comparable PNG Images in TINTOlib: Fixed Scales with png_clip and clip_bars <https://www.manuelcastillo.eu/blog/2027/02/19-tintolib-png-fixed-scale/>`__. When two PNG files are comparable and what clipping removes.
* `From PNG to NumPy and Back: What Each Conversion Keeps <https://www.manuelcastillo.eu/blog/2027/02/20-tintolib-png-npy-conversion/>`__. Exact pixel round trips, quantization error, layouts, metadata and folder conversion.
* `Scaling Rasters with RasterScale: Fit on TRAIN and Keep the Scale with the Model <https://www.manuelcastillo.eu/blog/2027/02/21-tintolib-raster-scale/>`__. Bounds learned on TRAIN, the representations and saving the scale with the model.
* `Beyond PNG: Native Numerical Image Export with TINTOlib <https://www.manuelcastillo.eu/blog/2026/12/13-tintolib-native-image-export/>`__. Native NPY and dual export in version 1.4.1, when seven encoders supported them. Since version 1.4.2 all twelve do.
* `Understanding Pixel Values, Precision and Data Types in TINTOlib <https://www.manuelcastillo.eu/blog/2026/12/14-tintolib-pixel-values-precision/>`__. Pixel values, precision and data types in version 1.4.1. It describes the earlier batch-dependent IGTD scale, which version 1.4.2 replaces with bounds learned on TRAIN.

Models and evaluation
~~~~~~~~~~~~~~~~~~~~~

* `Loading Synthetic Images for Training: Layouts, Memory and Label Alignment <https://www.manuelcastillo.eu/blog/2027/02/22-tintolib-loading-images/>`__. Layouts, channels, memory limits, label alignment and a lazy PyTorch ``Dataset``.
* `Where Did Each Feature Go? Coordinates and Fitted State in TINTOlib <https://www.manuelcastillo.eu/blog/2027/03/23-tintolib-coordinates-fitted-state/>`__. Feature coordinates, pixel queries, collisions, fitted state and persistence.
* `From Image Heatmaps to Feature Attributions with project_attributions <https://www.manuelcastillo.eu/blog/2027/03/24-tintolib-feature-attributions/>`__. Projecting signed attribution maps onto features, residuals and limits of the result.
* `A Complete, Reproducible Tabular-to-Image Workflow with TINTOlib <https://www.manuelcastillo.eu/blog/2027/03/25-tintolib-complete-workflow/>`__. An experiment with TRAIN-only fitting, tabular baselines, several seeds and one TEST evaluation.
* `Hands-on Hybrid Neural Networks with TINTOlib — Part I: From Tabular Data to CNNs, ViTs and Hybrid Models <https://www.manuelcastillo.eu/blog/2026/10/28-tintolib-hands-on-hybrid-networks-part-1/>`__. Notebook walkthrough of CNN, ViT and hybrid models, run before version 1.4.2.
* `Hands-on Hybrid Neural Networks with TINTOlib — Part II: Reliable Evaluation and Explainability <https://www.manuelcastillo.eu/blog/2026/10/28-tintolib-hands-on-hybrid-networks-part-2/>`__. Evaluation and explainability of those models. Its results belong to its own protocol, and it predates ``project_attributions``.

GitHub Repositories
-------------------

* `TINTOlib source code <https://github.com/oeg-upm/TINTOlib>`_
* `TINTOlib documentation <https://github.com/oeg-upm/TINTOlib-Documentation>`_
* `TINTO <https://github.com/oeg-upm/TINTO>`_
* `PermGrad <https://github.com/manwestc/PermGrad>`_

The `PyPI package page <https://pypi.org/project/TINTOlib/>`_ lists
available releases.

Participating Institutions
--------------------------

.. include:: _includes/institutions.inc
