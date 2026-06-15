/**
 * Helper utility for calculating Banner term codes based on the current date.
 * Banner term codes follow the format YYYYTT where:
 * - YYYY = Year
 * - TT = Term code (10=Fall, 20=Spring, 30=Summer)
 * @license BSD-3-Clause
 * @module
 */

'use strict';

/**
 * Calculate the current Banner term code based on the current date.
 * Term logic:
 * - October-December: Current year Fall (TT=10)
 * - January-April: Current year Spring (TT=20)
 * - May-July: Current year Summer (TT=30)
 * - August-September: Next year Fall (TT=10)
 * 
 * @return {String} Banner term code (YYYYTT format)
 */
function getCurrentTermCode() {
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth() + 1; // 1-12

    let year = currentYear;
    let termCode;

    if (currentMonth >= 10 && currentMonth <= 12) {
        // October-December: Current year Fall
        termCode = '10';
    } else if (currentMonth >= 1 && currentMonth <= 4) {
        // January-April: Current year Spring
        termCode = '20';
    } else if (currentMonth >= 5 && currentMonth <= 7) {
        // May-July: Current year Summer
        termCode = '30';
    } else if (currentMonth >= 8 && currentMonth <= 9) {
        // August-September: Next year Fall
        year = currentYear + 1;
        termCode = '10';
    }

    return `${year}${termCode}`;
}

/**
 * Get the term code for a specific date.
 * @param {Date} date The date to calculate the term code for
 * @return {String} Banner term code (YYYYTT format)
 */
function getTermCodeForDate(date) {
    const year = date.getFullYear();
    const month = date.getMonth() + 1; // 1-12

    let termYear = year;
    let termCode;

    if (month >= 10 && month <= 12) {
        termCode = '10';
    } else if (month >= 1 && month <= 4) {
        termCode = '20';
    } else if (month >= 5 && month <= 7) {
        termCode = '30';
    } else if (month >= 8 && month <= 9) {
        termYear = year + 1;
        termCode = '10';
    }

    return `${termYear}${termCode}`;
}

/**
 * Get all active term codes (current and next term).
 * @return {Object} Object with properties for current and next terms
 */
function getActiveTerms() {
    const now = new Date();
    const currentTerm = getCurrentTermCode();
    
    // Calculate next term
    let nextDate = new Date(now);
    nextDate.setMonth(nextDate.getMonth() + 6); // Move 6 months forward
    const nextTerm = getTermCodeForDate(nextDate);

    return {
        current: currentTerm,
        next: nextTerm
    };
}

module.exports = {
    getCurrentTermCode,
    getTermCodeForDate,
    getActiveTerms
};
