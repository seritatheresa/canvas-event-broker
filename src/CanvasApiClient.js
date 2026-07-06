'use strict';

const axios = require('axios');
const Email = require('isemail');
const HttpLinkHeader = require('http-link-header');
const pino = require('pino');
const Common = require('./Common.js');

// Get logger instance from global scope (set in Main.js)
const logger = global.logger || pino();
const httpLogger = logger.child({ component: 'canvas-api-http' });

/**
 * Provides a high-level wrapper around the Canvas REST API.
 * Follows Canvas REST API v1 standards documented at:
 * https://developerdocs.instructure.com/services/canvas
 * 
 * @license BSD-3-Clause
 * @module CanvasApiClient
 * 
 * API Documentation: https://developerdocs.instructure.com/services/canvas
 * - Authentication: OAuth2 Bearer token in Authorization header
 * - Response Format: JSON with optional string ID conversion
 * - Content-Type: application/json for POST/PUT requests
 * - Pagination: RFC 5988 Link header with rel=next/prev/first/last
 * - Rate Limiting: X-Rate-Limit headers in response
 */
class CanvasApiClient {

  /**
   * Create a new API client instance
   * @param {String} baseUrl Root URL of the Canvas instance (e.g., https://mvsu.test.instructure.com)
   * @param {String} apiKey Permanent OAuth API key for authentication
   * @throws {Error} If baseUrl or apiKey is missing
   */
  constructor(baseUrl, apiKey) {
    if (!baseUrl || !apiKey) {
      throw new Error('Canvas API client requires baseUrl and apiKey');
    }

    this.baseUrl = baseUrl;
    this.apiKey = apiKey;

    // Create axios instance with Canvas API defaults
    this.client = axios.create({
      baseURL: `${baseUrl}/api/v1`,
      timeout: 20000,
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json+canvas-string-ids'
      }
    });

    // Add request interceptor for logging and debugging
    this.client.interceptors.request.use((config) => {
      httpLogger.debug({
        method: config.method.toUpperCase(),
        url: config.url,
        params: config.params
      }, 'Canvas API request');
      return config;
    });

