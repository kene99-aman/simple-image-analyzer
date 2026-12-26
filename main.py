import cv2

image = cv2.imread("Anime.jpg")

if image is None:
    print("Image not found!")
else:
    height, width, channels = image.shape

    print("Image Width:", width)
    print("Image Height:", height)
    print("Color Channels:", channels)

    cv2.imshow("My Image", image)

    cv2.waitKey(0)
    cv2.destroyAllWindows()