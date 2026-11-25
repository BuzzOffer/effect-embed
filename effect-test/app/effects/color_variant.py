from .base import BaseEffect
from app.utils.effect_utils import split_image_into_grids, get_current_bit, merge_subimages, calculate_combined_payload
import math
import random

class ColorVariantEffect(BaseEffect):
    effect_id = "color_variant"

    def encode(self, img_np, payload):
        grid_images, grid_rows_and_cols = split_image_into_grids(img_np)
        threshold = 30

        total_grids = len(grid_images)
        total_data_bits = len(payload) * 8
        
        combined_payload = calculate_combined_payload(payload, total_data_bits, total_grids)

        data_byte_idx = len(combined_payload) - 1
        data_bit_offset = 0
        bits_embedded = 0

        for grid_img in grid_images:
            grid_h, grid_w = grid_img.shape[:2]
            data_bit = get_current_bit(combined_payload, data_byte_idx, data_bit_offset)

            if data_bit == 1:
                for y in range(grid_h):
                    for x in range(grid_w):
                        red, green, blue, alpha = grid_img[y, x]
                        new_red = min(255, int(max(blue, green)) + threshold) #modify red to be higher than green using threshold
                        new_green = green
                        if green > 250:
                            new_green -= threshold
                        new_blue = random.randint(0, 253)
                        grid_img[y, x] = (new_red, new_green, new_blue, alpha)
            else:
                for y in range(grid_h):
                    for x in range(grid_w):
                        red, green, blue, alpha = grid_img[y, x]
                        new_green = min(255, int(max(blue, red)) + threshold) #modify red to be higher than green using threshold
                        new_red = red
                        if red > 250:
                            new_red -= threshold
                        new_blue = random.randint(0, 253)
                        grid_img[y, x] = (new_red, new_green, new_blue, alpha)

            self._set_white_borders(grid_img, grid_h, grid_w)
            bits_embedded += 1
            data_bit_offset += 1
            if data_bit_offset == 8:
                data_bit_offset = 0
                data_byte_idx -= 1

        if bits_embedded < total_data_bits + 16:
            raise ValueError("Not all bits are embedded")

        result_img_np = merge_subimages(grid_images, grid_rows_and_cols, grid_rows_and_cols)
        return result_img_np

    def decode(self, img_np):
        grid_images, grid_rows_and_cols = split_image_into_grids(img_np)
        extracted_bytes = bytearray()
        payload_length_bytes = bytearray()
        current_byte = 0
        bit_offset = 0

        for header_cell in range(16):
            extracted_bit = self._extract_data(grid_images[header_cell])

            current_byte = current_byte | (extracted_bit << bit_offset)
            bit_offset += 1

            if bit_offset == 8:
                payload_length_bytes.insert(0, current_byte)
                bit_offset = 0
                current_byte = 0

        payload_length = int.from_bytes(payload_length_bytes, "big")
        #16 is length of the header
        for grid in grid_images[16:payload_length+16]:
            extracted_bit = self._extract_data(grid)

            current_byte = current_byte | (extracted_bit << bit_offset)
            bit_offset += 1

            if bit_offset == 8:
                extracted_bytes.insert(0, current_byte)
                bit_offset = 0
                current_byte = 0

        return extracted_bytes

    def _set_white_borders(self, grid_img, height, width):
        for x in range(width):
            grid_img[0, x] = (255, 255, 255, 255)
            grid_img[height - 1, x] = (255, 255, 255, 255)

        for y in range(height):
            grid_img[y, 0] = (255, 255, 255, 255)
            grid_img[y, width - 1] = (255, 255, 255, 255)

    def _extract_data(self, grid_img):
        grid_h, grid_w = grid_img.shape[:2]
        margin_x = math.ceil(grid_w * 0.1)
        margin_y = math.ceil(grid_h * 0.1)
        majority_count = (grid_w * grid_h) // 4

        #center coords
        center_x = grid_w // 2
        center_y = grid_h // 2

        extracted_data = []

        r, g, b = grid_img[center_y, center_x][:3]
        if r > g:
            extracted_data.append(1)
        else:
            extracted_data.append(0)

        for i in range(majority_count):
            random_x = random.randint(margin_x, grid_w - margin_x - 1)
            random_y = random.randint(margin_y, grid_h - margin_y - 1)

            r, g, b = grid_img[random_y, random_x][:3]
            if r > g:
                extracted_data.append(1)
            else:
                extracted_data.append(0)

        extracted_bit = max(set(extracted_data), key=extracted_data.count)

        return extracted_bit