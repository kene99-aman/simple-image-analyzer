from ultralytics import YOLO
import base64

from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
import cv2
import numpy as np
import io

app = FastAPI()
model = YOLO("yolov8n.pt")
# Allow React to connect to FastAPI
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    return {"message": "Welcome to Simple Image Analyzer API!"}


@app.post("/upload")
async def upload_image(file: UploadFile = File(...)):
    contents = await file.read()
    image_array = np.frombuffer(contents, np.uint8)
    image = cv2.imdecode(image_array, cv2.IMREAD_COLOR)

    if image is None:
        return {"error": "Invalid image"}

    height, width, channels = image.shape

    return {
        "filename": file.filename,
        "width": width,
        "height": height,
        "channels": channels,
        "message": "Image uploaded successfully"
    }


@app.post("/process")
async def process_image(
    file: UploadFile = File(...),
    operation: str = Form(...)
):
    contents = await file.read()
    image_array = np.frombuffer(contents, np.uint8)
    image = cv2.imdecode(image_array, cv2.IMREAD_COLOR)

    if image is None:
        return {"error": "Invalid image"}

    if operation == "grayscale":
        result = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)

    elif operation == "resize":
        result = cv2.resize(image, (500, 500))

    elif operation == "blur":
        result = cv2.GaussianBlur(image, (15, 15), 0)

    else:
        return {"error": "Unknown operation"}

    success, encoded_image = cv2.imencode(".jpg", result)

    if not success:
        return {"error": "Could not process image"}

    return StreamingResponse(
        io.BytesIO(encoded_image.tobytes()),
        media_type="image/jpeg"
    )
@app.post("/detect")
async def detect_objects(file: UploadFile = File(...)):

    contents = await file.read()

    image_array = np.frombuffer(contents, np.uint8)

    image = cv2.imdecode(image_array, cv2.IMREAD_COLOR)

    if image is None:
        return {"error": "Invalid image"}

    # Detect objects
    results = model.predict(image, device="cpu", conf=0.25)

    # Draw bounding boxes
    annotated_image = results[0].plot()

    # Collect detected objects
    detections = []

    for box in results[0].boxes:
        class_id = int(box.cls[0])
        confidence = float(box.conf[0])

        detections.append({
            "object": model.names[class_id],
            "confidence": round(confidence * 100, 2)
        })

    # Convert processed image to Base64
    success, encoded_image = cv2.imencode(".jpg", annotated_image)

    if not success:
        return {"error": "Could not process image"}

    image_base64 = base64.b64encode(
        encoded_image.tobytes()
    ).decode("utf-8")

    return {
        "message": "Object detection successful",
        "detections": detections,
        "image": image_base64
    }