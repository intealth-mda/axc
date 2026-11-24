---
id: enrollment-requests
title: Enrollment requests
---

# Enrollment requests

Learners request enrollment in an **active** course; reviewers approve, reject or cancel.
Data is held in memory and resets when the host restarts.

## Model

| Field | Type | Notes |
| --- | --- | --- |
| `id` | string | Generated UUID |
| `courseId` | string | Existing active course |
| `learnerEmail` | string | Valid email, stored lower-case |
| `justification` | string | 20 to 500 characters (trimmed) |
| `status` | enum | `pending`, `approved`, `rejected`, `cancelled` |
| `createdAt`, `updatedAt` | string | ISO date |
| `statusHistory` | array | `fromStatus` (null on creation), `toStatus`, `changedAt`, `changedBy` (`system` on creation), `reason` |

## Create: `POST /api/enrollment-requests`

```json
{ "courseId": "course-001", "learnerEmail": "learner@example.org", "justification": "I need this course to prepare for upcoming secure development work." }
```

Returns **201** with the request, status `pending` and one history entry:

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

A learner may hold only one `pending` or `approved` request per course.

## Get by id: `GET /api/enrollment-requests/:id`

Returns **200** with the request (shape above), including `statusHistory`.

## List: `GET /api/enrollment-requests`

Optional filters: `status`, `courseId`, `learnerEmail` (case-insensitive). Returns **200**:

```json
{ "items": [ { "id": "…", "status": "pending", "statusHistory": [] } ] }
```

## Change status: `PATCH /api/enrollment-requests/:id/status`

```json
{ "status": "rejected", "changedBy": "reviewer@example.org", "reason": "Learner has not completed the prerequisite course." }
```

`changedBy` is required; `reason` is required (non-empty) for `rejected`, optional otherwise.
Allowed transitions: `pending` to `approved`, `rejected` or `cancelled`; `approved` to `cancelled`.
Returns **200** with the updated request; a history entry is appended.

## Errors

```json
{ "error": { "code": "INVALID_REQUEST", "message": "The request could not be completed.", "details": [{ "field": "justification", "message": "justification must be between 20 and 500 characters." }] } }
```

| Case | Status | Code |
| --- | --- | --- |
| Course does not exist | 404 | `COURSE_NOT_FOUND` |
| Course is draft or retired | 409 | `COURSE_NOT_ACTIVE` |
| Invalid email, justification length, missing field, invalid JSON | 400 | `INVALID_REQUEST` |
| Duplicate pending or approved request | 409 | `DUPLICATE_ACTIVE_REQUEST` |
| Request not found | 404 | `ENROLLMENT_REQUEST_NOT_FOUND` |
| Invalid status value or filter | 400 | `INVALID_REQUEST` |
| Transition not allowed | 409 | `INVALID_STATUS_TRANSITION` |
| Rejection without reason | 400 | `INVALID_REQUEST` |
