Feature: Course catalog search
  Learners search the training course catalog by keyword, modality, status and tag.

  Scenario: A-AC1 B-AC1 default search returns a paginated list
    When the client searches courses with ""
    Then the response status is 200
    And the page is 1 with page size 10 and at most 10 items

  Scenario: seed has 12+ courses of mixed modality, status and tags
    When the client searches courses with "?pageSize=50"
    Then the catalog holds at least 12 courses of mixed modality, status and tags

  Scenario: A-AC2 keyword search matches title, summary or tags regardless of case
    When the client searches courses with "?q=SeCuRiTy"
    Then every course mentions "security"

  Scenario Outline: A-AC3 A-AC4 filters return only matching courses
    When the client searches courses with "?<field>=<value>"
    Then every course has <field> "<value>"

    Examples:
      | field    | value  |
      | modality | online |
      | status   | active |

  Scenario: A-AC5 tag filter returns courses containing the tag
    When the client searches courses with "?tag=AI"
    Then every course is tagged "ai"

  Scenario: combined keyword, modality and status filters
    When the client searches courses with "?q=security&modality=online&status=active"
    Then every course mentions "security"
    And every course has modality "online"
    And every course has status "active"

  Scenario: A-AC6 page size limits items and returns pagination metadata
    When the client searches courses with "?page=1&pageSize=5"
    Then the page is 1 with page size 5 and at most 5 items

  Scenario: A-AC7 sort by createdAt
    When the client searches courses with "?sort=createdAt"
    Then the courses are sorted by "createdAt"

  Scenario Outline: A-AC8 invalid query parameters return 400
    When the client searches courses with "?<field>=<value>"
    Then the response status is 400
    And the error code is "INVALID_QUERY_PARAMETER"
    And the error names field "<field>"

    Examples:
      | field    | value  |
      | modality | remote |
      | status   | open   |
      | page     | 0      |
      | pageSize | 51     |
      | sort     | id     |

  Scenario: A-AC9 no matches return an empty list
    When the client searches courses with "?q=zzznomatch"
    Then the response status is 200
    And the course list is empty
