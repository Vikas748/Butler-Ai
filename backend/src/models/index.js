'use strict';

const Sequelize = require('sequelize');
require('../config/serverConfig');

const env = process.env.NODE_ENV || 'development';
const config = require(__dirname + '/../config/config.json')[env];
const db = {};

let sequelize;
if (process.env.DATABASE_URL && env !== 'test') {
    const pg = require('pg');
    require('pg-hstore');
    const useSsl = process.env.DB_SSL !== 'false';

    sequelize = new Sequelize(process.env.DATABASE_URL, {
        dialect: 'postgres',
        dialectModule: pg,
        logging: false,
        dialectOptions: useSsl
            ? { ssl: { require: true, rejectUnauthorized: false } }
            : {}
    });
} else {
    const storage = process.env.DB_STORAGE && env !== 'test'
        ? process.env.DB_STORAGE
        : config.storage;

    sequelize = new Sequelize({
        ...config,
        storage
    });
}

const modelDefiners = [
    require('./room'),
    require('./task'),
    require('./guestrequest'),
    require('./bookingevent')
];

for (const defineModel of modelDefiners) {
    const model = defineModel(sequelize, Sequelize.DataTypes);
    db[model.name] = model;
}

Object.keys(db).forEach((modelName) => {
    if (db[modelName].associate) {
        db[modelName].associate(db);
    }
});

db.sequelize = sequelize;
db.Sequelize = Sequelize;

module.exports = db;
