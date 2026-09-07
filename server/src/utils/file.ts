import fs from "fs";
import path from "path";

export const deleteFile = (relativeUrl: string | null | undefined): void => {
    if (!relativeUrl) return;
    
    // Remove leading slash if it exists
    const cleanedPath = relativeUrl.startsWith("/") ? relativeUrl.substring(1) : relativeUrl;
    const absolutePath = path.resolve(process.cwd(), cleanedPath);
    
    fs.unlink(absolutePath, (err) => {
        if (err) {
            console.error(`[File Cleanup] Failed to delete file at ${absolutePath}:`, err.message);
        } else {
            console.log(`[File Cleanup] Successfully deleted file at ${absolutePath}`);
        }
    });
};
