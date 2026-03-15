from pathlib import Path
import cv2


VIDEO_EXTENSIONS = {".mp4", ".avi", ".mov", ".mkv"}


def extract_frames_from_video(video_path, output_dir, save_every_n_frames=10):
    cap = cv2.VideoCapture(str(video_path))

    if not cap.isOpened():
        print(f"Could not open video: {video_path.name}")
        return 0

    frame_index = 0
    saved_count = 0
    video_stem = video_path.stem

    print(f"\nProcessing video: {video_path.name}")

    while True:
        ret, frame = cap.read()
        if not ret:
            break

        if frame_index % save_every_n_frames == 0:
            output_path = output_dir / f"{video_stem}_frame_{saved_count:04d}.jpg"
            cv2.imwrite(str(output_path), frame)
            saved_count += 1

        frame_index += 1

    cap.release()

    print(f"Finished: {video_path.name}")
    print(f"Total frames saved from this video: {saved_count}")

    return saved_count


def main():
    project_root = Path(__file__).resolve().parent.parent
    source_videos_dir = project_root / "dataset" / "source_videos"
    output_dir = project_root / "dataset" / "raw_frames"

    output_dir.mkdir(parents=True, exist_ok=True)

    if not source_videos_dir.exists():
        print(f"Source videos folder not found: {source_videos_dir}")
        return

    video_files = [
        file for file in source_videos_dir.iterdir()
        if file.is_file() and file.suffix.lower() in VIDEO_EXTENSIONS
    ]

    if not video_files:
        print(f"No video files found in: {source_videos_dir}")
        print("Please add .mp4, .avi, .mov, or .mkv files.")
        return

    print("Found these videos:")
    for video_file in video_files:
        print(f" - {video_file.name}")

    total_saved = 0
    save_every_n_frames = 10

    print(f"\nSaving every {save_every_n_frames}th frame...")

    for video_path in video_files:
        saved = extract_frames_from_video(
            video_path=video_path,
            output_dir=output_dir,
            save_every_n_frames=save_every_n_frames
        )
        total_saved += saved

    print("\n=== Frame Extraction Complete ===")
    print(f"Total videos processed: {len(video_files)}")
    print(f"Total frames saved: {total_saved}")
    print(f"Frames saved in: {output_dir}")


if __name__ == "__main__":
    main()