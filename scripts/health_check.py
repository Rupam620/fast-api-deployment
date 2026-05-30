import requests
from datetime import datetime

# ১. আমাদের সার্ভার বা API এর লিস্ট (যেগুলো আমরা মনিটর করতে চাই)
SERVERS_TO_CHECK = [
    "http://20.81.20.29/dev/info",   # আমাদের Dev API
    "http://20.81.20.29/uat/info",   # আমাদের UAT API
    "https://google.com",            # ডেমো
    "http://this-website-is-fake.com" # ডেমো (এটি ফেইল করবে)
]

def check_server_health():
    print(f"--- 🚀 Health Check Started at: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')} ---\n")
    
    for url in SERVERS_TO_CHECK:
        try:
            # ২. সার্ভারে Request পাঠানো হচ্ছে (টাইমআউট ৫ সেকেন্ড)
            response = requests.get(url, timeout=5)
            
            # ৩. স্ট্যাটাস কোড ২০০ মানে সার্ভার ঠিক আছে
            if response.status_code == 200:
                print(f"✅ [UP]   {url} is running perfectly!")
            else:
                print(f"⚠️ [WARN] {url} returned status code: {response.status_code}")
                
        except requests.exceptions.RequestException as e:
            # ৪. সার্ভার ডাউন থাকলে বা ইন্টারনেট না থাকলে এই Error ব্লক কাজ করবে
            print(f"❌ [DOWN] {url} is completely down! Error: {e}")

if __name__ == "__main__":
    check_server_health()
