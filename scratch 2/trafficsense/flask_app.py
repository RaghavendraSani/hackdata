import os
import uuid
from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
from inference.traffic_monitor import TrafficMonitor

app = Flask(__name__)
CORS(app)  # Enable CORS for Node.js / frontend access

UPLOAD_FOLDER = os.path.abspath('dataset')
OUTPUT_FOLDER = os.path.abspath('outputs/videos')

os.makedirs(UPLOAD_FOLDER, exist_ok=True)
os.makedirs(OUTPUT_FOLDER, exist_ok=True)

# Initialize model (will download yolov8n.pt if not exists)
monitor = TrafficMonitor()

@app.route('/', methods=['GET'])
def index():
    return jsonify({"status": "ok"})

@app.route('/predict', methods=['POST'])
def predict():
    if 'video' not in request.files:
        return jsonify({"error": "No video file provided"}), 400
        
    file = request.files['video']
    if file.filename == '':
        return jsonify({"error": "No selected file"}), 400
        
    input_filename = "input_temp.mp4"
    output_filename = "output_result.mp4"
    
    input_path = os.path.join(OUTPUT_FOLDER, input_filename)
    output_path = os.path.join(OUTPUT_FOLDER, output_filename)
    
    # Save uploaded file temporarily
    file.save(input_path)
    print(f"Uploaded video saved to {input_path}")
    
    try:
        # Run YOLOv8 processing
        print("Starting YOLOv8 inference...")
        result_path = monitor.process_video(input_path, output_path)
        print(f"Inference complete. Result at {result_path}")
        
        # Return the processed video file directly
        return send_file(result_path, as_attachment=False, mimetype='video/mp4')
        
    except Exception as e:
        print(f"Error during processing: {e}")
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    # Keep it focused on 5000 as per constraints
    app.run(host='0.0.0.0', port=5000, debug=True)
