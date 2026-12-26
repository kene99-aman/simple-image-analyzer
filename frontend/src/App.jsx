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

      if (!response.ok) {
        throw new Error('Image processing failed')
      }

      const imageBlob = await response.blob()
      setResult(URL.createObjectURL(imageBlob))

    } catch (error) {
      alert('Error connecting to FastAPI. Check your backend.')
    }

    setLoading(false)
  }

  return (
    <div className="container">
      <h1>Simple Image Analyzer</h1>
      <p>Select an image and choose an operation.</p>

      <input type="file" accept="image/*" onChange={handleImage} />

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

      {loading && <p>Processing image...</p>}

      {result && (
        <div>
          <h3>Processed Image</h3>
          <img src={result} alt="Processed" width="300" />
          <br />
          <a href={result} download="processed-image.jpg">
            Download Processed Image
          </a>
        </div>
      )}
    </div>
  )
}

export default App