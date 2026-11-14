import importlib
import pkgutil
from .base import BaseEffect

for _, effect_name, _ in pkgutil.iter_modules(__path__):
    if effect_name != "base":
        importlib.import_module(f"{__name__}.{effect_name}")

__all__ = ["BaseEffect"]