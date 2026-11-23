"""
Instagram scraper for @ice_plant_aoi
Uses instaloader with optional login to bypass rate limiting.

Login credentials are loaded from .env file or environment variables:
  INSTAGRAM_USER=your_instagram_username
  INSTAGRAM_PASS=your_instagram_password

Results are cached for 30 minutes to avoid hammering Instagram.
"""
import json
import os
import time
from pathlib import Path

# Load .env file manually (no python-dotenv dependency needed)
def _load_env():
    env_file = Path(__file__).resolve().parent / ".env"
    if env_file.exists():
        for line in env_file.read_text().splitlines():
            line = line.strip()
            if line and not line.startswith("#") and "=" in line:
                key, _, val = line.partition("=")
                os.environ.setdefault(key.strip(), val.strip())

_load_env()

try:
    import instaloader
except ImportError:
    instaloader = None

BASE_DIR = Path(__file__).resolve().parent
CACHE_FILE = BASE_DIR / "04_config" / "instagram_cache.json"
CACHE_TTL_SECONDS = 1800  # 30 minutes
INSTAGRAM_USERNAME = "ice_plant_aoi"
MAX_POSTS = 12


def _load_cache():
    """Load cached posts if they exist and are still fresh."""
    if not CACHE_FILE.exists():
        return None
    try:
        with open(CACHE_FILE, "r", encoding="utf-8") as f:
            data = json.load(f)
        cached_at = data.get("cached_at", 0)
        if time.time() - cached_at < CACHE_TTL_SECONDS:
            return data
    except Exception:
        pass
    return None


def _save_cache(data: dict):
    """Save posts to cache file."""
    CACHE_FILE.parent.mkdir(parents=True, exist_ok=True)
    data["cached_at"] = time.time()
    with open(CACHE_FILE, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)


def scrape_instagram(username: str = INSTAGRAM_USERNAME, max_posts: int = MAX_POSTS) -> dict:
    """
    Scrape recent posts from a public Instagram profile.
    Returns a dict with 'posts' list and metadata.
    """
    # Return cached data if fresh
    cached = _load_cache()
    if cached:
        print(f"[instagram_scraper] Returning cached data ({len(cached.get('posts', []))} posts)")
        return cached

    if instaloader is None:
        return {
            "status": "error",
            "message": "instaloader not installed. Run: pip install instaloader",
            "posts": []
        }

    print(f"[instagram_scraper] Fetching fresh posts from @{username}...")
    loader = instaloader.Instaloader(
        download_pictures=False,
        download_videos=False,
        download_video_thumbnails=False,
        download_geotags=False,
        download_comments=False,
        save_metadata=False,
        compress_json=False,
        quiet=True,
        max_connection_attempts=1,
    )

    # Login if credentials are provided (bypasses rate limiting)
    ig_user = os.environ.get("INSTAGRAM_USER")
    ig_pass = os.environ.get("INSTAGRAM_PASS")
    if ig_user and ig_pass:
        try:
            loader.login(ig_user, ig_pass)
            print(f"[instagram_scraper] Logged in as @{ig_user}")
        except Exception as e:
            print(f"[instagram_scraper] Login failed: {e} — trying anonymously")

    posts = []
    try:
        profile = instaloader.Profile.from_username(loader.context, username)
        for post in profile.get_posts():
            if len(posts) >= max_posts:
                break
            try:
                posts.append({
                    "id": post.shortcode,
                    "caption": post.caption or "",
                    "imageUrl": post.url,
                    "permalink": f"https://www.instagram.com/p/{post.shortcode}/",
                    "timestamp": post.date_utc.isoformat(),
                    "scrapedAt": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
                    "likes": post.likes,
                    "isVideo": post.is_video,
                    "typename": post.typename,
                })
            except Exception as e:
                print(f"[instagram_scraper] Skipping post: {e}")
                continue

        result = {
            "status": "success",
            "username": username,
            "posts": posts,
            "total_fetched": len(posts),
            "scraped_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        }
        _save_cache(result)
        print(f"[instagram_scraper] Done - {len(posts)} posts from @{username}")
        return result

    except instaloader.exceptions.ProfileNotExistsException:
        return {"status": "error", "message": f"Profile @{username} does not exist or is private.", "posts": []}
    except instaloader.exceptions.LoginRequiredException:
        return {"status": "error", "message": f"Profile @{username} requires login (private account).", "posts": []}
    except instaloader.exceptions.ConnectionException as e:
        return {"status": "error", "message": f"Instagram rate limited or blocked: {str(e)}", "posts": []}
    except Exception as e:
        return {"status": "error", "message": f"Unexpected error: {str(e)}", "posts": []}


def clear_cache():
    """Delete the cache file to force a fresh scrape."""
    if CACHE_FILE.exists():
        CACHE_FILE.unlink()
        print("[instagram_scraper] Cache cleared.")


if __name__ == "__main__":
    result = scrape_instagram()
    print(json.dumps(result, indent=2, ensure_ascii=False))
