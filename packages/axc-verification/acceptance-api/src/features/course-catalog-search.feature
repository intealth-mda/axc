Feature: Course catalog search

  Scenario: A-AC1 default list is paginated
    When the client searches courses with ""
    Then the response status is 200
    And the page is 1 with page size 10
    And there are at most 10 items

  Scenario: seed has 12+ courses of mixed modality, status and tags
    When the client searches courses with "pageSize=50"
    Then there are at least 12 total courses
    And the results span modalities "hybrid,in-person,online"
    And the results span statuses "active,draft,retired"

  Scenario: A-AC2 keyword search matches title, summary or tags regardless of case
    When the client searches courses with "q=SeCuRiTy"
    Then every result mentions "security"
    And the result ids include "course-006"

  Scenario Outline: A-AC3 A-AC4 A-AC5 filters return only matching courses
    When the client searches courses with "<query>"
    Then the response status is 200
    And every result has <field> "<value>"

    Examples:
      | query           | field    | value  |
      | modality=online | modality | online |
      | status=active   | status   | active |
      | tag=AI          | tag      | ai     |

  Scenario: combined q, modality and status filters
    When the client searches courses with "q=security&modality=online&status=active&tag=ai&page=1&pageSize=5&sort=title"
    Then the result ids are "course-001"

  Scenario: A-AC6 page size limits items and returns metadata
    When the client searches courses with "page=2&pageSize=5"
    Then the page is 2 with page size 5
    And there are at most 5 items
    And total pages is 3

  Scenario: A-AC7 sort by createdAt
    When the client searches courses with "sort=createdAt&pageSize=50"
    Then the results are ordered by createdAt

  Scenario Outline: A-AC8 invalid query parameters return 400
    When the client searches courses with "<query>"
    Then the response status is 400
    And the error code is "INVALID_QUERY_PARAMETER"
    And the error names field "<field>"

    Examples:
      | query        | field    |
      | modality=vr  | modality |
      | status=gone  | status   |
      | page=0       | page     |
      | page=abc     | page     |
      | pageSize=51  | pageSize |
      | sort=price   | sort     |

  Scenario: A-AC9 no match returns 200 with empty items
    When the client searches courses with "q=zzz-no-match"
    Then the response status is 200
    And there are at most 0 items
    And the page is 1 with page size 10
