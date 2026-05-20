import axios from 'axios';


const instance = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 1000 * 60 * 5, // 5 minutes
  params: {},
});

export default instance;
