import Cookies from "js-cookie";

export const getTokenConfig = () => {
  const token = Cookies.get("mmms_session");
  return { headers: { Authorization: `Bearer ${token}` } };
};
