import httpAxios from "./httpAxios";
import AsyncStorage from "@react-native-async-storage/async-storage";

const OrderService = {
  /**
   * 🧾 Đặt hàng
   */
  buyNow: async (product_id, quantity = 1) => {
    try {
      const token = await AsyncStorage.getItem("token");
      const res = await httpAxios.post(
        "/order/buynow",
        { product_id, quantity },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );
      return res.data;
    } catch (error) {
      console.error("❌ Lỗi khi gọi API buyNow:", error);
      throw error;
    }
  },

  /**
   * 📦 Tạo đơn hàng & chỉ xóa sản phẩm đã thanh toán
   */
  placeOrder: async ({ user_id, name, email, phone, address, items }) => {
    try {
      const token = await AsyncStorage.getItem("token");

      if (!user_id) throw new Error("Thiếu thông tin người dùng!");
      if (!items || items.length === 0) throw new Error("Giỏ hàng trống!");

      const payload = { user_id, name, email, phone, address, items };

      console.log("📦 Gửi đơn hàng lên server:", payload);

      const response = await httpAxios.post("/order", payload, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      // ✅ Nếu đặt hàng thành công → chỉ xóa sản phẩm đã thanh toán
      if (response.data.success) {
        const storedCart = await AsyncStorage.getItem("cart");
        const currentCart = storedCart ? JSON.parse(storedCart) : [];

        // Giữ lại sản phẩm KHÔNG nằm trong items đã thanh toán
        const updatedCart = currentCart.filter(
          (cartItem) =>
            !items.some((ordered) => ordered.product_id === cartItem.id)
        );

        // Cập nhật lại AsyncStorage
        await AsyncStorage.setItem("cart", JSON.stringify(updatedCart));

        console.log(
          `🧹 Đã xóa ${currentCart.length - updatedCart.length} sản phẩm khỏi giỏ hàng sau khi đặt hàng`
        );
      }

      return response.data;
    } catch (error) {
      console.error("❌ Lỗi khi đặt hàng:", error);

      if (error.response) {
        const message =
          error.response.data.message ||
          "Đặt hàng thất bại, vui lòng thử lại!";
        throw new Error(message);
      }

      if (error.message === "Network Error") {
        throw new Error("Không thể kết nối máy chủ. Kiểm tra Internet!");
      }

      throw new Error(error.message || "Có lỗi xảy ra, vui lòng thử lại!");
    }
  },

  /**
   * 📜 Lấy danh sách đơn hàng của user
   */
  getUserOrders: async () => {
    try {
      const token = await AsyncStorage.getItem("token");
      const userStr = await AsyncStorage.getItem("user");

      if (!token || !userStr)
        throw new Error("Không tìm thấy thông tin người dùng!");

      const user = JSON.parse(userStr);
      const user_id = user.id;

      const response = await httpAxios.get(`/order/user/${user_id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      return response.data.order || [];
    } catch (error) {
      console.error("❌ Lỗi khi tải danh sách đơn hàng:", error);
      throw new Error("Không thể tải đơn hàng. Vui lòng thử lại!");
    }
  },
};

export default OrderService;
