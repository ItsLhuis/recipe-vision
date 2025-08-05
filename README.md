# Recipe Vision API

[![license](https://img.shields.io/npm/l/react-track-player-web)](./LICENSE)

An intelligent API for culinary recipe management and food image analysis using AI. This project
provides endpoints for analyzing food images, detecting ingredients, and generating recipe
suggestions.

## Features

- 📷 Food image analysis (multipart/form-data)
- 🧠 Ingredient detection using AI
- 🍽️ Recipe suggestions based on detected or provided ingredients
- 🥗 Optional nutrition info and cooking tips
- ⚡ Fast, structured JSON responses
- 🔒 Configurable rate limiting
- 📝 Integrated Swagger/OpenAPI documentation
- 🧪 Unit tests with Vitest

## Installation

```bash
git clone https://github.com/ItsLhuis/recipe-vision.git
cd recipe-vision
yarn install
```

## Quick Start

```bash
yarn start
# or for development
yarn dev
```

The server will start at `http://localhost:4000` by default.

## API Usage

### Analyze Food Image

`POST /ai/analyze-image`

- **Content-Type:** `multipart/form-data`
- **Fields:**
  - `image` (file, required): Food image (JPEG, PNG, WebP)
  - `includeNutrition` (boolean, optional): Include nutrition info
  - `includeTips` (boolean, optional): Include cooking tips
  - `maxSuggestions` (number, optional): Max recipe suggestions (1-5)

**Example cURL:**

```bash
curl -X POST http://localhost:4000/ai/analyze-image \
  -F "image=@/path/to/image.jpg" \
  -F "includeNutrition=true" \
  -F "includeTips=true" \
  -F "maxSuggestions=3"
```

**Response:**

```json
{
  "message": "Image analyzed successfully",
  "data": {
    "id": "string",
    "detectedIngredients": ["string"],
    "suggestedRecipes": [
      /* ... */
    ],
    "cookingTips": ["string"],
    "confidence": 0.95,
    "processingTime": 1234,
    "createdAt": "2025-08-04T13:00:00Z"
  }
}
```

### Suggest Recipes

`POST /ai/suggest-recipes`

- **Content-Type:** `application/json`
- **Body:**
  - `ingredients` (string[], required)
  - `cuisine` (string, optional)
  - `maxSuggestions` (number, optional)

**Example:**

```json
{
  "ingredients": ["tomato", "cheese", "basil"],
  "cuisine": "italian",
  "maxSuggestions": 3
}
```

**Response:**

```json
{
  "message": "Recipe suggestions generated successfully",
  "data": [
    /* ... */
  ]
}
```

### Recipes CRUD

`POST /recipes` - Create a new recipe

`GET /recipes` - List all recipes (with filters, pagination)

`GET /recipes/:id` - Get a recipe by ID

`PUT /recipes/:id` - Update a recipe

`DELETE /recipes/:id` - Delete a recipe

See Swagger docs for full details.

### Health Check

`GET /ai/health`

**Response:**

```json
{
  "message": "AI service is healthy",
  "timestamp": "2025-08-04T13:00:00Z"
}
```

## Configuration

Environment variables can be set in a `.env` file:

- `PORT` - Server port (default: 4000)
- `CORS_ORIGIN` - Allowed CORS origins
- `API_RATE_LIMIT_MAX` - Max requests per window
- `API_RATE_LIMIT_WINDOW` - Rate limit window (ms)
- `UPLOAD_MAX_FILE_SIZE` - Max upload size (bytes)
- ...

## Development

- TypeScript codebase
- Feature-based folder structure
- Linting with ESLint & Prettier
- Unit tests with Vitest

### Scripts

| Script        | Description                |
| ------------- | -------------------------- |
| `yarn dev`    | Start in development mode  |
| `yarn build`  | Build for production       |
| `yarn start`  | Start built server         |
| `yarn test`   | Run unit tests             |
| `yarn lint`   | Run ESLint                 |
| `yarn format` | Format code with Prettier  |
| `yarn clean`  | Clean build and temp files |

## Documentation

Swagger UI is available at `/docs` when the server is running.

## License

This project is licensed under the MIT License. See the the [LICENSE](LICENSE) file for details.
