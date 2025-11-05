import httpAxios from "./httpAxios";

const BannerService = {
  getList: async () => {
    try {
      const response = await httpAxios.get("/banner-list");
      // backend trả về mảng thẳng → trả luôn response.data nếu là array
      return Array.isArray(response.data)
        ? response.data
        : response.data.data || [];
    } catch (error) {
      console.error("❌ Lỗi khi lấy banner:", error);
      throw error;
    }
  },

  getDetail: async (id) => {
    try {
      const response = await httpAxios.get(`/banner/${id}`);
      return response.data.data || {};
    } catch (error) {
      console.error(`❌ Lỗi khi lấy banner ID=${id}:`, error);
      throw error;
    }
  },
};

export default BannerService;
