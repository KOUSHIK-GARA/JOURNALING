// Utility functions for managing trip data with local persistence
// Note: Data is stored in localStorage, which persists across browser sessions

export const saveTripDataToStorage = (tripData) => {
  try {
    const dataStr = JSON.stringify(tripData);
    const sizeInMB = new Blob([dataStr]).size / (1024 * 1024);
    console.log(`Saving trip data to localStorage (${sizeInMB.toFixed(2)} MB)`);

    if (sizeInMB > 5) {
      console.warn("Warning: Data size is large and may exceed localStorage limits");
    }

    localStorage.setItem('tripsData', dataStr);
    return true;
  } catch (error) {
    console.error('Error saving trip data:', error);
    if (error.name === 'QuotaExceededError') {
      alert('Storage limit exceeded. Try removing some images or they will be compressed automatically.');
    }
    return false;
  }
};

export const getTripDataFromStorage = (defaultData) => {
  try {
    const stored = localStorage.getItem('tripsData');
    return stored ? JSON.parse(stored) : defaultData;
  } catch (error) {
    console.error('Error retrieving trip data:', error);
    return defaultData;
  }
};

// Convert HEIC to JPEG using canvas for browser compatibility
export const convertHeicToJpeg = (dataUrl) => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);
        const jpegDataUrl = canvas.toDataURL('image/jpeg', 0.9);
        console.log('HEIC converted to JPEG');
        resolve(jpegDataUrl);
      } catch (error) {
        console.error('Error converting HEIC to JPEG:', error);
        reject(error);
      }
    };
    img.onerror = () => {
      console.error('Error loading HEIC image');
      reject(new Error('Failed to load HEIC image'));
    };
    img.src = dataUrl;
  });
};

export const compressImage = (dataUrl, quality = 0.75, maxWidth = 1920, maxHeight = 1920) => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      try {
        // Calculate new dimensions maintaining aspect ratio
        let width = img.width;
        let height = img.height;

        if (width > maxWidth || height > maxHeight) {
          const aspectRatio = width / height;
          if (width > height) {
            width = maxWidth;
            height = width / aspectRatio;
          } else {
            height = maxHeight;
            width = height * aspectRatio;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        const compressedDataUrl = canvas.toDataURL('image/jpeg', quality);
        const originalSize = dataUrl.length / 1024;
        const compressedSize = compressedDataUrl.length / 1024;

        console.log(`Image compressed: ${originalSize.toFixed(2)} KB → ${compressedSize.toFixed(2)} KB (${((1 - compressedSize / originalSize) * 100).toFixed(1)}% reduction)`);

        resolve(compressedDataUrl);
      } catch (error) {
        console.error('Error during image compression:', error);
        reject(error);
      }
    };
    img.onerror = () => {
      console.error('Error loading image for compression');
      reject(new Error('Failed to compress image'));
    };
    img.src = dataUrl;
  });
};

export const convertImageToBase64 = async (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        let dataUrl = reader.result;
        console.log(`Read ${file.name}, size: ${(dataUrl.length / 1024).toFixed(2)} KB, type: ${file.type}`);

        // If HEIC/HEIF, convert to JPEG first so browser can handle it
        if (file.type === 'image/heic' || file.type === 'image/heif' || file.name.toLowerCase().endsWith('.heic') || file.name.toLowerCase().endsWith('.heif')) {
          console.log('HEIC file detected, converting to JPEG first...');
          dataUrl = await convertHeicToJpeg(dataUrl);
        }

        // Then compress the image
        const compressedImage = await compressImage(dataUrl, 0.75, 1920, 1920);
        console.log(`Converted ${file.name} to Base64 and compressed`);
        resolve(compressedImage);
      } catch (error) {
        console.error(`Error processing file ${file.name}:`, error);
        reject(error);
      }
    };
    reader.onerror = (error) => {
      console.error(`Error reading file ${file.name}:`, error);
      reject(error);
    };
    reader.readAsDataURL(file);
  });
};

export const exportTripDataAsJSON = (tripData) => {
  const dataStr = JSON.stringify(tripData, null, 2);
  const dataBlob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(dataBlob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'trips-data.json';
  link.click();
  URL.revokeObjectURL(url);
};

export const importTripDataFromJSON = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        resolve(data);
      } catch (error) {
        reject(new Error('Invalid JSON file'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsText(file);
  });
};
