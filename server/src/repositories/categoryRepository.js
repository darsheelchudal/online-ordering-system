const { getConnection } = require("../config/db");

async function getAllCategories() {
  let conn;
  try {
    conn = await getConnection();
    const result = await conn.execute("SELECT * FROM category");
  } finally {
    if (conn) await null;
  }
}
