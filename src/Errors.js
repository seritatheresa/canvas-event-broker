/**
 * Custom error types.
 * @license BSD-3-Clause
 * @module
 */

'use strict';

/**
 * Thrown if a section appears more than once in the CANVASLMS_SECTIONS custom
 * table for Banner.
 * @license BSD-3-Clause
 */
class DuplicateSectionsError extends Error {
    constructor(message) {
        super(message);
        this.name = 'DuplicateSectionsError';
    }
}

/**
 * Thrown if an enrollment does not exist in the CANVASLMS_ENROLLMENTS custom
 * table for Banner.
 * @license BSD-3-Clause
 */
class UntrackedEnrollmentError extends Error {
    constructor(message) {
        super(message);
        this.name = 'UntrackedEnrollmentError';
    }
}

/**
 * Thrown if a section does not exist in the CANVASLMS_SECTIONS custom
 * table for Banner.
 * @license BSD-3-Clause
 */
class UntrackedSectionError extends Error {
    constructor(message) {
        super(message);
        this.name = 'UntrackedSectionError';
    }
}

module.exports = {
    DuplicateSections: DuplicateSectionsError,
    UntrackedEnrollment: UntrackedEnrollmentError,
    UntrackedSection: UntrackedSectionError
};
