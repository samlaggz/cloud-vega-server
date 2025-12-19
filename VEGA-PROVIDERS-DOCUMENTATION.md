# Vega Providers - Complete Documentation

## 📋 Overview

Vega Providers is a provider extension system for the Vega streaming app. It allows developers to create custom content providers that can fetch movie/TV show metadata, streaming links, and episode information from various sources.

**Server Status:** ✅ Running
- **Local URL:** http://localhost:3001
- **Mobile/Network URL:** http://192.168.2.107:3001

---

## 🏗️ Architecture

### How the Server Works

The system consists of three main components:

1. **Provider Modules** (`providers/` folder)
   - Each provider is in its own folder with TypeScript files
   - Providers implement specific functions for fetching content

2. **Build System** (`build-simple.js`)
   - Compiles TypeScript to JavaScript
   - Minifies and optimizes the code
   - Outputs to `dist/` folder

3. **Dev Server** (`dev-server.js`)
   - Express server running on port 3001
   - Serves compiled providers via REST API
   - Auto-rebuilds on file changes

### Provider Structure

Each provider folder contains:
```
providers/
  myProvider/
    catalog.ts      # Categories/filters for content
    meta.ts         # Metadata for movies/shows
    posts.ts        # List of posts (search & browse)
    stream.ts       # Streaming links
    episodes.ts     # Episode lists (optional for series)
```

---

## 🚀 Server Endpoints

### 1. **GET /manifest.json**
Returns the manifest file containing all provider configurations.

**Purpose:** Lists all available providers and their versions.

```bash
# Curl
curl http://localhost:3001/manifest.json

# Response
{
  "version": "1.0.0",
  "providers": [...]
}
```

---

### 2. **GET /dist/:provider/:file**
Retrieves a specific provider's compiled module file.

**Purpose:** Fetches individual provider functions (catalog, meta, posts, stream, episodes).

**Parameters:**
- `provider`: Provider name (e.g., `uhd`, `mod`, `luxMovies`)
- `file`: Module name (e.g., `catalog.js`, `meta.js`, `posts.js`, `stream.js`, `episodes.js`)

```bash
# Example: Get UHD provider's catalog
curl http://localhost:3001/dist/uhd/catalog.js

# Example: Get mod provider's stream module
curl http://localhost:3001/dist/mod/stream.js
```

---

### 3. **GET /status**
Returns server status and available providers.

**Purpose:** Check server health and see what providers are loaded.

```bash
curl http://localhost:3001/status

# Response
{
  "status": "running",
  "port": 3001,
  "providers": 41,
  "providerList": [
    "1cinevood", "4khdhub", "a111477", "animetsu",
    "autoEmbed", "cinemaLuxe", "dooflix", "drive",
    "filmyfly", "flixhq", "guardahd", "hdhub4u",
    "hiAnime", "Joya9tv", "katMovieFix", "katmovies",
    "kissKh", "kmMovies", "luxMovies", "mod",
    "movieBox", "movies4u", "moviesApi", "moviezwap",
    "multi", "netflixMirror", "ogomovies", "primeMirror",
    "primewire", "protonMovies", "ridoMovies", "ringz",
    "showbox", "skyMovieHD", "tokyoInsider", "topmovies",
    "uhd", "vadapav", "vega", "world4u", "zeefliz"
  ],
  "buildTime": "2025-12-12T10:14:23.000Z"
}
```

---

### 4. **GET /providers**
Lists all available provider names.

```bash
curl http://localhost:3001/providers

# Response
[
  "1cinevood",
  "4khdhub",
  "a111477",
  ...
]
```

---

### 5. **GET /health**
Simple health check endpoint.

```bash
curl http://localhost:3001/health

# Response
{
  "status": "healthy",
  "timestamp": "2025-12-12T10:14:23.123Z"
}
```

---

### 6. **POST /build**
Triggers a rebuild of all providers.

**Purpose:** Manually rebuild providers after making changes.

```bash
curl -X POST http://localhost:3001/build

# Response
{
  "success": true,
  "message": "Build completed"
}
```

---

## 🔌 Postman Testing Guide

### Setup Postman Collection

Create a new collection called "Vega Providers" with the following requests:

#### Collection Variables
```
base_url: http://localhost:3001
provider: uhd
```

---

### Request 1: Check Server Status

**Method:** GET  
**URL:** `{{base_url}}/status`

