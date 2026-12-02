const fs = require('fs');
const path = require('path');
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');

const Categoria = require('../models/Categoria');
const Palabra = require('../models/Palabra');
const DiccionarioValido = require('../models/DiccionarioValido');
const Logro = require('../models/Logro');
const Usuario = require('../models/Usuario');
const normalizar = require('../utils/normalizar');

const categorias = require('./datos/categorias');
const palabras = require('./datos/palabras');
const logros = require('./datos/logros');

async function cargarCategorias() {
  let nuevas = 0;
  for (const cat of categorias) {
    const existe = await Categoria.findOne({ clave: cat.clave });
    if (!existe) {
      await Categoria.create(cat);
      nuevas++;
    }
  }
  console.log(`Categorías: ${nuevas} nuevas, ${categorias.length - nuevas} ya existían`);
}

async function cargarPalabras() {
  const idsCategoria = {};
  const todas = await Categoria.find();
  for (const cat of todas) {
    idsCategoria[cat.clave] = cat._id;
  }

  let nuevas = 0;
  for (const p of palabras) {
    const termino = normalizar(p.termino);
    const existe = await Palabra.findOne({ termino });
    if (!existe) {
      await Palabra.create({
        termino,
        definicion: p.definicion,
        dato: p.dato,
        categoria: idsCategoria[p.categoria],
      });
      nuevas++;
    }
  }
  console.log(`Palabras: ${nuevas} nuevas, ${palabras.length - nuevas} ya existían`);
}

async function cargarDiccionario() {
  const texto = fs.readFileSync(path.join(__dirname, 'datos', 'diccionario.txt'), 'utf8');
  const lineas = texto
    .split(/\r?\n/)
    .map((l) => l.trim().toUpperCase())
    .filter((l) => l !== '');

  const unicas = [...new Set(lineas)].filter((l) => /^[A-ZÑ]{5}$/.test(normalizar(l)));

  const operaciones = unicas.map((palabra) => ({
    updateOne: {
      filter: { palabra },
      update: { $setOnInsert: { palabra, normalizada: normalizar(palabra) } },
      upsert: true,
    },
  }));
  const res = await DiccionarioValido.bulkWrite(operaciones);
  console.log(`Diccionario: ${res.upsertedCount} nuevas, ${unicas.length - res.upsertedCount} ya existían`);
}

async function cargarLogros() {
  let nuevos = 0;
  for (const logro of logros) {
    const existe = await Logro.findOne({ clave: logro.clave });
    if (!existe) {
      await Logro.create(logro);
      nuevos++;
    }
  }
  console.log(`Logros: ${nuevos} nuevos, ${logros.length - nuevos} ya existían`);
}

async function cargarAdmin() {
  const { ADMIN_USERNAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    console.log('Admin: se omitió porque faltan ADMIN_EMAIL o ADMIN_PASSWORD en el .env');
    return;
  }

  const existe = await Usuario.findOne({ email: ADMIN_EMAIL.toLowerCase() });
  if (existe) {
    if (existe.rol !== 'admin') {
      existe.rol = 'admin';
      await existe.save();
    }
    console.log('Admin: ya existía');
    return;
  }

  await Usuario.create({
    username: ADMIN_USERNAME || 'admin',
    email: ADMIN_EMAIL,
    passwordHash: await bcrypt.hash(ADMIN_PASSWORD, 10),
    rol: 'admin',
  });
  console.log('Admin: creado');
}

async function main() {
  if (!process.env.MONGODB_URI) {
    console.error('Falta MONGODB_URI en el archivo .env');
    process.exit(1);
  }

  try {
    await mongoose.connect(process.env.MONGODB_URI);
    await Promise.all(mongoose.modelNames().map((m) => mongoose.model(m).syncIndexes()));

    await cargarCategorias();
    await cargarPalabras();
    await cargarDiccionario();
    await cargarLogros();
    await cargarAdmin();

    console.log('Seed terminado.');
  } catch (err) {
    console.error('Error en el seed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

main();
