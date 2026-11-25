from .base import BaseEffect
from app.utils.effect_utils import split_image_into_grids, get_current_bit, merge_subimages, calculate_combined_payload
import math
import random
from PIL import Image
import numpy as np

class MaintainShrinkEffect(BaseEffect):
    effect_id = "maintain_shrink"

    image_threshold = 249
    resize_ratio = 0.77
    edge_ratio = (1 - resize_ratio) / 2 #the ratio of each edge to the image
    white_fraction = 0.50 #threshold to decide if image has white edges

    def encode(self, img_np, payload):
        grid_images, grid_rows_and_cols = split_image_into_grids(img_np)

        total_grids = len(grid_images)
        total_data_bits = len(payload) * 8
        
        combined_payload = calculate_combined_payload(payload, total_data_bits, total_grids)

        data_byte_idx = len(combined_payload) - 1
        data_bit_offset = 0
        bits_embedded = 0

        for grid_img in grid_images:
            grid_h, grid_w, grid_channels = grid_img.shape

            data_bit = get_current_bit(combined_payload, data_byte_idx, data_bit_offset)

            if data_bit == 1:
                new_width = int(grid_w * self.resize_ratio)
                new_height = int(grid_h * self.resize_ratio)

                grid_actual_img = Image.fromarray(grid_img)
                resized_actual_img = grid_actual_img.resize((new_width, new_height),Image.Resampling.BILINEAR)
                resized_np = np.array(resized_actual_img)

                #resize grid
                resized_np = np.clip(resized_np, 0, self.image_threshold)

                #white background
                centered_img = np.full((grid_h, grid_w, grid_channels), 255, dtype=np.uint8)

                x_offset = (grid_w - new_width) // 2
                y_offset = (grid_h - new_height) // 2

                centered_img[y_offset : y_offset + new_height, x_offset : x_offset + new_width] = resized_np

                grid_img[:] = centered_img

            else:
                grid_img[:] = np.clip(grid_img, 0, self.image_threshold)
                grid_img[0, :] = 255
                grid_img[-1, :] = 255
                grid_img[:, 0] = 255
                grid_img[:, -1] = 255

            bits_embedded += 1
            data_bit_offset += 1
            if data_bit_offset == 8:
                data_bit_offset = 0
                data_byte_idx -= 1

        result_img_np = merge_subimages(grid_images, grid_rows_and_cols, grid_rows_and_cols)
        return result_img_np

    def decode(self, img_np):
        grid_images, grid_rows_and_cols = split_image_into_grids(img_np)
        extracted_bytes = bytearray()
        payload_length_bytes = bytearray()
        current_byte = 0
        bit_offset = 0

        for header_cell in range(16):
            if self._has_white_edges(grid_images[header_cell], self.edge_ratio):
                extracted_bit = 1
            else:
                extracted_bit = 0

            current_byte = current_byte | (extracted_bit << bit_offset)
            bit_offset += 1

            if bit_offset == 8:
                payload_length_bytes.insert(0, current_byte)
                bit_offset = 0
                current_byte = 0

        payload_length = int.from_bytes(payload_length_bytes, "big")
        #16 is length of the header
        for grid in grid_images[16:payload_length+16]:
            if self._has_white_edges(grid, self.edge_ratio):
                extracted_bit = 1
            else:
                extracted_bit = 0

            current_byte = current_byte | (extracted_bit << bit_offset)
            bit_offset += 1

            if bit_offset == 8:
                extracted_bytes.insert(0, current_byte)
                bit_offset = 0
                current_byte = 0

        return extracted_bytes

    def _has_white_edges(self, grid_img, fraction):
        grid_h, grid_w = grid_img.shape[:2]

        edge_thickness_x = int(math.ceil(grid_w * fraction))
        edge_thickness_y = int(math.ceil(grid_h * fraction))

        white_pixel_count = 0
        total_edge_pixel_count = 0

        #check top edge
        for y in range(edge_thickness_y):
            for x in range(grid_w):
                if self._is_almost_white(grid_img[y, x][:3], self.image_threshold + 1):
                    white_pixel_count += 1
                total_edge_pixel_count += 1

        #check bottom edge
        for y in range(grid_h - edge_thickness_y, grid_h):
            for x in range(grid_w):
                if self._is_almost_white(grid_img[y, x][:3], self.image_threshold + 1):
                    white_pixel_count += 1
                total_edge_pixel_count += 1

        #check left edge
        for x in range(edge_thickness_x):
            for y in range(grid_h):
                if self._is_almost_white(grid_img[y, x][:3], self.image_threshold + 1):
                    white_pixel_count += 1
                total_edge_pixel_count += 1

        #check left edge
        for x in range(grid_w - edge_thickness_x, grid_w):
            for y in range(grid_h):
                if self._is_almost_white(grid_img[y, x][:3], self.image_threshold + 1):
                    white_pixel_count += 1
                total_edge_pixel_count += 1

        white_pixel_fraction = float(white_pixel_count / total_edge_pixel_count)
        threshold = self.white_fraction
        return white_pixel_fraction >= threshold

    def _is_almost_white(self, pixel, image_threshold):
        r, g, b = pixel
        is_almost_white = (r >= image_threshold) and (g >= image_threshold) and (b >= image_threshold)
        return is_almost_white