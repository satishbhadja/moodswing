import fetchAPI from "./fetchApi";

export const getMoodList = async ({ ...rest } = {}) => {
  const response = await fetchAPI({
    url: `/MoodEntry/selectAll`,
    method: 'GET',
    ...rest,
  });
  // fetchAPI already returns axios `data`; support both raw array and `{ data: [] }` shapes
  return response?.data ?? response;
};
 
export const addMood = async ({ data, ...rest } = {}) => {
    const response = await fetchAPI({
      url: `/MoodEntry/insert`,
      method: 'POST',
      data: data,
      ...rest,
    });
    // fetchAPI already returns axios `data`; support both raw array and `{ data: [] }` shapes
    return response?.data ?? response;
  };