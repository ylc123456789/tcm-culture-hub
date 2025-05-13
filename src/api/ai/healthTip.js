import axios from 'axios';

// Automatically adapt to the API root path for development and production environments
const API_BASE_URL = window.location.origin.includes('localhost')
    ? 'http://127.0.0.1:5000/api'  // Development environment
    : '/api'; // Production environment (assuming that the backend is deployed under the same domain name)

/**
 * Get health advice based on current month and user information
 * @param {Object} params parameter object, containing:
 * - month {Number} The current month
 * - username {String} username, which is used as a unique identifier for the user
 * - age {Number} The age of the user
 * - weight {Number} The weight of the user
 * - height {Number} The height of the user
 * - lang {String} language
 * @returns {Promise} axios request
 */
export const getHealthSuggestion = (params) => {
    const token = localStorage.getItem('token');
    return axios.post(
        `${API_BASE_URL}/health-suggestion`,
        params,
        {
            headers: {
                // Back-end use flask-jwt-extended
                Authorization: `Bearer ${token}`
            }
        }
    );
};