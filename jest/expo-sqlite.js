// Runs the app's real SQL in tests, using the SQLite built into Node.
const { DatabaseSync } = require('node:sqlite');

exports.openDatabaseSync = () => {
  const db = new DatabaseSync(':memory:');
  return {
    execSync: (sql) => db.exec(sql),
    runSync: (sql, params = []) => db.prepare(sql).run(...params),
    getAllSync: (sql, params = []) => db.prepare(sql).all(...params).map((r) => ({ ...r })),
    getFirstSync: (sql, params = []) => db.prepare(sql).get(...params) ?? null,
    withTransactionSync: (work) => {
      db.exec('BEGIN');
      try {
        work();
        db.exec('COMMIT');
      } catch (e) {
        db.exec('ROLLBACK');
        throw e;
      }
    },
  };
};
