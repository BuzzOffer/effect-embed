from .base import BaseEffect
import numpy as np
from app.utils.effect_utils import get_current_bit

class CollageEffect(BaseEffect):
    effect_id = "collage"
    cols = 5
    rows = 3

    def encode(self, img_np, payload):
        height, width, channels = img_np.shape

        color_y = (255, 255, 0, 255)
        color_x = (255, 150, 0, 255)
        color_a = (255, 150, 100, 255)
        color_b = (255, 150, 70, 255)

        #cells are subimages
        cell_width = width // self.cols
        cell_height = height // self.rows

        data_byte_index = len(payload) - 1
        data_bit_offset = 0
        total_data_bits = len(payload) * 8
        bits_embedded = 0

        for y in range(height):
            for x in range(width):
                #calculate which subimage this pixel belongs to
                col = min(x // cell_width, self.cols - 1)
                row = min(y // cell_height, self.rows - 1)

                #start and end X coords for current subimage
                cell_start_X = col * cell_width
                cell_end_X = width - 1 if col == self.cols - 1 else (col + 1) * cell_width - 1
                #start and end Y coords for current subimage
                cell_start_Y = row * cell_height
                cell_end_Y = height - 1 if row == self.rows - 1 else (row + 1) * cell_height - 1

                #check if current pixel is part of border pixels
                is_vertical_border = x == cell_start_X or x == cell_end_X
                is_horizontal_border = y == cell_start_Y or y == cell_end_Y

                #create borders and embed data
                if is_horizontal_border:
                    if bits_embedded < total_data_bits:
                        data_bit = get_current_bit(payload, data_byte_index, data_bit_offset)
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

    def decode(self, img_np: np.ndarray) -> bytearray:
        height, width, channels = img_np.shape

        #cells are subimages
        cell_height = height // self.rows

        extracted_bytes = bytearray()
        current_byte = 0
        bit_offset = 0

        for y in range(height):
            for x in range(width):
                #calculate row of images this pixel belongs to
                row = min(y // cell_height, self.rows - 1)

                #start and end Y coords for current subimage
                cell_start_Y = row * cell_height
                cell_end_Y = height - 1 if row == self.rows - 1 else (row + 1) * cell_height - 1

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