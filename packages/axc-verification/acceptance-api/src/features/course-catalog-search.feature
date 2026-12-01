Feature: Course catalog search

  Scenario: A-AC1 default list is paginated and seed has 12+ courses of mixed modality, status and tags
    When the client searches courses with ""
    Then the response status is 200
    And the page is 1 with page size 10
    And there are 10 items
    And total items is at least 12
    And the results span 3 modalities and 3 statuses

  Scenario: A-AC2 keyword search is case-insensitive across title, summary and tags
    When the client searches courses with "q=SeCuRiTy"
    Then the response status is 200
    And the item ids include "course-001"
    And the item ids include "course-004"
    And the item ids include "course-011"

  Scenario Outline: A-AC3 A-AC4 A-AC5 filters return only matching courses
    When the client searches courses with "<query>"
    Then the response status is 200
    And every item has <field> "<value>"

    Examples:
      | query                                 | field    | value  |
      | modality=online                       | modality | online |
      | status=active                         | status   | active |
      | tag=AI                                | tag      | ai     |
      | q=security&modality=online&status=active | modality | online |
      | modality=hybrid&status=active         | status   | active |

  Scenario: A-AC6 page size limits items and includes metadata
    When the client searches courses with "page=2&pageSize=5"
    Then the response status is 200
    And the page is 2 with page size 5
    And there are 5 items
    And total pages is 3

  Scenario: A-AC7 sort by createdAt orders oldest first
    When the client searches courses with "sort=createdAt&pageSize=2"
    Then the item ids are "course-013,course-012"

  Scenario Outline: A-AC8 invalid query parameters return 400
    When the client searches courses with "<query>"
    Then the response status is 400
    And the error code is "INVALID_QUERY_PARAMETER"
    And the error names field "<field>"

    Examples:
      | query        | field    |
      | modality=x   | modality |
      | status=x     | status   |
      | page=0       | page     |
      | pageSize=51  | pageSize |
      | sort=price   | sort     |

  Scenario: A-AC9 no match returns empty items
    When the client searches courses with "q=nomatchxyz"
    Then the response status is 200
    And there are 0 items
    And total items is at least 0
