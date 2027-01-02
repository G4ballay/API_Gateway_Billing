import 'dotenv/config';
import mongoose from 'mongoose';
import { ServiceModel } from '../repositories/mongo/models/service.model.js';
import { CreditPackModel } from '../repositories/mongo/models/credit-pack.model.js';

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

const packs = [
  { name: 'Pack chico', credits: 100, amount: 100_000 }, // $ 1.000 en centavos
  { name: 'Pack mediano', credits: 500, amount: 450_000 },
  { name: 'Pack grande', credits: 1000, amount: 800_000 },
];

const seed = async (): Promise<void> => {
  await mongoose.connect(process.env.MONGO_URI || '');

  for (const service of services) {
    // Si no existe lo crea; si existe no lo toca, para no pisar lo que cambió un administrador
    await ServiceModel.updateOne(
      { slug: service.slug },
      { $setOnInsert: service },
      { upsert: true, runValidators: true }
    );
  }

  // Los packs no tienen slug: se cargan solo si la colección está vacía
  if ((await CreditPackModel.countDocuments()) === 0) await CreditPackModel.insertMany(packs);

  console.log('Servicios y packs iniciales cargados');
  await mongoose.disconnect();
};

seed().catch((error) => {
  console.error('No se pudieron cargar los servicios:', error.message);
  process.exit(1);
});
