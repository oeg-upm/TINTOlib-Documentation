.. _model-integration:

Deep Learning Integration
=========================

.. Historical HTML fragments are local aliases, not Sphinx labels.

.. raw:: html

   <span id="id1"></span>

Use the problem CSV for targets and relative routes. If you also use
tabular inputs in a hybrid neural network, keep the rows and original
feature columns aligned with the corresponding synthetic images and fit
tabular preprocessing on TRAIN. The dual-export manifest pairs PNG and NPY
with the same zero-based sample index within each output directory.

.. _choose-image-size:

Choose image_size for a CNN or a ViT
------------------------------------

``image_size`` sets the canvas as ``(height, width)`` in pixels before
``zoom``. It is keyword-only, the shape is decided in ``fit`` and
``transform`` does not change it. A single integer raises ``TypeError``.

.. seealso::

   Tutorial: `Choosing the Image Size in TINTOlib: Fixed, Square and Compact Canvases <https://www.manuelcastillo.eu/blog/2027/01/16-tintolib-image-size/>`__.

.. list-table::
   :header-rows: 1
   :widths: 38 27 35

   * - Encoder
     - Default
     - Accepted values
   * - IGTD and REFINED
     - ``"squared"``, by number of features
     - ``"default"``, ``"squared"``, ``"auto"`` or ``(height, width)``
   * - Clusters
     - ``"squared"``, by number of clusters. ``kde`` counts features and ``factor`` its fitted components.
     - ``"default"``, ``"squared"``, ``"auto"`` or ``(height, width)``
   * - TINTO, DeepInsight and Fotomics
     - ``(20, 20)``
     - ``"default"`` or ``(height, width)``
   * - SuperTML
     - ``(224, 224)``
     - ``"default"`` or ``(height, width)``
   * - FeatureWrap
     - ``(8, 8)``
     - ``"default"`` or ``(height, width)``

BIE, BarGraph, DistanceMatrix and Combination have no ``image_size``. Their
size depends on the data and on their own parameters.

``"squared"`` is the smallest square that holds all the items, of side
``ceil(sqrt(n))``. ``"auto"`` is the smallest area with
``height <= width <= 2 * height``, ties to the squarest one. It may be
rectangular, it uses geometry only and it optimizes no metric.

Match the canvas to the model:

* A network with fixed dense layers needs the size that it was built for. A
  network with adaptive pooling accepts other sizes, but each pooling step
  must leave at least one pixel. A small ``"squared"`` canvas, such as 3 by 3,
  cannot be halved twice.
* A ViT needs a height and a width that are multiples of the patch side. Set
  such an ``image_size``, or pad the batch when you load it.
* If the network needs square inputs, avoid ``"auto"`` or check the shape that
  it produced in ``spatial_metadata_``.

An explicit canvas must hold all the items. In IGTD, REFINED, Clusters and
FeatureWrap, ``fit`` raises ``ValueError`` otherwise, as SuperTML equal font
does for its cells. In TINTO, DeepInsight and Fotomics, only an explicit
``relocate`` requires one pixel per feature.

.. code-block:: python

   from TINTOlib.tinto import TINTO
   from TINTOlib.igtd import IGTD

   # A multiple of a 4 by 4 patch
   encoder = TINTO(image_size=(16, 16))

   # A canvas chosen from the data, which can be rectangular
   compact = IGTD(image_size="auto")

Load a batch
------------

After completing :doc:`quickstart`, use the checked TINTO arrays
``x_train``, ``x_validation`` and their target vectors. The tutorial loads
scalar NPY as NCHW ``float32`` without dividing by 255. ``load_images``
keeps the order of the paths and adds no normalization on its own.

* **Layout.** For a channels-last model, load with ``output_layout="HWC"``
  to obtain NHWC.
* **Channels.** ``channels=3`` replicates a single channel. For opaque RGBA
  PNGs, request ``drop_opaque_alpha=True`` to load three channels.
* **Scaling.** Set ``divisor=255`` only for a pixel-scale raster when the
  model needs floats from 0 to 1, and divide only once in the whole
  pipeline. Leave it unset for floats that are already scaled.
* **Native NPY.** Choose the preprocessing from the values of the encoder.
  If you fit :ref:`raster-scaling`, use TRAIN only and reuse the scale.
* **Consistency.** Use the same representation, axis order, dtype and
  preprocessing in every split.

See :ref:`io-load-image`, :ref:`io-load-images` and :ref:`scale-transform`
for all loading and scaling options.

