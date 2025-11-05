import httpAxios from "./httpAxios";
import AsyncStorage from "@react-native-async-storage/async-storage";

const getImageUrl = (url) => {
  if (!url) return "https://cdn-icons-png.flaticon.com/512/2748/2748558.png";
  return url.startsWith("http")
    ? url
    : `http://192.168.109.240:8000/storage/${url}`;
};

const formatCartItems = (items) =>
  (items || []).map((i) => ({
    ...i,
    name: i.product?.name || i.name,
    image_url: getImageUrl(i.product?.image_url || i.image_url),
  }));

const CartService = {
  getCart: async () => {
    try {
      const token = await AsyncStorage.getItem("token");
      const response = await httpAxios.get("/cart", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const cart = response.data.data;
      return { ...cart, items: formatCartItems(cart.items) };
    } catch (error) {
      console.log("❌ Lỗi khi tải giỏ hàng:", error.message);
      return { items: [] };
    }
  },

  addToCart: async (productId, quantity = 1) => {
    try {
      const token = await AsyncStorage.getItem("token");
      const response = await httpAxios.post(
        "/cart",
        { product_id: productId, quantity },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const cart = response.data.data;
      return {
        message: response.data.message,
        cart: { ...cart, items: formatCartItems(cart.items) },
      };
    } catch (error) {
      console.log("❌ Lỗi khi thêm sản phẩm:", error.message);
      throw error;
    }
  },

  updateItem: async (itemId, quantity) => {
    try {
      const token = await AsyncStorage.getItem("token");
      const response = await httpAxios.put(
        `/cart/${itemId}`,
        { quantity },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const cart = response.data.data;
      return {
        message: response.data.message,
        cart: { ...cart, items: formatCartItems(cart.items) },
      };
    } catch (error) {
      console.log("❌ Lỗi khi cập nhật giỏ hàng:", error.message);
      throw error;
    }
  },

  removeItem: async (itemId) => {
    try {
      const token = await AsyncStorage.getItem("token");
      const response = await httpAxios.delete(`/cart/${itemId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const cart = response.data.data;
      return {
        message: response.data.message,
        cart: { ...cart, items: formatCartItems(cart.items) },
      };
    } catch (error) {
      console.log("❌ Lỗi khi xóa sản phẩm:", error.message);
      throw error;
    }
  },

  clearCart: async (paidItems = []) => {
  try {
    const token = await AsyncStorage.getItem("token");

    if (!Array.isArray(paidItems) || paidItems.length === 0) {
      console.log("⚠️ Không có sản phẩm nào cần xóa khỏi giỏ hàng");
      return;
    }

    // ✅ Gọi API xoá từng sản phẩm theo id
    for (const item of paidItems) {
      await httpAxios.delete(`/cart/${item.product_id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
    }

    console.log(`🧹 Đã xóa ${paidItems.length} sản phẩm đã thanh toán khỏi giỏ hàng`);
  } catch (error) {
    console.log("❌ Lỗi khi xoá sản phẩm trong clearCart:", error.message);
  }
},

};

export default CartService;