**Expected Response (200 OK):**
```json
{
  "status": "running",
  "port": 3001,
  "providers": 41,
  "providerList": ["1cinevood", "4khdhub", ...],
  "buildTime": "2025-12-12T10:14:23.000Z"
}
```

---

### Request 2: Get Manifest

**Method:** GET  
**URL:** `{{base_url}}/manifest.json`

**Expected Response (200 OK):**
```json
{
  "version": "1.0.0",
  "providers": [...]
}
```

---

### Request 3: Get Provider Catalog

**Method:** GET  
**URL:** `{{base_url}}/dist/{{provider}}/catalog.js`

**Example:** `http://localhost:3001/dist/uhd/catalog.js`

**Expected Response (200 OK):**
Returns JavaScript code containing:
```javascript
exports.catalog = [
  { title: "Popular Movies", filter: "/category/popular" },
  { title: "Latest TV Shows", filter: "/category/latest" }
];
exports.genres = [...];
```

---

### Request 4: Get Provider Meta Module

**Method:** GET  
**URL:** `{{base_url}}/dist/{{provider}}/meta.js`

**Example:** `http://localhost:3001/dist/mod/meta.js`

**Returns:** JavaScript code with `getMeta` function

---

### Request 5: Get Provider Posts Module

**Method:** GET  
**URL:** `{{base_url}}/dist/{{provider}}/posts.js`

**Example:** `http://localhost:3001/dist/luxMovies/posts.js`

**Returns:** JavaScript code with `getPosts` and `getSearchPosts` functions

---

### Request 6: Get Provider Stream Module

**Method:** GET  
**URL:** `{{base_url}}/dist/{{provider}}/stream.js`

**Example:** `http://localhost:3001/dist/uhd/stream.js`

**Returns:** JavaScript code with `getStream` function

---

### Request 7: Get Provider Episodes Module

**Method:** GET  
**URL:** `{{base_url}}/dist/{{provider}}/episodes.js`

**Example:** `http://localhost:3001/dist/primeMirror/episodes.js`

**Returns:** JavaScript code with `getEpisodes` function (if available)

---

### Request 8: Rebuild Providers

**Method:** POST  
**URL:** `{{base_url}}/build`

**Expected Response (200 OK):**
```json
{
  "success": true,
  "message": "Build completed"
}
```

---

### Request 9: Health Check

**Method:** GET  
**URL:** `{{base_url}}/health`

**Expected Response (200 OK):**
```json
{
  "status": "healthy",
  "timestamp": "2025-12-12T10:14:23.123Z"
}
```

---

### Request 10: Get Available Providers

**Method:** GET  
**URL:** `{{base_url}}/providers`

**Expected Response (200 OK):**
```json
[
  "1cinevood",
  "4khdhub",
  "a111477",
  "animetsu",
  "autoEmbed",
  ...
]
```

---

## 📝 Provider Function Details

### 1. catalog.ts

**Purpose:** Defines categories and genres for browsing content.

**Exports:**
- `catalog`: Array of category objects with `title` and `filter`
- `genres`: Array of genre objects with `title` and `filter`

**Example:**
```typescript
export const catalog = [
  { title: "Popular Movies", filter: "/category/popular-movies" },
  { title: "Latest TV Shows", filter: "/category/latest-tv-shows" }
];

export const genres = [
  { title: "Action", filter: "/genre/action" },
  { title: "Drama", filter: "/genre/drama" }
];
```

---

### 2. meta.ts

**Purpose:** Fetches metadata for a specific movie/show.

**Function:** `getMeta({ link, providerContext })`

**Parameters:**
- `link`: URL or identifier for the content
- `providerContext`: Utilities object (axios, cheerio, etc.)

**Returns:** `Info` object with:
```typescript
{
  title: string;
  synopsis: string;
  image: string;
  imdbId?: string;
  type: "movie" | "series";
  linkList?: Link[];  // For episodes/seasons
}
```

---

### 3. posts.ts

**Purpose:** Fetches lists of content (browse & search).

**Functions:**

1. `getPosts({ filter, page, providerValue, signal, providerContext })`
   - **Purpose:** Get posts by category/filter
   - **Returns:** Array of `Post` objects

2. `getSearchPosts({ searchQuery, page, providerValue, signal, providerContext })`
   - **Purpose:** Search for content
   - **Returns:** Array of `Post` objects