.. seealso::

   Tutorial: `Loading Synthetic Images for Training: Layouts, Memory and Label Alignment <https://www.manuelcastillo.eu/blog/2027/02/22-tintolib-loading-images/>`__.

Native float NPY and its visualization PNG can have different values and
channel counts. For a comparison that holds decoded pixels fixed across
file formats, save the same ``uint8`` raster to PNG and NPY using
``save_raster`` and load both with the same explicit options.

Convolutional Neural Networks (CNNs)
------------------------------------

A CNN can extract spatial features from encoded rasters. Configure its input
layer for the raster's channel count and the tensor layout expected by the
framework. Pooling or a prediction head can map visual features to class
scores or a regression output.

.. raw:: html

   <span id="id2"></span>

.. figure:: /_static/architectures/tabular-to-image-cnn.webp
   :name: integration-tabular-to-image-cnn
   :target: _static/architectures/tabular-to-image-cnn.webp
   :alt: A synthetic image passes through four convolutional stages and a fully connected prediction head.
   :class: architecture-illustration

   Maintainer-supplied illustration of a CNN workflow on synthetic images.
   Layer sizes in the diagram are illustrative.

Vision Transformers (ViTs)
--------------------------

A ViT typically partitions the encoded raster into patches and operates on
a sequence of patch embeddings. Match patch geometry, input size and
channels to the selected implementation.

.. raw:: html

   <span id="id3"></span>

.. figure:: /_static/architectures/tabular-to-image-vit.webp
   :name: integration-tabular-to-image-vit
   :target: _static/architectures/tabular-to-image-vit.webp
   :alt: Synthetic image patches are projected and given positional embeddings. A transformer processes the tokens and sends its class token to the prediction head.
   :class: architecture-illustration

   Maintainer-supplied illustration of a ViT workflow on synthetic images.

.. _model-hybrid:

Hybrid Neural Networks
----------------------

A hybrid model can take each observation through two paths: a CNN or ViT
processes its synthetic image and a tabular branch, such as an MLP, processes
its numeric features. The two representations are fused before a
classification or regression head. Keep the paired observations aligned
and use the training split to fit branch preprocessing.

.. raw:: html

   <span id="id4"></span>

.. figure:: /_static/architectures/hybrid-cnn-vit-mlp.webp
   :name: integration-hybrid-cnn-vit-mlp
   :target: _static/architectures/hybrid-cnn-vit-mlp.webp
   :alt: A visual branch processes synthetic images and a tabular branch processes the original features. Their representations join before prediction.
   :class: architecture-illustration

   Maintainer-supplied illustration of hybrid integration with a visual
   branch, a tabular branch and feature fusion. Choose a CNN or a ViT
   for the visual branch according to the model being implemented.

TINTOlib provides the encoding and raster utilities. Model architectures
and layer dimensions are selected in the downstream framework.
See :ref:`tutorials-and-courses` for code examples and
:doc:`publications` for research context.

Relate a model back to its features
-----------------------------------

If an explanation method gives one signed value per raster cell,
``project_attributions`` can add those values per tabular feature for the
mapping encoders. The map must be aligned with the encoder grid. See
:ref:`inspect-attribution` for an example and its limits.

.. seealso::

   Tutorial: `From Image Heatmaps to Feature Attributions with project_attributions <https://www.manuelcastillo.eu/blog/2027/03/24-tintolib-feature-attributions/>`__.

.. _model-forward-demos:

PyTorch forward demonstrations
------------------------------

The following blocks run in order with synthetic tensors. They
illustrate input and output contracts, independently of the layer sizes
in the figures.

.. code-block:: python

   import torch
   from torch import nn

   rng = torch.Generator().manual_seed(42)
   images = torch.randn(4, 1, 16, 16, generator=rng)
   features = torch.randn(4, 12, generator=rng)

   cnn_features = nn.Sequential(
       nn.Conv2d(1, 8, kernel_size=3, padding=1),
       nn.ReLU(),
       nn.AdaptiveAvgPool2d((2, 2)),
       nn.Flatten(),
   )
   cnn = nn.Sequential(cnn_features, nn.Linear(32, 2))
   cnn_logits = cnn(images)  # Shape (4, 2)

For the ViT example, a convolution creates non-overlapping 4 by 4 patch
embeddings. Both spatial dimensions are multiples of the patch side.
The embedding width is divisible by the number of attention heads. This
example averages patch tokens. The supplied ViT diagram uses a CLS token.

