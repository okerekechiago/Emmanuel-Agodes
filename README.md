# AGODES — Cloud-Native Azure Video Platform

[![React](https://img.shields.io/badge/React-19-blue.svg)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-blue.svg)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8.2-purple.svg)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-4-38bdf8.svg)](https://tailwindcss.com/)
[![Azure Static Web Apps](https://img.shields.io/badge/Azure-Static_Web_Apps-0078D4.svg)](https://azure.microsoft.com/products/app-service/static/)
[![Azure Functions](https://img.shields.io/badge/Azure-Functions_v4-0062AD.svg)](https://azure.microsoft.com/products/functions/)
[![Azure Cosmos DB](https://img.shields.io/badge/Azure-Cosmos_DB_NoSQL-5C2D91.svg)](https://azure.microsoft.com/products/cosmos-db/)
[![Azure Blob Storage](https://img.shields.io/badge/Azure-Blob_Storage-008AD7.svg)](https://azure.microsoft.com/products/storage/blobs/)
[![Vitest](https://img.shields.io/badge/Vitest-24_Tests_Passing-green.svg)](https://vitest.dev/)

**AGODES** is a production-grade, cloud-native video-sharing platform engineered as an Advanced Scalable Software Solution for deployment on **Microsoft Azure**. The platform implements a strict separation of concerns between **Creator** and **Consumer** user roles, complete cinematic metadata (Publisher, Producer, Genre, Age Rating), interactive 1–5 star ratings, threaded discussions, and a serverless Azure-ready backend.

---

## 1. System Architecture

The application strictly follows the required cloud architecture:

```mermaid
graph TD
    UserClient([Client Devices / Browsers]) -->|HTTPS| AzureCDN[Azure Front Door / Azure CDN]
    AzureCDN --> SWA[Azure Static Web Apps: React 19 + TypeScript SPA]
    
    subgraph Frontend Architecture [AGODES Frontend Layer]
        SWA --> Router[React Router v7 Lazy-Loaded Routes]
        Router --> RBACGuard{Role Guard: Creator vs Consumer}
        
        RBACGuard --> CreatorPages[Creator Studio / Upload / Video Manager]
        RBACGuard --> ConsumerPages[Browse Feed / Video Detail / Ratings / Comments]
        
        SWA --> State[Zustand Stores: Auth, Toast, UI]
        SWA --> QueryCache[TanStack Query v5 Server Cache]
        
        SWA --> ServiceLayer[Clean Service Abstraction Layer]
        ServiceLayer --> IVideo[IVideoService]
        ServiceLayer --> IRating[IRatingService]
        ServiceLayer --> IUser[IUserService]
        ServiceLayer --> IComment[ICommentService]
        ServiceLayer --> IStorage[IStorageService]
        ServiceLayer --> IAuth[IAuthenticationService]
    end
    
    subgraph AzureCloudBackend [Microsoft Azure Serverless Backend]
        ServiceLayer -->|REST API Requests: /api/...| AzureFunctions[Azure Functions: HTTP Triggers v4]
        
        AzureFunctions --> AuthTrigger[/api/auth/login & /api/auth/register-consumer]
        AzureFunctions --> VideoTrigger[/api/videos CRUD, /latest, /search]
        AzureFunctions --> RatingTrigger[/api/videos/:id/rating]
        AzureFunctions --> CommentTrigger[/api/videos/:id/comments]
        AzureFunctions --> UserTrigger[/api/users/:id & /api/users/:id/videos]
        AzureFunctions --> StorageTrigger[/api/storage/sas-token]
        
        VideoTrigger --> CosmosDB[(Azure Cosmos DB - NoSQL Container)]
        RatingTrigger --> CosmosDB
        CommentTrigger --> CosmosDB
        UserTrigger --> CosmosDB
        
        StorageTrigger -->|Generates SAS URL| BlobStorage[(Azure Blob Storage: videos & thumbnails)]
        BlobStorage -->|Direct Client Upload via SAS| SWA
        BlobStorage -->|HLS/MP4 Stream Delivery| AzureCDN
    end
```

---

## 2. User Roles & Permissions

AGODES enforces strict Role-Based Access Control (RBAC) across both the UI and backend service layer:

| Capability | Creator Role | Consumer Role | Unauthenticated Guest |
|---|---|---|---|
| **Public Registration** | ❌ *(Provisioned by invite only)* | ✅ *(Public registration)* | N/A |
| **Browse, Search & Filter** | ✅ | ✅ | ✅ |
| **Stream 4K Videos** | ✅ | ✅ | ✅ |
| **Rate Videos (1 to 5 Stars)** | ✅ | ✅ | ❌ *(Prompts sign-in)* |
| **Comment & Reply** | ✅ | ✅ | ❌ *(Prompts sign-in)* |
| **Follow Creators** | ✅ | ✅ | ❌ *(Prompts sign-in)* |
| **Upload Video Productions** | ✅ *(Exclusive)* | ❌ *(403 Forbidden)* | ❌ *(Redirects to login)* |
| **Edit Video Metadata** | ✅ *(Own videos only)* | ❌ *(403 Forbidden)* | ❌ |
| **Delete Videos** | ✅ *(Own videos only)* | ❌ *(403 Forbidden)* | ❌ |

---

## 3. Video Metadata Specification

Every video asset on AGODES stores rich metadata designed for cinematic discovery:

- **Title**: String (3–120 characters)
- **Publisher**: Studio / Distribution house (e.g., *Paramount, Legendary Pictures, Aetheria Studios*)
- **Producer**: Producer / Lead Director (e.g., *Alex Rivers, Denis Villeneuve*)
- **Genre**: Categorized taxonomy (*Sci-Fi & Cyberpunk, Action & Adventure, Documentary & Nature, Animation & 3D, Drama & Cinema, Tech & Tutorial, Music & Visualizer*)
- **Age Rating**: Standardized classification (`All Ages`, `G`, `PG`, `PG-13`, `12+`, `16+`, `18+`, `R`)
- **Description**: Production synopsis, filming technology, and spatial audio notes
- **Upload Date**: ISO-8601 timestamp
- **Creator ID & Creator Summary**: Partition reference to the verified creator
- **Video URL & Thumbnail URL**: Direct references to Azure Blob Storage containers
- **Ratings**: Aggregate object `{ average: number, count: number, userRating?: number }`

---

## 4. Backend REST API Endpoints (Azure Functions)

All REST endpoints map directly to serverless **Azure Functions HTTP Triggers** located in `api/src/functions/`:

| HTTP Method | Endpoint | Role Required | Description |
|---|---|---|---|
| `GET` | `/api/videos` | Public | Returns paginated list of public videos with filters (`genre`, `ageRating`, `sortBy`) |
| `GET` | `/api/videos/{id}` | Public | Returns full video metadata and viewer social states |
| `POST` | `/api/videos` | **Creator** | Creates a new video metadata record after Azure Blob upload (403 for Consumers) |
| `PUT` | `/api/videos/{id}` | **Creator** | Updates title, publisher, producer, genre, age rating, or synopsis |
| `DELETE` | `/api/videos/{id}` | **Creator** | Deletes a video owned by the authenticated creator |
| `GET` | `/api/videos/search` | Public | Full-text search across titles, producers, publishers, genres, and tags |
| `GET` | `/api/videos/latest` | Public | Returns latest releases ordered by `uploadDate DESC` |
| `GET` | `/api/videos/{id}/comments` | Public | Retrieves threaded discussions for a video |
| `POST` | `/api/videos/{id}/comments` | Authenticated | Posts a top-level comment or nested reply |
| `POST` | `/api/videos/{id}/rating` | Authenticated | Submits 1–5 star rating and returns updated rolling average |
| `GET` | `/api/users/{id}` | Public | Fetches creator or consumer profile details and statistics |
| `GET` | `/api/users/{id}/videos` | Public | Retrieves all video productions published by a creator |
| `POST` | `/api/storage/sas-token` | **Creator** | Generates temporary Azure Blob Storage Shared Access Signature (SAS) token for direct upload |

---

## 5. Clean Service Abstraction Layer

To ensure no database or cloud-specific logic is embedded inside React components, the frontend consumes dedicated interfaces:

- [`IVideoService`](file:///Users/mac/EMMANUEL/src/types/services.types.ts): Video querying, creation, updating, deletion, searching, and liking.
- [`IRatingService`](file:///Users/mac/EMMANUEL/src/types/services.types.ts): 1–5 star rating submission and rolling average retrieval.
- [`IUserService`](file:///Users/mac/EMMANUEL/src/types/services.types.ts): User profiles, creator videos, top creators, and follow management.
- [`ICommentService`](file:///Users/mac/EMMANUEL/src/types/services.types.ts): Threaded comments and replies.
- [`IStorageService`](file:///Users/mac/EMMANUEL/src/types/services.types.ts): SAS token negotiation and direct-to-blob chunk streaming.
- [`IAuthenticationService`](file:///Users/mac/EMMANUEL/src/types/services.types.ts): Session login, consumer registration, and session persistence.

---

## 6. Azure Cosmos DB Data Modeling & Partitioning

Azure Cosmos DB stores JSON documents partitioned for sub-10ms point-read performance and horizontal scaling:

```
Database: AgodesDB
├── Container: Users (Partition Key: /role)
├── Container: Videos (Partition Key: /creatorId)
├── Container: Ratings (Partition Key: /videoId)
└── Container: Comments (Partition Key: /videoId)
```

- **Partition Key Strategy**:
  - `Videos` partitioned by `/creatorId` allows queries for creator uploads to execute within a single logical partition.
  - `Ratings` & `Comments` partitioned by `/videoId` allows queries for a video's social engagement to execute in a single partition without cross-partition overhead.

---

## 7. Azure Blob Storage Upload Architecture

Large 4K video files are **never** routed through the application server:

1. **Step 1**: The Creator selects a video in the AGODES Upload Studio.
2. **Step 2**: The client calls `POST /api/storage/sas-token` (Azure Function) with the filename and MIME type.
3. **Step 3**: The Azure Function generates an ephemeral **Shared Access Signature (SAS) URL** with `Create + Write` permissions valid for 60 minutes.
4. **Step 4**: The frontend streams the file directly to Azure Blob Storage (`PUT https://<account>.blob.core.windows.net/videos/<id>?<sasToken>`) with real-time chunk progress.
5. **Step 5**: Once upload finishes, the client sends metadata to `POST /api/videos` to write the document in Azure Cosmos DB.

---

## 8. Local Setup & Testing

### Prerequisites
- Node.js 18+
- npm 9+

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment
```bash
cp .env.example .env
```

### 3. Run Automated Tests
```bash
npm test
```
All 7 test suites (24 tests) verify:
- Consumer public registration
- Role restrictions (403 Forbidden on consumer uploads/deletions)
- 1–5 star rating submissions and rolling averages
- Video search, latest releases, and genre filters
- Metadata schema validation (Publisher, Producer, Genre, Age Rating)

### 4. Start Development Server
```bash
npm run dev
```
Open `http://127.0.0.1:5173`.
- Click **"Fill Creator"** on the Sign In page to test the Creator Upload Studio.
- Click **"Fill Consumer"** to test streaming, commenting, and rating as a Consumer.

### 5. Production Build
```bash
npm run build
```

---

## 9. Microsoft Azure Deployment Guide

### Deploying to Azure Static Web Apps with GitHub Actions

1. Push this repository to GitHub.
2. In the Azure Portal, create an **Azure Static Web Apps** resource.
3. Link your GitHub repository and select the **Custom** build preset:
   - **App location**: `/`
   - **Api location**: `api`
   - **Output location**: `dist`
4. Set Environment Variables in Azure Static Web Apps Configuration:
   - `COSMOS_DB_CONNECTION_STRING`: Primary connection string from Azure Cosmos DB account.
   - `COSMOS_DB_DATABASE_NAME`: `AgodesDB`
   - `AZURE_STORAGE_ACCOUNT_NAME`: Name of your Azure Storage Account.
   - `AZURE_STORAGE_ACCOUNT_KEY`: Access Key for generating SAS tokens.
   - `AZURE_STORAGE_CONTAINER_NAME`: `videos`
5. Azure Static Web Apps will build the React SPA, deploy the serverless Azure Functions to `/api/*`, and provision TLS certificates automatically.
