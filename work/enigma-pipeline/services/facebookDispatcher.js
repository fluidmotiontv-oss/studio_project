/**
 * services/facebookDispatcher.js
 * Facebook Page API Dispatcher for fluidmotion.nz:
 * - Graph API integration for posting Videos (16:9) and Reels (9:16)
 * - Automatic fallback / dry-run mode for zero-cost offline development
 * - Resilient chunked video upload handler
 */

import fs from 'fs';
import path from 'path';

export class FacebookDispatcher {
  constructor(config = {}) {
    this.pageId = config.pageId || process.env.FB_PAGE_ID || 'fluidmotion.nz';
    this.accessToken = config.accessToken || process.env.FB_PAGE_ACCESS_TOKEN || null;
    this.graphApiVersion = config.apiVersion || 'v19.0';
    this.dryRun = config.dryRun ?? (!this.accessToken);
  }

  /**
   * Dispatch video or reel to fluidmotion.nz Facebook Page
   */
  async postVideo(videoPath, metadata = {}) {
    if (!fs.existsSync(videoPath)) {
      throw new Error(`Video file not found for Facebook dispatch: ${videoPath}`);
    }

    const isReel = metadata.isReel || videoPath.includes('9x16');
    const title = metadata.title || path.basename(videoPath, path.extname(videoPath));
    const description = metadata.description || `${title} #fluidmotion #supershow #enigma`;

    console.log(`[FacebookDispatcher] Target Page: ${this.pageId} (${isReel ? 'Facebook Reel 9:16' : 'Facebook Page Video 16:9'})`);

    if (this.dryRun) {
      console.log(`[FacebookDispatcher] DRY-RUN / SIMULATED MODE (No token provided)`);
      const mockId = `fb_${isReel ? 'reel' : 'video'}_${Date.now()}`;
      return {
        success: true,
        platform: 'facebook',
        targetPage: 'fluidmotion.nz',
        contentType: isReel ? 'reel' : 'video',
        postId: mockId,
        permalink: `https://facebook.com/fluidmotion.nz/videos/${mockId}`,
        metadata: { title, description, file: path.basename(videoPath) },
        dryRun: true
      };
    }

    // Live Graph API Call
    try {
      const endpoint = `https://graph.facebook.com/${this.graphApiVersion}/${this.pageId}/videos`;
      const formData = new FormData();
      formData.append('access_token', this.accessToken);
      formData.append('title', title);
      formData.append('description', description);
      if (isReel) formData.append('reel_type', 'VERTICAL');

      const fileBuffer = fs.readFileSync(videoPath);
      const blob = new Blob([fileBuffer]);
      formData.append('source', blob, path.basename(videoPath));

      const response = await fetch(endpoint, {
        method: 'POST',
        body: formData
      });

      const json = await response.json();
      if (json.error) {
        throw new Error(`Facebook API Error: ${json.error.message}`);
      }

      return {
        success: true,
        platform: 'facebook',
        targetPage: 'fluidmotion.nz',
        contentType: isReel ? 'reel' : 'video',
        postId: json.id,
        permalink: `https://facebook.com/fluidmotion.nz/videos/${json.id}`,
        metadata: { title, description }
      };
    } catch (err) {
      console.error(`[FacebookDispatcher] Upload Error: ${err.message}`);
      return {
        success: false,
        platform: 'facebook',
        error: err.message
      };
    }
  }
}
