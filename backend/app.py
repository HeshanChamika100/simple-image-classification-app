from flask import Flask, request, jsonify
from flask_cors import CORS
import tensorflow as tf
import numpy as np
import pandas as pd
from PIL import Image, ExifTags
import io
import json
import os

app = Flask(__name__)
CORS(app)  # Allow your website to talk to this server

# ==========================================
# CONFIGURATION
# ==========================================
# Update these paths to match your project folder structure
MODEL_PATH = 'vedda_models/vedda_artifact_model.keras'
CLASSES_PATH = 'vedda_models/classes.json'
KB_PATH = 'vedda_models/vedda_knowledge_base.xlsx'
IMG_HEIGHT = 180
IMG_WIDTH = 180

# ==========================================
# LOAD SYSTEM ON STARTUP
# ==========================================
print("Loading Model and Knowledge Base...")

# 1. Load Model
try:
    model = tf.keras.models.load_model(MODEL_PATH)
    print("Model loaded.")
except Exception as e:
    print(f"Error loading model: {e}")
    model = None

# 2. Load Classes
try:
    with open(CLASSES_PATH, 'r') as f:
        class_names = json.load(f)
    print(f"Classes loaded: {class_names}")
except Exception as e:
    print(f"Error loading classes: {e}")
    class_names = []

# 3. Load Knowledge Base (Excel)
try:
    kb_df = pd.read_excel(KB_PATH)
    # Assume first column is the key
    kb_df.set_index(kb_df.columns[0], inplace=True)
    kb_df = kb_df.fillna("Unknown")
    knowledge_base = kb_df.to_dict(orient='index')
    print("Knowledge base loaded.")
except Exception as e:
    print(f"Error loading Excel: {e}")
    knowledge_base = {}

# ==========================================
# HELPER FUNCTIONS
# ==========================================
def extract_exif(image):
    meta = {"DateTime_Original": "Unknown", "Camera_Make": "Unknown"}
    try:
        exif_data = image._getexif()
        if exif_data:
            for tag, value in exif_data.items():
                tag_name = ExifTags.TAGS.get(tag, tag)
                if tag_name == 'DateTimeOriginal':
                    meta["DateTime_Original"] = str(value)
                if tag_name == 'Make':
                    meta["Camera_Make"] = str(value)
    except:
        pass
    return meta

# ==========================================
# API ROUTES
# ==========================================
@app.route('/predict', methods=['POST'])
def predict():
    if not model:
        return jsonify({"error": "Model not loaded"}), 500
        
    if 'file' not in request.files:
        return jsonify({"error": "No file uploaded"}), 400
        
    file = request.files['file']
    
    try:
        # 1. Open Image
        image = Image.open(io.BytesIO(file.read()))
        
        # 2. Extract EXIF (Technical Metadata) BEFORE resizing
        tech_meta = extract_exif(image)
        
        # 3. Preprocess for AI
        img_resized = image.resize((IMG_WIDTH, IMG_HEIGHT))
        img_array = tf.keras.utils.img_to_array(img_resized)
        img_array = tf.expand_dims(img_array, 0) # Create batch axis
        
        # 4. Predict
        predictions = model.predict(img_array)
        score = tf.nn.softmax(predictions[0])
        predicted_index = np.argmax(score)
        predicted_class = class_names[predicted_index]
        confidence = float(100 * np.max(score))
        
        # 5. Fetch Semantic Metadata from Excel
        semantic_meta = knowledge_base.get(predicted_class, {
            "Name": "Unknown",
            "Sinhala_Name": "N/A", 
            "Material": "N/A", 
            "Usage": "N/A"
        })
        
        # 6. Return JSON Response
        return jsonify({
            "success": True,
            "prediction": {
                "class": predicted_class,
                "confidence": f"{confidence:.2f}%",
                "semantic_data": semantic_meta,
                "technical_data": tech_meta
            }
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)