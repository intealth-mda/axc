---
id: courses
title: Course catalog search
---

# Course catalog search

`GET /api/courses` searches the training course catalog (seeded in memory with 13 courses).

## Query parameters

| Name | Type | Default | Rules |
| --- | --- | --- | --- |
| `q` | string | none | Case-insensitive substring of title, summary or any tag |
| `modality` | enum | none | `online`, `in-person`, `hybrid` |
| `status` | enum | none | `draft`, `active`, `retired` |
| `tag` | string | none | Case-insensitive exact tag match |
| `page` | integer | 1 | 1 or more |
| `pageSize` | integer | 10 | 1 to 50 |
| `sort` | enum | `title` | `title`, `createdAt`, `updatedAt` (ascending) |

## Example

```bash
curl "http://localhost:7071/api/courses?q=security&modality=online&status=active&tag=ai&page=1&pageSize=5&sort=title"
```

## Success response (200)

```json
{
  "items": [
    {
      "id": "course-001",
      "title": "AI Security Foundations",
      "summary": "Introductory course on secure AI-assisted development.",
      "modality": "online",
      "status": "active",
      "tags": ["ai", "security"],
      "createdAt": "2026-08-02T00:00:00.000Z",
      "updatedAt": "2026-06-11T00:00:00.000Z"
    }
  ],
  "page": 1,
  "pageSize": 5,
  "totalItems": 1,
  "totalPages": 1
}
```

No match returns 200 with `"items": []` and `totalItems` 0.

## Error response (400)

Any invalid `modality`, `status`, `page`, `pageSize` or `sort` returns:

```json
{
  "error": {
    "code": "INVALID_QUERY_PARAMETER",
    "message": "One or more query parameters are invalid.",
    "details": [{ "field": "pageSize", "message": "pageSize must be between 1 and 50." }]
  }
}
```

`details` lists every invalid field.
