import api from '../services';

const fetchAPI = async ({ url, method, setDataFunc, ...rest }) => {
    try {
      const { data } = await api({ url, method, ...rest });
      setDataFunc && setDataFunc(data);
      return data;
    } catch (error) {
      setDataFunc && setDataFunc(null);
      return Promise.reject(error);
    }
  };
  
  export default fetchAPI;