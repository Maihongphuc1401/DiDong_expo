import httpAxios from "./httpAxios";

const UserService = {
  register: async (formData) => {
    try {
      const res = await httpAxios.post("/register", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return res.data;
    } catch (error) {
      throw error;
    }
  },

  login: async (data) => {
    try {
      const res = await httpAxios.post("/login", data);
      return res.data;
    } catch (error) {
      throw error;
    }
  },

  getUser: async (token) => {
    try {
      const res = await httpAxios.get("/user-row", {
        headers: { Authorization: `Bearer ${token}` },
      });
      return res.data;
    } catch (error) {
      throw error;
    }
  },

  updateUser: async (token, formData) => {
    try {
      // Ép method PUT trong multipart/form-data
      formData.append("_method", "PUT");

      const res = await httpAxios.post("/user-update", formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });
      return res.data;
    } catch (error) {
      throw error;
    }
  },

  changePassword: async (token, oldPassword, newPassword) => {
    try {
      const res = await httpAxios.put(
        "/user-change-password",
        {
          old_password: oldPassword,
          new_password: newPassword,
          new_password_confirmation: newPassword,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return res.data;
    } catch (error) {
      throw error;
    }
  },
};

export default UserService;
