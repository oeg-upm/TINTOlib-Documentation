.. _welcome-to-tintolib-s-documentation:

From Tabular Data to Synthetic Images
=====================================

.. meta::
   :description: TINTOlib 1.4.1 documentation for tabular-to-images encoding and numerical raster export.
   :keywords: tabular-to-images, synthetic images, encoded images, tabular data, computer vision, deep learning, hybrid neural networks

.. image:: /_static/branding/tintolib.svg
   :alt: TINTOlib logo
   :class: tinto-hero-logo

.. container:: tinto-intro

   A unified Python framework for tabular-to-images encoding, computer vision and hybrid neural networks.

.. code-block:: bash

   pip install TINTOlib

`GitHub <https://github.com/oeg-upm/TINTOlib>`_ ·
`PyPI <https://pypi.org/project/TINTOlib/>`_ ·
`Benchmark <https://oeg-upm.github.io/TINTOlib/>`_ ·
:ref:`Primary software citation <primary-software-citation>`

TINTOlib provides twelve Python encoder classes across three families.
Each synthetic image represents an input observation. The library supports
classification, regression and unsupervised workflows. Check each method's
input requirements when choosing an encoder.

.. figure:: /_static/branding/encoding-workflow.svg
   :alt: Tabular data splits into a TINTOlib encoding branch followed by a CNN or ViT, and a feature-vector branch followed by an MLP. Both branches enter fusion before prediction.
   :class: tinto-flow

   Conceptual hybrid model. TINTOlib encodes tabular data as synthetic
   images for the visual branch. The MLP receives a separate feature
   vector from the tabular data. A CNN or ViT can also be used on its
   own. See :ref:`model-integration`.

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

      Export, convert and scale rasters for model input.

   .. container:: tinto-card

      :doc:`API Reference <api>`

      Find encoder classes, shared methods and raster utilities.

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

   API Reference <api>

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
   contributing
