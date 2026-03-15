from pathlib import Path
from ultralytics import YOLO


def main():
    script_dir = Path(__file__).resolve().parent
    project_root = script_dir.parent

    video_path = project_root / "dataset" / "traffic_test.mp4"
    model_path = project_root / "runs" / "detect" / "train5" / "weights" / "best.pt"
    output_dir = project_root / "outputs" / "videos" / "custom_predict_video"

    output_dir.mkdir(parents=True, exist_ok=True)

    if not video_path.exists():
        print(f"Video not found: {video_path}")
        return

    if not model_path.exists():
        print(f"Model not found: {model_path}")
        return

    print("Loading custom trained model...")
    model = YOLO(str(model_path))
    print("Model class names:", model.names)

    print(f"Running prediction on {video_path} ...")
    results = model.predict(
        source=str(video_path),
        conf=0.25,
        imgsz=640,
        save=True,
        project=str(output_dir),
        name="",
        exist_ok=True
    )

    total_frames = 0
    total_detections = 0

    for result in results:
        total_frames += 1
        if result.boxes is not None and len(result.boxes) > 0:
            total_detections += len(result.boxes)

    print("\nPrediction complete.")
    print(f"Processed frames: {total_frames}")
    print(f"Total detections: {total_detections}")
    print(f"Saved output in: {output_dir}")


if __name__ == "__main__":
    main()