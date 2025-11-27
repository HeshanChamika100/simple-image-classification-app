import { useState } from 'react';

function App() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file && file.type.startsWith('image/')) {
      setSelectedFile(file);
      setPreview(URL.createObjectURL(file));
      setResult(null);
      setError(null);
    } else {
      setError('Please select a valid image file');
    }
  };

  const uploadImage = async () => {
    if (!selectedFile) {
      setError('Please select an image first');
      return;
    }

    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      const response = await fetch('http://localhost:5000/predict', {
        method: 'POST',
        body: formData
      });

      const data = await response.json();
      
      if (data.success) {
        setResult(data.prediction);
        console.log("AI Says:", data.prediction.semantic_data.Sinhala_Name);
      } else {
        setError(data.error || 'Prediction failed');
      }
    } catch (err) {
      setError('Failed to connect to server. Make sure the backend is running on port 5000.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const resetUpload = () => {
    setSelectedFile(null);
    setPreview(null);
    setResult(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-blue-50 to-indigo-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Vedda Artifact Classifier
          </h1>
          <p className="text-lg text-gray-600">
            Upload an image to identify ancient Vedda artifacts using AI
          </p>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          {/* Upload Section */}
          <div className="p-8">
            <div className="flex flex-col items-center">
              {/* File Input */}
              {!preview ? (
                <label className="w-full cursor-pointer">
                  <div className="border-3 border-dashed border-gray-300 rounded-xl p-12 text-center hover:border-indigo-500 transition-colors">
                    <svg
                      className="mx-auto h-16 w-16 text-gray-400 mb-4"
                      stroke="currentColor"
                      fill="none"
                      viewBox="0 0 48 48"
                      aria-hidden="true"
                    >
                      <path
                        d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                        strokeWidth={2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <p className="text-xl text-gray-700 mb-2">
                      Click to upload image
                    </p>
                    <p className="text-sm text-gray-500">
                      PNG, JPG, GIF up to 10MB
                    </p>
                  </div>
                  <input
                    id="fileUpload"
                    type="file"
                    className="hidden"
                    accept="image/*"
                    onChange={handleFileSelect}
                  />
                </label>
              ) : (
                <div className="w-full">
                  {/* Preview Image */}
                  <div className="relative rounded-xl overflow-hidden mb-6">
                    <img
                      src={preview}
                      alt="Preview"
                      className="w-full h-96 object-contain bg-gray-50"
                    />
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-4 justify-center mb-6">
                    <button
                      onClick={uploadImage}
                      disabled={loading}
                      className="px-8 py-3 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors shadow-lg"
                    >
                      {loading ? (
                        <span className="flex items-center gap-2">
                          <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                            <circle
                              className="opacity-25"
                              cx="12"
                              cy="12"
                              r="10"
                              stroke="currentColor"
                              strokeWidth="4"
                              fill="none"
                            />
                            <path
                              className="opacity-75"
                              fill="currentColor"
                              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                            />
                          </svg>
                          Analyzing...
                        </span>
                      ) : (
                        'Classify Image'
                      )}
                    </button>
                    <button
                      onClick={resetUpload}
                      disabled={loading}
                      className="px-8 py-3 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      Reset
                    </button>
                  </div>
                </div>
              )}

              {/* Error Message */}
              {error && (
                <div className="w-full mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-red-700 text-center">{error}</p>
                </div>
              )}

              {/* Results */}
              {result && (
                <div className="w-full mt-8 space-y-6">
                  {/* Classification Result */}
                  <div className="bg-linear-to-r from-indigo-50 to-blue-50 rounded-xl p-6">
                    <h3 className="text-2xl font-bold text-gray-900 mb-4">
                      Classification Result
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-white rounded-lg p-4 shadow">
                        <p className="text-sm text-gray-500 mb-1">Class</p>
                        <p className="text-xl font-semibold text-gray-900">
                          {result.class}
                        </p>
                      </div>
                      <div className="bg-white rounded-lg p-4 shadow">
                        <p className="text-sm text-gray-500 mb-1">Confidence</p>
                        <p className="text-xl font-semibold text-indigo-600">
                          {result.confidence}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Semantic Data */}
                  {result.semantic_data && (
                    <div className="bg-linear-to-r from-green-50 to-emerald-50 rounded-xl p-6">
                      <h3 className="text-2xl font-bold text-gray-900 mb-4">
                        Artifact Information
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {Object.entries(result.semantic_data).map(([key, value]) => (
                          <div key={key} className="bg-white rounded-lg p-4 shadow">
                            <p className="text-sm text-gray-500 mb-1">
                              {key.replace(/_/g, ' ')}
                            </p>
                            <p className="text-lg font-medium text-gray-900">
                              {value || 'N/A'}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Technical Data */}
                  {result.technical_data && (
                    <div className="bg-linear-to-r from-purple-50 to-pink-50 rounded-xl p-6">
                      <h3 className="text-2xl font-bold text-gray-900 mb-4">
                        Technical Metadata
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {Object.entries(result.technical_data).map(([key, value]) => (
                          <div key={key} className="bg-white rounded-lg p-4 shadow">
                            <p className="text-sm text-gray-500 mb-1">
                              {key.replace(/_/g, ' ')}
                            </p>
                            <p className="text-lg font-medium text-gray-900">
                              {value || 'Unknown'}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-8 text-gray-600">
          <p className="text-sm">
            Powered by TensorFlow & React • Make sure backend is running on port 5000
          </p>
        </div>
      </div>
    </div>
  );
}

export default App;
