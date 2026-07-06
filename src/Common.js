/**
 * Library of utility functions and constants that do not quite a home in
 * any other module.
 * @license BSD-3-Clause
 * @module
 */

'use strict';

/**
 * Convert a 6-character Banner term code into a shortened version with just one
 * letter for the quarter, and a two-digit year. As needed, if the term refers
 * the first half of an academic year, then the extracted year is decremented by one.
 * @param  {String} termCode Banner term code
 * @return {String} Shortened academic term suitable for Canvas course names
 */
function abbreviateTermCode(termCode) {
    // Get two-digit year
    let year = parseInt(termCode.substr(0, 4)) - 2000;

    // Convert numeric quarter into letter
    // (also decrements year from academic to the actual calendar year for clarity to end-users)
    if(termCode[4] === '1') {
        return `M${year - 1}`;
    }
    else if(termCode[4] === '2') {
        return `F${year - 1}`;
    }
    else if(termCode[4] === '3') {
        return `W${year}`;
    }
    else if(termCode[4] === '4') {
        return `S${year}`;
    }
}

function compareBySectionNumber(a, b) {
    let aNum = parseInt(a.sectionNumber.replace('[A-Z]', ''));
    let bNum = parseInt(b.sectionNumber.replace('[A-Z]', ''));

    if(aNum > bNum) {
        return 1;
    }
    else if(aNum < bNum) {
        return -1;
    }
    return 0;
}

/**
 * Parse a Canvas sis_section_id into its Banner term and CRN components.
 *
 * Canonical format (GAP-15): TERM+CRN concatenated with no separator,
 * e.g. '20262012345' → term '202620', crn '12345'. Banner term codes are
 * always 6 digits. Matches the format written by canvas_pipeline.
 *
 * Legacy colon-separated formats ('term:crn' and 'term:crn:suffix') are
 * still accepted so sections created before the standardization remain
 * parseable.
 * @param {String} sisSectionId Canvas SIS section ID
 * @returns {?Object} {term, crn}, or null if the ID is unparseable
 */
function parseSisSectionId(sisSectionId) {
    if(!sisSectionId) {
        return null;
    }

    // Legacy colon-separated formats
    if(sisSectionId.includes(':')) {
        let tokens = sisSectionId.split(':');
        if(tokens.length === 2 || tokens.length === 3) {
            return {
                term: tokens[0],
                crn: tokens[1]
            };
        }
        return null;
    }

    // Canonical TERM+CRN format (6-digit term followed by CRN)
    if(/^\d{6}\w+$/.test(sisSectionId)) {
        return {
            term: sisSectionId.slice(0, 6),
            crn: sisSectionId.slice(6)
        };
    }

    return null;
}

/**
 * Use regular expressions to remove extra characters from a Banner course number
 * that prevent it from being readable within a Canvas course.
 */
function sanitizeCourseNumber(course) {
    // Pending removal - return course.replace(/[A-Z.]*/g, '');
    return course.replace(/[DF]/, '').replace(/[.]/, '');
}

/**
 * Use regular expressions to remove extra characters from a Banner course number
 * that prevent it from being readable within a Canvas course.
 */
function sanitizeSubjectCode(subject) {
    return subject.replace(/[ \/.]*/g, '');
}

// Module exports
module.exports = {
    abbreviateTermCode: abbreviateTermCode,
    compareBySectionNumber: compareBySectionNumber,
    parseSisSectionId: parseSisSectionId,

    /**
     * Constants for controlling concurrency limits on Bluebird promises
     * @type {Object}
     */
    concurrency: {
        SINGLE: {concurrency: 1},
        MULTI: {concurrency: 4}
    },
    sanitizeCourseNumber: sanitizeCourseNumber,
    sanitizeSubjectCode: sanitizeSubjectCode
};
