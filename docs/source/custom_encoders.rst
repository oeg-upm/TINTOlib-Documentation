.. _custom-encoders:

Write your own encoder
======================

.. meta::
   :description: Subclass the TINTOlib base classes to write an encoder with PNG, NPY and dual export.

Subclass :py:class:`~TINTOlib.abstractImageMethod.AbstractImageMethod`, or
:py:class:`~TINTOlib.mappingMethod.MappingMethod` if your method places each
feature on one pixel. The base class loads the data, applies ``transformer``,
checks the columns, names the files, writes the problem CSV and saves or loads
the model. :doc:`baseclasses` documents both classes.

.. seealso::

   Tutorial with a complete encoder: `Writing Your Own Tabular-to-Image Encoder with TINTOlib <https://www.manuelcastillo.eu/blog/2027/04/26-tintolib-custom-encoder/>`__.

What every subclass implements
------------------------------

.. code-block:: python

   import numpy as np
   from PIL import Image
   from TINTOlib.abstractImageMethod import AbstractImageMethod

   class Strip(AbstractImageMethod):
       def __init__(self, problem=None, verbose=False, transformer=None, format="png"):
           super().__init__(problem=problem, verbose=verbose, transformer=transformer, format=format)

       def _fitAlg(self, x, y):          # learn from TRAIN only
           self.width = x.shape[1]

       def _transformAlg(self, x, y):    # one image per row
           for i, row in enumerate(x.to_numpy()):
               image = np.uint8(np.clip(row, 0, 1) * 255).reshape(1, self.width)
               self._save_image(image, None if y is None else y.iloc[i], i)

       def _img_to_file(self, image_matrix, file):   # PNG
           Image.fromarray(image_matrix).save(file)

* ``_fitAlg(x, y)`` and ``_transformAlg(x, y)`` receive the transformed features
  as a DataFrame. ``y`` is ``None`` with ``problem="unsupervised"``.
* Call ``self._save_image(image, target, index)`` once per sample. It builds the
  path, in a class subfolder or in ``images``, calls your writer and records the
  route.
* ``saveHyperparameters`` pickles the attributes that ``_fitAlg`` sets, so keep
  them picklable.

The encoder is then used like the built-in ones.

.. code-block:: python

   import pandas as pd

   train = pd.DataFrame({"a": [0.2, 0.6], "b": [0.7, 0.3], "class_id": [0, 1]})
   encoder = Strip()
   encoder.fit(train)
   encoder.transform(train, "strips")

NPY export
----------

``format="npy"`` is refused with ``ValueError`` unless
``_supports_npy_export()`` returns ``True``; the default is ``False``. The method
only declares the capability, which is checked in the constructor, when a model
is loaded and before writing. When you declare it, ``_img_to_file`` receives a
path that ends in ``.npy`` and must write the NPY itself.

.. code-block:: python

   class StripNPY(Strip):
       def _supports_npy_export(self):
           return True

       def _img_to_file(self, image_matrix, file):
           if self.format == "npy":
               np.save(file, image_matrix, allow_pickle=False)
           else:
               Image.fromarray(image_matrix).save(file)

By default the NPY path is not checked for symbolic links and the write is not
atomic. Return ``True`` from ``_strict_npy_destination_guard()`` to have the base
class check the destination and write the CSV atomically.

Dual export
-----------

Declare ``_supports_dual_export()`` and implement
``_img_to_files(image_matrix, png_file, npy_file)``.

.. code-block:: python

   class StripBoth(StripNPY):
       def _supports_dual_export(self):
           return True

       def _img_to_files(self, image_matrix, png_file, npy_file):
           Image.fromarray(image_matrix).save(png_file, format="PNG")
           np.save(npy_file, image_matrix, allow_pickle=False)

The output folder must be new or empty. Create exactly those two files, both new:
the base class records them so that a failure removes the whole export. It does
not make your two writes atomic.

Subclasses of MappingMethod
---------------------------

``MappingMethod`` already writes PNG, NPY and both from a two-dimensional array.
Its ``_supports_npy_export`` and ``_supports_dual_export`` return ``True`` only
while you do not override ``_img_to_file``. If you override it, declare them and
implement ``_img_to_files`` as above.

Column check
------------

``transform`` rejects columns that differ from those of ``fit``. There is nothing
to implement. If you override ``loadHyperparameters`` without calling the base
class, the check is not restored for loaded models.
