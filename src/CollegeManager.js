/**
 * Evaluate colleges provided in the application configuration to create and
 * export the matching College object.
 * @license BSD-3-Clause
 * @module
 * @see {@link College}
 */

'use strict';
let Config = require('config');
let College = require('./College.js');

// Use global logger set in Main.js
let Logger = global.logger;

/**
 * Module initialization
 */

Logger.info('Loading college configurations');

// Define an object with a property for each loaded college
let colleges = {};

// Iterate each matching file
for(let collegeName in Config.colleges) {
    // Create new college objects
    let college = new College(collegeName);

    // Is the configured marked enabled?
    if(college.enabled) {
        colleges[college.name] = college;
        Logger.info(`Loaded college "${college.name}"`);
    }
    else {
        Logger.warn(`Skipped college "${college.name}" because it is marked disabled`);
    }
}

// Create a lookup function for getting a College object based on a Banner term code.
// MVSU operates a single college, so every term routes to the 'mvsu' entry
// (GAP-03: replaces FHDA-specific termCode[5] digit routing). This is the
// single source of routing logic — EventManager delegates here.
colleges.getForTerm = function(termCode) { // eslint-disable-line no-unused-vars
    return this.mvsu;
}.bind(colleges);

// Export loaded colleges
module.exports = colleges;

Logger.info('Finished loading college configurations');
