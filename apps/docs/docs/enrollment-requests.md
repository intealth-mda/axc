---
id: enrollment-requests
title: Enrollment requests
---

# Enrollment requests

Learners request enrollment in an active course; reviewers approve, reject or cancel.

## Model

| Field | Type | Notes |
| --- | --- | --- |
| `id` | string | UUID |
| `courseId` | string | existing active course |
| `learnerEmail` | string | valid email, stored lowercase |
| `justification` | string | 20 to 500 characters |
| `status` | string | `pending`, `approved`, `rejected`, `cancelled` |
| `createdAt`, `updatedAt` | string | ISO date |
| `statusHistory` | array | entries of `fromStatus` (null on creation), `toStatus`, `changedAt`, `changedBy`, `reason` |

## Create: `POST /api/enrollment-requests`

```json
{ "courseId": "course-001", "learnerEmail": "learner@example.org", "justification": "I need this course to prepare for upcoming secure development work." }
```

201 response:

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

## Get: `GET /api/enrollment-requests/:id`

200 with the request (including `statusHistory`), or 404.

## List: `GET /api/enrollment-requests`

Optional query filters `status`, `courseId`, `learnerEmail` (case-insensitive). 200 with an array of requests.

## Change status: `PATCH /api/enrollment-requests/:id/status`

```json
{ "status": "rejected", "changedBy": "reviewer@example.org", "reason": "Learner has not completed the prerequisite course." }
```

Allowed: `pending` to `approved`, `rejected` or `cancelled`; `approved` to `cancelled`. `reason` is required for `rejected`. Each change appends a `statusHistory` entry. 200 with the updated request.

## Errors

Body shape:

```json
{ "error": { "code": "INVALID_REQUEST", "message": "The request could not be completed.", "details": [{ "field": "justification", "message": "justification must be between 20 and 500 characters." }] } }
```

| Case | Status | Code |
| --- | --- | --- |
| Course does not exist | 404 | `COURSE_NOT_FOUND` |
| Course not active | 409 | `COURSE_NOT_ACTIVE` |
| Invalid email, justification, status, missing reason, bad JSON | 400 | `INVALID_REQUEST` |
| Duplicate pending or approved request | 409 | `DUPLICATE_ACTIVE_REQUEST` |
| Request not found | 404 | `ENROLLMENT_REQUEST_NOT_FOUND` |
| Invalid transition | 409 | `INVALID_STATUS_TRANSITION` |

Note: the requirements name `docs/api/*.md`; these pages live under `apps/docs/docs/` per the write boundary.
