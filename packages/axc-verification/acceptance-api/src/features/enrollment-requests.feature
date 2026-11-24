Feature: Enrollment requests
  Learners request enrollment in active courses; reviewers approve, reject or cancel.

  Scenario: B-AC2 B-AC12 a valid request is created pending with a creation history entry
    When the client submits an enrollment request:
      """
      { "courseId": "course-001", "learnerEmail": "create@example.org", "justification": "I need this course to prepare for secure development work." }
      """
    Then the response status is 201
    And the request status is "pending"
    And the status history is "null>pending"

  Scenario Outline: B-AC3 B-AC4 missing or inactive course is rejected
    When the client submits an enrollment request:
      """
      { "courseId": "<course>", "learnerEmail": "course@example.org", "justification": "I need this course to prepare for secure development work." }
      """
    Then the response status is <status>
    And the error code is "<code>"

    Examples:
      | course     | status | code              |
      | course-999 | 404    | COURSE_NOT_FOUND  |
      | course-005 | 409    | COURSE_NOT_ACTIVE |
      | course-006 | 409    | COURSE_NOT_ACTIVE |

  Scenario Outline: B-AC5 invalid email or short justification returns 400
    When the client submits an enrollment request:
      """
      { "courseId": "course-001", "learnerEmail": "<email>", "justification": "<justification>" }
      """
    Then the response status is 400
    And the error code is "INVALID_REQUEST"
    And the error names field "<field>"

    Examples:
      | email             | justification                                 | field         |
      | not-an-email      | I need this course for secure development.   | learnerEmail  |
      | ok@example.org    | too short                                    | justification |

  Scenario Outline: B-AC6 duplicate pending or approved request returns 409
    Given learner "<email>" has requested course "course-002"
    And that request is <status> by "reviewer@example.org"
    When learner "<email>" requests course "course-002" again
    Then the response status is 409
    And the error code is "DUPLICATE_ACTIVE_REQUEST"

    Examples:
      | email               | status   |
      | dup-p@example.org   | pending  |
      | dup-a@example.org   | approved |

  Scenario: B-AC7 a request is retrieved by id with its status history
    Given learner "get@example.org" has requested course "course-003"
    When the client looks up that request
    Then the response status is 200
    And the request status is "pending"
    And the status history is "null>pending"

  Scenario: unknown request id returns 404
    When the client looks up request "missing-id"
    Then the response status is 404
    And the error code is "ENROLLMENT_REQUEST_NOT_FOUND"

  Scenario: B-AC8 requests are filtered by status, courseId and learnerEmail
    Given learner "filter@example.org" has requested course "course-004"
    And learner "filter@example.org" has requested course "course-007"
    And that request is approved by "reviewer@example.org"
    When the client lists enrollment requests with "status=approved&courseId=course-007&learnerEmail=filter@example.org"
    Then the response status is 200
    And 1 listed request matches "status=approved&courseId=course-007&learnerEmail=filter@example.org"
    When the client lists enrollment requests with "learnerEmail=filter@example.org"
    Then 2 listed requests match "learnerEmail=filter@example.org"

  Scenario Outline: B-AC9 B-AC12 valid transitions change status and append history
    Given learner "<email>" has requested course "course-010"
    And that request is <first> by "reviewer@example.org"
    When the client changes that request's status with:
      """
      { "status": "<to>", "changedBy": "reviewer@example.org", "reason": "Learner has not completed the prerequisite course." }
      """
    Then the response status is 200
    And the request status is "<to>"
    And the status history is "<history>"

    Examples:
      | email            | first   | to        | history                                    |
      | t1@example.org   | pending | approved  | null>pending,pending>approved              |
      | t2@example.org   | pending | rejected  | null>pending,pending>rejected              |
      | t3@example.org   | pending | cancelled | null>pending,pending>cancelled             |
      | t4@example.org   | approved | cancelled | null>pending,pending>approved,approved>cancelled |

  Scenario: B-AC10 an invalid transition returns 409
    Given learner "bad-t@example.org" has requested course "course-011"
    And that request is cancelled by "reviewer@example.org"
    When the client changes that request's status with:
      """
      { "status": "approved", "changedBy": "reviewer@example.org" }
      """
    Then the response status is 409
    And the error code is "INVALID_STATUS_TRANSITION"

  Scenario: B-AC11 rejection without a reason returns 400
    Given learner "noreason@example.org" has requested course "course-012"
    When the client changes that request's status with:
      """
      { "status": "rejected", "changedBy": "reviewer@example.org" }
      """
    Then the response status is 400
    And the error code is "INVALID_REQUEST"
    And the error names field "reason"

  Scenario: invalid status value returns 400
    Given learner "badstatus@example.org" has requested course "course-012"
    When the client changes that request's status with:
      """
      { "status": "done", "changedBy": "reviewer@example.org" }
      """
    Then the response status is 400
    And the error names field "status"
