# 🚀 DevOps Engineer's Day-to-Day Kubernetes Cheatsheet

একজন ডেভঅপ্স ইঞ্জিনিয়ার হিসেবে প্রতিদিন কাজ করার জন্য যেসব কমান্ড সবচেয়ে বেশি ব্যবহার করা হয়, তার একটি প্র্যাকটিক্যাল গাইড নিচে দেওয়া হলো। 

---

## 🔍 ১. Pods (অ্যাপ্লিকেশন কন্টেইনার) ম্যানেজমেন্ট
সবচেয়ে বেশি সমস্যা হয় Pods-এ, তাই এগুলো দেখা ও ডিবগ করা সবচেয়ে জরুরি।

| কমান্ড | কখন ব্যবহার করবেন? | কেন ব্যবহার করবেন? |
|--------|-------------------|-------------------|
| `kubectl get pods -n dev` | প্রতিদিন সকালে / ডেপ্লয়মেন্টের পর | ক্লাস্টারের কন্টেইনারগুলো ঠিকমতো চলছে কি না (Running/CrashLoopBackOff) তা এক নজরে দেখার জন্য। |
| `kubectl logs -f <pod-name> -n dev` | যখন ওয়েবসাইট এরর (500) দেয় | অ্যাপের ভেতরে ঠিক কী কারণে কোড ক্র্যাশ করছে তা লাইভ দেখার জন্য। (যেমন: Database Error বা API Key Missing)। |
| `kubectl describe pod <pod-name> -n dev` | যখন Pod "Pending" বা "Error" দেখায় | কুবারনেটেস কেন কন্টেইনারটি স্টার্ট করতে পারছে না তার পেছনের কারণ (Events) খোঁজার জন্য (যেমন: CPU নাই, Secret খুঁজে পাচ্ছে না)। |
| `kubectl exec -it <pod-name> -n dev -- sh` | যখন ফাইলের ভেতরে ঢুকে চেক করতে হয় | কন্টেইনারের একদম ভেতরে ঢুকে টার্মিনাল চালানোর জন্য। যেমন: ভেতরে ঢুকে `ping` করে দেখা যে অন্য সার্ভারের সাথে কানেকশন আছে কি না। |
| `kubectl delete pod <pod-name> -n dev` | যখন কোনো Pod হ্যাং হয়ে যায় | Pod টি জোর করে ডিলিট করার জন্য। কুবারনেটেস নিজে থেকেই সাথে সাথে একটি নতুন ফ্রেশ Pod বানিয়ে দেবে। |

---

## 🌐 ২. Networking & Services (যোগাযোগ ব্যবস্থা)
সার্ভিস বা ওয়েবসাইট কাজ না করলে এগুলো চেক করতে হয়।

| কমান্ড | কখন ব্যবহার করবেন? | কেন ব্যবহার করবেন? |
|--------|-------------------|-------------------|
| `kubectl get svc -n dev` | যখন এক মাইক্রোসার্ভিস অন্যটিকে খুঁজে পায় না | Service এর ClusterIP বা LoadBalancer এর পাবলিক আইপি ঠিকমতো অ্যাসাইন হয়েছে কি না তা দেখার জন্য। |
| `kubectl get ingress -n dev` | যখন ডোমেইন বা লিংক কাজ করে না | NGINX ঠিকমতো আইপি পেয়েছে কি না এবং আমাদের রুলস (Rules) গুলো ঠিকমতো কাজ করছে কি না তা দেখার জন্য। |

---

## ⚙️ ৩. Deployments & Scaling (আপডেট ও সার্ভার বাড়ানো)
নতুন ভার্সন রিলিজ বা ইউজারের প্রেশার বাড়লে এই কমান্ডগুলো লাগে।

| কমান্ড | কখন ব্যবহার করবেন? | কেন ব্যবহার করবেন? |
|--------|-------------------|-------------------|
| `kubectl rollout restart deployment <name> -n dev` | যখন কোড আপডেট বা Secret চেঞ্জ করা হয় | ক্লাস্টারের সব Pods কে জিরো ডাউনটাইমে (Zero Downtime) নতুন করে রিস্টার্ট দেওয়ার জন্য। |
| `kubectl scale deployment <name> --replicas=5 -n dev` | যখন হঠাৎ ওয়েবসাইটে ইউজারের চাপ বেড়ে যায় | ম্যানুয়ালি কন্টেইনারের সংখ্যা ২ থেকে বাড়িয়ে ৫ করার জন্য যাতে ওয়েবসাইট স্লো না হয়। |

---

