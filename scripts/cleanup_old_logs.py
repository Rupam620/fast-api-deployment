import os
import time
from datetime import datetime, timedelta

# কনফিগারেশন: কোন ফোল্ডারের লগ ডিলিট করবো এবং কত দিনের পুরোনো
LOG_DIR = "./logs"
DAYS_OLD = 7

def cleanup_logs():
    # যদি logs ফোল্ডার না থাকে, তবে তৈরি করে নেবো (ডেমোর জন্য)
    if not os.path.exists(LOG_DIR):
        os.makedirs(LOG_DIR)
        print(f"Created directory: {LOG_DIR}")

    print(f"--- 🧹 Log Cleanup Started at: {datetime.now()} ---")
    
    # বর্তমান সময় থেকে ৭ দিন আগের সময়টি বের করছি
    cutoff_time = time.time() - (DAYS_OLD * 86400) # 1 day = 86400 seconds
    deleted_count = 0

    # ফোল্ডারের ভেতরের সব ফাইল চেক করছি
    for filename in os.listdir(LOG_DIR):
        file_path = os.path.join(LOG_DIR, filename)
        
        # শুধুমাত্র ফাইলের ক্ষেত্রে কাজ করবে (ফোল্ডার নয়)
        if os.path.isfile(file_path):
            # ফাইলের মডিফাই হওয়ার সময় চেক করছি
            file_modified_time = os.path.getmtime(file_path)
            
            # যদি ফাইলটি ৭ দিনের পুরোনো হয়, তবে ডিলিট করে দেবো
            if file_modified_time < cutoff_time:
                os.remove(file_path)
                print(f"✅ Deleted old log file: {filename}")
                deleted_count += 1
                
    if deleted_count == 0:
        print("✅ No old log files found to delete.")
    else:
        print(f"✅ Successfully deleted {deleted_count} files.")

if __name__ == "__main__":
    cleanup_logs()
