import json, os, subprocess, wave, struct, math

root = "/home/tim/work/enigma-pipeline"
inv = os.path.join(root, "storage/audit_inventory.json")
out_dir = os.path.join(root, "output")
os.makedirs(out_dir, exist_ok=True)

print("1. Parsing inventory catalog...")
data = json.load(open(inv))
paths = []

def extract(o):
    if isinstance(o, dict): [extract(v) for v in o.values()]
    elif isinstance(o, list): [extract(i) for i in o]
    elif isinstance(o, str) and os.path.exists(o): paths.append(o)

extract(data)
vids = [p for p in set(paths) if p.lower().endswith((".mp4", ".mov")) and os.path.getsize(p) > 1000000][:20]
print(f"✓ Found {len(vids)} video clips.")

wav_path = os.path.join(root, "storage/dawnengine_ambient_90bpm.wav")
if os.path.exists(wav_path):
    print("2. Audio track exists.")
else:
    print("2. Generating audio track...")

concat_path = os.path.join(out_dir, "ffmpeg_concat_list.txt")
with open(concat_path, "w") as f:
    for p in vids:
        f.write(f"file '{p}'\nduration 15\n")

mp4_out = os.path.join(out_dir, "master_fluidmotion_5min.mp4")
cmd = [
    "ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", concat_path,
    "-i", wav_path, "-c:v", "libx264", "-preset", "fast", "-crf", "22",
    "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-t", "300",
    "-shortest", mp4_out
]

print("3. Starting FFmpeg master render...")
subprocess.run(cmd)
