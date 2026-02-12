import pymysql
import sys

def run_sql_file(filename, connection):
    with open(filename, 'r') as f:
        sql = f.read()
    
    # Simple split by ; and newline
    statements = sql.split(';')
    
    with connection.cursor() as cursor:
        for statement in statements:
            stmt = statement.strip()
            if not stmt:
                continue
            try:
                # Remove lines starting with --
                clean_stmt = "\n".join([line for line in stmt.split("\n") if not line.strip().startswith("--")])
                if clean_stmt.strip():
                    cursor.execute(clean_stmt)
            except Exception as e:
                print(f"FAILED: {clean_stmt[:100]}...\nERROR: {e}\n")

try:
    conn = pymysql.connect(
        host='localhost',
        user='root',
        password='root',
        database='zube_ai_master_uat',
        port=3306,
        autocommit=True
    )
    print("Connected to MySQL.")
    
    sql_file = 'c:/RAGHU/ZUBERA/Prompt-Template-App/Repo/prompt-template-app/backend/scripts/init_db.sql'
    print(f"Executing {sql_file}...")
    run_sql_file(sql_file, conn)
    
    cursor = conn.cursor()
    cursor.execute("SHOW TABLES")
    print("\nTables now present:", [t[0] for t in cursor.fetchall()])
    
    conn.close()
except Exception as e:
    print(f"CRITICAL ERROR: {e}")
    sys.exit(1)
