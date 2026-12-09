import axios
from "axios";

const BASE_URL =
"/api/categories";

export const getCategories =
()=>{

 return axios.get(
  BASE_URL, { timeout: 8000 }
 );

};