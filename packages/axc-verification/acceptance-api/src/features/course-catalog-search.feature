Feature: Course catalog search
  Clients search the training course catalog by keyword, filter, page and sort.

  Scenario: A-AC1 default listing returns the first page of 10, sorted by title; seed has 12+ courses of mixed modality, status and tags
    When the client searches courses with ""
    Then the response status is 200
    And the page is 1 with page size 10 and 10 items
    And the catalog totals at least 12 courses
    And the results span 3 modalities and 3 statuses
    And the results are sorted by "title"

  Scenario: A-AC2 keyword search matches title, summary or tags regardless of case
    When the client searches courses with "q=SECURITY"
    Then the result ids are "course-001,course-003,course-007"

  Scenario Outline: A-AC3 A-AC4 A-AC5 filters return only matching courses
    When the client searches courses with "<query>"
    Then every result has <field> "<value>"

    Examples:
      | query            | field    | value  |
      | modality=online  | modality | online |
      | status=active    | status   | active |
      | tag=AI           | tag      | ai     |

  Scenario: A-AC2 A-AC3 A-AC4 combined keyword, modality and status filters
    When the client searches courses with "q=ai&modality=online&status=active"
    Then the result ids are "course-001,course-009"

  Scenario: A-AC6 page size limits items and includes pagination metadata
    When the client searches courses with "page=2&pageSize=5"
    Then the page is 2 with page size 5 and 5 items
    And the catalog has 12 total items over 3 pages

  Scenario: A-AC7 sort by createdAt
    When the client searches courses with "sort=createdAt"
    Then the results are sorted by "createdAt"

  Scenario Outline: A-AC8 invalid query parameters return 400
    When the client searches courses with "<query>"
    Then the response status is 400
    And the error code is "INVALID_QUERY_PARAMETER"
    And the error names field "<field>"

    Examples:
      | query        | field    |
      | modality=vr  | modality |
      | status=open  | status   |
      | page=0       | page     |
      | page=abc     | page     |
      | pageSize=51  | pageSize |
      | sort=price   | sort     |

  Scenario: A-AC9 no matches return 200 with empty items
    When the client searches courses with "q=nonexistent-zzz"
    Then the response status is 200
    And the page is 1 with page size 10 and 0 items
    And the catalog has 0 total items over 0 pages
