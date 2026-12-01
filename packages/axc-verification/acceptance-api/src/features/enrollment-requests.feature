Feature: Enrollment requests

  Scenario: B-AC2 B-AC7 B-AC12 a valid request is created pending and retrievable with history
    When the client submits an enrollment request:
      """
      {"courseId":"course-001","learnerEmail":"ac2@example.org","justification":"I need this course for upcoming secure work."}
      """
    Then the response status is 201
    And the request status is "pending"
    When the client looks up that enrollment request
    Then the response status is 200
    And the status history reads "null>pending"

  Scenario Outline: B-AC3 B-AC4 B-AC5 creation errors
    When the client submits an enrollment request:
      """
      {"courseId":"<course>","learnerEmail":"<email>","justification":"<why>"}
      """
    Then the response status is <status>
    And the error code is "<code>"

    Examples:
      | course     | email           | why                                  | status | code              |
      | course-999 | a@example.org   | I need this course for upcoming work | 404    | COURSE_NOT_FOUND  |
      | course-004 | a@example.org   | I need this course for upcoming work | 409    | COURSE_NOT_ACTIVE |
      | course-005 | a@example.org   | I need this course for upcoming work | 409    | COURSE_NOT_ACTIVE |
      | course-001 | not-an-email    | I need this course for upcoming work | 400    | INVALID_REQUEST   |
      | course-001 | a@example.org   | too short                            | 400    | INVALID_REQUEST   |

  Scenario Outline: B-AC6 duplicate <state> request returns 409
    Given learner "<email>" requested course "course-002"
    And the client changes that request's status with:
      """
      {"status":"<state>","changedBy":"reviewer@example.org"}
      """
    When the client submits an enrollment request:
      """
      {"courseId":"course-002","learnerEmail":"<email>","justification":"I need this course for upcoming work"}
      """
    Then the response status is 409
    And the error code is "DUPLICATE_ACTIVE_REQUEST"

    Examples:
      | email           | state    |
      | dup1@example.org | pending  |
      | dup2@example.org | approved |

  Scenario Outline: B-AC8 list filters by status, courseId and learnerEmail
    Given learner "filter@example.org" requested course "course-006"
    And learner "filter@example.org" requested course "course-008"
    When the client lists enrollment requests filtered by "<filter>"
    Then the response status is 200
    And the listed request count is <count>

    Examples:
      | filter                                             | count |
      | learnerEmail=filter@example.org                    | 2     |
      | learnerEmail=filter@example.org&courseId=course-006 | 1     |
      | learnerEmail=filter@example.org&status=approved    | 0     |

  Scenario Outline: B-AC9 B-AC12 valid transition <path>
    Given learner "<email>" requested course "course-009"
    When the client changes that request's status through "<path>"
    Then the response status is 200
    And the status history reads "<history>"

    Examples:
      | email            | path               | history                                       |
      | t1@example.org   | approved           | null>pending,pending>approved                 |
      | t2@example.org   | rejected           | null>pending,pending>rejected                 |
      | t3@example.org   | cancelled          | null>pending,pending>cancelled                |
      | t4@example.org   | approved,cancelled | null>pending,pending>approved,approved>cancelled |

  Scenario: B-AC10 invalid transition returns 409
    Given learner "inv@example.org" requested course "course-010"
    When the client changes that request's status through "cancelled,approved"
    Then the response status is 409
    And the error code is "INVALID_STATUS_TRANSITION"

  Scenario: B-AC11 rejection without reason returns 400
    Given learner "rej@example.org" requested course "course-012"
    When the client changes that request's status with:
      """
      {"status":"rejected","changedBy":"reviewer@example.org"}
      """
    Then the response status is 400
    And the error names field "reason"

  Scenario: unknown request returns 404
    When the client looks up enrollment request "does-not-exist"
    Then the response status is 404
    And the error code is "ENROLLMENT_REQUEST_NOT_FOUND"
