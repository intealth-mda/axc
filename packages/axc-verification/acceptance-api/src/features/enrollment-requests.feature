Feature: Course search and enrollment requests

  Scenario: B-AC1 course search still works with default pagination and filters
    When the client searches courses with "q=SECURITY&modality=online&status=active"
    Then the response status is 200
    And every returned course is "online" and "active"
    When the client searches courses with "pageSize=5&sort=createdAt"
    Then the response status is 200
    And at most 5 courses are returned sorted by createdAt
    When the client searches courses with "tag=AI"
    Then every returned course has tag "ai"
    When the client searches courses with "q=zzzz"
    Then the response status is 200
    And 0 courses are returned

  Scenario: seed has 12+ courses of mixed modality, status and tags
    When the client searches courses with "pageSize=50"
    Then the seed has at least 12 courses with every modality and status

  Scenario Outline: B-AC1 invalid course search parameter returns 400
    When the client searches courses with "<query>"
    Then the response status is 400
    And the error code is "INVALID_QUERY_PARAMETER"
    And the error names field "<field>"
    Examples:
      | query       | field    |
      | modality=x  | modality |
      | status=x    | status   |
      | page=0      | page     |
      | pageSize=51 | pageSize |
      | sort=x      | sort     |

  Scenario: B-AC2 B-AC7 B-AC12 valid request is created pending and retrievable with history
    Given learner "ac2@example.org" requested course "course-001"
    Then the response status is 201
    And the request status is "pending"
    When the client looks up that enrollment request
    Then the response status is 200
    And the history is "null>pending"

  Scenario Outline: B-AC3 B-AC4 B-AC5 invalid enrollment requests are refused
    When the client submits an enrollment request:
      """
      <body>
      """
    Then the response status is <status>
    And the error code is "<code>"
    Examples:
      | body                                                                                         | status | code              |
      | {"courseId":"nope","learnerEmail":"a@example.org","justification":"A long enough justification."}      | 404    | COURSE_NOT_FOUND  |
      | {"courseId":"course-004","learnerEmail":"a@example.org","justification":"A long enough justification."} | 409    | COURSE_NOT_ACTIVE |
      | {"courseId":"course-005","learnerEmail":"a@example.org","justification":"A long enough justification."} | 409    | COURSE_NOT_ACTIVE |
      | {"courseId":"course-001","learnerEmail":"bad","justification":"A long enough justification."}           | 400    | INVALID_REQUEST   |
      | {"courseId":"course-001","learnerEmail":"a@example.org","justification":"too short"}                    | 400    | INVALID_REQUEST   |

  Scenario: B-AC6 duplicate pending or approved request returns 409
    Given learner "ac6@example.org" requested course "course-002"
    And learner "ac6@example.org" requested course "course-002"
    Then the response status is 409
    And the error code is "DUPLICATE_ACTIVE_REQUEST"
    Given learner "ac6b@example.org" requested course "course-002"
    When the reviewer changes that request with:
      """
      {"status":"approved","changedBy":"reviewer@example.org"}
      """
    And learner "ac6b@example.org" requested course "course-002"
    Then the response status is 409
    And the error code is "DUPLICATE_ACTIVE_REQUEST"

  Scenario: B-AC8 list filters by status, courseId and learnerEmail
    Given learner "ac8@example.org" requested course "course-003"
    When the client lists enrollment requests with "status=pending&courseId=course-003&learnerEmail=ac8@example.org"
    Then the response status is 200
    And the listed learners are "ac8@example.org"

  Scenario Outline: B-AC9 B-AC12 valid transitions append history
    Given learner "<email>" requested course "course-006"
    When the reviewer changes that request with:
      """
      <first>
      """
    Then the response status is 200
    And the history is "<history>"
    Examples:
      | email          | first                                                                | history                       |
      | t1@example.org | {"status":"approved","changedBy":"r@example.org"}                    | null>pending,pending>approved  |
      | t2@example.org | {"status":"rejected","changedBy":"r@example.org","reason":"No prereq"} | null>pending,pending>rejected  |
      | t3@example.org | {"status":"cancelled","changedBy":"r@example.org"}                   | null>pending,pending>cancelled |

  Scenario: B-AC9 B-AC10 approved can be cancelled, then further changes return 409
    Given learner "t4@example.org" requested course "course-008"
    When the reviewer changes that request with:
      """
      {"status":"approved","changedBy":"r@example.org"}
      """
    And the reviewer changes that request with:
      """
      {"status":"cancelled","changedBy":"r@example.org"}
      """
    Then the history is "null>pending,pending>approved,approved>cancelled"
    When the reviewer changes that request with:
      """
      {"status":"approved","changedBy":"r@example.org"}
      """
    Then the response status is 409
    And the error code is "INVALID_STATUS_TRANSITION"

  Scenario: B-AC11 rejection without reason returns 400 and bad status or id is refused
    Given learner "t5@example.org" requested course "course-010"
    When the reviewer changes that request with:
      """
      {"status":"rejected","changedBy":"r@example.org"}
      """
    Then the response status is 400
    And the error names field "reason"
    When the reviewer changes that request with:
      """
      {"status":"done","changedBy":"r@example.org"}
      """
    Then the response status is 400
    When the client looks up enrollment request "missing"
    Then the response status is 404
    And the error code is "ENROLLMENT_REQUEST_NOT_FOUND"
