import os
import cv2
from ultralytics import YOLO

MODEL_STUB = "yolov8n.pt"

class TrafficMonitor:
    def __init__(self, model_path=MODEL_STUB):
        self.model = YOLO(model_path)
        
    def process_video(self, input_video_path: str, output_video_path: str) -> str:
        """
        Runs YOLOv8 inference on a video file and saves the annotated result.
        """
        # Read the video
        cap = cv2.VideoCapture(input_video_path)
        if not cap.isOpened():
            raise ValueError(f"Error opening video file {input_video_path}")

        # Get video properties
        width  = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
        height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
        fps    = cap.get(cv2.CAP_PROP_FPS)

        # Ensure output directory exists
        os.makedirs(os.path.dirname(output_video_path), exist_ok=True)

        # We'll write out as mp4 using standard codec that plays in browser well
        # Note: mp4v is standard for OpenCV, but browsers prefer h264 or webm. 
        # Using 'avc1' is a good bet for h264 if available, otherwise 'mp4v'.
        # For simplicity and broad support in Chrome, 'mp4v' or 'VP80' can be used.
        # Let's try 'mp4v' but save as standard .mp4 which express handles via range requests
        fourcc = cv2.VideoWriter_fourcc(*'mp4v')
        out = cv2.VideoWriter(output_video_path, fourcc, fps, (width, height))

        while cap.isOpened():
            ret, frame = cap.read()
            if not ret:
                break

            # Run YOLOv8 inference
            results = self.model(frame, verbose=False)
            
            # Use ultralytics built-in plotter to draw bounding boxes
            annotated_frame = results[0].plot()

            # Write the frame
            out.write(annotated_frame)

        cap.release()
        out.release()
        
        return output_video_path
