import { quoteStatuses } from "../utils/quoteStatus";

export const openApiSpec = {
  openapi: "3.0.0",
  info: {
    title: "AmberFlux Quote API",
    version: "1.0.0"
  },
  paths: {
    "/quotes": {
      get: {
        summary: "Return all quotes",
        parameters: [
          { name: "page", in: "query", schema: { type: "integer", default: 1 } },
          { name: "limit", in: "query", schema: { type: "integer", default: 20 } },
          { name: "search", in: "query", schema: { type: "string" } }
        ],
        responses: { "200": { description: "Quotes returned" } }
      },
      post: {
        summary: "Create a new quote",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/CreateQuote" }
            }
          }
        },
        responses: { "201": { description: "Quote created" }, "400": { description: "Invalid request" } }
      }
    },
    "/quotes/{id}": {
      get: {
        summary: "Return quote details with analysis result",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: { "200": { description: "Quote returned" }, "404": { description: "Quote not found" } }
      }
    },
    "/quotes/{id}/analyze": {
      post: {
        summary: "Call FastAPI and save analysis",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: {
          "200": { description: "Analysis saved" },
          "404": { description: "Quote not found" },
          "502": { description: "FastAPI unavailable or invalid" }
        }
      }
    },
    "/quotes/{id}/status": {
      patch: {
        summary: "Update quote status",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: { status: { type: "string", enum: quoteStatuses } },
                required: ["status"]
              }
            }
          }
        },
        responses: { "200": { description: "Status updated" }, "400": { description: "Invalid status" } }
      }
    }
  },
  components: {
    schemas: {
      CreateQuote: {
        type: "object",
        required: ["customer", "project", "estimated_value"],
        properties: {
          customer: { type: "string", example: "Acme Builders" },
          project: { type: "string", example: "Warehouse retrofit" },
          estimated_value: { type: "number", example: 125000 },
          status: { type: "string", enum: quoteStatuses }
        }
      }
    }
  }
};
