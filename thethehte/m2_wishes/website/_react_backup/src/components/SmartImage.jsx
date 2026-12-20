import { useState } from 'react';
import { ASSETS, fallbackFor } from '../config.js';

// Renders an asset by key, swapping to the config fallback SVG on error.
export default function SmartImage({ assetKey, alt = '', className, style }) {
  const [failed, setFailed] = useState(false);
  const src = failed ? fallbackFor(assetKey) : ASSETS[assetKey] || fallbackFor(assetKey);
  return (
    <img
      className={className}
      style={style}
      src={src}
      alt={alt}
      draggable={false}
      onError={() => setFailed(true)}
    />
  );
}
