# Backend Internship Assignment Answers

## Section 0: Profile Info

Your Name: `Vivek Yadav`

Phone No: `+91 8318109373`

Email id: `vivekyadav.dev@gmail.com`

## Design Questions

### Q1. Why did you separate controllers, services and repositories?

- Controllers handle HTTP request/response work only.
- Services contain business rules, such as analyzing a quote or changing status.
- Repositories isolate database queries so Prisma details do not spread through the app.
- This separation makes the code easier to test, debug and change later.

### Q2. If FastAPI takes 30 seconds to respond, should the client wait? If not, what would you do?

- The client should not wait for a long-running analysis request in a normal synchronous API flow.
- I would accept the request, mark the analysis as queued or processing, and run it in a background worker.
- The client can poll a status endpoint or receive a webhook/event when analysis is complete.
- I added a timeout for the current synchronous version so slow FastAPI calls fail cleanly.

### Q3. Suppose FastAPI returns invalid JSON. How should your backend behave?

- The backend should not save invalid analysis data.
- It should validate the FastAPI response schema before writing to the database.
- If the response is malformed, return a controlled `502 Bad Gateway` error.
- The error should include a request ID for debugging, but not expose internal stack traces.

### Q4. If there are 500,000 quote requests, how would you improve performance?

- Use pagination and avoid returning all records at once.
- Add indexes on frequently queried columns such as status, customer and project.
- Use cursor pagination for deep pages.
- Add caching for common read-heavy queries if needed.
- Move from SQLite to PostgreSQL for production scale.
- Monitor slow queries and optimize database access patterns.

### Q5. Suppose two users update the same quote simultaneously. How would you prevent inconsistent data?

- Use database transactions for updates that must be atomic.
- Add optimistic locking with a version field or updated timestamp.
- Reject stale updates when the record has changed since the user last read it.
- For stricter workflows, enforce valid status transitions in the service layer.

### Q6. Would you store every FastAPI analysis or only the latest? Explain.

- For this assignment, I store only the latest analysis per quote because the API needs the current quote details.
- In production, I would likely store every analysis in an audit/history table.
- Historical results are useful for debugging, compliance and understanding how analysis changed over time.

### Q7. Where would you place business rules (controller, service or database)? Why?

- Most business rules should live in the service layer.
- Controllers should stay focused on HTTP details.
- Repositories should stay focused on persistence.
- The database should enforce core integrity rules, such as required fields and relationships.
- Service-layer rules are easier to test and evolve as product requirements change.

## AI Usage Reflection

### 1. Did you use AI tools?

Yes. AI assistance was used to speed up scaffolding, code organization and documentation.

### 2. Which sections used AI?

- Initial project structure
- README and assignment answer drafting
- Validation and error-handling patterns
- Test case suggestions

### 3. What did you implement yourself?

- Understanding the API requirements
- Deciding the architecture
- Reviewing and adapting the generated code
- Running migrations, tests and local verification

### 4. What design decisions were yours?

- Using Express with TypeScript
- Using Prisma with SQLite for easy local setup
- Keeping controllers, services and repositories separate
- Validating both user input and FastAPI output
- Returning controlled errors with request IDs

### 5. What would you improve if you had one more day?

- Add authentication and role-based access control.
- Add background jobs for long-running analysis.
- Add status transition rules.
- Store full analysis history instead of only the latest result.
- Add Docker Compose for Node, FastAPI and PostgreSQL.
- Add more integration tests around FastAPI failures.
