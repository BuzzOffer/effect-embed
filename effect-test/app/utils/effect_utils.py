import numpy as np
from PIL import Image
import math

def split_image_into_grids(img_np: np.ndarray, grid_count_size=32):
    """
    Splits an image into grids based on the target block size.
    The number of grids will be (grid_count_size)^2
    Automatically calculates the number of rows and cols
    """

    height, width, channels = img_np.shape
    # payload_byte_count = len(payload)
    # payload_bit_count = payload_byte_count * 8
    # header_bits = 16

    # total_bit_count = payload_bit_count + header_bits

    # aspect_ratio = width / height

    #ensures at least 1 row and 1 col
    # num_rows = max(1, height // target_block_size)
    # num_cols = max(1, width // target_block_size)

    # num_rows = math.ceil(math.sqrt(total_bit_count / aspect_ratio))
    # num_cols = math.ceil(total_bit_count / num_rows)

    grid_w = width // grid_count_size
    grid_h = height // grid_count_size

    if grid_w < 4 or grid_h < 4:
        raise ValueError(f"Selected image is too small for this effect")

    grid_rows = np.array_split(img_np, grid_count_size, axis=0) #handles uneven splits automatically

    grids = []
    for row in grid_rows:
        grid_cols = np.array_split(row, grid_count_size, axis=1)
        grids.extend(grid_cols)

    return grids, grid_count_size

def get_current_bit(payload: bytes, data_byte_idx: int, data_bit_offset):
    current_byte = int(payload[data_byte_idx]) & 0xFF
    data_bit = (current_byte >> data_bit_offset) & 1

    return data_bit

def merge_subimages(grids, num_rows, num_cols) -> np.ndarray:
    assembled_rows = []

    for r in range(num_rows):
        # get grids that belong to current row
        start_index = r * num_cols
        end_index = start_index + num_cols
        row_grids = grids[start_index:end_index]

        stitched_row = np.hstack(row_grids) #stitch columns together horizontally
        assembled_rows.append(stitched_row)

    final_img_array = np.vstack(assembled_rows)

    return final_img_array

def calculate_combined_payload(payload, total_data_bits, total_grids):
    """
    Calculates the combined payload to be embedded for grid effects.
    The combined payload is as such: [header][payload][padding] but reversed to embed the header first.
    """
    payload_length_bytes = total_data_bits.to_bytes(2, byteorder="big")
    
    padding_bit_count = total_grids - ((len(payload_length_bytes) + len(payload)) * 8)
    padding_byte_count = math.ceil(padding_bit_count / 8)
    padding_bytes = bytes([0xAA]) * padding_byte_count
    
    combined_payload = padding_bytes + payload + payload_length_bytes

    return combined_payload
