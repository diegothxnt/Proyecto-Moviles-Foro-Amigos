const mongoose = require('mongoose');

async function conectarBaseDatos() {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      autoIndex: true,
    });
    console.log('MongoDB conectado:', mongoose.connection.name);
  } catch (error) {
    console.error(' Error conectando a MongoDB:', error.message);
    process.exit(1);
  }
}

module.exports = { conectarBaseDatos };