**Post Object:**
```typescript
{
  title: string;
  link: string;
  image: string;
}
```

---

### 4. stream.ts

**Purpose:** Fetches streaming links for playback.

**Function:** `getStream({ link, type, signal, providerContext })`

**Parameters:**
- `link`: Content URL or identifier
- `type`: Content type ("movie" or "series")
- `signal`: AbortSignal for cancellation
- `providerContext`: Utilities object

**Returns:** Array of `Stream` objects:
```typescript
{
  server: string;      // Server name (e.g., "Gdrive", "CF Worker")
  link: string;        // Direct stream URL
  type: string;        // Format (e.g., "mkv", "mp4", "m3u8")
  quality?: string;    // Resolution (e.g., "1080", "720")
  headers?: object;    // Custom headers if needed
}
```

---

### 5. episodes.ts (Optional)

**Purpose:** Fetches episode lists for series.

**Function:** `getEpisodes({ url, providerContext })`

**Parameters:**
- `url`: Season/episode group URL
- `providerContext`: Utilities object

**Returns:** Array of `EpisodeLink` objects:
```typescript
{
  title: string;  // Episode title (e.g., "Episode 1")
  link: string;   // Episode URL
}
```

---

## 🧪 Testing Individual Providers

### Using the CLI Test Tool

The project includes a test tool for debugging individual provider functions:

```bash
# Test a provider function
node test-provider.js <provider> <function> [--rebuild]

# Examples:
node test-provider.js uhd getMeta
node test-provider.js mod getPosts
node test-provider.js luxMovies getSearchPosts
node test-provider.js primeMirror getEpisodes
node test-provider.js uhd getStream --rebuild
```

**Available Functions:**
- `getPosts` - Get posts by filter/category
- `getSearchPosts` - Search for posts
- `getMeta` - Get metadata for a movie/show
- `getEpisodes` - Get episodes for a season
- `getStream` - Get streaming links

---

## 🔍 Provider Context

Every provider function receives a `providerContext` object with shared utilities:

```typescript
{
  axios: AxiosInstance;           // For HTTP requests
  cheerio: CheerioAPI;            // For HTML parsing
  getBaseUrl: (provider) => url;  // Get provider base URL
  commonHeaders: object;          // Standard HTTP headers
  extractors: object;             // Shared extractor functions
  Aes?: object;                   // Encryption/decryption (if needed)
}
```

---

## 🎯 Common Use Cases

### Use Case 1: Browse Movies by Category

1. **Get catalog** → `GET /dist/uhd/catalog.js`
2. **Get posts** → Use `getPosts` with filter from catalog
3. **Get metadata** → Use `getMeta` with post link
4. **Get stream** → Use `getStream` with metadata link

### Use Case 2: Search for Content

1. **Get posts** → Use `getSearchPosts` with search query
2. **Get metadata** → Use `getMeta` with post link
3. **Get stream** → Use `getStream` with metadata link

### Use Case 3: Watch a TV Series

1. **Get metadata** → Use `getMeta` to get series info
2. **Get episodes** → Use `getEpisodes` if linkList has episodesLink
3. **Get stream** → Use `getStream` with episode link

---

## 📊 Response Examples

### Catalog Response (catalog.js)
```javascript
exports.catalog = [
  { title: "4K UHD Movies", filter: "/4k-movies" },
  { title: "Bollywood Movies", filter: "/bollywood" },
  { title: "Hollywood Movies", filter: "/hollywood" }
];

exports.genres = [
  { title: "Action", filter: "/genre/action" },
  { title: "Comedy", filter: "/genre/comedy" }
];
```

### Meta Response Example
```json
{
  "title": "Squid Game Season 2",
  "synopsis": "Three years after winning Squid Game...",
  "image": "https://example.com/poster.jpg",
  "imdbId": "tt10919420",
  "type": "series",
  "linkList": [
    {
      "title": "Season 2",
      "episodesLink": "/episodes/season-2"
    }
  ]
}
```

### Posts Response Example
```json
[
  {
    "title": "Avengers: Endgame",
    "link": "https://example.com/avengers-endgame",
    "image": "https://example.com/avengers-poster.jpg"
  },
  {
    "title": "Inception",
    "link": "https://example.com/inception",
    "image": "https://example.com/inception-poster.jpg"
  }
]
```

