
const mongoose = require('mongoose');

let promise;

module.exports = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (!promise) {
    promise = mongoose.connect(process.env.MONGO_URI)
      .catch((error) => {
        promise = null;
        throw error;
      });
  }

  return promise;
};
