import json, os, random, uuid
import xml.etree.ElementTree as ET

AUDIT_JSON = "/home/tim/work/enigma-pipeline/storage/audit_inventory.json"
OUTPUT_KDENLIVE = "/home/tim/work/enigma-pipeline/scenic_dawnengine_edit_v2.kdenlive"

def run_pipeline():
    print("🚀 Running Pipeline Controller...")
    if not os.path.exists(AUDIT_JSON):
        print(f"❌ Missing catalog: {AUDIT_JSON}")
        return

    with open(AUDIT_JSON, "r") as f:
        data = json.load(f)

    # Extract valid video paths
    all_paths = []
    def extract(obj):
        if isinstance(obj, dict):
            for v in obj.values(): extract(v)
        elif isinstance(obj, list):
            for item in obj: extract(item)
        elif isinstance(obj, str) and os.path.exists(obj):
            all_paths.append(obj)

    extract(data)
    video_clips = [
        p for p in set(all_paths) 
        if p.lower().endswith(('.mp4', '.mov', '.avi')) and os.path.getsize(p) > 1000000
    ]
    print(f"✓ Verified {len(video_clips)} video assets in catalog.")

    # Pick 20 clips for sequence
    selected = random.sample(video_clips, min(20, len(video_clips)))
    doc_uuid = str(uuid.uuid4())

    # Build MLT XML
    root = ET.Element("mlt", {
        "LC_NUMERIC": "C",
        "version": "7.22.0",
        "title": "DawnEngine Scenic Edit"
    })

    # HD Profile
    ET.SubElement(root, "profile", {
        "description": "HD 1080p 25 fps",
        "width": "1920", "height": "1080",
        "frame_rate_num": "25", "frame_rate_den": "1",
        "display_aspect_num": "16", "display_aspect_den": "9",
        "progressive": "1", "colorspace": "709"
    })

    # Metadata required by Kdenlive GUI
    doc_props = ET.SubElement(root, "property", name="kdenlive:docproperties")
    ET.SubElement(root, "property", name="kdenlive:documentuuid").text = doc_uuid

    # 1. Main Project Bin
    bin_playlist = ET.SubElement(root, "playlist", id="main_bin")

    # 2. Register Video Producers
    for idx, clip_path in enumerate(selected):
        pid = f"producer_v_{idx}"
        prod_v = ET.SubElement(root, "chain", id=pid, out="100")
        ET.SubElement(prod_v, "property", name="resource").text = clip_path
        ET.SubElement(prod_v, "property", name="kdenlive:id").text = pid
        ET.SubElement(bin_playlist, "entry", producer=pid)

    # 3. Video Track (VD) Playlist
    playlist_vd = ET.SubElement(root, "playlist", id="playlist_vd")
    for idx in range(len(selected)):
        ET.SubElement(playlist_vd, "entry", producer=f"producer_v_{idx}", in_="0", out="99")

    # 4. Multitrack Tractor Assembly
    tractor = ET.SubElement(root, "tractor", id="maintractor", global_feed="1")
    multitrack = ET.SubElement(tractor, "multitrack")
    ET.SubElement(multitrack, "track", producer="playlist_vd")

    tree = ET.ElementTree(root)
    ET.indent(tree, space="  ")
    tree.write(OUTPUT_KDENLIVE, encoding="utf-8", xml_declaration=True)
    print(f"🎉 Generated timeline project: {OUTPUT_KDENLIVE}")

if __name__ == "__main__":
    run_pipeline()