### Stream Response Example
```json
[
  {
    "server": "Gdrive-Instant",
    "link": "https://drive.google.com/file/d/xxx",
    "type": "mkv",
    "quality": "1080"
  },
  {
    "server": "CF Worker",
    "link": "https://worker.example.com/stream",
    "type": "mkv"
  }
]
```

### Episodes Response Example
```json
[
  {
    "title": "Episode 1",
    "link": "https://example.com/ep1"
  },
  {
    "title": "Episode 2",
    "link": "https://example.com/ep2"
  }
]
```

---

## 🛠️ Development Workflow

### 1. Start Development Server
```bash
npm run auto
```
- Starts file watcher
- Runs dev server on port 3001
- Auto-rebuilds on file changes

### 2. Make Changes to Provider
Edit files in `providers/yourProvider/`

### 3. Test Changes
- Changes auto-rebuild
- Test via Postman or CLI tool
- Check console for errors

### 4. Manual Rebuild (if needed)
```bash
# POST request to rebuild
curl -X POST http://localhost:3001/build

# Or rebuild via npm
npm run build
```

---

## 🌐 Network Testing

### Local Testing
**URL:** http://localhost:3001

### Mobile/Network Testing
**URL:** http://192.168.2.107:3001

**Requirements:**
- Both devices on same network
- Firewall allows port 3001
- Use network IP (192.168.2.107) not localhost

**Configure Vega App:**
```typescript
// In Vega app: src/lib/services/ExtensionManager.ts
private testMode = true;
private baseUrlTestMode = "http://192.168.2.107:3001";
```

---

## 🐛 Troubleshooting

### Server Not Starting
```bash
# Check if port 3001 is in use
netstat -ano | findstr :3001

# Kill process using port
taskkill /PID <PID> /F

# Restart server
npm run auto
```

### Build Errors
```bash
# Clean build
rm -rf dist/
npm run build
```

### Provider Not Found (404)
1. Check provider name spelling
2. Verify provider folder exists in `providers/`
3. Check if provider compiled to `dist/`
4. Rebuild: `npm run build`

### CORS Issues
Server has CORS enabled for all origins (`*`). If still having issues:
1. Check browser console
2. Verify headers in response
3. Use Postman (no CORS restrictions)

---

## 📦 Available Providers

**Current Providers (41 total):**

1. 1cinevood
2. 4khdhub
3. a111477
4. animetsu
5. autoEmbed
6. cinemaLuxe
7. dooflix
8. drive
9. filmyfly
10. flixhq
11. guardahd
12. hdhub4u
13. hiAnime
14. Joya9tv
15. katMovieFix
16. katmovies
17. kissKh
18. kmMovies
19. luxMovies
20. mod
21. movieBox
22. movies4u
23. moviesApi
24. moviezwap
25. multi
26. netflixMirror
27. ogomovies
28. primeMirror
29. primewire
30. protonMovies
31. ridoMovies
32. ringz
33. showbox
34. skyMovieHD
35. tokyoInsider
36. topmovies
37. uhd
38. vadapav
39. vega
40. world4u
41. zeefliz

---

## 🚀 Quick Start Checklist

- [x] Repository cloned
- [x] Dependencies installed (`npm install`)
- [x] Project built (`npm run build`)
- [x] Dev server running (`npm run auto`)
- [x] Server accessible at http://localhost:3001
- [ ] Postman collection created
- [ ] Test endpoints verified
- [ ] Mobile app configured (if needed)

---

## 📚 Additional Resources

### Project Files
- **README.md** - Project overview and provider creation guide
- **package.json** - Dependencies and scripts
- **build-simple.js** - Build system
- **dev-server.js** - Development server
- **auto-dev.js** - Auto-rebuild environment
- **test-provider.js** - CLI testing tool
- **manifest.json** - Provider registry

### Useful Commands
```bash
# Start dev server with auto-rebuild
npm run auto

# Build providers manually
npm run build

# Test individual provider
node test-provider.js <provider> <function>

# Check server status
curl http://localhost:3001/status
```

---

## 🎉 You're All Set!

Your Vega Providers server is running and ready to use!

**Server URLs:**
- Local: http://localhost:3001
- Network: http://192.168.2.107:3001

**Next Steps:**
1. Import the Postman collection examples above
2. Test the endpoints
3. Explore existing providers in the `providers/` folder
4. Create your own custom provider!

---

**Need Help?**
- Check the README.md in the project root
- Examine existing providers as examples
- Use the test-provider.js CLI tool for debugging
