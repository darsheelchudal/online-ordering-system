const oracledb = require("oracledb");

const dbconfig = {
  username: "ims_user",
  password: "darsheel",
  connectionString: "localhost:1521/XE",
};

async function getConnection() {
  return await oracledb.getConnection(dbconfig);
}
