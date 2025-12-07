#!/bin/bash

# Script to generate Android app icons from a source image

SOURCE_IMAGE="$1"

if [ -z "$SOURCE_IMAGE" ]; then
    echo "Usage: ./generate_icons.sh <source_image>"
    exit 1
fi

if [ ! -f "$SOURCE_IMAGE" ]; then
    echo "Error: Source image not found: $SOURCE_IMAGE"
    exit 1
fi

# Base directory
BASE_DIR="android/app/src/main/res"

echo "Generating Android app icons..."

# Generate icons for different densities using magick (ImageMagick 7)
magick "$SOURCE_IMAGE" -resize 48x48 "$BASE_DIR/mipmap-mdpi/ic_launcher.png"
echo "✓ Generated mdpi (48x48)"

magick "$SOURCE_IMAGE" -resize 72x72 "$BASE_DIR/mipmap-hdpi/ic_launcher.png"
echo "✓ Generated hdpi (72x72)"

magick "$SOURCE_IMAGE" -resize 96x96 "$BASE_DIR/mipmap-xhdpi/ic_launcher.png"
echo "✓ Generated xhdpi (96x96)"

magick "$SOURCE_IMAGE" -resize 144x144 "$BASE_DIR/mipmap-xxhdpi/ic_launcher.png"
echo "✓ Generated xxhdpi (144x144)"

magick "$SOURCE_IMAGE" -resize 192x192 "$BASE_DIR/mipmap-xxxhdpi/ic_launcher.png"
echo "✓ Generated xxxhdpi (192x192)"

# Generate round icons
magick "$SOURCE_IMAGE" -resize 48x48 "$BASE_DIR/mipmap-mdpi/ic_launcher_round.png"
magick "$SOURCE_IMAGE" -resize 72x72 "$BASE_DIR/mipmap-hdpi/ic_launcher_round.png"
magick "$SOURCE_IMAGE" -resize 96x96 "$BASE_DIR/mipmap-xhdpi/ic_launcher_round.png"
magick "$SOURCE_IMAGE" -resize 144x144 "$BASE_DIR/mipmap-xxhdpi/ic_launcher_round.png"
magick "$SOURCE_IMAGE" -resize 192x192 "$BASE_DIR/mipmap-xxxhdpi/ic_launcher_round.png"

echo "✓ Generated round icons"
echo ""
echo "All icons generated successfully!"
