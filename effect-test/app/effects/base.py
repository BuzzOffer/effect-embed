from abc import ABC, abstractmethod
import numpy as np

class BaseEffect(ABC):
    _effect_list = {}

    def __init_subclass__(cls, **kwargs):
        super().__init_subclass__(**kwargs)
        if not getattr(cls, "effect_id", None):
            raise TypeError(f"{cls.__name__} must have an effect_id attribute")

        BaseEffect._effect_list[cls.effect_id] = cls

    @classmethod
    def get_effect(cls, effect_id):
        effect_cls = cls._effect_list.get(effect_id)
        if not effect_cls:
            raise ValueError(f"No effect registered for {effect_id}")
        return effect_cls
    
    @abstractmethod
    def encode(self, img_np: np.ndarray, payload: bytes) -> np.ndarray:
        pass

    @abstractmethod
    def decode(self, img_np: np.ndarray) -> bytearray:
        pass