## 📦 ৪. Helm (প্যাকেজ ম্যানেজার)
NGINX বা Database এর মতো বড় টুলস ম্যানেজ করার জন্য।

| কমান্ড | কখন ব্যবহার করবেন? | কেন ব্যবহার করবেন? |
|--------|-------------------|-------------------|
| `helm list -A` | ক্লাস্টারে কী কী টুলস আছে দেখার জন্য | আপনার ক্লাস্টারে Helm দিয়ে কী কী থার্ড-পার্টি সফটওয়্যার (যেমন Ingress) ইন্সটল করা আছে তার লিস্ট দেখার জন্য। |
| `helm upgrade <name> <chart> -n <ns>` | যখন কোনো টুলসের ভার্সন আপডেট করতে হয় | পুরোনো ভার্সন ডিলিট না করেই নতুন ভার্সন বা নতুন `values.yaml` ক্লাস্টারে ডেপ্লয় করার জন্য। |

---

## ☁️ ৫. Azure CLI (ক্লাউড ম্যানেজমেন্ট)
ক্লাউডের সার্ভার কন্ট্রোল করার জন্য।

| কমান্ড | কখন ব্যবহার করবেন? | কেন ব্যবহার করবেন? |
|--------|-------------------|-------------------|
| `az aks get-credentials --resource-group <rg> --name <cluster>` | নতুন ল্যাপটপ বা নতুন দিন শুরু করার সময় | আপনার টার্মিনাল বা ল্যাপটপের সাথে Azure ক্লাস্টারের কানেকশন তৈরি করার জন্য (যাতে `kubectl` কাজ করে)। |
| `az aks scale --resource-group <rg> --name <cluster> --node-count 2` | যখন "Pending" এরর দেয় (CPU ফুল) | ক্লাস্টারে নতুন ভার্চুয়াল মেশিন (VM/Node) যোগ করার জন্য যাতে আরও বেশি কন্টেইনার রান করা যায়। |

---

## 🔒 ৬. HTTPS (SSL/TLS) Setup using Cert-Manager
পাবলিক ডোমেইন বা Azure FQDN-এ SSL সিকিউরিটি (HTTPS lock icon) চালু করার ধাপসমূহ:

### ১. Cert-Manager ইনস্টল করা (Helm)
টার্মিনালে এই কমান্ডগুলো রান করে ক্লাস্টারে `cert-manager` যুক্ত করা হয়েছে:
```bash
helm repo add jetstack https://charts.jetstack.io
helm repo update
helm install cert-manager jetstack/cert-manager --namespace cert-manager --create-namespace --set installCRDs=true
```

### ২. ClusterIssuer তৈরি করা (`k8s/cluster-issuer.yaml`)
Let's Encrypt থেকে ফ্রি সার্টিফিকেট পাওয়ার জন্য এই কনফিগারেশন তৈরি করা হয়েছে:
```yaml
apiVersion: cert-manager.io/v1
kind: ClusterIssuer
metadata:
  name: letsencrypt-prod
spec:
  acme:
    server: https://acme-v02.api.letsencrypt.org/directory
    email: protrader52522@gmail.com
    privateKeySecretRef:
      name: letsencrypt-prod
    solvers:
    - http01:
        ingress:
          ingressClassName: nginx
```
ক্লাস্টারে অ্যাপ্লাই করার কমান্ড:
```bash
kubectl apply -f k8s/cluster-issuer.yaml
```

### ৩. Ingress ফাইলে TLS অ্যানোটেশন ও কনফিগারেশন যোগ করা (`k8s/ingress.yaml`)
ইনগ্রেস ম্যানিফেস্টে নিচের ব্লকগুলো যুক্ত করা হয়েছে:
* **Annotations:**
  ```yaml
  cert-manager.io/cluster-issuer: letsencrypt-prod
  nginx.ingress.kubernetes.io/ssl-redirect: "true"
  ```
* **TLS Block:**
  ```yaml
  spec:
    tls:
      - hosts:
          - <your-dns-name>
        secretName: fastapi-dev-tls-secret
  ```

### ৪. ভেরিফিকেশন কমান্ড
সার্টিফিকেট সঠিকভাবে ইস্যু হয়েছে কি না তা চেক করার কমান্ড:
```bash
# সার্টিফিকেট রিকোয়েস্ট চেক করা (READY = True হতে হবে)
kubectl get certificate -n dev

# ইস্যু হওয়ার প্রসেস/এরর ডিটেইলস দেখা
kubectl describe certificate fastapi-dev-tls-secret -n dev
```
