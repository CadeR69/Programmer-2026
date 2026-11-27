import os
from PIL import Image


def compress_image(input_path, output_path, max_width=1920, quality=80):
    """
    Compresses an individual image.
    - Scales down resolution if it exceeds max_width.
    - Converts PNG to WebP/JPEG if requested (retains RGBA as WebP).
    - Reduces file size using quality optimization.
    """
    try:
        with Image.open(input_path) as img:
            # 1. (Optional) Resize if image is excessively large for the web
            if img.width > max_width:
                aspect_ratio = img.height / img.width
                new_height = int(max_width * aspect_ratio)
                img = img.resize((max_width, new_height), Image.Resampling.LANCZOS)

            # 2. Handle transparency if saving as JPEG (JPEG doesn't support alpha channels)
            if img.mode in ("RGBA", "LA") and output_path.lower().endswith(
                (".jpg", ".jpeg")
            ):
                background = Image.new("RGB", img.size, (255, 255, 255))
                background.paste(img, mask=img.split()[-1])
                img = background

            # 3. Save with compression options
            # 'optimize=True' forces the encoder to scan for extra size reductions
            img.save(output_path, quality=quality, optimize=True)
            print(f"✅ Successfully compressed: {output_path}")

    except Exception as e:
        print(f"❌ Failed to process {input_path}. Error: {e}")


def bulk_compress_folder(input_folder, output_folder, target_format="webp", quality=75):
    """
    Scans a folder for images and compresses all of them into a new folder.
    """
    if not os.path.exists(output_folder):
        os.makedirs(output_folder)

    supported_extensions = (".jpg", ".jpeg", ".png", ".bmp", ".tiff")

    for filename in os.listdir(input_folder):
        if filename.lower().endswith(supported_extensions):
            input_path = os.path.join(input_folder, filename)

            # Change file extension to target format
            name_without_ext = os.path.splitext(filename)[0]
            output_filename = f"{name_without_ext}.{target_format.lower()}"
            output_path = os.path.join(output_folder, output_filename)

            compress_image(input_path, output_path, quality=quality)


# --- Example Usage ---
if __name__ == "__main__":
    # Example 1: Compress a single image
    # compress_image("large_photo.png", "compressed_photo.jpg", quality=80)

    # Example 2: Bulk compress an entire directory into modern webp format
    source_dir = "./raw_images"
    destination_dir = "./optimized_images"

    print("Starting bulk compression...")
    bulk_compress_folder(source_dir, destination_dir, target_format="webp", quality=75)
    print("Done!")
