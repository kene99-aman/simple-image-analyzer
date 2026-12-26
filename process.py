import cv2

# Read image
image = cv2.imread("Anime.jpg")

if image is None:
    print("Image not found!")
    exit()

# 1. Convert to grayscale
gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)

# 2. Resize image
resized = cv2.resize(image, (500, 500))

# 3. Apply Gaussian blur
blurred = cv2.GaussianBlur(image, (15, 15), 0)

# 4. Save processed images
cv2.imwrite("grayscale.jpg", gray)
cv2.imwrite("resized.jpg", resized)
cv2.imwrite("blurred.jpg", blurred)

print("Image processing completed successfully!")