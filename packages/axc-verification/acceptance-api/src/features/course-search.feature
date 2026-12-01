Feature: Course search

  Scenario: B-AC1 course search from Task Set A still works
    When the client searches courses with "q=security&status=active&modality=online"
    Then the response status is 200
    And every returned course has status "active"
    And the course total is at least 1

  Scenario: seed has 12+ courses of mixed modality, status and tags
    When the client searches courses with "pageSize=50"
    Then the course total is at least 12
    And the returned courses span 3 modalities and 3 statuses

  Scenario: B-AC1 invalid course search query returns 400
    When the client searches courses with "pageSize=51"
    Then the response status is 400
    And the error code is "INVALID_QUERY_PARAMETER"
