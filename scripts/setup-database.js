import mysql from 'mysql2/promise';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function setupDatabase() {
  console.log('Connecting to MySQL database...');
  
  const connection = await mysql.createConnection({
    host: process.env.MYSQL_HOST,
    port: parseInt(process.env.MYSQL_PORT || '3306'),
    user: process.env.MYSQL_USER,
    password: process.env.MYSQL_PASSWORD,
    database: process.env.MYSQL_DATABASE,
    multipleStatements: true,
  });

  console.log('Connected! Running schema...');

  try {
    const schemaPath = join(__dirname, '001-create-schema.sql');
    const schema = readFileSync(schemaPath, 'utf8');
    
    await connection.query(schema);
    
    console.log('Database schema created successfully!');
    console.log('Tables created:');
    console.log('  - users');
    console.log('  - student_profiles');
    console.log('  - employer_profiles');
    console.log('  - opportunities');
    console.log('  - applications');
    console.log('  - notifications');
    console.log('  - chat_messages');
    console.log('  - analytics_events');
    console.log('  - saved_opportunities');
  } catch (error) {
    console.error('Error creating schema:', error.message);
    throw error;
  } finally {
    await connection.end();
    console.log('Connection closed.');
  }
}

setupDatabase().catch(console.error);
