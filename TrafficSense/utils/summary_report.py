from pathlib import Path
import json


def main():
    script_dir = Path(__file__).resolve().parent
    project_root = script_dir.parent

    input_json_path = project_root / "outputs" / "json" / "traffic_monitor_results.json"
    output_report_path = project_root / "outputs" / "json" / "traffic_monitor_summary.txt"

    if not input_json_path.exists():
        print(f"Input JSON not found: {input_json_path}")
        return

    with open(input_json_path, "r", encoding="utf-8") as f:
        data = json.load(f)

    frames = data.get("frames", [])
    if not frames:
        print("No frame data found in JSON.")
        return

    total_frames = len(frames)
    vehicle_counts = [frame.get("vehicle_count", 0) for frame in frames]
    priority_scores = [frame.get("priority_score", 0) for frame in frames]

    congestion_frames = sum(1 for frame in frames if frame.get("congestion", False))
    stopped_frames = sum(1 for frame in frames if frame.get("stopped_vehicle", False))

    max_vehicles = max(vehicle_counts) if vehicle_counts else 0
    avg_vehicles = sum(vehicle_counts) / total_frames if total_frames > 0 else 0
    max_priority = max(priority_scores) if priority_scores else 0

    report_lines = [
        "TrafficSense Summary Report",
        "==========================",
        f"Video file: {data.get('video_file', 'Unknown')}",
        f"Total frames processed: {total_frames}",
        f"FPS: {data.get('fps', 'Unknown')}",
        f"Max vehicles in a frame: {max_vehicles}",
        f"Average vehicles per frame: {avg_vehicles:.2f}",
        f"Frames with congestion: {congestion_frames}",
        f"Frames with stopped vehicle: {stopped_frames}",
        f"Highest priority score: {max_priority}",
    ]

    report_text = "\n".join(report_lines)

    with open(output_report_path, "w", encoding="utf-8") as f:
        f.write(report_text)

    print(report_text)
    print(f"\nSaved summary report to: {output_report_path}")


if __name__ == "__main__":
    main()