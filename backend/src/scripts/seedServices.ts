import 'dotenv/config';
import mongoose from 'mongoose';
import { ServiceModel } from '../models/Service.js';

const services = [
  {
    slug: 'texto',
    name: 'Analizador de texto',
    description: 'Cuenta palabras y estima el tiempo de lectura',
    targetUrl: 'http://127.0.0.1:4101',
    costPerCall: 1,
  },
  {
    slug: 'cuit',
    name: 'Validador de CUIT',
    description: 'Comprueba el dígito verificador de un CUIT o CUIL',
    targetUrl: 'http://127.0.0.1:4102',
    costPerCall: 2,
  },
  {
    slug: 'qr',
    name: 'Generador de QR',
    description: 'Convierte un texto en un código QR en PNG',
    targetUrl: 'http://127.0.0.1:4103',
    costPerCall: 5,
  },
];

const seed = async (): Promise<void> => {
  await mongoose.connect(process.env.MONGO_URI || '');

  for (const service of services) {
    // upsert: si existe lo actualiza, si no existe lo crea
    await ServiceModel.updateOne(
      { slug: service.slug },
      { $set: service },
      { upsert: true, runValidators: true }
    );
  }

  console.log(`${services.length} servicios cargados`);
  await mongoose.disconnect();
};

seed().catch((error) => {
  console.error('No se pudieron cargar los servicios:', error.message);
  process.exit(1);
});