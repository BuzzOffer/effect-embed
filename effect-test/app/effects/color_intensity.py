from .base import BaseEffect
import numpy as np
from app.utils.effect_utils import split_image_into_grids, get_current_bit, merge_subimages, calculate_combined_payload
import math

class ColorIntensityEffect(BaseEffect):
    effect_id = "color_intensity"

    def encode(self, img_np, payload):
        grid_images, grid_rows_and_cols = split_image_into_grids(img_np)
        threshold_difference = 100

        total_grids = len(grid_images)
        total_data_bits = len(payload) * 8
        
        combined_payload = calculate_combined_payload(payload, total_data_bits, total_grids)

        data_byte_idx = len(combined_payload) - 1
        data_bit_offset = 0
        bits_embedded = 0

        for grid_img in grid_images:
            while True:
                grid_img_copy = grid_img.copy()
                sub_grids = self._divide_into_subgrids(grid_img_copy)
    
                top_left_intensity = self._calc_avg_intensity(sub_grids[0])
                top_right_intensity = self._calc_avg_intensity(sub_grids[1])
                bottom_left_intensity = self._calc_avg_intensity(sub_grids[2])
                bottom_right_intensity = self._calc_avg_intensity(sub_grids[3])
    
                data_bit = get_current_bit(combined_payload, data_byte_idx, data_bit_offset)
    
                if data_bit == 1:
                    high_section_intensity = (top_left_intensity + bottom_right_intensity) / 2
                    low_section_intensity = (top_right_intensity + bottom_left_intensity) / 2
    
                    high_grids = [sub_grids[0], sub_grids[3]]
                    low_grids = [sub_grids[1], sub_grids[2]]
                else:
                    low_section_intensity = (top_left_intensity + bottom_right_intensity) / 2
                    high_section_intensity = (top_right_intensity + bottom_left_intensity) / 2
    
                    low_grids = [sub_grids[0], sub_grids[3]]
                    high_grids = [sub_grids[1], sub_grids[2]]
    
                threshold_env = high_section_intensity - low_section_intensity
    
                if threshold_env < threshold_difference:
                    for grid in high_grids:
                        self._adjust_grid_intensities("high", grid, threshold_env, threshold_difference)
                    for grid in low_grids:
                        self._adjust_grid_intensities("low", grid, threshold_env, threshold_difference)

                #check if difference in intensity is enough
                if self._extract_bit(sub_grids) == data_bit:
                    grid_img[:] = grid_img_copy
                    bits_embedded += 1
                    data_bit_offset += 1
                    if data_bit_offset == 8:
                        data_bit_offset = 0
                        data_byte_idx -= 1
                    threshold_difference = 100 #reset difference
                    break
                else:
                    threshold_difference += 30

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
            sub_grids = self._divide_into_subgrids(grid_images[header_cell])
            extracted_bit = self._extract_bit(sub_grids)

            current_byte = current_byte | (extracted_bit << bit_offset)
            bit_offset += 1

            if bit_offset == 8:
                payload_length_bytes.insert(0, current_byte)
                bit_offset = 0
                current_byte = 0

        payload_length = int.from_bytes(payload_length_bytes, "big")

        # if 16 + payload_length > math.pow(grid_rows_and_cols, 2):
        #     raise ValueError("Incomplete payload")

        #16 is length of the header
        for grid in grid_images[16:payload_length+16]:
            sub_grids = self._divide_into_subgrids(grid)
            extracted_bit = self._extract_bit(sub_grids)

            current_byte = current_byte | (extracted_bit << bit_offset)
            bit_offset += 1

            if bit_offset == 8:
                extracted_bytes.insert(0, current_byte)
                bit_offset = 0
                current_byte = 0

        return extracted_bytes

    def _calc_avg_intensity(self, grid_array: np.ndarray) -> float:
        weights = np.array([0.299, 0.587, 0.114]) #average values for percieved brightness
        
        return np.mean(np.dot(grid_array[..., :3], weights))

    def _divide_into_subgrids(self, grid_img: np.ndarray) -> list[np.ndarray]:
        rows = np.array_split(grid_img, 2, axis=0)
        sub_grids = []
        for row in rows:
            cols = np.array_split(row, 2, axis=1)
            sub_grids.extend(cols)

        return sub_grids

    def _adjust_grid_intensities(self, grid_class, grid, threshold_env, threshold_difference):
        grid_h, grid_w, channels = grid.shape
        for y in range(grid_h):
            for x in range(grid_w):
                red, green, blue, alpha = grid[y, x]
                if grid_class == "high":
                    adjustment_factor = 1.0 + ((abs(threshold_env) + abs(threshold_difference)) / 255)
                else:
                    adjustment_factor = 1.0 - ((abs(threshold_env) + abs(threshold_difference)) / 255)
                new_r, new_g, new_b = self._adjust_channel(red, green, blue, adjustment_factor)
                grid[y, x] = (new_r, new_g, new_b, alpha)


    def _adjust_channel(self, red, green, blue, adjustment_factor):
        new_r = int(min(255, max(0, red * adjustment_factor)))
        new_g = int(min(255, max(0, green * adjustment_factor)))
        new_b = int(min(255, max(0, blue * adjustment_factor)))

        return new_r, new_g, new_b

    def _extract_bit(self, sub_grids):
        i_1 = self._calc_avg_intensity(sub_grids[0])
        i_2 = self._calc_avg_intensity(sub_grids[1])
        i_3 = self._calc_avg_intensity(sub_grids[2])
        i_4 = self._calc_avg_intensity(sub_grids[3])

        return 1 if ((i_1 + i_4) / 2) > ((i_2 + i_3) / 2) else 0

    
