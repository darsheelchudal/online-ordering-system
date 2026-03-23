const oracledb = require("oracledb");

const dbConfig = {
  username: "ims_user",
  password: "darsheel",
  connectionString: "localhost:1521/XE",
};

const getConnection = async () => {
  try {
    const connection = await oracledb.getConnection(dbConfig);
    console.log("Connected to Oracle Database. ");
    return connection;
  } catch (err) {
    console.log("DB connection error. ", err);
    throw err;
  }
};

export {getConnection};
