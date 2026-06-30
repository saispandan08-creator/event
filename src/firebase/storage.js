import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { storage } from './config';

/**
 * Upload file to Firebase Storage
 * @param {File} file - File to upload
 * @param {string} path - Storage path (e.g., 'events/event-id/image.jpg')
 * @returns {Promise<string>} - Download URL
 */
export const uploadFile = async (file, path) => {
  try {
    const storageRef = ref(storage, path);
    await uploadBytes(storageRef, file);
    const downloadURL = await getDownloadURL(storageRef);
    return downloadURL;
  } catch (error) {
    console.error('Error uploading file:', error);
    throw error;
  }
};

/**
 * Delete file from Firebase Storage
 * @param {string} path - Storage path of file to delete
 * @returns {Promise<void>}
 */
export const deleteFile = async (path) => {
  try {
    const storageRef = ref(storage, path);
    await deleteObject(storageRef);
  } catch (error) {
    console.error('Error deleting file:', error);
    throw error;
  }
};

/**
 * Upload event image
 * @param {File} file - Image file
 * @param {string} eventId - Event ID
 * @returns {Promise<string>} - Download URL
 */
export const uploadEventImage = async (file, eventId) => {
  const fileExtension = file.name.split('.').pop();
  const path = `events/${eventId}/image.${fileExtension}`;
  return await uploadFile(file, path);
};

/**
 * Delete event image
 * @param {string} imageUrl - URL of image to delete
 * @returns {Promise<void>}
 */
export const deleteEventImage = async (imageUrl) => {
  try {
    // Extract path from URL
    const url = new URL(imageUrl);
    const path = url.pathname.substring(url.pathname.indexOf('/o/') + 2, url.pathname.indexOf('?'));
    await deleteFile(decodeURIComponent(path));
  } catch (error) {
    console.error('Error deleting event image:', error);
    throw error;
  }
};