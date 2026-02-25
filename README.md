# CS2SeedLoader

![GitHub last commit](https://img.shields.io/github/last-commit/JakePriestman/CS2SeedLoader)
![GitHub license](https://img.shields.io/github/license/JakePriestman/CS2SeedLoader)
![GitHub issues](https://img.shields.io/github/issues/JakePriestman/CS2SeedLoader)
![GitHub pull requests](https://img.shields.io/github/issues-pr/JakePriestman/CS2SeedLoader)
![Azure](https://img.shields.io/badge/Hosted%20on-Azure-blue?logo=microsoftazure)

> A .NET Razor Pages web app for managing your Counter-Strike 2 Major Seeds used by my [PickemsPlanter](https://github.com/JakePriestman/PickemsPlanter)

---

## 🧠 Overview

**CS2SeedLoader** is my personal project to build a **Razor Pages web app** that lets me create and manage **Counter-Strike 2 Major Seeds**.  
The goal is to be able to easily add new events and set-up the seedings so that my [PickemsPlanter](https://github.com/JakePriestman/PickemsPlanter) can use the seeds for the simulator it implements.

---

## 🧰 Tech Stack

| Layer | Technology |
|-------|-------------|
| Frontend | HTML, CSS, JavaScript |
| Backend | .NET Razor Pages |
| Cloud / Infra | Azure, Bicep, YAML (for pipelines & IaC) |
| CI/CD | GitHub Actions |
| Hosting | Azure App Service |

---

## 🔗 Steam API Integration

This product fully complies with Valve's [API Terms of Use](https://steamcommunity.com/dev/apiterms).

- [Steam Web API](https://developer.valvesoftware.com/wiki/Steam_Web_API) - Used for tournament data retrieval.

---

## ⚙️ Installation & Setup

### Prerequisites
- [.NET 10 SDK](https://dotnet.microsoft.com/en-us/download)
- [Azure CLI](https://learn.microsoft.com/en-us/cli/azure/install-azure-cli)
- Git

### Steps

1. **Clone the repository**
   ```bash
   git clone https://github.com/JakePriestman/CS2SeedLoader.git
   cd CS2SeedLoader
   ```

2. **Restore .NET dependencies**
   ```bash
   dotnet restore
   ```

3. **Build and run locally**
   ```bash
   dotnet run
   ```

4. **Open in your browser**
   ```
   http://localhost:7087
   ```

---

## ☁️ Azure Deployment

You can deploy CS2SeedLoader to **Azure App Service** using deploy.bicep

---

## 🧩 Features

- 🎮 Setup seeds for [PickemsPlanter](https://github.com/JakePriestman/PickemsPlanter) simulator
- ☁️ Deployed and managed via Azure Bicep
- 🔄 CI/CD through YAML pipelines
- 🧱 Built entirely with .NET Razor Pages

---

## 📝 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

## 📸 Screenshots
<img width="3839" height="1920" alt="image" src="https://github.com/user-attachments/assets/0086bd03-a755-4326-b3b8-11316092f5aa" />
<img width="3839" height="1914" alt="image" src="https://github.com/user-attachments/assets/7062b619-f762-4a7e-bdc2-c10141fc4525" />
<img width="3839" height="1918" alt="image" src="https://github.com/user-attachments/assets/83e5e04f-ba68-444a-b9e6-c998620c89a9" />
