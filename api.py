import os
import sys
import time
import importlib
from flask import Flask, jsonify, send_from_directory, redirect

app = Flask(__name__)
try:
    from flask_cors import CORS
    CORS(app)
except ImportError:
    pass

sys.path.append(os.path.dirname(os.path.abspath(__file__)))

auditor = importlib.import_module("3way_media_auditor")
instagram = importlib.import_module("instagram_scraper")

START_TIME = time.time()

# ── HEALTH & STATUS ROUTES ──────────────────────────────────

@app.route('/health', methods=['GET'])
@app.route('/ping', methods=['GET'])
@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({
        "status": "healthy",
        "timestamp": time.time(),
        "uptime_seconds": round(time.time() - START_TIME, 2),
        "system": "Fluid Motion Studio Engine",
        "version": "1.2.0",
        "endpoints": {
            "dashboard": "/unified-studio/",
            "api_status": "/api/status",
            "media_audit": "/api/audit",
            "instagram": "/api/instagram",
            "health": "/health",
            "ping": "/ping"
        }
    }), 200

@app.route('/api/status', methods=['GET'])
def get_status():
    return jsonify({
        "system": "Fluid Motion Studio Engine",
        "status": "online",
        "uptime_seconds": round(time.time() - START_TIME, 2),
        "message": "Python backend is connected!"
    })

# ── API ROUTES ──────────────────────────────────────────────

@app.route('/api/audit', methods=['GET'])
def get_media_audit():
    try:
        audit_data = auditor.run_audit()
        return jsonify(audit_data)
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500

@app.route('/api/instagram', methods=['GET'])
def get_instagram_feed():
    try:
        data = instagram.scrape_instagram()
        if data.get("status") == "error":
            return jsonify(data), 503
        return jsonify(data)
    except Exception as e:
        return jsonify({"status": "error", "message": str(e), "posts": []}), 500

@app.route('/api/instagram/refresh', methods=['POST'])
def refresh_instagram_feed():
    try:
        instagram.clear_cache()
        data = instagram.scrape_instagram()
        if data.get("status") == "error":
            return jsonify(data), 503
        return jsonify(data)
    except Exception as e:
        return jsonify({"status": "error", "message": str(e), "posts": []}), 500

# ── STATIC FILE SERVING ─────────────────────────────────────

ROOT_DIR = os.path.dirname(os.path.abspath(__file__))
DIST_DIR = os.path.join(ROOT_DIR, 'dist')
PWAS_DIR = os.path.join(ROOT_DIR, 'pwas')

@app.route('/sovereign_theater.html')
def serve_theater():
    return send_from_directory(ROOT_DIR, 'sovereign_theater.html')

@app.route('/pwas/<path:subpath>')
def serve_pwas(subpath):
    target = os.path.join(PWAS_DIR, subpath)
    if os.path.isdir(target):
        return send_from_directory(target, 'index.html')
    return send_from_directory(PWAS_DIR, subpath)

@app.route('/unified-studio/')
def serve_index():
    if not os.path.exists(os.path.join(DIST_DIR, 'index.html')):
        return jsonify({
            "status": "warning",
            "message": "Production frontend build not found. Run 'npm run build' first."
        }), 404
    return send_from_directory(DIST_DIR, 'index.html')

@app.route('/unified-studio/assets/<path:filename>')
def serve_assets(filename):
    return send_from_directory(os.path.join(DIST_DIR, 'assets'), filename)

@app.route('/unified-studio/<path:path>')
def serve_spa(path):
    if not os.path.exists(os.path.join(DIST_DIR, 'index.html')):
        return jsonify({
            "status": "warning",
            "message": "Production frontend build not found. Run 'npm run build' first."
        }), 404
    return send_from_directory(DIST_DIR, 'index.html')

@app.route('/')
def root_redirect():
    return redirect('/unified-studio/')

if __name__ == '__main__':
    host = str(os.environ.get('HOST', '0.0.0.0')).strip('"\'')
    port = int(str(os.environ.get('PORT', 5001)).strip('"\''))
    print(f"🚀 Fluid Motion Studio Production Server: http://{host}:{port}")
    print(f"   Dashboard: http://localhost:{port}/unified-studio/")
    print(f"   Health Check: http://localhost:{port}/health")
    app.run(host=host, port=port, debug=False)
