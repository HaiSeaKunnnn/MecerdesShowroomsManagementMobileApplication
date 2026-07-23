import axios from 'axios';

const API = axios.create({
  baseURL: '/api',
  timeout: 10000,
});

const clearAuthAndRedirect = () => {
  localStorage.removeItem('mb_token');
  localStorage.removeItem('mb_user');

  if (typeof window !== 'undefined' && window.location.pathname !== '/login') {
    window.location.href = '/login';
  }
};

// Auto-attach token
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('mb_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

API.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const message = String(error.response?.data?.message || '').toLowerCase();
    const tokenError = message.includes('token') || message.includes('expired') || message.includes('invalid');

    if ((status === 401 || status === 403) && tokenError) {
      clearAuthAndRedirect();
    }

    return Promise.reject(error);
  }
);

// Auth
export const login = (data) => API.post('/auth/login', data);

// Dashboard
export const getDashboardStats = () => API.get('/dashboard/stats');

// Showrooms
export const getShowrooms = () => API.get('/showrooms');
export const getShowroom = (id) => API.get(`/showrooms/${id}`);
export const createShowroom = (data) => API.post('/showrooms', data);
export const updateShowroom = (id, data) => API.put(`/showrooms/${id}`, data);
export const deleteShowroom = (id) => API.delete(`/showrooms/${id}`);

// Car Models
export const getCarModels = (params) => API.get('/car-models', { params });

// Cars
export const getCars = (params) => API.get('/cars', { params });
export const getCar = (id) => API.get(`/cars/${id}`);
export const createCar = (data) => API.post('/cars', data);
export const updateCar = (id, data) => API.put(`/cars/${id}`, data);
export const deleteCar = (id) => API.delete(`/cars/${id}`);

// Customers
export const getCustomers = (params) => API.get('/customers', { params });
export const getCustomer = (id) => API.get(`/customers/${id}`);
export const createCustomer = (data) => API.post('/customers', data);
export const updateCustomer = (id, data) => API.put(`/customers/${id}`, data);
export const deleteCustomer = (id) => API.delete(`/customers/${id}`);

// Employees
export const getEmployees = (params) => API.get('/employees', { params });
export const getEmployee = (id) => API.get(`/employees/${id}`);
export const createEmployee = (data) => API.post('/employees', data);
export const updateEmployee = (id, data) => API.put(`/employees/${id}`, data);
export const deleteEmployee = (id) => API.delete(`/employees/${id}`);

// Orders
export const getOrders = (params) => API.get('/orders', { params });
export const getOrder = (id) => API.get(`/orders/${id}`);
export const createOrder = (data) => API.post('/orders', data);
export const updateOrder = (id, data) => API.put(`/orders/${id}`, data);

// Reviews (MongoDB)
export const getReviews = (params) => API.get('/reviews', { params });
export const getReviewStats = () => API.get('/reviews/stats');
export const getReview = (id) => API.get(`/reviews/${id}`);
export const createReview = (data) => API.post('/reviews', data);
export const updateReview = (id, data) => API.put(`/reviews/${id}`, data);
export const deleteReview = (id) => API.delete(`/reviews/${id}`);

export default API;
