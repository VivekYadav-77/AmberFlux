import { db, initializeDatabase, closeDatabase } from "../src/config/database";

initializeDatabase();

db.exec("DELETE FROM analysis_results");
db.exec("DELETE FROM quote_requests");

const insert = db.prepare(`
  INSERT INTO quote_requests (id, customer, project, status, estimated_value)
  VALUES (?, ?, ?, ?, ?)
`);

insert.run("Q1001", "Acme Builders", "Warehouse retrofit", "New", 125000);
insert.run("Q1002", "Northline Infra", "Bridge inspection package", "In Review", 83000);

closeDatabase();