.. code-block:: python

   class PatchFeatures(nn.Module):
       def __init__(self):
           super().__init__()
           self.patches = nn.Conv2d(1, 16, kernel_size=4, stride=4)
           self.position = nn.Parameter(torch.zeros(1, 16, 16))
           self.encoder = nn.TransformerEncoderLayer(
               d_model=16, nhead=4, dim_feedforward=32, dropout=0.0,
               batch_first=True,
           )

       def forward(self, rasters):
           tokens = self.patches(rasters).flatten(2).transpose(1, 2)
           return self.encoder(tokens + self.position).mean(dim=1)

   vit_features = PatchFeatures()
   vit = nn.Sequential(vit_features, nn.Linear(16, 2))
   vit_logits = vit(images)  # Shape (4, 2)

The hybrids use the feature extractors from those two blocks before
their prediction heads. Each tabular row corresponds to the same
observation as its raster and contains features only.

.. code-block:: python

   class Hybrid(nn.Module):
       def __init__(self, visual, visual_width):
           super().__init__()
           self.visual = visual
           self.tabular = nn.Sequential(nn.Linear(12, 8), nn.ReLU())
           self.head = nn.Linear(visual_width + 8, 2)

       def forward(self, rasters, values):
           fused = torch.cat((self.visual(rasters), self.tabular(values)), dim=1)
           return self.head(fused)

   cnn_mlp = Hybrid(cnn_features, 32)
   vit_mlp = Hybrid(vit_features, 16)
   cnn_mlp_logits = cnn_mlp(images, features)  # Fusion (4, 40), logits (4, 2)
   vit_mlp_logits = vit_mlp(images, features)  # Fusion (4, 24), logits (4, 2)

For regression, replace the two-logit heads with a single linear output
and train against continuous targets using a regression loss. These
forward demonstrations do not measure predictive performance.

Blog & Tutorials
----------------

* `A Complete, Reproducible Tabular-to-Image Workflow with TINTOlib <https://www.manuelcastillo.eu/blog/2027/03/25-tintolib-complete-workflow/>`__. An experiment with TRAIN-only fitting, tabular baselines, several seeds and one TEST evaluation.
* `Introduction to TINTOlib: Unlocking the Power of Vision Architectures for Tabular Data <https://www.manuelcastillo.eu/blog/2026/05/01-introduction-to-tintolib-tabular-to-image/>`__. Conceptual introduction to the library and to vision models for tabular data.
* `Improving Deep Learning by Exploiting Synthetic Images — Part I: Why Tabular Data Needs Spatial Representations <https://www.manuelcastillo.eu/blog/2026/06/03-improving-deep-learning-exploiting-synthetic-images-part-1/>`__. Reasons for giving tabular features a spatial arrangement.
* `Improving Deep Learning by Exploiting Synthetic Images — Part II: From Synthetic Images to Hybrid Neural Networks <https://www.manuelcastillo.eu/blog/2026/06/04-from-synthetic-images-to-hybrid-neural-networks/>`__. How encoded images feed networks with a visual and a tabular branch.
* `Hands-on Hybrid Neural Networks with TINTOlib — Part I: From Tabular Data to CNNs, ViTs and Hybrid Models <https://www.manuelcastillo.eu/blog/2026/10/28-tintolib-hands-on-hybrid-networks-part-1/>`__. Notebook walkthrough of CNN, ViT and hybrid models, run before version 1.4.2.
* `Hands-on Hybrid Neural Networks with TINTOlib — Part II: Reliable Evaluation and Explainability <https://www.manuelcastillo.eu/blog/2026/10/28-tintolib-hands-on-hybrid-networks-part-2/>`__. Evaluation and explainability of those models. Its results belong to its own protocol, and it predates ``project_attributions``.
* `Beyond PNG: Native Numerical Image Export with TINTOlib <https://www.manuelcastillo.eu/blog/2026/12/13-tintolib-native-image-export/>`__. Native NPY and dual export in version 1.4.1, when seven encoders supported them. Since version 1.4.2 all twelve do.
* `Understanding Pixel Values, Precision and Data Types in TINTOlib <https://www.manuelcastillo.eu/blog/2026/12/14-tintolib-pixel-values-precision/>`__. Pixel values, precision and data types in version 1.4.1. It describes the earlier batch-dependent IGTD scale, which version 1.4.2 replaces with bounds learned on TRAIN.
