import React, { createContext, useState, useEffect, useContext } from "react";
import CartService from "../service/CartService";
import Toast from "react-native-root-toast";
import { AppContext } from "./Appcontext"; // AppContext cung cấp user hiện tại

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { user } = useContext(AppContext); // user hiện tại
  const [cart, setCart] = useState([]);
  const [selectedItems, setSelectedItems] = useState([]); // ✅ lưu sản phẩm được chọn

  const showToast = (message) => {
    Toast.show(message, {
      duration: Toast.durations.SHORT,
      position: Toast.positions.BOTTOM,
    });
  };

  const fetchCart = async () => {
    if (!user) {
      setCart([]);
      setSelectedItems([]); // reset khi đổi tài khoản
      return;
    }
    try {
      const data = await CartService.getCart();
      setCart(data.items || []);
      setSelectedItems([]); // reset check khi reload
    } catch (err) {
      console.log("❌ Lỗi lấy giỏ hàng:", err.message);
    }
  };

  const addItem = async (product) => {
    if (!user) return showToast("Vui lòng đăng nhập để thêm sản phẩm");
    try {
      const res = await CartService.addToCart(product.id, 1);
      setCart(res.cart.items || []);
      showToast(res.message || "Đã thêm vào giỏ hàng");
    } catch (err) {
      showToast("❌ Lỗi khi thêm sản phẩm");
      console.log(err);
    }
  };

  const removeItem = async (itemId) => {
    try {
      const res = await CartService.removeItem(itemId);
      setCart(res.cart.items || []);
      setSelectedItems(selectedItems.filter((i) => i.id !== itemId)); // ✅ bỏ chọn khi xóa
      showToast(res.message || "Đã xóa sản phẩm");
    } catch (err) {
      showToast("❌ Lỗi khi xóa sản phẩm");
      console.log(err);
    }
  };

  const updateItem = async (itemId, quantity) => {
    try {
      const res = await CartService.updateItem(itemId, quantity);
      setCart(res.cart.items || []);
      // ✅ nếu sản phẩm đã được chọn thì cập nhật lại số lượng trong selectedItems
      setSelectedItems((prev) =>
        prev.map((i) => (i.id === itemId ? { ...i, quantity } : i))
      );
      showToast(res.message || "Cập nhật số lượng thành công");
    } catch (err) {
      showToast("❌ Lỗi khi cập nhật sản phẩm");
      console.log(err);
    }
  };

  const clearCart = async () => {
    try {
      const res = await CartService.clearCart();
      setCart([]);
      setSelectedItems([]);
      showToast(res.message || "Đã xóa toàn bộ giỏ hàng");
    } catch (err) {
      showToast("❌ Lỗi khi xóa giỏ hàng");
      console.log(err);
    }
  };

  // ✅ Toggle chọn sản phẩm (checkbox)
  const toggleSelectItem = (item) => {
    const isSelected = selectedItems.some((i) => i.id === item.id);
    if (isSelected) {
      setSelectedItems(selectedItems.filter((i) => i.id !== item.id));
    } else {
      setSelectedItems([...selectedItems, item]);
    }
  };

  // ✅ Tính tổng giá của các sản phẩm được chọn
  const totalSelectedPrice = selectedItems
    .reduce((sum, item) => sum + item.price * item.quantity, 0)
    .toLocaleString("vi-VN");

  // ✅ Lấy danh sách các sản phẩm được chọn để thanh toán
  const getSelectedForCheckout = () => selectedItems;

  // 🔄 Gọi lại fetchCart mỗi khi user thay đổi (login/logout)
  useEffect(() => {
    fetchCart();
  }, [user]);

  return (
    <CartContext.Provider
      value={{
        cart,
        selectedItems,
        addItem,
        removeItem,
        updateItem,
        clearCart,
        fetchCart,
        toggleSelectItem,
        totalSelectedPrice,
        getSelectedForCheckout,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
