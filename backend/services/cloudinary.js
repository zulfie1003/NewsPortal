import { v2 as cloudinary } from 'cloudinary';
import { Readable } from 'node:stream';

const credentialNames = ['CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET'];
const acceptedTypes = new Map([
  ['image/jpeg', '.jpg'], ['image/png', '.png'], ['image/webp', '.webp'], ['image/gif', '.gif'],
]);
export const maxUploadBytes = 10 * 1024 * 1024;

function uploadError(message, status = 502) {
  return Object.assign(new Error(message), { status });
}

function configuredCredentials() {
  const credentials = Object.fromEntries(credentialNames.map((name) => [name, process.env[name]?.trim()]));
  return credentialNames.every((name) => credentials[name]) ? credentials : null;
}

function imageExtension(buffer) {
  if (!Buffer.isBuffer(buffer)) return null;
  if (buffer.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return '.jpg';
  if (buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return '.png';
  if (buffer.subarray(0, 6).toString('ascii') === 'GIF87a' || buffer.subarray(0, 6).toString('ascii') === 'GIF89a') return '.gif';
  if (buffer.subarray(0, 4).toString('ascii') === 'RIFF' && buffer.subarray(8, 12).toString('ascii') === 'WEBP') return '.webp';
  return null;
}

export function imageUploadError(file) {
  if (!file) return 'Upload a JPG, PNG, WebP, or GIF image up to 10 MB.';
  if (!acceptedTypes.has(file.mimetype) || !Buffer.isBuffer(file.buffer) || file.size > maxUploadBytes) {
    return 'Upload a JPG, PNG, WebP, or GIF image up to 10 MB.';
  }
  if (imageExtension(file.buffer) !== acceptedTypes.get(file.mimetype)) {
    return 'The file contents do not match the declared image type.';
  }
  return null;
}

// Accept a client for tests; production uses Cloudinary's official Node.js SDK.
export async function uploadImageToCloudinary(file, client = cloudinary) {
  const credentials = configuredCredentials();
  if (!credentials) throw uploadError('Image uploads are not configured. Contact the site administrator.', 503);

  client.config?.({
    cloud_name: credentials.CLOUDINARY_CLOUD_NAME,
    api_key: credentials.CLOUDINARY_API_KEY,
    api_secret: credentials.CLOUDINARY_API_SECRET,
    secure: true,
  });

  return new Promise((resolve, reject) => {
    let settled = false;
    const finish = (error, result) => {
      if (settled) return;
      settled = true;
      if (error || !result?.secure_url) {
        reject(uploadError('Image storage service could not save the upload. Please try again.'));
        return;
      }
      resolve(result);
    };

    try {
      const stream = client.uploader.upload_stream({
        resource_type: 'image',
        folder: 'ct-news',
        overwrite: false,
        unique_filename: true,
      }, finish);
      Readable.from(file.buffer).pipe(stream).on('error', finish);
    } catch {
      finish(new Error('Cloudinary upload could not be started.'));
    }
  });
}
