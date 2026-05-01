/**
 * Filter compositing service.
 *
 * Uses react-native-view-shot to capture the preview Image + filter overlay
 * composite as a new JPEG file. The returned URI contains the filter baked
 * into the pixel data, ready for upload.
 */

import { captureRef } from 'react-native-view-shot';

/**
 * Composite the selected filter onto the preview by capturing the view.
 *
 * @param {React.RefObject} viewRef - ref attached to the ViewShot wrapper
 *   that contains the Image + overlay stack.
 * @param {string} filterId - the selected filter's id (e.g. 'normal',
 *   'london', 'salamanca', 'glitch', 'grain', 'vivid').
 * @returns {Promise<string|null>} A new file URI with the filter baked in,
 *   or `null` when no compositing is needed (filterId === 'normal').
 */
export async function applyFilter(viewRef, filterId) {
  if (filterId === 'normal') {
    return null;
  }

  const uri = await captureRef(viewRef, {
    format: 'jpg',
    quality: 1,
  });

  return uri;
}
