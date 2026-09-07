import { BACKEND_API_URL } from "../config/config";

export const getDashboardAssetUrl = (assetPath?: string | null): string => {
  if (!assetPath) {
    return "";
  }

  if (assetPath.startsWith("http://") || assetPath.startsWith("https://")) {
    return assetPath;
  }

  return `${BACKEND_API_URL}${assetPath.startsWith("/") ? assetPath : `/${assetPath}`}`;
};
