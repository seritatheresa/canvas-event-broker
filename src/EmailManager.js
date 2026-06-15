'use strict';
let Config = require('config');
let Nodemailer = require('nodemailer');
let Nunjucks = require('nunjucks');

let nunjucksEnvironment = Nunjucks.configure('src/email-templates');

// Initialize transport based on configuration
let transport = null;
if (Config.email.enabled) {
    // Use SMTP configuration
    transport = Nodemailer.createTransport({
        host: Config.email.smtp.host,
        port: Config.email.smtp.port,
        secure: Config.email.smtp.secure,
        auth: Config.email.smtp.auth && (Config.email.smtp.auth.user || Config.email.smtp.auth.pass) ? {
            user: Config.email.smtp.auth.user,
            pass: Config.email.smtp.auth.pass
        } : undefined
    });
} else {
    // Use test/mock transport if email is disabled
    transport = Nodemailer.createTransport({
        host: 'localhost',
        port: 1025,
        ignoreTLS: true
    });
}

module.exports = {
    renderTemplate: function(templateName, data) {
        return nunjucksEnvironment.render(templateName, data);
    },
    
    transport: transport
};
