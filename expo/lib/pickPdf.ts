import { requireOptionalNativeModule } from "expo";
import { Platform } from "react-native";

export interface PickedPdf {
  uri: string;
  name: string;
  size: number | null;
  /** Quick view only: the browser's own File. */
  file?: unknown;
}

/** False on a phone build made before the file picker was added; the app updates itself and it turns true. */
export const pdfPickerAvailable = Platform.OS === "web" || !!requireOptionalNativeModule("ExpoDocumentPicker");

export const MAX_PDF_BYTES = 10 * 1024 * 1024;

export async function pickPdf(): Promise<PickedPdf | null> {
  if (!pdfPickerAvailable) return null;
  // Loaded only after the check above: importing it without its native part would close the app.
  const picker = require("expo-document-picker") as typeof import("expo-document-picker");
  const result = await picker.getDocumentAsync({ type: "application/pdf", copyToCacheDirectory: true, multiple: false });
  if (result.canceled) return null;
  const asset = result.assets[0];
  if (!asset) return null;
  return { uri: asset.uri, name: asset.name, size: asset.size ?? null, file: (asset as { file?: unknown }).file };
}
