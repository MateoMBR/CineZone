require('dotenv').config({ path: require('path').join(__dirname, '../../../.env') });
const { sequelize, Film } = require('../models');
const tmdb = require('../services/tmdb.service');

async function seed() {
  await sequelize.sync({ force: false });
  console.log('Seeding films depuis TMDB...');

  let inserted = 0;
  for (let page = 1; page <= 5; page++) {
    const films = await tmdb.getPopular(page);
    for (const filmData of films) {
      const [, created] = await Film.findOrCreate({
        where: { tmdbId: filmData.tmdbId },
        defaults: filmData
      });
      if (created) inserted++;
    }
    console.log(`Page ${page}/5 traitée`);
  }
  console.log(`✅ ${inserted} films insérés`);
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
