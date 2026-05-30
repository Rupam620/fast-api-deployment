import subprocess
from datetime import datetime
import os

# কোথায় ব্যাকআপ রাখা হবে
BACKUP_DIR = "./backups"

def backup_database():
    # ব্যাকআপ ফোল্ডার তৈরি
    if not os.path.exists(BACKUP_DIR):
        os.makedirs(BACKUP_DIR)
        
    # বর্তমান সময়ের সাথে ফাইলের নাম তৈরি (যেমন: backup_2026-05-30_14-30-00.sql)
    timestamp = datetime.now().strftime("%Y-%m-%d_%H-%M-%S")
    backup_file = os.path.join(BACKUP_DIR, f"backup_{timestamp}.sql")
    
    print(f"--- 🗄️ Database Backup Started: {timestamp} ---")
    
    # ডেভঅপ্সে আমরা প্রায়ই Python থেকে Bash/Linux কমান্ড রান করি
    # এখানে আমরা ডাটাবেস ব্যাকআপ নেওয়ার একটি ডামি কমান্ড রান করছি
    try:
        # আসল কমান্ড হতে পারে: pg_dump -U username -h host dbname > backup.sql
        # ডেমোর জন্য আমরা শুধু 'echo' করে একটি টেক্সট ফাইল বানাচ্ছি
        command = f"echo 'This is a dummy database backup data' > {backup_file}"
        
        # subprocess.run() ব্যবহার করে Python এর ভেতর থেকে Bash কমান্ড রান করা
        subprocess.run(command, shell=True, check=True)
        
        print(f"✅ Backup successfully saved at: {backup_file}")
        
    except subprocess.CalledProcessError as e:
        print(f"❌ Backup failed! Error: {e}")

if __name__ == "__main__":
    backup_database()
