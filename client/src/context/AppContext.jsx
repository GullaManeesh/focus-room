import { createContext, useEffect, useState } from "react";
import toast from "react-hot-toast";
import axios from "axios";

export const AppContext = createContext();
export const AppContextProvider = ({ children }) => {
  const [isLoggedin, setIsLoggedIn] = useState(false);
  const [userData, setUserData] = useState();

  const getAuthState = async () => {
    const { data } = await axios.get(
      import.meta.env.VITE_BACKEND_URL + "/api/auth/is-auth",
      {
        withCredentials: true,
      }
    );
    if (data.success) {
      setIsLoggedIn(true);
      getUserData();
    }
  };

  useEffect(() => {
    getAuthState();
  }, []);

  const getUserData = async () => {
    try {
      const { data } = await axios.get(
        import.meta.env.VITE_BACKEND_URL + "/api/user/getData",
        {
          withCredentials: true,
        }
      );
      data.success
        ? setUserData(data.userData.user)
        : toast.error(data.message);
    } catch (error) {
      toast.error(error.message);
    }
  };

  const value = {
    isLoggedin,
    setIsLoggedIn,
    userData,
    setUserData,
    getUserData,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};
