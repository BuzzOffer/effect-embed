from .base import BaseEffect
import random
import numpy as np

class GlitchEffect(BaseEffect):
    effect_id = "glitch"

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
                current_pixel = img_np[y, x][:3]
                red, green, blue = current_pixel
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
                            next_px = img_np[vertical_index, x][:3]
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