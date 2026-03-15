from pathlib import Path
import json
import csv


def main():
    script_dir = Path(__file__).resolve().parent
    project_root = script_dir.parent

    input_json_path = project_root / "outputs" / "json" / "traffic_monitor_results.json"
    output_csv_path = project_root / "outputs" / "json" / "traffic_monitor_results.csv"

    if not input_json_path.exists():
        print(f"Input JSON not found: {input_json_path}")
        return

    with open(input_json_path, "r", encoding="utf-8") as f:
        data = json.load(f)

    frames = data.get("frames", [])
    if not frames:
        print("No frame data found in JSON.")
        return

    fieldnames = [
        "frame_number",
        "timestamp_seconds",
        "event_type",
        "vehicle_count",
        "congestion",
        "stopped_vehicle",
        "average_vehicle_confidence",
        "severity",
        "urgency",
        "priority_score",
        "recommended_action"
    ]

    with open(output_csv_path, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()

        for frame in frames:
            row = {key: frame.get(key, "") for key in fieldnames}
            writer.writerow(row)

    print("CSV export complete.")
    print(f"Saved CSV to: {output_csv_path}")


if __name__ == "__main__":
    main()