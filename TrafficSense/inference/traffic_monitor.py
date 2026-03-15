from pathlib import Path
import cv2
import json
from ultralytics import YOLO


VEHICLE_CLASS_NAMES = {"vehicle", "car", "bus", "truck", "motorcycle"}


def get_box_center(box):
    x1, y1, x2, y2 = box
    center_x = (x1 + x2) / 2
    center_y = (y1 + y2) / 2
    return center_x, center_y


def get_grid_cell(center, grid_size=50):
    x, y = center
    return int(x // grid_size), int(y // grid_size)


def get_distance(p1, p2):
    return ((p1[0] - p2[0]) ** 2 + (p1[1] - p2[1]) ** 2) ** 0.5


def get_priority_info(congestion: bool, stopped_vehicle: bool, vehicle_count: int):
    base_score = 20

    if congestion:
        base_score += 25

    if stopped_vehicle:
        base_score += 35

    if vehicle_count >= 8:
        base_score += 15
    elif vehicle_count >= 5:
        base_score += 10
    elif vehicle_count >= 3:
        base_score += 5

    if stopped_vehicle and congestion:
        event_type = "stopped_vehicle_with_congestion"
    elif stopped_vehicle:
        event_type = "stopped_vehicle"
    elif congestion:
        event_type = "congestion"
    else:
        event_type = "normal_traffic"

    if base_score >= 80:
        severity = "high"
        urgency = "high"
        recommended_action = "Immediate operator review recommended"
    elif base_score >= 55:
        severity = "medium"
        urgency = "medium"
        recommended_action = "Monitor traffic condition closely"
    else:
        severity = "low"
        urgency = "low"
        recommended_action = "No immediate action needed"

    return {
        "event_type": event_type,
        "severity": severity,
        "urgency": urgency,
        "priority_score": min(base_score, 100),
        "recommended_action": recommended_action
    }


def main():
    script_dir = Path(__file__).resolve().parent
    project_root = script_dir.parent

    video_path = project_root / "dataset" / "traffic_test.mp4"
    model_path = project_root / "runs" / "detect" / "train5" / "weights" / "best.pt"

    output_video_dir = project_root / "outputs" / "videos"
    output_json_dir = project_root / "outputs" / "json"

    output_video_dir.mkdir(parents=True, exist_ok=True)
    output_json_dir.mkdir(parents=True, exist_ok=True)

    output_video_path = output_video_dir / "traffic_monitor_output.mp4"
    output_json_path = output_json_dir / "traffic_monitor_results.json"

    if not video_path.exists():
        print(f"Video not found: {video_path}")
        return

    if not model_path.exists():
        print(f"Model not found: {model_path}")
        return

    print("Loading YOLO model...")
    model = YOLO(str(model_path))

    print("Opening video...")
    cap = cv2.VideoCapture(str(video_path))

    if not cap.isOpened():
        print("Could not open video.")
        return

    frame_width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    frame_height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    fps = cap.get(cv2.CAP_PROP_FPS)

    if fps <= 0:
        fps = 25.0

    fourcc = cv2.VideoWriter_fourcc(*"mp4v")
    writer = cv2.VideoWriter(
        str(output_video_path),
        fourcc,
        fps,
        (frame_width, frame_height)
    )

    frame_count = 0
    congestion_threshold = 5
    grid_size = 50
    stopped_frame_threshold = 30
    movement_tolerance = 20

    results_list = []
    tracked_cells = {}

    print("Processing video frame by frame...")

    while True:
        ret, frame = cap.read()
        if not ret:
            break

        frame_count += 1

        results = model(frame, imgsz=640, conf=0.25, verbose=False)
        result = results[0]

        annotated_frame = result.plot()

        vehicle_count = 0
        detection_details = []
        vehicle_confidences = []
        current_active_cells = {}

        if result.boxes is not None and len(result.boxes) > 0:
            class_ids = result.boxes.cls.tolist()
            confidences = result.boxes.conf.tolist()
            boxes_xyxy = result.boxes.xyxy.tolist()

            for class_id, conf, box in zip(class_ids, confidences, boxes_xyxy):
                class_name = str(model.names[int(class_id)]).lower()

                detection_details.append({
                    "class_name": class_name,
                    "confidence": round(float(conf), 3),
                    "bbox": [round(float(x), 1) for x in box]
                })

                if class_name in VEHICLE_CLASS_NAMES:
                    vehicle_count += 1
                    vehicle_confidences.append(float(conf))

                    center = get_box_center(box)
                    cell = get_grid_cell(center, grid_size=grid_size)
                    current_active_cells[cell] = center

        updated_tracked_cells = {}

        for cell, center in current_active_cells.items():
            if cell in tracked_cells:
                old_center, old_count = tracked_cells[cell]
                movement = get_distance(center, old_center)

                if movement <= movement_tolerance:
                    updated_tracked_cells[cell] = (center, old_count + 1)
                else:
                    updated_tracked_cells[cell] = (center, 1)
            else:
                updated_tracked_cells[cell] = (center, 1)

        tracked_cells = updated_tracked_cells

        congestion = vehicle_count >= congestion_threshold

        stopped_vehicle = any(
            count >= stopped_frame_threshold for _, count in tracked_cells.values()
        )

        if vehicle_confidences:
            avg_vehicle_confidence = sum(vehicle_confidences) / len(vehicle_confidences)
        else:
            avg_vehicle_confidence = 0.0

        priority_info = get_priority_info(congestion, stopped_vehicle, vehicle_count)

        status_text = f"Vehicles: {vehicle_count}"
        congestion_text = f"Congestion: {'YES' if congestion else 'NO'}"
        stopped_text = f"Stopped Vehicle: {'YES' if stopped_vehicle else 'NO'}"
        priority_text = f"Priority: {priority_info['priority_score']}"

        cv2.putText(
            annotated_frame,
            status_text,
            (20, 40),
            cv2.FONT_HERSHEY_SIMPLEX,
            1,
            (0, 255, 0),
            2
        )

        cv2.putText(
            annotated_frame,
            congestion_text,
            (20, 80),
            cv2.FONT_HERSHEY_SIMPLEX,
            1,
            (0, 0, 255) if congestion else (255, 255, 0),
            2
        )

        cv2.putText(
            annotated_frame,
            stopped_text,
            (20, 120),
            cv2.FONT_HERSHEY_SIMPLEX,
            1,
            (0, 0, 255) if stopped_vehicle else (255, 255, 255),
            2
        )

        cv2.putText(
            annotated_frame,
            priority_text,
            (20, 160),
            cv2.FONT_HERSHEY_SIMPLEX,
            1,
            (255, 255, 255),
            2
        )

        writer.write(annotated_frame)

        frame_result = {
            "frame_number": frame_count,
            "timestamp_seconds": round(frame_count / fps, 2),
            "event_type": priority_info["event_type"],
            "vehicle_count": vehicle_count,
            "congestion": congestion,
            "stopped_vehicle": stopped_vehicle,
            "average_vehicle_confidence": round(avg_vehicle_confidence, 3),
            "severity": priority_info["severity"],
            "urgency": priority_info["urgency"],
            "priority_score": priority_info["priority_score"],
            "recommended_action": priority_info["recommended_action"],
            "detections": detection_details
        }

        results_list.append(frame_result)

        if frame_count % 30 == 0:
            max_persistence = max((count for _, count in tracked_cells.values()), default=0)
            print(
                f"Processed {frame_count} frames... "
                f"Vehicles: {vehicle_count}, "
                f"Congestion: {congestion}, "
                f"Stopped: {stopped_vehicle}, "
                f"Max cell persistence: {max_persistence}, "
                f"Priority: {priority_info['priority_score']}"
            )

    cap.release()
    writer.release()

    final_output = {
        "video_file": str(video_path.name),
        "total_frames_processed": frame_count,
        "fps": round(fps, 2),
        "congestion_threshold": congestion_threshold,
        "grid_size": grid_size,
        "stopped_frame_threshold": stopped_frame_threshold,
        "movement_tolerance": movement_tolerance,
        "frames": results_list
    }

    with open(output_json_path, "w", encoding="utf-8") as f:
        json.dump(final_output, f, indent=4)

    print("Processing complete.")
    print(f"Saved output video to: {output_video_path}")
    print(f"Saved JSON results to: {output_json_path}")


if __name__ == "__main__":
    main()