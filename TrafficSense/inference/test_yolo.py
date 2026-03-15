from pathlib import Path
from ultralytics import YOLO


def run_test(source_path: Path, model: YOLO):
    if not source_path.exists():
        print(f"Source not found: {source_path}")
        return

    print(f"\nTesting on: {source_path.name}")
    results = model.predict(
        source=str(source_path),
        conf=0.25,
        imgsz=640,
        save=True,
        exist_ok=True
    )

    total_detections = 0

    for result in results:
        if result.boxes is not None and len(result.boxes) > 0:
            total_detections += len(result.boxes)

    print(f"Total detections: {total_detections}")


def main():
    script_dir = Path(__file__).resolve().parent
    project_root = script_dir.parent

    model_path = project_root / "runs" / "detect" / "train5" / "weights" / "best.pt"
    image_path = project_root / "dataset" / "traffic_test.jpg"
    video_path = project_root / "dataset" / "traffic_test.mp4"

    if not model_path.exists():
        print(f"Model not found: {model_path}")
        return

    print("Loading custom trained model...")
    model = YOLO(str(model_path))
    print("Model class names:", model.names)

    run_test(image_path, model)
    run_test(video_path, model)

    print("\nTesting complete.")


if __name__ == "__main__":
    main()