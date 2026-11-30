import * as ImagePicker from 'expo-image-picker';
import { api } from '../api/client';

/** Lets the user pick a photo from the library, uploads it and returns its server path, or null if cancelled. */
export async function pickAndUploadImage(aspect?: [number, number]): Promise<string | null> {
  const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) return null;
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: !!aspect,
    aspect,
    quality: 0.7,
  });
  if (result.canceled || !result.assets?.length) return null;
  const asset = result.assets[0];
  const { url } = await api.uploadImage(asset.uri, asset.mimeType);
  return url;
}
