# Independent frontend deployment

Vite variables are embedded into static files during npm run build or the Docker build. Changing a container environment variable after the image is built does not change already-generated browser assets. Set VITE_API_BASE_URL before building the image.

For local container development:

~~~powershell
docker compose up --build
~~~

The frontend-only Compose project serves the application at http://localhost:5173. It contains no backend or PostgreSQL service.
