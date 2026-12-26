import { useState } from 'react'
import './App.css'

function App() {
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)

  function handleImage(event) {
    const selectedFile = event.target.files[0]

    if (selectedFile) {
      setFile(selectedFile)
      setPreview(URL.createObjectURL(selectedFile))
      setResult(null)
    }
  }

  async function processImage(operation) {
    if (!file) {
      alert('Please select an image first!')
      return
    }

    const formData = new FormData()
    formData.append('file', file)
    formData.append('operation', operation)

    setLoading(true)

    try {
      const response = await fetch('http://127.0.0.1:8000/process', {
        method: 'POST',
        body: formData
      })

      if (!response.ok) throw new Error()

      const imageBlob = await response.blob()
      setResult({
        type: 'processed',
        image: URL.createObjectURL(imageBlob)
      })

    } catch {
      alert('Image processing failed!')
    }

    setLoading(false)
  }

  async function detectObjects() {
    if (!file) {
      alert('Please select an image first!')
      return
    }

    const formData = new FormData()
    formData.append('file', file)

    setLoading(true)

    try {
      const response = await fetch('http://127.0.0.1:8000/detect', {
        method: 'POST',
        body: formData
      })

      if (!response.ok) throw new Error()

      const data = await response.json()

      setResult({
        type: 'detection',
        image: `data:image/jpeg;base64,${data.image}`,
        detections: data.detections
      })

    } catch {
      alert('Object detection failed!')
    }

    setLoading(false)
  }

  return (
    <div className="container">
      <h1>Simple Image Analyzer</h1>
      <p>Upload, process and detect objects in your images.</p>

      <input
        type="file"
        accept="image/*"
        onChange={handleImage}
      />

      {preview && (
        <div>
          <h3>Original Image</h3>
          <img src={preview} alt="Original" width="300" />
        </div>
      )}

      <h3>Image Processing</h3>

      <button onClick={() => processImage('grayscale')} disabled={loading}>
        Grayscale
      </button>

      <button onClick={() => processImage('resize')} disabled={loading}>
        Resize
      </button>

      <button onClick={() => processImage('blur')} disabled={loading}>
        Blur
      </button>

      <h3>AI Object Detection</h3>

      <button onClick={detectObjects} disabled={loading}>
        {loading ? 'Analyzing...' : 'Detect Objects with YOLO'}
      </button>

      {result && (
        <div>
          <h3>
            {result.type === 'detection'
              ? 'YOLO Detection Results'
              : 'Processed Image'}
          </h3>

          <img src={result.image} alt="Result" width="400" />

          {result.type === 'detection' && (
            <div>
              <h3>Detected Objects</h3>

              {result.detections.length > 0 ? (
                result.detections.map((item, index) => (
                  <p key={index}>
                    {item.object} — {item.confidence}% confidence
                  </p>
                ))
              ) : (
                <p>No objects detected.</p>
              )}
            </div>
          )}

          <a href={result.image} download="analyzed-image.jpg">
            Download Result
          </a>
        </div>
      )}
    </div>
  )
}

export default App