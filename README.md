# Elastic Beanstalk Demo App

A simple Node.js Express application built to demonstrate how to deploy and manage applications on **AWS Elastic Beanstalk**.

![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-4.x-000000?logo=express&logoColor=white)
![AWS](https://img.shields.io/badge/AWS-Elastic%20Beanstalk-FF9900?logo=amazonwebservices&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-blue)

## Overview

This app serves a landing page with live instance information and exposes several API endpoints. It is designed to teach the core concepts of Elastic Beanstalk, including deployments, health checks, environment variables, and scaling.

Here is the app running live on Elastic Beanstalk:

![App running on Elastic Beanstalk](docs/onaws.jpeg)

## API Endpoints

| Endpoint    | Description                                              |
| ----------- | -------------------------------------------------------- |
| `/`         | Landing page with live instance info (hostname, uptime)  |
| `/health`   | Health check endpoint used by Beanstalk                   |
| `/api/info` | Instance details as JSON (memory, platform, Node version) |
| `/api/env`  | Demonstrates environment variables set in Beanstalk       |

## Prerequisites

- Node.js 18 or later
- npm
- An AWS account (free tier eligible)

## Project Structure

```
eb-demo-app/
├── app.js          # Application entry point
├── package.json    # Dependencies and scripts
├── Procfile        # Tells Beanstalk how to start the app
├── docs/           # Screenshots
└── README.md
```

## Running Locally

Install dependencies:

```bash
npm install
```

Start the server:

```bash
node app.js
```

The app runs on http://localhost:8080 by default.

## Deploying to AWS Elastic Beanstalk

### Step 1: Zip the Project

```bash
zip -r eb-demo-app.zip app.js package.json Procfile
```

> **Note:** Do not include `node_modules` in the zip. Beanstalk runs `npm install` for you during deployment. Also make sure the files sit at the root of the zip, not inside a folder.

On Windows, you can install `zip` via Chocolatey (run PowerShell as admin):

```powershell
choco install zip -y
```

### Step 2: Create the IAM Roles

Permissions are the most common blocker when starting a Beanstalk environment. You need two roles before creating the environment:

1. **Service role** (`beanstalk-service-role`) — trusted entity: Elastic Beanstalk, with the policies:
   - `AWSElasticBeanstalkEnhancedHealth`
   - `AWSElasticBeanstalkManagedUpdatesCustomerRolePolicy`
2. **EC2 instance profile** (`beanstalk-ec2-role`) — trusted entity: EC2, with the policy:
   - `AWSElasticBeanstalkWebTier`

### Step 3: Create the Environment

1. Log into the AWS Management Console and navigate to **Elastic Beanstalk**
2. Click **Create application**
3. Set environment tier to **Web server environment**
4. Enter `eb-demo-app` as the application name
5. Under **Platform**, select **Node.js** with the latest Amazon Linux version
6. Under **Application code**, select **Upload your code** and upload the zip file
7. Under **Presets**, choose **Single instance (free tier eligible)**
8. Configure service access using the two roles from Step 2
9. Continue through networking, scaling, and monitoring with default settings
10. Click **Submit**

Beanstalk provisions the environment in approximately 3–5 minutes. Once the environment health turns green, click the URL at the top of the dashboard to view the running application.

A successful launch looks like this — health **Ok** and the running version deployed:

![Environment healthy in the Beanstalk console](docs/myconsole.png)

> **Troubleshooting:** If the environment is stuck on "There are no instances" for 10+ minutes, check **EC2 → Auto Scaling Groups → Activity** for the real error. On new AWS accounts, a common cause is a vCPU limit of 1 — the default `t3.micro` needs 2 vCPUs. Fix: set **Instance types** to `t2.micro` (1 vCPU, free tier) during creation, and request a quota increase in **Service Quotas → EC2 → Running On-Demand Standard instances**.

### Step 4: Set the Health Check Path

> **Note:** This setting only appears in **load-balanced** environments. If you chose the **Single instance** preset, there is no load balancer, so the Processes section won't be shown — Beanstalk monitors instance health directly instead. The `/health` endpoint still works and can be tested in the browser.

1. Go to **Configuration**
2. Under **Instance traffic and scaling**, click **Edit**
3. Under **Processes**, select the default process
4. Set **Health check path** to `/health`
5. Click **Apply**

The `/health` endpoint responding on the deployed environment:

![Health check endpoint](docs/demo-healthcheck.jpeg)

## Deploying Updates

1. Make changes to your code
2. Re-zip the project:

   ```bash
   zip -r eb-demo-app-v2.zip app.js package.json Procfile
   ```

3. In the Beanstalk console, go to your environment
4. Click **Upload and deploy**
5. Upload the new zip and set a version label like `v2`
6. Click **Deploy**

## Environment Variables

The app reads the following environment variables, which can be set in **Configuration → Updates, monitoring, and logging → Environment properties** without redeploying:

| Variable         | Effect                                          |
| ---------------- | ----------------------------------------------- |
| `APP_VERSION`    | Changes the version badge on the landing page   |
| `CUSTOM_MESSAGE` | Returned by `/api/env`                          |

## Viewing Logs

1. In your environment dashboard, click **Logs** in the left sidebar
2. Click **Request logs**, then **Full**
3. Download the generated log bundle to inspect application output

## Custom Domain

To give this application a custom domain, connect it with DNS using **Route 53** on AWS.

## Cleaning Up

To avoid ongoing charges:

1. Go to your environment in the Beanstalk console
2. Click **Actions → Terminate environment** and confirm by typing the environment name
3. To delete the application entirely, go to the applications list, select the app, and click **Actions → Delete application**

## Technologies

- Node.js
- Express
- AWS Elastic Beanstalk

## License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.
