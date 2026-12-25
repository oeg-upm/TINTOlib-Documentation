.. _welcome-to-tintolib-s-documentation:

From Tabular Data to Synthetic Images
=====================================

.. meta::
   :description: TINTOlib 1.4.3 documentation for tabular-to-images encoding, numerical raster export and model inspection.
   :keywords: tabular-to-images, synthetic images, encoded images, tabular data, computer vision, deep learning, hybrid neural networks

.. image:: /_static/branding/tintolib.svg
   :alt: TINTOlib logo
   :class: tinto-hero-logo

.. container:: tinto-intro

   A unified Python framework for tabular-to-images encoding, computer vision and hybrid neural networks.

.. code-block:: bash

   pip install TINTOlib

.. container:: tinto-link-bar

   * `Blog & Tutorials <https://www.manuelcastillo.eu/blog/>`__
   * `GitHub <https://github.com/oeg-upm/TINTOlib>`__
   * `PyPI <https://pypi.org/project/TINTOlib/>`__
   * `Benchmark <https://oeg-upm.github.io/TINTOlib/>`__
   * :ref:`Primary software citation <primary-software-citation>`

TINTOlib provides twelve Python encoder classes across three families.
Each synthetic image represents an input observation. The library supports
classification, regression and unsupervised workflows. Check each method's
input requirements when choosing an encoder.

Version 1.4.3 changes some defaults and deprecates some parameters. If you
are updating from 1.4.2, read :doc:`migration_1_4_3`.

.. figure:: /_static/branding/encoding-workflow.svg
   :alt: Tabular data splits into a TINTOlib encoding branch followed by a CNN or ViT, and a feature-vector branch followed by an MLP. Both branches enter fusion before prediction.
   :class: tinto-flow

   Conceptual hybrid model. TINTOlib encodes tabular data as synthetic
   images for the visual branch. The MLP receives a separate feature
   vector from the tabular data. A CNN or ViT can also be used on its
   own. See :ref:`model-integration`.

.. raw:: html

   <div id="tintolib-stats" aria-live="polite"></div>
   <script src="_static/tintolib-stats.js" defer></script>

.. _contents:

Explore the manual
------------------

.. container:: tinto-grid

   .. container:: tinto-card

      :doc:`Getting Started <quickstart>`

      Install TINTOlib and encode a training and validation split.

   .. container:: tinto-card

      :ref:`Synthetic Image Encoders <encoder-families>`

      Choose a family and compare encoding mechanisms.

   .. container:: tinto-card

      :doc:`User Guide <user_guide>`

      Export, inspect, convert and scale rasters for model input.

   .. container:: tinto-card

      :doc:`API Reference <api>`

      Find by purpose what the library offers. See also the
      :doc:`properties and methods of each encoder <encoder_members>`.

   .. container:: tinto-card

      :doc:`Research & Publications <publications>`

      Cite the library and find associated publications.

   .. container:: tinto-card

      :ref:`Tutorials & Courses <tutorials-and-courses>`

      Find notebooks, videos and hands-on courses.

.. _encoder-families:

Encoder families
----------------

.. container:: tinto-grid

   .. container:: tinto-card

      :doc:`learned_feature_layouts`

      Six classes that place or order features using fitted relationships,
      including supervised cBIE.

   .. container:: tinto-card

      :doc:`instance_centric_encoding`

      One class, Clusters, offers seven strategies based on distances,
      probabilities, densities, latent factors or multiple channels.

   .. container:: tinto-card

      :doc:`direct_encoding`

      Five classes that encode values using predefined visual constructions.

Blog & Tutorials
----------------

* `Migrating to TINTOlib 1.4.3: New Defaults, Deprecated Parameters and Reproducible Images <https://www.manuelcastillo.eu/blog/2027/01/15-tintolib-1-4-3-migration/>`__. New defaults, exact replacements for deprecated parameters and the settings that reproduce 1.4.2 images.
* `A Complete, Reproducible Tabular-to-Image Workflow with TINTOlib <https://www.manuelcastillo.eu/blog/2027/03/25-tintolib-complete-workflow/>`__. An experiment with TRAIN-only fitting, tabular baselines, several seeds and one TEST evaluation.
* `Introduction to TINTOlib: Unlocking the Power of Vision Architectures for Tabular Data <https://www.manuelcastillo.eu/blog/2026/05/01-introduction-to-tintolib-tabular-to-image/>`__. Conceptual introduction to the library and to vision models for tabular data.
* `What is TINTOlib and why should we transform tabular data into synthetic images? <https://www.manuelcastillo.eu/blog/2026/05/02-what-is-it-tintolib-synthetic-images/>`__. Motivation and basic encoding workflow.
* `Improving Deep Learning by Exploiting Synthetic Images — Part I: Why Tabular Data Needs Spatial Representations <https://www.manuelcastillo.eu/blog/2026/06/03-improving-deep-learning-exploiting-synthetic-images-part-1/>`__. Reasons for giving tabular features a spatial arrangement.

:ref:`tutorials-and-courses` lists every article by topic.

Participating Institutions
--------------------------

.. include:: _includes/institutions.inc

.. toctree::
   :hidden:
   :caption: Getting Started
   :maxdepth: 1

   Overview <self>
   Installation <installation>
   Quickstart <quickstart>

.. toctree::
   :hidden:
   :caption: Synthetic Image Encoders
   :maxdepth: 2

   learned_feature_layouts
   instance_centric_encoding
   direct_encoding

.. toctree::
   :hidden:
   :caption: User Guide
   :maxdepth: 2

   user_guide

.. toctree::
   :hidden:
   :caption: API Reference
   :maxdepth: 2

   API overview <api>
   Encoder properties and methods <encoder_members>
   Model inspection and spatial attribution <model_inspection>
   Raster I/O and conversion <image_conversion>
   Raster scaling <raster_scaling>
   Base classes <baseclasses>
   custom_encoders

.. toctree::
   :hidden:
   :caption: Research & Resources
   :maxdepth: 1

   publications
   resources

.. toctree::
   :hidden:
   :caption: Project Information
   :maxdepth: 1

   changelog
   migration_1_4_3
   contributing
