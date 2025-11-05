import httpAxios from "./httpAxios";

const ProductService = {
  getList: async () => {
    try {
      const response = await httpAxios.get("/product-list");
      // luôn trả về mảng
      return response.data.data || [];
    } catch (error) {
      console.error("❌ Lỗi khi lấy danh sách sản phẩm:", error);
      throw error;
    }
  },

  getDetail: async (id) => {
    try {
      const response = await httpAxios.get(`/product/${id}`);
      const product = response.data.data || {};

      return {
        id: product.id,
        name: product.name,
        category_id: product.category_id,
        price: product.price,
        price_discount: product.price_discount,
        detail: product.detail || "",
        image_url: product.image_url
          ? product.image_url
          : "http://192.168.109.240:8000/images/no-image.png",
        created_at: product.created_at,
        updated_at: product.updated_at,
      };
    } catch (error) {
      console.error(`❌ Lỗi khi lấy chi tiết sản phẩm ID=${id}:`, error);
      throw error;
    }
  },
};

export default ProductService;