    // Add response interceptor for logging API usage and handling errors
    this.client.interceptors.response.use(
      (response) => {
        // Track Canvas API rate limiting
        const rateLimitRemain = parseFloat(response.headers['x-rate-limit-remaining']) || 0;
        const requestCost = parseFloat(response.headers['x-request-cost']) || 0;

        logger.debug({
          statusCode: response.status,
          rateLimitRemain,
          requestCost,
          url: response.config.url
        }, 'Canvas API response');

        return response;
      },
      (error) => {
        if (error.response) {
          logger.warn({
            statusCode: error.response.status,
            message: error.response.statusText,
            url: error.config.url,
            data: error.response.data
          }, 'Canvas API error response');
        } else if (error.request) {
          logger.error({
            message: 'No response received',
            url: error.config?.url
          }, 'Canvas API request error');
        } else {
          logger.error({ message: error.message }, 'Canvas API client error');
        }
        return Promise.reject(error);
      }
    );
  }

  /**
   * User accounts
   */

  /**
   * Lookup a user account profile in Canvas.
   * @param {String} userId User ID or SIS login ID
   * @param {String} [type='sis_user_id:'] Lookup type (sis_user_id: or numeric ID)
   * @returns {Promise<Object|null>} Canvas user profile object, or null if not found
   */
  async getUser(userId, type = 'sis_user_id:') {
    try {
      const response = await this.client.get(`/users/${type}${userId}/profile`);
      return response.data;
    } catch (error) {
      if (error.response?.status === 404) {
        logger.debug({ userId, type }, 'User not found in Canvas');
        return null;
      }
      throw error;
    }
  }

  /**
   * Create or update a user account in Canvas with minimum viable attributes.
   * Evaluates current state to determine if create or update is necessary.
   * 
   * @param {Object} person User data object
   * @param {String} person.sisLoginId Banner login identity (unique_id)
   * @param {String} person.firstName User first name
   * @param {String} person.lastName User last name
   * @param {String} person.email Contact email address
   * @param {String} [person.cccId] Optional CCC integration ID
   * @returns {Promise<Object>} Canvas user profile object after sync
   * @throws {Error} If email is invalid or sync operation fails
   */
  async syncUser(person) {
    logger.debug({
      sisLoginId: person.sisLoginId,
      firstName: person.firstName,
      lastName: person.lastName
    }, 'Syncing Canvas user');

    // Validate email address
    if (!person.email || Email.validate(person.email) === false) {
      throw new Error(
        `Cannot synchronize ${person.sisLoginId}: email '${person.email || 'missing'}' is invalid. ` +
        'Please verify the source SIS data.'
      );
    }

    // Fetch existing user profile
    const profile = await this.getUser(person.sisLoginId);

    // Determine action based on profile state
    if (profile === null) {
      // User does not exist, create new account
      return this.createUser(person);
    }

    // Check if name or email has changed
    const nameChanged = profile.name !== `${person.firstName} ${person.lastName}` ||
      profile.sortable_name !== `${person.lastName}, ${person.firstName}`;
    const emailChanged = profile.primary_email !== person.email;

    if (nameChanged || emailChanged) {
      // User exists but needs update
      return this.updateUser(person);
    }

    // User is already in sync
    logger.debug({ sisLoginId: person.sisLoginId }, 'User already in sync');
    return profile;
  }

  /**
   * Create a new user account in Canvas.
   * 
   * @param {Object} person User data object
   * @param {String} person.sisLoginId Banner login identity
   * @param {String} person.firstName User first name
   * @param {String} person.lastName User last name
   * @param {String} person.email Contact email
   * @param {String} [person.cccId] Optional integration ID
   * @returns {Promise<Object>} Newly created Canvas user profile
   * @throws {Error} If user creation fails
   */
  async createUser(person) {
    logger.info({
      sisLoginId: person.sisLoginId,
      firstName: person.firstName,
      lastName: person.lastName
    }, 'Creating new Canvas user');

    try {
      const response = await this.client.post('/accounts/1/users', {
        user: {
          name: `${person.firstName} ${person.lastName}`,
          short_name: `${person.firstName} ${person.lastName}`,
          sortable_name: `${person.lastName}, ${person.firstName}`,
          skip_registration: true,
          terms_of_use: true
        },
        pseudonym: {
          unique_id: person.sisLoginId,
          sis_user_id: person.sisLoginId,
          skip_confirmation: true,
          integration_id: person.cccId || undefined
        },
        enable_sis_reactivation: true,
        communication_channel: {
          address: person.email || 'missingemail@mvsu.edu',
          type: 'email',
          skip_confirmation: true
        }
      });

      logger.info({ sisLoginId: person.sisLoginId }, 'Successfully created Canvas user');
      return response.data;
    } catch (error) {
      const errorMsg = error.response?.data?.errors?.[0]?.message || error.message;
      
      if (errorMsg.includes('ID already in use')) {
        throw new Error(
          `Cannot create Canvas user ${person.sisLoginId}: ` +
          `SIS ID already in use. Account may already exist.`
        );
      }

      logger.error({
        err: error,
        sisLoginId: person.sisLoginId
      }, 'Failed to create Canvas user');
      throw error;
    }
  }

  /**
   * Update an existing Canvas user account.
   * 
   * @param {Object} person User data object
   * @param {String} person.sisLoginId Banner login identity
   * @param {String} person.firstName User first name
   * @param {String} person.lastName User last name
   * @param {String} person.email Contact email
   * @returns {Promise<Object>} Updated Canvas user profile
   * @throws {Error} If update fails
   */
  async updateUser(person) {
    logger.debug({
      sisLoginId: person.sisLoginId,
      firstName: person.firstName,
      lastName: person.lastName
    }, 'Updating Canvas user');

    try {
      const response = await this.client.put(`/users/sis_user_id:${person.sisLoginId}`, {
        user: {
          name: `${person.firstName} ${person.lastName}`,
          short_name: `${person.firstName} ${person.lastName}`,
          sortable_name: `${person.lastName}, ${person.firstName}`,
          email: person.email || 'missingemail@mvsu.edu'
        }
      });

      logger.debug({ sisLoginId: person.sisLoginId }, 'Successfully updated Canvas user');
      return response.data;
    } catch (error) {
      logger.error({
        err: error,
        sisLoginId: person.sisLoginId
      }, 'Failed to update Canvas user');
      throw error;
    }
  }

  /**
   * Courses
   */

  /**
   * Get a course object from Canvas by its unique ID.
   * 
   * @param {String|Number} id Canvas course ID
   * @returns {Promise<Object>} Canvas course object
   */
  async getCourse(id) {
    const response = await this.client.get(`/courses/${id}`);
    return response.data;
  }

  /**
   * Create a new course in Canvas.
   * 
   * @param {Object} payload Course data following Canvas API specification
   * @returns {Promise<Object>} Newly created Canvas course object
   */
  async createCourse(payload) {
    logger.debug({ payload }, 'Creating Canvas course');
    
    try {
      const response = await this.client.post('/accounts/1/courses', { course: payload });
      logger.info({ courseId: response.data.id }, 'Successfully created Canvas course');
      return response.data;
    } catch (error) {
      logger.error({ err: error, payload }, 'Failed to create Canvas course');
      throw error;
    }
  }

  /**
   * Delete an existing course from Canvas.
   * 
   * @param {String|Number} id Canvas course ID
   * @returns {Promise<Object>} Deleted course object
   */
  async deleteCourse(id) {
    try {
      const course = await this.getCourse(id);
      
      await this.client.delete(`/courses/${course.id}`, {
        params: { event: 'delete' }
      });

      logger.info({ courseId: id }, 'Successfully deleted Canvas course');
      return course;
    } catch (error) {
      logger.error({ err: error, courseId: id }, 'Failed to delete Canvas course');
      throw error;
    }
  }

  /**
   * Get courses for a user in a specific enrollment term.
   * 
   * @param {String} termCode Banner term code
   * @param {String} sisLoginId Banner login identity
   * @param {Boolean} [withSections=false] Include course sections in result
   * @param {Array} [enrollmentType=['student']] Enrollment types to filter
   * @returns {Promise<Array>} Array of Canvas course objects
   */
  async getCoursesForUser(termCode, sisLoginId, withSections = false, enrollmentType = ['student']) {
    try {
      // Fetch enrollment term to get Canvas term ID
      const enrollmentTerm = await this.getEnrollmentTermBySisId(termCode);
      
      if (!enrollmentTerm) {
        throw new Error(`Enrollment term ${termCode} not found in Canvas`);
      }

      // Fetch user's courses
      const courses = await this.requestWithPagination({
        method: 'GET',
        url: `/users/sis_user_id:${sisLoginId}/courses`,
        params: {
          state: ['unpublished', 'available'],
          enrollment_type: enrollmentType,
          per_page: 100
        }
      });

      // Filter by enrollment term
      const filteredCourses = courses.filter(course => course.enrollment_term_id === enrollmentTerm.id);

      // Optionally fetch sections for each course
      if (withSections) {
        return Promise.all(
          filteredCourses.map(async (course) => {
            const sections = await this.getSectionsForCourse(course.id);
            return {
              ...course,
              sections: sections.filter(section => section.sis_section_id !== null)
            };
          })
        );
      }

      return filteredCourses;
    } catch (error) {
      logger.error({
        err: error,
        termCode,
        sisLoginId
      }, 'Failed to fetch courses for user');
      throw error;
    }
  }

  /**
   * Get all courses in an enrollment term.
   * 
   * @param {Number} enrollmentTermId Canvas enrollment term ID
   * @param {Array} [state=['created','claimed','available']] Course states to include
   * @returns {Promise<Array>} Array of Canvas course objects
   */
  async getCoursesForEnrollmentTerm(enrollmentTermId, state = ['created', 'claimed', 'available']) {
    return this.requestWithPagination({
      method: 'GET',
      url: '/accounts/1/courses',
      params: {
        per_page: 100,
        completed: false,
        enrollment_term_id: enrollmentTermId,
        state
      }
    });
  }

  /**
   * Enrollment Terms
   */

  /**
   * Get all enrollment terms defined in Canvas.
   * 
   * @returns {Promise<Array>} Array of enrollment term objects
   */
  async getEnrollmentTerms() {
    try {
      const response = await this.client.get('/accounts/1/terms');
      return response.data.enrollment_terms || [];
    } catch (error) {
      logger.error({ err: error }, 'Failed to fetch enrollment terms');
      throw error;
    }
  }

  /**
   * Get a specific enrollment term by Canvas ID.
   * 
   * @param {Number} id Canvas enrollment term ID
   * @returns {Promise<Object|undefined>} Enrollment term object or undefined if not found
   */
  async getEnrollmentTerm(id) {
    const terms = await this.getEnrollmentTerms();
    return terms.find(term => term.id === id);
  }

  /**
   * Get a specific enrollment term by SIS ID (Banner term code).
   * 
   * @param {String} sisId Banner term code (SIS term ID)
   * @returns {Promise<Object|undefined>} Enrollment term object or undefined if not found
   */
  async getEnrollmentTermBySisId(sisId) {
    try {
      const terms = await this.getEnrollmentTerms();
      return terms.find(term => term.sis_term_id === sisId);
    } catch (error) {
      logger.error({ sisId }, 'Failed to fetch enrollment term by SIS ID');
      throw error;
    }
  }

  /**
   * Get enrollments for a specific user.
   * 
   * @param {String} termCode Banner term code
   * @param {String} sisLoginId Banner login identity
   * @param {String} [state='active'] Enrollment state filter
   * @returns {Promise<Array>} Array of enrollment objects filtered by term and state
   */
  async getEnrollmentsForUser(termCode, sisLoginId, state = 'active') {
    try {
      const response = await this.client.get(`/users/sis_user_id:${sisLoginId}/enrollments`);
      
      return response.data
        .map(enrollment => {
          // Parse Banner SIS section ID if present
          if (enrollment.sis_section_id) {
            const parsed = Common.parseSisSectionId(enrollment.sis_section_id);
            if (parsed) {
              return {
                ...enrollment,
                bannerTerm: parsed.term,
                bannerCrn: parsed.crn
              };
            }
          }
          return enrollment;
        })
        .filter(enrollment => 
          enrollment.bannerTerm === termCode && 
          enrollment.enrollment_state === state
        );
    } catch (error) {
      logger.error({
        err: error,
        termCode,
        sisLoginId
      }, 'Failed to fetch user enrollments');
      throw error;
    }
  }

  /**
   * Sections
   */

  /**
   * Get a Canvas section by its unique ID.
   * 
   * @param {String|Number} id Canvas section ID
   * @returns {Promise<Object|null>} Section object or null if not found
   */
  async getSection(id) {
    try {
      const response = await this.client.get(`/sections/${id}`);
      return response.data;
    } catch (error) {
      if (error.response?.status === 404) {
        logger.debug({ sectionId: id }, 'Section not found in Canvas');
        return null;
      }
      throw error;
    }
  }

  /**
   * Get all sections for a course.
   * 
   * @param {String|Number} courseId Canvas course ID
   * @returns {Promise<Array>} Array of section objects
   */
  async getSectionsForCourse(courseId) {
    try {
      const response = await this.client.get(`/courses/${courseId}/sections`);
      return response.data;
    } catch (error) {
      logger.error({ courseId }, 'Failed to fetch course sections');
      throw error;
    }
  }

  /**
   * Create a new section in a Canvas course.
   * 
   * @param {String|Number} courseId Canvas course ID
   * @param {String} name Section name (visible to users)
   * @param {String} term Banner term code
   * @param {String} crn Banner course reference number
   * @returns {Promise<Object>} Newly created section object
   */
  async createSection(courseId, name, term, crn) {
    // GAP-15: sis_section_id must be TERM+CRN with no separator or suffix,
    // matching canvas_pipeline's format (e.g. 20262012345). CRN is unique
    // within a term, so no disambiguation suffix is needed. This keeps
    // pipeline-provisioned and broker-created sections keyed identically
    // and visible to canvas_backfill.py.
    const sisId = `${term}${crn}`;

    logger.debug({
      courseId,
      name,
      term,
      crn,
      sisId
    }, 'Creating Canvas section');

    try {
      const response = await this.client.post(`/courses/${courseId}/sections`, {
        course_section: {
          name,
          sis_section_id: sisId,
          integration_id: sisId
        }
      });

      logger.info({ sectionId: response.data.id, sisId }, 'Successfully created Canvas section');
      return response.data;
    } catch (error) {
      logger.error({ err: error, courseId, name }, 'Failed to create Canvas section');
      throw error;
    }
  }

  /**
   * Delete a section from Canvas.
   * Note: Students must be removed from section before deletion.
   * 
   * @param {String|Number} id Canvas section ID
   * @returns {Promise<Object>} Deleted section object
   */
  async deleteSection(id) {
    logger.debug({ sectionId: id }, 'Deleting Canvas section');

    try {
      const response = await this.client.delete(`/sections/${id}`);
      logger.info({ sectionId: id }, 'Successfully deleted Canvas section');
      return response.data;
    } catch (error) {
      logger.error({ err: error, sectionId: id }, 'Failed to delete Canvas section');
      throw error;
    }
  }

  /**
   * Enrollments
   */

  /**
   * Get an enrollment object from Canvas.
   * 
   * @param {String|Number} id Canvas enrollment ID
   * @returns {Promise<Object>} Enrollment object
   */
  async getEnrollment(id) {
    const response = await this.client.get(`/accounts/1/enrollments/${id}`);
    return response.data;
  }

  /**
   * Get all student enrollments in a course.
   * 
   * @param {String|Number} courseId Canvas course ID
   * @param {Array} [type=['StudentEnrollment']] Enrollment types to include
   * @param {Array} [state=['active']] Enrollment states to include
   * @returns {Promise<Array>} Array of enrollment objects
   */
  async getCourseEnrollment(courseId, type = ['StudentEnrollment'], state = ['active']) {
    return this.requestWithPagination({
      method: 'GET',
      url: `/courses/${courseId}/enrollments`,
      params: {
        per_page: 100,
        type,
        state,
        role: 'StudentEnrollment'
      }
    });
  }

  /**
   * Get all student enrollments in a section.
   * 
   * @param {String|Number} sectionId Canvas section ID
   * @param {Array} [type=['StudentEnrollment']] Enrollment types
   * @param {Array} [state=['active']] Enrollment states
   * @returns {Promise<Array>} Array of enrollment objects
   */
  async getSectionEnrollment(sectionId, type = ['StudentEnrollment'], state = ['active']) {
    return this.requestWithPagination({
      method: 'GET',
      url: `/sections/${sectionId}/enrollments`,
      params: {
        per_page: 100,
        type,
        state
      }
    });
  }

  /**
   * Enroll an instructor in a course.
   * 
   * @param {String|Number} courseId Canvas course ID
   * @param {String|Number} userId Canvas user ID
   * @returns {Promise<Object>} New enrollment object
   */
  async enrollInstructor(courseId, userId) {
    logger.debug({ courseId, userId }, 'Enrolling instructor in course');

    try {
      const response = await this.client.post(`/courses/${courseId}/enrollments`, {
        enrollment: {
          user_id: userId,
          type: 'TeacherEnrollment',
          enrollment_state: 'active',
          notify: false
        }
      });

      logger.debug({ courseId, userId }, 'Successfully enrolled instructor');
      return response.data;
    } catch (error) {
      logger.error({ err: error, courseId, userId }, 'Failed to enroll instructor');
      throw error;
    }
  }

  /**
   * Enroll an instructor in a section.
   * 
   * @param {String|Number} sectionId Canvas section ID
   * @param {String|Number} userId Canvas user ID
   * @returns {Promise<Object>} New enrollment object
   */
  async enrollInstructorSection(sectionId, userId) {
    logger.debug({ sectionId, userId }, 'Enrolling instructor in section');

    try {
      const response = await this.client.post(`/sections/${sectionId}/enrollments`, {
        enrollment: {
          user_id: userId,
          type: 'TeacherEnrollment',
          enrollment_state: 'active',
          notify: false
        }
      });

      logger.debug({ sectionId, userId }, 'Successfully enrolled instructor in section');
      return response.data;
    } catch (error) {
      logger.error({ err: error, sectionId, userId }, 'Failed to enroll instructor in section');
      throw error;
    }
  }

  /**
   * Enroll a student in a section.
   * 
   * @param {String|Number} sectionId Canvas section ID
   * @param {String|Number} userId Canvas user ID
   * @returns {Promise<Object>} New enrollment object
   */
  async enrollStudent(sectionId, userId) {
    logger.debug({ sectionId, userId }, 'Enrolling student in section');

    try {
      const response = await this.client.post(`/sections/${sectionId}/enrollments`, {
        enrollment: {
          user_id: userId,
          type: 'StudentEnrollment',
          enrollment_state: 'active',
          notify: false
        }
      });

      logger.debug({ sectionId, userId }, 'Successfully enrolled student');
      return response.data;
    } catch (error) {
      logger.error({ err: error, sectionId, userId }, 'Failed to enroll student');
      throw error;
    }
  }

  /**
   * Drop a student from a course (inactivate enrollment).
   * Allows re-enrollment without losing prior work.
   * 
   * @param {Object} enrollment Enrollment object
   * @param {Number} enrollment.course_id Canvas course ID
   * @param {Number} enrollment.id Canvas enrollment ID
   * @returns {Promise<Object>} Updated enrollment object
   */
  async dropStudent(enrollment) {
    logger.debug({ enrollmentId: enrollment.id }, 'Dropping student from course');

    try {
      const response = await this.client.delete(
        `/courses/${enrollment.course_id}/enrollments/${enrollment.id}`,
        { params: { task: 'inactivate' } }
      );

      logger.debug({ enrollmentId: enrollment.id }, 'Successfully dropped student');
      return response.data;
    } catch (error) {
      logger.error({ err: error, enrollmentId: enrollment.id }, 'Failed to drop student');
      throw error;
    }
  }

  /**
   * Delete a student from a course (permanent removal).
   * Removes all record including prior work and grades.
   * 
   * @param {Object} enrollment Enrollment object
   * @param {Number} enrollment.course_id Canvas course ID
   * @param {Number} enrollment.id Canvas enrollment ID
   * @returns {Promise<Object>} Updated enrollment object
   */
  async deleteStudent(enrollment) {
    logger.debug({ enrollmentId: enrollment.id }, 'Deleting student from course');

    try {
      const response = await this.client.delete(
        `/courses/${enrollment.course_id}/enrollments/${enrollment.id}`,
        { params: { task: 'delete' } }
      );

      logger.debug({ enrollmentId: enrollment.id }, 'Successfully deleted student');
      return response.data;
    } catch (error) {
      logger.error({ err: error, enrollmentId: enrollment.id }, 'Failed to delete student');
      throw error;
    }
  }

  /**
   * Conclude a student enrollment (read-only access).
   * Does not delete student from course.
   * 
   * @param {Object} enrollment Enrollment object
   * @param {Number} enrollment.course_id Canvas course ID
   * @param {Number} enrollment.id Canvas enrollment ID
   * @returns {Promise<void>}
   */
  async concludeStudent(enrollment) {
    logger.debug({ enrollmentId: enrollment.id }, 'Concluding student enrollment');

    try {
      await this.client.delete(
        `/courses/${enrollment.course_id}/enrollments/${enrollment.id}`,
        { params: { task: 'conclude' } }
      );

      logger.debug({ enrollmentId: enrollment.id }, 'Successfully concluded student enrollment');
    } catch (error) {
      logger.error({ err: error, enrollmentId: enrollment.id }, 'Failed to conclude student enrollment');
      throw error;
    }
  }

  /**
   * Delete all student enrollments from a section.
   * 
   * @param {String|Number} sectionId Canvas section ID
   * @returns {Promise<Array>} Array of deleted enrollment objects
   */
  async deleteSectionEnrollments(sectionId) {
    logger.debug({ sectionId }, 'Deleting all enrollments from section');

    try {
      const enrollments = await this.getSectionEnrollment(sectionId);

      // Delete each enrollment
      const deleted = await Promise.all(
        enrollments.map(enrollment => this.deleteStudent(enrollment))
      );

      if (deleted.length > 0) {
        logger.info({
          count: deleted.length,
          sectionId
        }, 'Completed deletion of all section enrollments');
      }

      return deleted;
    } catch (error) {
      logger.error({ err: error, sectionId }, 'Failed to delete section enrollments');
      throw error;
    }
  }

  /**
   * User custom data
   */

  /**
   * Set custom data for a user.
   * 
   * @param {Number} userId Canvas user ID
   * @param {String} namespace Custom data namespace
   * @param {String} scope Custom data scope
   * @param {Object} data Custom data object
   * @returns {Promise<void>}
   */
  async setCustomData(userId, namespace, scope, data) {
    logger.debug({ userId, namespace, scope }, 'Setting custom user data');

    try {
      await this.client.put(`/users/${userId}/custom_data/${scope}`, {
        ns: namespace,
        data
      });

      logger.debug({ userId, namespace, scope }, 'Successfully set custom data');
    } catch (error) {
      logger.error({ err: error, userId }, 'Failed to set custom data');
      throw error;
    }
  }

  /**
   * Get custom data for a user.
   * 
   * @param {Number} userId Canvas user ID
   * @param {String} namespace Custom data namespace
   * @param {String} scope Custom data scope
   * @returns {Promise<Object|null>} Custom data object or null if not found
   */
  async getCustomData(userId, namespace, scope) {
    try {
      const response = await this.client.get(`/users/${userId}/custom_data/${scope}`, {
        params: { ns: namespace }
      });

      return response.data?.data || null;
    } catch (error) {
      if (error.response?.data?.message === 'no data for scope') {
        logger.debug({ userId, namespace, scope }, 'No custom data found for scope');
        return null;
      }

      logger.error({ err: error, userId }, 'Failed to fetch custom data');
      throw error;
    }
  }

  /**
   * Content Migrations
   */

  /**
   * List courses available as migration sources for a user.
   * 
   * @param {String} sisLoginId Banner login identity
   * @returns {Promise<Array>} Array of course objects
   */
  async listMigrationSources(sisLoginId) {
    try {
      const response = await this.client.get(`/users/sis_user_id:${sisLoginId}/courses`, {
        params: {
          include: ['term'],
          state: ['unpublished', 'available'],
          per_page: 250
        }
      });

      return response.data;
    } catch (error) {
      logger.error({ err: error, sisLoginId }, 'Failed to list migration sources');
      throw error;
    }
  }

  /**
   * List active migration tasks for a course.
   * 
   * @param {String|Number} courseId Canvas course ID
   * @returns {Promise<Array>} Array of active migration task objects
   */
  async listActiveMigrations(courseId) {
    try {
      const response = await this.client.get(`/courses/${courseId}/content_migrations`);
      
      return response.data.filter(migration => migration.workflow_state !== 'completed');
    } catch (error) {
      logger.error({ err: error, courseId }, 'Failed to list active migrations');
      throw error;
    }
  }

  /**
   * Create a content migration task between two courses.
   * 
   * @param {String|Number} fromCourseId Source course ID
   * @param {String|Number} toCourseId Target course ID
   * @returns {Promise<Object>} Migration task object
   */
  async createMigration(fromCourseId, toCourseId) {
    logger.debug({ fromCourseId, toCourseId }, 'Creating course content migration');

    try {
      const response = await this.client.post(`/courses/${toCourseId}/content_migrations`, {
        migration_type: 'course_copy_importer',
        settings: {
          source_course_id: fromCourseId
        }
      });

      logger.info({ migrationId: response.data.id, fromCourseId, toCourseId }, 'Migration created');
      return response.data;
    } catch (error) {
      logger.error({
        err: error,
        fromCourseId,
        toCourseId
      }, 'Failed to create content migration');
      throw error;
    }
  }

  /**
   * Helper Functions
   */

  /**
   * Execute a paginated Canvas API request following RFC 5988 Link header.
   * Automatically fetches all pages and concatenates results.
   * 
   * @param {Object} requestOpts Axios request configuration
   * @param {String} requestOpts.method HTTP method (GET, POST, etc)
   * @param {String} requestOpts.url Request URL path
   * @param {Object} [requestOpts.params] Query parameters
   * @param {Object} [requestOpts.data] Request body data
   * @returns {Promise<Array>} Concatenated results from all pages
   */
  async requestWithPagination(requestOpts) {
    const results = [];
    let nextUrl = null;
    let pageCount = 0;

    try {
      // Fetch first page
      let response = await this.client.request({
        ...requestOpts,
        method: requestOpts.method || 'GET',
        validateStatus: () => true // Don't throw on any status
      });

      if (response.status >= 400) {
        throw new Error(`Canvas API error: ${response.status} ${response.statusText}`);
      }

      results.push(...response.data);
      pageCount++;

      logger.debug({
        pageCount,
        entriesThisPage: response.data.length,
        totalSoFar: results.length
      }, 'Fetched Canvas API page');

      // Parse Link header for next page
      const linkHeader = response.headers.link;
      if (linkHeader) {
        const pagination = this.parseCanvasPagination(linkHeader);
        nextUrl = pagination.next;
      }

      // Fetch remaining pages
      while (nextUrl) {
        response = await this.client.get(nextUrl);
        results.push(...response.data);
        pageCount++;

        logger.debug({
          pageCount,
          entriesThisPage: response.data.length,
          totalSoFar: results.length
        }, 'Fetched Canvas API page');

        // Parse Link header for next page
        const linkHeader = response.headers.link;
        if (linkHeader) {
          const pagination = this.parseCanvasPagination(linkHeader);
          nextUrl = pagination.next;
        } else {
          nextUrl = null;
        }
      }

      logger.debug({ totalPages: pageCount, totalResults: results.length }, 'Completed paginated request');
      return results;
    } catch (error) {
      logger.error({
        err: error,
        pageCount,
        resultsCollected: results.length,
        url: requestOpts.url
      }, 'Error during paginated request');
      throw error;
    }
  }

  /**
   * Parse RFC 5988 Link header for pagination URLs.
   * Converts Link header into object mapping rel names to URLs.
   * 
   * Example header:
   * </api/v1/courses?page=2>; rel="next",</api/v1/courses?page=1>; rel="prev",</api/v1/courses?page=10>; rel="last"
   * 
   * @param {String} linkHeader HTTP Link header content
   * @returns {Object} Object mapping rel names (next, prev, first, last) to URLs
   */
  parseCanvasPagination(linkHeader) {
    if (!linkHeader) return {};

    try {
      const parsed = HttpLinkHeader.parse(linkHeader);
      return parsed.refs.reduce((acc, ref) => {
        acc[ref.rel] = ref.uri;
        return acc;
      }, {});
    } catch (error) {
      logger.warn({ linkHeader }, 'Failed to parse Link header');
      return {};
    }
  }
}

module.exports = CanvasApiClient;
