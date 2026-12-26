import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { Writable } from 'node:stream';
import express from 'express';
import { createToken, sessionCookieName } from '../auth.js';
import Admin from '../models/Admin.js';
import News from '../models/News.js';
import { createAdminRouter } from '../routes/admin.js';
import { imageUploadError, maxUploadBytes, uploadImageToCloudinary } from '../services/cloudinary.js';

const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const validFile = { buffer: png, mimetype: 'image/png', size: png.length };
process.env.JWT_SECRET = 'a-production-test-secret-that-is-at-least-32-characters';

async function withCloudinaryEnv(run) {
  const original = Object.fromEntries(['CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET'].map((name) => [name, process.env[name]]));
  Object.assign(process.env, { CLOUDINARY_CLOUD_NAME: 'ct-news-test', CLOUDINARY_API_KEY: 'test-key', CLOUDINARY_API_SECRET: 'test-secret' });
  try { return await run(); } finally {
    for (const [name, value] of Object.entries(original)) {
      if (value === undefined) delete process.env[name]; else process.env[name] = value;
    }
  }
}

test('image validation accepts valid signatures and rejects invalid types and oversized files', () => {
  assert.equal(imageUploadError(validFile), null);
  assert.match(imageUploadError({ ...validFile, mimetype: 'image/jpeg' }), /contents do not match/);
  assert.match(imageUploadError({ ...validFile, size: maxUploadBytes + 1 }), /up to 10 MB/);
  assert.match(imageUploadError({ ...validFile, mimetype: 'application/pdf' }), /up to 10 MB/);
});

test('Cloudinary upload flow streams an image and returns its HTTPS delivery URL', async () => {
  await withCloudinaryEnv(async () => {
    let settings;
    let options;
    let received = Buffer.alloc(0);
    const fakeCloudinary = {
      config(value) { settings = value; },
      uploader: {
        upload_stream(value, callback) {
          options = value;
          return new Writable({
            write(chunk, encoding, done) { received = Buffer.concat([received, chunk]); done(); },
            final(done) { callback(null, { secure_url: 'https://res.cloudinary.com/ct-news-test/image/upload/ct-news/photo.png' }); done(); },
          });
        },
      },
    };
    const result = await uploadImageToCloudinary(validFile, fakeCloudinary);
    assert.equal(result.secure_url, 'https://res.cloudinary.com/ct-news-test/image/upload/ct-news/photo.png');
    assert.deepEqual(received, png);
    assert.equal(settings.cloud_name, 'ct-news-test');
    assert.equal(options.resource_type, 'image');
    assert.equal(options.folder, 'ct-news');
  });
});

test('Cloudinary upload failures return a safe error message', async () => {
  await withCloudinaryEnv(async () => {
    const failingClient = {
      config() {},
      uploader: {
        upload_stream(options, callback) {
          return new Writable({ final(done) { callback(new Error('provider details')); done(); } });
        },
      },
    };
    await assert.rejects(() => uploadImageToCloudinary(validFile, failingClient), {
      message: 'Image storage service could not save the upload. Please try again.', status: 502,
    });
  });
});

test('uploads fail safely when Cloudinary credentials are absent', async () => {
  const original = Object.fromEntries(['CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET'].map((name) => [name, process.env[name]]));
  delete process.env.CLOUDINARY_CLOUD_NAME;
  delete process.env.CLOUDINARY_API_KEY;
  delete process.env.CLOUDINARY_API_SECRET;
  try {
    await assert.rejects(() => uploadImageToCloudinary(validFile), {
      message: 'Image uploads are not configured. Contact the site administrator.', status: 503,
    });
  } finally {
    for (const [name, value] of Object.entries(original)) {
      if (value === undefined) delete process.env[name]; else process.env[name] = value;
    }
  }
});

test('POST /api/admin/media returns the permanent Cloudinary URL to the editor', async () => {
  const originalFindById = Admin.findById;
  Admin.findById = () => ({ lean: async () => ({ _id: '507f1f77bcf86cd799439011', email: 'admin@example.com' }) });
  const app = express();
  app.use('/api/admin', createAdminRouter({ uploadImage: async (file) => {
    assert.deepEqual(file.buffer, png);
    return { secure_url: 'https://res.cloudinary.com/ct-news-test/image/upload/ct-news/photo.png' };
  } }));
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  try {
    const { port } = server.address();
    const form = new FormData();
    form.append('file', new Blob([png], { type: 'image/png' }), 'photo.png');
    const token = createToken({ _id: '507f1f77bcf86cd799439011', email: 'admin@example.com' });
    const response = await fetch(`http://127.0.0.1:${port}/api/admin/media`, {
      method: 'POST', body: form, headers: { Cookie: `${sessionCookieName}=${token}` },
    });
    assert.equal(response.status, 201);
    assert.deepEqual(await response.json(), {
      url: 'https://res.cloudinary.com/ct-news-test/image/upload/ct-news/photo.png',
      type: 'image/png', size: png.length,
    });
  } finally {
    server.closeAllConnections();
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
    Admin.findById = originalFindById;
  }
});

test('admin dashboard accepts the same secure session cookie', async () => {
  const originalFindById = Admin.findById;
  const originalCountDocuments = News.countDocuments;
  const originalFind = News.find;
  Admin.findById = () => ({ lean: async () => ({ _id: '507f1f77bcf86cd799439011', email: 'admin@example.com' }) });
  News.countDocuments = async () => 0;
  News.find = () => ({ select() { return this; }, sort() { return this; }, limit() { return this; }, lean: async () => [] });
  const app = express();
  app.use('/api/admin', createAdminRouter());
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  try {
    const token = createToken({ _id: '507f1f77bcf86cd799439011', email: 'admin@example.com' });
    const { port } = server.address();
    const response = await fetch(`http://127.0.0.1:${port}/api/admin/dashboard`, {
      headers: { Cookie: `${sessionCookieName}=${token}` },
    });
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { totalArticles: 0, publishedArticles: 0, draftArticles: 0, recentArticles: [] });
  } finally {
    server.closeAllConnections();
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
    Admin.findById = originalFindById;
    News.countDocuments = originalCountDocuments;
    News.find = originalFind;
  }
});
