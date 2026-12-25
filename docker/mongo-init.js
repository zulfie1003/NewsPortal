const database = db.getSiblingDB('bharat_drishti');
database.createUser({
  user: process.env.MONGO_APP_USERNAME,
  pwd: process.env.MONGO_APP_PASSWORD,
  roles: [{ role: 'readWrite', db: 'bharat_drishti' }],
});
