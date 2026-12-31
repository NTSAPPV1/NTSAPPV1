import { useWindowDimensions } from 'react-native';

export interface ResponsiveInfo {
  width: number;
  height: number;
  isSmallMobile: boolean; // < 360px
  isMobile: boolean; // < 768px
  isTablet: boolean; // 768px - 1023px
  isDesktop: boolean; // >= 1024px
  isWideDesktop: boolean; // >= 1280px
  showPersistentSidebar: boolean; // >= 1280px desktop browser sidebar
  horizontalPadding: number;
}

export function useResponsive(): ResponsiveInfo {
  const { width, height } = useWindowDimensions();
  const isSmallMobile = width < 360;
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
