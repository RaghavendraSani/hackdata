from pathlib import Path
from ultralytics import YOLO


def main():
    script_dir = Path(__file__).resolve().parent
    project_root = script_dir.parent

    image_path = project_root / "dataset" / "traffic_test.jpg"
    model_path = project_root / "runs" / "detect" / "train5" / "weights" / "best.pt"
    output_dir = project_root / "outputs" / "images" / "custom_predict_image"

    output_dir.mkdir(parents=True, exist_ok=True)

    if not image_path.exists():
        print(f"Image not found: {image_path}")
        return

    if not model_path.exists():
        print(f"Model not found: {model_path}")
        return

    print("Loading custom trained model...")
    model = YOLO(str(model_path))
    print("Model class names:", model.names)

    print(f"Running prediction on {image_path} ...")
    results = model.predict(
        source=str(image_path),
        conf=0.25,
        imgsz=640,
        save=True,
        project=str(output_dir),
        name="",
        exist_ok=True
    )

    result = results[0]
    vehicle_count = 0

    if result.boxes is not None and len(result.boxes) > 0:
        class_ids = result.boxes.cls.tolist()
        confidences = result.boxes.conf.tolist()

        print("\nDetections:")
        for class_id, conf in zip(class_ids, confidences):
            class_name = str(model.names[int(class_id)])
            print(f"- {class_name}: {float(conf):.3f}")
            vehicle_count += 1
    else:
        print("\nNo detections found.")

    print(f"\nTotal detected vehicles: {vehicle_count}")
    print("Prediction complete.")
    print(f"Saved output in: {output_dir}")


if __name__ == "__main__":
    main()