from pathlib import Path


def check_path(label: str, path: Path):
    if path.exists():
        print(f"[OK] {label}: {path}")
    else:
        print(f"[MISSING] {label}: {path}")


def main():
    script_dir = Path(__file__).resolve().parent
    project_root = script_dir.parent

    print("Checking TrafficSense project setup...\n")

    check_path("Project root", project_root)

    check_path("Dataset folder", project_root / "dataset")
    check_path("Train images", project_root / "dataset" / "train" / "images")
    check_path("Train labels", project_root / "dataset" / "train" / "labels")
    check_path("Valid images", project_root / "dataset" / "valid" / "images")
    check_path("Valid labels", project_root / "dataset" / "valid" / "labels")
    check_path("data.yaml", project_root / "dataset" / "data.yaml")

    check_path("Test image", project_root / "dataset" / "traffic_test.jpg")
    check_path("Test video", project_root / "dataset" / "traffic_test.mp4")

    check_path("Custom model (train5)", project_root / "runs" / "detect" / "train5" / "weights" / "best.pt")
    check_path("Pretrained model", project_root / "yolov8n.pt")

    check_path("Inference folder", project_root / "inference")
    check_path("Outputs folder", project_root / "outputs")
    check_path("Output images", project_root / "outputs" / "images")
    check_path("Output videos", project_root / "outputs" / "videos")
    check_path("Output json", project_root / "outputs" / "json")

    print("\nSetup check complete.")


if __name__ == "__main__":
    main()