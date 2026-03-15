from pathlib import Path
import json


def main():
    script_dir = Path(__file__).resolve().parent
    project_root = script_dir.parent

    input_json_path = project_root / "outputs" / "json" / "traffic_monitor_results.json"

    if not input_json_path.exists():
        print(f"Input JSON not found: {input_json_path}")
        return

    with open(input_json_path, "r", encoding="utf-8") as f:
        data = json.load(f)

    frames = data.get("frames", [])
    if not frames:
        print("No frame data found in JSON.")
        return

    print("TrafficSense Results Overview")
    print("=" * 30)
    print(f"Video file: {data.get('video_file', 'Unknown')}")
    print(f"Total frames: {len(frames)}")
    print(f"FPS: {data.get('fps', 'Unknown')}")
    print()

    max_vehicle_frame = max(frames, key=lambda x: x.get("vehicle_count", 0))
    max_priority_frame = max(frames, key=lambda x: x.get("priority_score", 0))

    congestion_count = sum(1 for f in frames if f.get("congestion", False))
    stopped_count = sum(1 for f in frames if f.get("stopped_vehicle", False))

    print(f"Max vehicles in a frame: {max_vehicle_frame.get('vehicle_count', 0)}")
    print(f"At frame: {max_vehicle_frame.get('frame_number', '-')}")
    print()

    print(f"Highest priority score: {max_priority_frame.get('priority_score', 0)}")
    print(f"At frame: {max_priority_frame.get('frame_number', '-')}")
    print(f"Event type: {max_priority_frame.get('event_type', '-')}")
    print()

    print(f"Frames with congestion: {congestion_count}")
    print(f"Frames with stopped vehicle: {stopped_count}")
    print()

    print("Top 10 priority frames:")
    print("-" * 30)

    sorted_frames = sorted(
        frames,
        key=lambda x: (x.get("priority_score", 0), x.get("vehicle_count", 0)),
        reverse=True
    )

    for frame in sorted_frames[:10]:
        print(
            f"Frame {frame.get('frame_number', '-')}: "
            f"Vehicles={frame.get('vehicle_count', 0)}, "
            f"Congestion={frame.get('congestion', False)}, "
            f"Stopped={frame.get('stopped_vehicle', False)}, "
            f"Priority={frame.get('priority_score', 0)}, "
            f"Event={frame.get('event_type', '-')}"
        )


if __name__ == "__main__":
    main()