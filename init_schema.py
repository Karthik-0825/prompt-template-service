import pymysql
import sys
import re

def run_sql_file(filename, connection):
    with open(filename, 'r') as f:
        sql = f.read()
    
    # Split by semicolon, but handle comments and empty lines
    # This is a bit simplified, but should work for most basic scripts
    statements = re.split(r';\s*(?:\n|$)', sql)
    
    with connection.cursor() as cursor:
        for statement in statements:
            stmt = statement.strip()
            if not stmt or stmt.startswith('--'):
                continue
            try:
                cursor.execute(stmt)
            except Exception as e:
                print(f"Warning: Failed to execute statement: {stmt[:50]}... Error: {e}")

try:
    conn = pymysql.connect(
        host='localhost',
        user='root',
        password='root',
        database='zube_ai_master_uat',
        port=3306,
        autocommit=True
    )
    print("Connection successful!")
    
    sql_file = 'c:/RAGHU/ZUBERA/Prompt-Template-App/Repo/prompt-template-app/backend/scripts/init_db.sql'
    print(f"Running {sql_file}...")
    run_sql_file(sql_file, conn)
    print("Schema initialization complete!")
    
    with conn.cursor() as cursor:
        cursor.execute("SHOW TABLES")
        tables = cursor.fetchall()
        print("Updated tables in database:", tables)
        
    conn.close()
except Exception as e:
    print(f"Error: {e}")
    sys.exit(1)
