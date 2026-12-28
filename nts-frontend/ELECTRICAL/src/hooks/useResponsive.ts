import { useEffect, useState } from 'react';
import { Platform, useWindowDimensions } from 'react-native';

export interface ResponsiveInfo {
  width: number;
  height: number;
  isSmallMobile: boolean; // < 380px
  isMobile: boolean; // < 768px
  isTablet: boolean; // 768px - 1023px
  isDesktop: boolean; // >= 1024px
  isWideDesktop: boolean; // >= 1280px
  showPersistentSidebar: boolean; // >= 1280px desktop browser sidebar
  horizontalPadding: number;
}

function getWebViewport(): { width: number; height: number } | null {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return null;
  const w = window.innerWidth || document.documentElement?.clientWidth || 0;
  const h = window.innerHeight || document.documentElement?.clientHeight || 0;
  return w > 0 ? { width: w, height: h } : null;
}

export function useResponsive(): ResponsiveInfo {
  const nativeDims = useWindowDimensions();
  const [webDims, setWebDims] = useState<{ width: number; height: number } | null>(() =>
    getWebViewport()
  );

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;
    const sync = () => {
      const next = getWebViewport();
      if (next) setWebDims(next);
    };
    sync();
    window.addEventListener('resize', sync);
    window.visualViewport?.addEventListener('resize', sync);
    return () => {
      window.removeEventListener('resize', sync);
      window.visualViewport?.removeEventListener('resize', sync);
    };
  }, []);

  // On web, window.innerWidth matches CSS media queries even when browser zoom is active.
  const width = Platform.OS === 'web' && webDims ? webDims.width : nativeDims.width;
  const height = Platform.OS === 'web' && webDims ? webDims.height : nativeDims.height;

  const isSmallMobile = width < 380;
  const isMobile = width < 768;
  const isTablet = width >= 768 && width < 1024;
  const isDesktop = width >= 1024;
  const isWideDesktop = width >= 1280;

  return {
    width,
    height,
    isSmallMobile,
    isMobile,
    isTablet,
    isDesktop,
    isWideDesktop,
    showPersistentSidebar: width >= 1280,
    horizontalPadding: isMobile ? 16 : isTablet ? 24 : 32,
  };
}
