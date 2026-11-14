import cv2
import numpy as np
from abc import ABC, abstractmethod

class BaseDecoder(ABC):
    @abstractmethod
    def decode(self, img_np: np.ndarray) -> bytearray:
        pass

class GlitchDecoder(BaseDecoder):
    def decode(self, img_np: np.ndarray) -> bytearray:
        threshold = 100
        height, width, channels = img_np.shape
        total_pixels = width * height

        modified_cols = [False] * width
        modified_px = [False] * total_pixels

        extracted_bytes = bytearray()
        current_byte = 0
        bit_offset = 0

        for y in range(height):
            for x in range(width):
                current_pixel = img_np[y, x]
                red, green, blue, alpha = current_pixel
                pixel_index = x + (y * width)

                if modified_px[pixel_index]:
                    continue

                avg_px_value = (int(red) + int(green) + int(blue)) // 3
                if avg_px_value >= threshold:
                    modified_px[pixel_index] = True
                    x = pixel_index % width
                    if not modified_cols[x]:
                        count = 0
                        vertical_index = y + 1
                        while vertical_index < height:
                            next_px = img_np[vertical_index, x]
                            if (next_px == current_pixel).all():
                                count += 1
                                modified_px[x + (vertical_index * width)] = True
                                vertical_index += 1
                            else:
                                break
                        bit_extracted = -1
                        if count == 101:
                            bit_extracted = 0
                        elif count == 130:
                            bit_extracted = 1
                        if bit_extracted != -1:
                            current_byte = current_byte | (bit_extracted << bit_offset)
                            bit_offset += 1

                            if bit_offset == 8:
                                extracted_bytes.insert(0, current_byte)
                                bit_offset = 0
                                current_byte = 0
                        modified_cols[x] = True
        return extracted_bytes

class CollageDecoder(BaseDecoder):
    def decode(self, img_np: np.ndarray) -> bytearray:
        height, width, channels = img_np.shape

        #cells are subimages
        cell_height = height // 3

        extracted_bytes = bytearray()
        current_byte = 0
        bit_offset = 0

        for y in range(height):
            for x in range(width):
                #calculate row of images this pixel belongs to
                row = min(y // cell_height, 2)

                #start and end Y coords for current subimage
                cell_start_Y = row * cell_height
                cell_end_Y = height - 1 if row == 2 else (row + 1) * cell_height - 1

                is_horizontal_border = y == cell_start_Y or y == cell_end_Y

                if not is_horizontal_border:
                    continue

                #only read blue value
                blue_val = img_np[y, x, 2]
                if blue_val == 100:
                    extracted_bit = 0
                elif blue_val == 70:
                    extracted_bit = 1
                else:
                    break
                
                current_byte = current_byte | (extracted_bit << bit_offset)
                bit_offset += 1

                if bit_offset == 8:
                    extracted_bytes.insert(0, current_byte)
                    bit_offset = 0
                    current_byte = 0
        return extracted_bytes

def get_decoder(effect_type: str) -> BaseDecoder:
    decoders = {
        "glitch": GlitchDecoder(),
        "collage": CollageDecoder(),
    }

    if effect_type not in decoders:
        raise ValueError(f"Unsupported effect: {effect_type}")

    return decoders[effect_type]