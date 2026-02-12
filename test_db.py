import pymysql
import sys

try:
    conn = pymysql.connect(
        host='localhost',
        user='root',
        password='root',
        database='zube_ai_master_uat',
        port=3306
    )
    print("Connection successful!")
    with conn.cursor() as cursor:
        cursor.execute("SHOW TABLES")
        tables = cursor.fetchall()
        print("Tables in database:", tables)
    conn.close()
except Exception as e:
    print(f"Error: {e}")
    sys.exit(1)
