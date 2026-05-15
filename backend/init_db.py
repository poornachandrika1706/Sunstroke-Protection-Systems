import mysql.connector
from db_config import DB_CONFIG
import os

# Connect without specifying database to drop and recreate it
config_no_db = DB_CONFIG.copy()
config_no_db.pop("database", None)

print("Connecting to MySQL...")
conn = mysql.connector.connect(**config_no_db)
cursor = conn.cursor()

print("Dropping existing database if exists...")
cursor.execute("DROP DATABASE IF EXISTS sunstroke_db")
conn.commit()

cursor.close()
conn.close()

# Now connect with database after recreating it
print("Reading schema.sql...")
with open('../database/schema.sql', 'r') as f:
    sql_script = f.read()

# We need to split the script into individual statements
statements = sql_script.split(';')

# Connect again
print("Connecting again...")
conn = mysql.connector.connect(**config_no_db)
cursor = conn.cursor()

for statement in statements:
    if statement.strip():
        print(f"Executing: {statement[:50]}...")
        cursor.execute(statement)
        
conn.commit()
cursor.close()
conn.close()
print("Database initialized successfully.")
