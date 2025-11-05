import React, { createContext, useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true); // trạng thái load lúc app mở

  // Load dữ liệu từ AsyncStorage khi app khởi chạy
  useEffect(() => {
    const loadData = async () => {
      try {
        const savedToken = await AsyncStorage.getItem("token");
        const savedUser = await AsyncStorage.getItem("user");
        if (savedToken && savedUser) {
          setToken(savedToken);
          setUser(JSON.parse(savedUser));
        }
      } catch (err) {
        console.error("Lỗi load dữ liệu từ AsyncStorage:", err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  // Hàm đăng nhập
  const login = async (userData, token) => {
    try {
      setUser(userData);
      setToken(token);
      await AsyncStorage.setItem("token", token);
      await AsyncStorage.setItem("user", JSON.stringify(userData));
    } catch (err) {
      console.error("Lỗi lưu dữ liệu đăng nhập:", err);
    }
  };

  // Hàm đăng xuất
  const logout = async () => {
    try {
      setUser(null);
      setToken(null);
      await AsyncStorage.removeItem("token");
      await AsyncStorage.removeItem("user");
    } catch (err) {
      console.error("Lỗi xóa dữ liệu đăng xuất:", err);
    }
  };

  // Hàm cập nhật thông tin user hiện tại
  const updateUser = async (newUserData) => {
    try {
      const updatedUser = { ...user, ...newUserData };
      setUser(updatedUser);
      await AsyncStorage.setItem("user", JSON.stringify(updatedUser));
    } catch (err) {
      console.error("Lỗi cập nhật user:", err);
    }
  };

  return (
    <AppContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        logout,
        updateUser, // component dùng update user thì gọi hàm này
      }}
    >
      {children}
    </AppContext.Provider>
  );
};
