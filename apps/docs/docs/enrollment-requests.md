---
id: enrollment-requests
title: Enrollment requests
---

# Enrollment requests

Data is in memory; it resets when the host restarts.

## Create: `POST /api/enrollment-requests`

```json
{
  "courseId": "course-001",
  "learnerEmail": "learner@example.org",
  "justification": "I need this course to prepare for upcoming secure development work."
}
```

Rules: course must exist and be `active`; `learnerEmail` must be a valid email; `justification` 20 to 500 characters; the learner may not already have a `pending` or `approved` request for the course. Returns 201:

```json
{
  "id": "6f1c…",
  "courseId": "course-001",
  "learnerEmail": "learner@example.org",
  "justification": "I need this course to prepare for upcoming secure development work.",
  "status": "pending",
  "createdAt": "2026-06-27T10:00:00.000Z",
  "updatedAt": "2026-06-27T10:00:00.000Z",
  "statusHistory": [
    { "fromStatus": null, "toStatus": "pending", "changedAt": "2026-06-27T10:00:00.000Z", "changedBy": "system", "reason": null }
  ]
}
```

## Get: `GET /api/enrollment-requests/:id`

Returns 200 with the request body above (including `statusHistory`).

## List: `GET /api/enrollment-requests`

Optional filters `status`, `courseId`, `learnerEmail` (case-insensitive). Returns 200 with an array of requests.

## Change status: `PATCH /api/enrollment-requests/:id/status`

```json
{ "status": "rejected", "changedBy": "reviewer@example.org", "reason": "Learner has not completed the prerequisite course." }
```

`changedBy` is required; `reason` is required (non-empty) for `rejected`, optional otherwise. Allowed transitions: `pending` to `approved`, `rejected` or `cancelled`; `approved` to `cancelled`. Each change appends a `statusHistory` entry. Returns 200 with the updated request.

## Errors

Body shape: `{ "error": { "code", "message", "details": [{ "field", "message" }] } }`.

| Case | Status | Code |
| --- | --- | --- |
| Invalid JSON, missing field, bad email, justification length, bad status value, rejection without reason | 400 | `INVALID_REQUEST` |
| Course does not exist | 404 | `COURSE_NOT_FOUND` |
| Request not found | 404 | `ENROLLMENT_REQUEST_NOT_FOUND` |
| Course not active | 409 | `COURSE_NOT_ACTIVE` |
| Learner already has a pending or approved request | 409 | `DUPLICATE_ACTIVE_REQUEST` |
| Transition not allowed | 409 | `INVALID_STATUS_TRANSITION` |
