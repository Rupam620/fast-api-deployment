# Client Interview Preparation Guide: Docker, Kubernetes, & Azure DevOps

This guide compiles **real-world, scenario-based interview questions** that clients frequently ask during technical DevOps interviews. Instead of basic definitions, these questions test your hands-on problem-solving, architectural decisions, and troubleshooting skills.

---

## Table of Contents
1. [Docker Scenario-Based Questions](#1-docker-scenario-based-questions)
2. [Kubernetes (K8s) Scenario-Based Questions](#2-kubernetes-k8s-scenario-based-questions)
3. [Azure DevOps (CI/CD) Scenario-Based Questions](#3-azure-devops-cicd-scenario-based-questions)
4. [End-to-End Integration Scenarios](#4-end-to-end-integration-scenarios)
5. [Tips to Nail the Client Interview](#5-tips-to-nail-the-client-interview)

---

## 1. Docker Scenario-Based Questions

### Scenario 1.1: Bulky & Heavy Production Images
> **Client Question:**  
> *"Our production Docker image for a Node.js/Python application is over 1.5 GB. This is causing slow deployment times, high storage costs in our registry, and slow container startup in Kubernetes. How would you optimize this image size?"*

*   **What the client is testing:** Your understanding of container optimization, security best practices, and Docker caching.
*   **Your Answer:**
    To optimize the image size, I would implement the following strategies:
    1.  **Multi-stage Builds:** Separate the build environment from the runtime environment. For example, install build dependencies, compilers, and dev-dependencies in the first stage (`build`), and copy only the compiled binaries/production artifacts into a clean, minimal final stage.
    2.  **Use Minimal Base Images:** Switch from heavy base images (like `ubuntu` or `node:latest`) to lightweight alternatives like `node:alpine` or, even better, **Distroless** images (which contain only the app and runtime dependencies, no shell or package manager).
    3.  **Minimize Layers & Clean Cache:** Combine commands in `RUN` instructions using `&&` (e.g., running `apt-get update && apt-get install -y ... && rm -rf /var/lib/apt/lists/*`) to avoid creating extra filesystem layers containing cached files.
    4.  **Leverage `.dockerignore`:** Exclude local files like `node_modules`, `.git`, local logs, secrets, and tests from being copied into the build context.

*   **Example Dockerfile Pattern:**
    ```dockerfile
    # Stage 1: Build stage
    FROM node:18-alpine AS builder
    WORKDIR /app
    COPY package*.json ./
    RUN npm ci  # Clean install dependencies
    COPY . .
    RUN npm run build

    # Stage 2: Runtime stage
    FROM node:18-alpine
    WORKDIR /app
    ENV NODE_ENV=production
    COPY package*.json ./
    RUN npm ci --only=production
    COPY --from=builder /app/dist ./dist
    USER node  # Run as non-root user
    EXPOSE 3000
    CMD ["node", "dist/main.js"]
    ```

---

### Scenario 1.2: Image Security & Vulnerabilities
> **Client Question:**  
> *"During our automated DevSecOps scan, Trivy detected 15 Critical and 40 High vulnerabilities in your newly built Docker image. How do you address this before pushing to production?"*

*   **What the client is testing:** DevSecOps mindset, vulnerability remediation, and container security.
*   **Your Answer:**
    1.  **Analyze the Scan Report:** Identify if the vulnerabilities originate from the **base image OS packages** or **application level dependencies** (npm/pip packages).
    2.  **Update Base Image:** Often, base images get outdated quickly. I would upgrade to the latest minor/major version of the base image (e.g., migrating to the latest patched alpine tag).
    3.  **Upgrade Application Dependencies:** Run commands like `npm audit fix` or upgrade outdated requirements in Python, pinning secure versions.
    4.  **Multi-stage and Distroless Migration:** Since distroless images don't include package managers or standard OS shells, they dramatically reduce the attack surface and eliminate most OS-level CVEs.
    5.  **Scan in CI/CD pipeline:** Integrate security scanners directly in the Azure DevOps CI pipeline to fail builds if any `CRITICAL` vulnerability is detected, preventing insecure images from reaching the container registry.

---

## 2. Kubernetes (K8s) Scenario-Based Questions

### Scenario 2.1: Managing Sudden Traffic Spikes (Scaling)
> **Client Question:**  
> *"We are launching a marketing campaign that will cause our application traffic to spike by 500% in a few minutes. How would you design the Kubernetes setup to handle this load smoothly without manual intervention?"*

*   **What the client is testing:** Horizontal Pod Autoscaler (HPA), Resource Limits, Cluster Autoscaler, and Readiness Probes.
*   **Your Answer:**
    I would set up a multi-tiered scaling strategy:
    1.  **Horizontal Pod Autoscaler (HPA):** Configure HPA to scale the number of pods dynamically based on CPU and Memory usage (e.g., target CPU utilization at 70%). For sudden spikes, I would also consider custom metrics like request rate (requests per second) using **KEDA (Kubernetes Event-driven Autoscaling)**.
    2.  **Define Resource Requests and Limits:** Kubernetes needs to know how much resource to allocate to each pod. Setting proper `requests` (for scheduling) and `limits` (to prevent resource hogging) is crucial.
    3.  **Cluster Autoscaler (CA):** If the existing node pool runs out of resources to schedule new pods, Cluster Autoscaler must automatically spin up new Azure VM nodes to handle the workload.
    4.  **Probes (Liveness & Readiness):** Ensure the readiness probe is accurately configured. When new pods scale out, they should only receive traffic once they are fully initialized and ready to serve requests.
    5.  **Over-provisioning (Placeholder Pods):** To bypass VM boot-up delay (which can take 2-3 minutes), I would configure low-priority placeholder pods that scale down when the real pods need the space, offering immediate room for expansion.

---

### Scenario 2.2: Troubleshooting CrashLoopBackOff & OOMKilled
> **Client Question:**  
> *"One of our backend microservices is showing a `CrashLoopBackOff` status in AKS. How would you troubleshoot this issue step-by-step?"*

*   **What the client is testing:** Debugging skills, Kubernetes CLI tools (`kubectl`), and deep knowledge of container lifecycles.
*   **Your Answer:**
    I would follow a structured debugging checklist:
    1.  **Inspect Pod Status:** Run `kubectl describe pod <pod-name> -n <namespace>` to check the events, start/stop times, and exit codes.
    2.  **Analyze Exit Codes:**
        *   **Exit Code 137:** Means the pod was **OOMKilled** (Out Of Memory). The container exceeded its defined memory limits. *Fix: Increase the memory limit in the deployment YAML or optimize the app's memory utilization (leak).*
        *   **Exit Code 1 / 2:** Application runtime error (e.g., missing environment variables, database connection failure, syntax error).
    3.  **Check Application Logs:** Run `kubectl logs <pod-name> -n <namespace> --previous` to see the log output of the container *before* it crashed. This is critical for catching uncaught exceptions or startup failures.
    4.  **Check Configuration & Dependencies:**
        *   Verify if ConfigMaps or Secrets are mounted correctly.
        *   Confirm if the database or external APIs the pod relies on are reachable (network policies, DNS resolution).
    5.  **Check Readiness/Liveness Probe:** Sometimes, a misconfigured liveness probe kills a healthy pod because the timeout is too short, or the endpoint takes too long to respond during initialization.

---

### Scenario 2.3: Zero-Downtime Deployments & Rollbacks
> **Client Question:**  
> *"We deploy code multiple times a day. How do you achieve zero-downtime updates, and what is your strategy if a buggy deployment passes QA but crashes immediately in production?"*

*   **What the client is testing:** Deployment strategies (Rolling Updates, Canary), Probes, and Rollback mechanics.
*   **Your Answer:**
    1.  **RollingUpdate Strategy:** I configure the Deployment with a `RollingUpdate` strategy. I set `maxSurge` (how many pods can be created above the desired count) and `maxUnavailable` (how many pods can be offline during the update).
    2.  **Graceful Termination & Probes:**
        *   Implement a **Readiness Probe** so traffic is not routed to the new pods until they are ready.
        *   Configure the application to handle the `SIGTERM` signal gracefully, completing existing requests before exiting.
    3.  **Automated Rollback (via Azure DevOps or Helm):**
        *   If deploying using Helm, run `helm rollback <release-name> <revision-number>`.
        *   If using standard YAMLs, run `kubectl rollout undo deployment/<deployment-name>`.
    4.  **Canary Deployments:** For high-risk releases, deploy the new version to a small subset of pods (e.g., 10% of traffic) using an Ingress Controller (like NGINX or Azure Application Gateway) or a Service Mesh (Istio), monitor error rates, and promote to 100% only if metrics remain healthy.

---

### Scenario 2.4: Managing App Secrets Securely
> **Client Question:**  
> *"We do not want to store database credentials in Kubernetes Secrets base64 encoded strings because anyone with access to the namespace can decode them. How do we secure secrets in AKS?"*

*   **What the client is testing:** Security architecture, Azure integrations, Secret management.
*   **Your Answer:**
    1.  **Azure Key Vault (AKV) Integration:** Instead of standard K8s secrets, we store sensitive credentials directly in Azure Key Vault.
    2.  **Secrets Store CSI Driver:** We deploy the **Secrets Store CSI Driver** (Container Storage Interface) in the AKS cluster.
    3.  **Azure AD Workload Identity:** We configure AKS with Workload Identity. The pod uses a service account linked to a User-Assigned Managed Identity in Azure to securely authenticate to the Azure Key Vault without storing client secrets or keys.
    4.  **Mounting Secrets:** The CSI driver mounts the secrets directly as files into the application pod's volume at runtime or syncs them automatically into Kubernetes secret objects.
    5.  **Secret Rotation:** Enable auto-rotation in the CSI driver configuration so that if a secret is updated in Azure Key Vault, it gets updated inside the running container volume within a few minutes.

---

## 3. Azure DevOps (CI/CD) Scenario-Based Questions

### Scenario 3.1: Optimizing Slow Build Pipelines
> **Client Question:**  
> *"Our Azure DevOps build pipeline is taking over 25 minutes. Devs are complaining about the slow feedback loop. How will you speed it up?"*

*   **What the client is testing:** CI/CD optimization, build caching, parallel execution, agent management.
*   **Your Answer:**
    1.  **Pipeline Caching (`Cache@2` task):** Cache dependency directories (like `node_modules` for Node, `.nuget/packages` for .NET, or pip cache for Python). This prevents downloading dependencies from scratch on every run.
    2.  **Self-Hosted Agents / Scale Sets:** Microsoft-hosted agents are clean VMs spun up on-demand, which adds overhead. We can provision **Azure Virtual Machine Scale Set (VMSS) agents** that scale automatically but keep warm disks/containers, speeding up build execution.
    3.  **Shallow Fetch:** In the pipeline checkout step, configure `fetchDepth: 1` to clone only the latest commit rather than downloading the entire repository git history.
    4.  **Parallel Jobs:** Run independent stages or jobs (like unit tests, code linting, and security scans) in parallel instead of sequentially.
    5.  **Optimize Container Builds:** If compiling Docker images, use the `--cache-from` flag in the Docker build step to reuse cached layers from previous builds pushed to Azure Container Registry (ACR).

---

### Scenario 3.2: Multi-Stage Deployment & Governance
> **Client Question:**  
> *"We want a pipeline that automatically builds the application, deploys it to the Dev environment, runs integration tests, and then requires approval from the QA Lead and Product Owner before deploying to Production. How would you configure this in Azure DevOps?"*

*   **What the client is testing:** YAML pipeline architecture, environments, gates, approvals.
*   **Your Answer:**
    I would implement a **Multi-Stage YAML pipeline** utilizing **Azure DevOps Environments**:
    1.  **Stage 1: Build:** Build the code, run unit tests, scan security vulnerabilities, and publish the build artifact.
    2.  **Stage 2: Deploy to Dev:** Automatically triggered upon success of Stage 1. Uses a deployment job to target the `Dev` environment.
    3.  **Stage 3: Integration Tests:** Automatically triggers after Dev deployment. Runs automated smoke/integration tests.
    4.  **Stage 4: Deploy to Production:**
        *   Targets the `Production` environment in Azure DevOps.
        *   **Approvals & Checks:** In the Azure DevOps UI, configure the `Production` Environment to have **Manual Approvals**. I will add the QA Lead and Product Owner as required approvers.
        *   **Branch Control / Gates:** Restrict production deployment jobs to run only if the build artifact was created from the `main` or `release` branch.

*   **Pipeline YAML Structure:**
    ```yaml
    stages:
    - stage: Build
      jobs:
      - job: BuildJob
        steps:
        - script: npm run build

    - stage: DeployDev
      dependsOn: Build
      jobs:
      - deployment: DeployDevJob
        environment: 'Dev'
        strategy:
          runOnce:
            deploy:
              steps:
              - script: echo "Deploying to Dev AKS"

    - stage: DeployProd
      dependsOn: DeployDev
      jobs:
      - deployment: DeployProdJob
        environment: 'Production' # Triggers Approvals configured on this Environment
        strategy:
          runOnce:
            deploy:
              steps:
              - script: echo "Deploying to Prod AKS"
    ```

---

### Scenario 3.3: Managing Terraform State Securely in Pipelines
> **Client Question:**  
> *"We are provisioning our Azure infrastructure (AKS, Databases, Networks) using Terraform within Azure Pipelines. How do you manage the state file securely and ensure concurrent pipelines don't override each other's changes?"*

*   **What the client is testing:** Infrastructure as Code (IaC) lifecycle management, remote state backends, state locking.
*   **Your Answer:**
    1.  **Remote Backend:** Never store state files locally or inside the pipeline workspace. Store the Terraform state file in an **Azure Storage Account Blob Container**.
    2.  **State Locking:** Use Azure Blob Storage native state locking to prevent concurrent runs from corrupting the state file (if two pipelines trigger at the same time, the second run blocks until the first completes).
    3.  **Secure Authentication:** Authentic Azure DevOps to Azure using a **Service Connection** configured with **Workload Identity Federation** (OIDC). This eliminates the need to store static client secrets/keys in the pipeline variables.
    4.  **Terraform Plan & Apply separation:**
        *   In the PR validation pipeline, run `terraform plan` to output the execution plan.
        *   Once merged to the main branch, run `terraform apply` using the pre-generated plan file to ensure absolute consistency.

---

## 4. End-to-End Integration Scenarios

### Scenario 4.1: Automated Container Security Pipeline
> **Client Question:**  
> *"Describe the exact lifecycle of a code change from the moment a developer pushes code to Git, to the application running live on AKS. How do Docker, Azure DevOps, and Kubernetes work together?"*

*   **What the client is testing:** Overall architectural understanding, integration flow, DevSecOps.
*   **Your Answer:**
    1.  **Code Push & PR Validation:** Developer pushes a feature branch. An Azure DevOps pipeline runs linting, unit tests, and security scans (SonarQube).
    2.  **Merge to Main & CI Trigger:** Once the PR is approved and merged to `main`, the CI pipeline triggers:
        *   Clones the repo (shallow fetch).
        *   Builds the optimized Docker image (Multi-stage build).
        *   Scans the image using **Trivy** or **Prisma Cloud**.
        *   Pushes the image to **Azure Container Registry (ACR)** with a unique build tag (e.g., Git commit SHA, not `latest`).
    3.  **CD Pipeline Trigger:** The CD pipeline takes over:
        *   Injects the environment variables and secrets using Azure Key Vault CSI Provider configurations.
        *   Updates the Kubernetes manifests (or Helm values file) with the new container image tag.
        *   Deploys to the **AKS cluster** using `helm upgrade` or `kubectl apply`.
    4.  **AKS Rollout & Validation:**
        *   AKS starts the new pods alongside the old ones (Rolling Update).
        *   Liveness and Readiness probes verify the health of the new containers.
        *   Once verified, AKS routes traffic to the new pods and gracefully terminates the old ones.

### Scenario 4.2: Accessing the Application Post-Deployment (URL/Links structure)
> **Client Question:**  
> *"How do you access your application after deployment? How are the links structured for different environments (like Dev, UAT)?"*

*   **What the client is testing:** Understanding of Ingress Controllers, path-based routing, DNS configuration, and environment isolation in a real-world Kubernetes environment.
*   **Your Answer:**
    1.  **Ingress and Path-Based Routing:** In our architecture, the individual application Pods are not directly exposed to the internet. Instead, they are fronted by a private ClusterIP Service. We use a single **NGINX Ingress Controller** exposed via a Public LoadBalancer Service to route external traffic.
    2.  **Environment Isolation via Subpaths:** To keep our resource usage efficient and minimize costs, we host multiple environments (like Dev and UAT) on the same AKS cluster isolated by namespaces. The NGINX Ingress rules route traffic based on path prefixes:
        *   **Dev Environment URL:** Accessible at `http://<Ingress-Public-IP>/dev` (or the respective DNS hostname like `http://api.dev.company.com/`). The Swagger documentation is available at `http://<Ingress-Public-IP>/dev/docs`.
        *   **UAT Environment URL:** Accessible at `http://<Ingress-Public-IP>/uat` (or `http://api.uat.company.com/`). The Swagger documentation is at `http://<Ingress-Public-IP>/uat/docs`.
    3.  **URL Path Rewriting:** Under the hood, we use the NGINX rewrite annotation (`nginx.ingress.kubernetes.io/rewrite-target: /$2`) in our Ingress manifests (`ingress.yaml`). This strips the `/dev` or `/uat` prefix before passing the request to the backend service, so our FastAPI/Python application code doesn't need to know it is running behind a subpath.

---

## 5. Tips to Nail the Client Interview

1.  **Don't talk in definitions:** If asked about HPA, don't just say "HPA scales pods". Say: *"In my previous project, we set HPA to scale out pods at 70% CPU limit, which successfully handled our Black Friday traffic spikes without any service degradation."*
2.  **Use the "STAR" Method:**
    *   **Situation:** What was the problem? (e.g., slow pipeline, pod crashing).
    *   **Task:** What did you need to do?
    *   **Action:** What steps did you take? (Describe specific tools like Helm, Azure Pipelines, AKV).
    *   **Result:** What was the positive outcome? (e.g., pipeline speed improved by 40%, zero downtime achieved).
3.  **Admit if you don't know, but explain how you would find out:** If asked a specific syntax or niche tool you haven't used, say: *"I haven't had the chance to use X in production, but based on my experience with similar tool Y, I would approach it by reading their documentation and setting up a proof-of-concept in a sandbox environment."*
