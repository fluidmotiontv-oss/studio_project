import json
import os
import random
import xml.etree.ElementTree as ET

def find_paths_recursive(obj):
    paths = []
    if isinstance(obj, dict):
        for k, v in obj.items():
            if isinstance(v, (dict, list)):
                paths.extend(find_paths_recursive(v))
            elif isinstance(v, str) and (v.startswith("/") or "." in v):
                paths.append(v)
    elif isinstance(obj, list):
        for item in obj:
            paths.extend(find_paths_recursive(item))
    return paths

def build_kdenlive_from_inventory(
    audit_json="/home/tim/work/enigma-pipeline/storage/audit_inventory.json",
    output_kdenlive="scenic_dawnengine_edit.kdenlive",
    cut_interval_sec=4.0,
    fps=25
):
    if not os.path.exists(audit_json):
        print(f"❌ Audit inventory not found at: {audit_json}")
        return

    print(f"🔍 Reading audit inventory: {audit_json}")
    with open(audit_json, "r") as f:
        data = json.load(f)

    all_paths = find_paths_recursive(data)

    audio_files = []
    video_files = []

    valid_v_exts = (".mp4", ".mov", ".avi")
    valid_a_exts = (".wav", ".mp3")

    for path in set(all_paths):
        # Verify that the file actually exists on disk
        if not os.path.exists(path):
            continue

        ext = os.path.splitext(path)[1].lower()
        if ext in valid_a_exts:
            audio_files.append(path)
        elif ext in valid_v_exts:
            video_files.append(path)

    print(f"📊 Valid Files Verified on Disk: {len(audio_files)} audio files & {len(video_files)} video files.")

    if not video_files:
        print("❌ No valid video files found on disk.")
        return

    selected_audio = audio_files[0] if audio_files else "/home/tim/work/enigma-pipeline/storage/dawnengine_track.wav"
    print(f"🎵 Audio Track Assigned: {os.path.basename(selected_audio)}")

    # Build MLT XML for Kdenlive
    root = ET.Element("mlt", LC_NUMERIC="C", version="7.0.0", title="DawnEngine Scenic Loop")
    ET.SubElement(root, "profile", {
        "description": f"HD 1080p {fps}fps",
        "frame_rate_num": str(fps),
        "frame_rate_den": "1",
        "width": "1920",
        "height": "1080",
        "progressive": "1"
    })

    tractor = ET.SubElement(root, "tractor", id="maintractor")
    multitrack = ET.SubElement(tractor, "multitrack")

    ET.SubElement(multitrack, "track", producer="playlist_video")
    ET.SubElement(multitrack, "track", producer="playlist_audio")

    playlist_v = ET.SubElement(root, "playlist", id="playlist_video")
    playlist_a = ET.SubElement(root, "playlist", id="playlist_audio")

    # Audio Track
    ET.SubElement(root, "chain", id="prod_audio", src=selected_audio)
    ET.SubElement(playlist_a, "entry", producer="prod_audio", in_="0", out="9000")

    # Video Track Cuts (30 random cuts from existing files)
    frame_step = int(cut_interval_sec * fps)
    num_cuts = min(30, len(video_files))
    selected_clips = random.sample(video_files, num_cuts)

    for idx, v_clip in enumerate(selected_clips):
        prod_id = f"prod_v_{idx}"
        ET.SubElement(root, "chain", id=prod_id, src=v_clip)
        ET.SubElement(playlist_v, "entry", producer=prod_id, in_="0", out="300")

    tree = ET.ElementTree(root)
    ET.indent(tree, space="  ")
    tree.write(output_kdenlive, encoding="utf-8", xml_declaration=True)
    print(f"✅ Clean Kdenlive timeline created: {os.path.abspath(output_kdenlive)}")

if __name__ == "__main__":
    build_kdenlive_from_inventory()
