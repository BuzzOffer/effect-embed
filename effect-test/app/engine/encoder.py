import cv2
import numpy as np
import random
from abc import ABC, abstractmethod

class BaseEncoder(ABC):
    @abstractmethod
    def encode(self, img_np: np.ndarray, payload: bytes) -> np.ndarray:
        pass

class GlitchEncoder(BaseEncoder):
    def encode(self, img_np, payload):
        threshold = 100
        extension_length = 0
        height, width, channels = img_np.shape
        total_pixels = width * height

        modified_cols = [False] * width
        modified_px = [False] * total_pixels

        data_byte_idx = len(payload) - 1
        data_bit_offset = 0
        total_data_bits = len(payload) * 8
        bits_embedded = 0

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

                    column_index = pixel_index % width #current column
                    count = 0
                    if bits_embedded >= total_data_bits:
                        extension_length = random.randint(1, 50)
                    elif modified_cols[column_index]:
                        extension_length = random.randint(1, 50)
                    else:
                        current_byte = int(payload[data_byte_idx]) & 0xFF
                        data_bit = (current_byte >> data_bit_offset) & 1
                        if data_bit == 0:
                            extension_length = 101
                        else:
                            extension_length = 130

                        bits_embedded += 1
                        data_bit_offset += 1
                        if data_bit_offset == 8:
                            data_bit_offset = 0
                            data_byte_idx -= 1

                    vertical_idx = y + 1
                    while count != extension_length and vertical_idx < height:
                        img_np[vertical_idx, x] = (red, green, blue, alpha)
                        modified_px[x + (vertical_idx * width)] = True
                        count += 1
                        vertical_idx += 1

                    if extension_length == 101 or extension_length == 130:
                        if count != extension_length:
                            vertical_idx -= 1
                            img_np[vertical_idx, x] = (255, 0, 255, alpha)
                    if vertical_idx < height:
                        if (img_np[vertical_idx, x] == current_pixel).all():
                            img_np[vertical_idx, x] = (random.randint(0, 255), random.randint(0, 255), random.randint(0, 255), alpha)

                    modified_cols[column_index] = True
        return img_np

class CollageEncoder(BaseEncoder):
    def encode(self, img_np, payload):
        height, width, channels = img_np.shape

        color_y = (255, 255, 0, 255)
        color_x = (255, 150, 0, 255)
        color_a = (255, 150, 100, 255)
        color_b = (255, 150, 70, 255)

        #cells are subimages
        cell_width = width // 5
        cell_height = height // 3

        data_byte_index = len(payload) - 1
        data_bit_offset = 0
        total_data_bits = len(payload) * 8
        bits_embedded = 0

        for y in range(height):
            for x in range(width):
                #calculate which subimage this pixel belongs to
                col = min(x // cell_width, 4)
                row = min(y // cell_height, 2)

                #start and end X coords for current subimage
                cell_start_X = col * cell_width
                cell_end_X = width - 1 if col == 4 else (col + 1) * cell_width - 1
                #start and end Y coords for current subimage
                cell_start_Y = row * cell_height
                cell_end_Y = height - 1 if row == 2 else (row + 1) * cell_height - 1

                #check if current pixel is part of border pixels
                is_vertical_border = x == cell_start_X or x == cell_end_X
                is_horizontal_border = y == cell_start_Y or y == cell_end_Y

                #create borders and embed data
                if is_horizontal_border:
                    if bits_embedded < total_data_bits:
                        current_byte = int(payload[data_byte_index]) & 0xFF
                        data_bit = (current_byte >> data_bit_offset) & 1
                        if data_bit == 0:
                            img_np[y, x] = color_a
                        else:
                            img_np[y, x] = color_b
                        bits_embedded += 1
                        data_bit_offset += 1
                        if data_bit_offset == 8:
                            data_bit_offset = 0
                            data_byte_index -= 1
                    else:
                        img_np[y, x] = color_x
                elif is_vertical_border:
                    img_np[y, x] = color_y
        return img_np

def get_encoder(effect_type: str) -> BaseEncoder:
    encoders = {
        "glitch": GlitchEncoder(),
        "collage": CollageEncoder()
    }

    if effect_type not in encoders:
        raise ValueError(f"Unsupported effect: {effect_type}")

    return encoders[effect_type]