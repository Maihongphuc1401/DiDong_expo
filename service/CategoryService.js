import httpAxios from "./httpAxios";

const CategoryService = {
  getList: async (limit) => {
    try {
      const params = limit ? { limit } : {};
      const response = await httpAxios.get("/category-list", { params });
      // backend trả mảng → kiểm tra kiểu dữ liệu
      return Array.isArray(response.data)
        ? response.data
        : response.data.data || [];
    } catch (error) {
      console.error("❌ Lỗi khi lấy danh mục:", error);
      throw error;
    }
  },
};

export default CategoryService;
