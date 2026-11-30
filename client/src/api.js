import axios from 'axios';

export async function api(path, options = {}) {
  try {
    const response = await axios({ url: path, ...options });
    return response.data;
  } catch (err) {
    if (!err.response) {
      throw new Error('Unable to connect to the server. Please try again.');
    }
    const error = new Error(err.response.data?.error || 'Something went wrong. Please try again.');
    error.status = err.response.status;
    throw error;
  }
}
