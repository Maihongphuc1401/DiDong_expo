import React, { useEffect, useState, useContext } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  SafeAreaView,
} from "react-native";
import { useRouter } from "expo-router";
import ProductService from "../../service/ProductService";
import { AppContext } from "../../hook/Appcontext";

const getImageUrl = (url) =>
  !url
    ? "https://cdn-icons-png.flaticon.com/512/2748/2748558.png"
    : url.startsWith("http")
    ? url
    : `http://192.168.109.240:8000/storage/${url}`;

export default function ProductHome() {
  const { user } = useContext(AppContext);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [visibleCount, setVisibleCount] = useState(6);
  const [search, setSearch] = useState("");
  const router = useRouter();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const data = await ProductService.getList();
        setProducts(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Lỗi tải sản phẩm:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [user]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#00B8D9" />
      </View>
    );
  }

  const filteredProducts = products.filter((p) =>
    p.name?.toLowerCase().includes(search.toLowerCase())
  );

  const handleLoadMore = () => setVisibleCount((prev) => prev + 6);

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.productCard}
      activeOpacity={0.9}
      onPress={() => router.push(`/product/${item.id}`)}
    >
      <Image
        source={{ uri: getImageUrl(item.image_url) }}
        style={styles.productImage}
      />
      <Text style={styles.productName} numberOfLines={2}>
        {item.name}
      </Text>

      {item.price_discount && item.price_discount > 0 ? (
        <View style={{ alignItems: "center" }}>
          <Text style={styles.priceOriginal}>
            {Number(item.price).toLocaleString("vi-VN")}đ
          </Text>
          <Text style={styles.priceDiscount}>
            {Number(item.price_discount).toLocaleString("vi-VN")}đ
          </Text>
        </View>
      ) : (
        <Text style={styles.priceDiscount}>
          {Number(item.price).toLocaleString("vi-VN")}đ
        </Text>
      )}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* 🔷 Header tone lạnh */}
      <View style={styles.header}>
        <Text style={styles.greeting}>
          👋 Xin chào, {user ? user.name : "Khách hàng"}!
        </Text>
        <View style={styles.searchContainer}>
          <TextInput
            placeholder="Tìm kiếm sản phẩm, thương hiệu..."
            placeholderTextColor="#99A7BF"
            style={styles.searchInput}
            value={search}
            onChangeText={setSearch}
          />
        </View>
      </View>

      {/* 🛍️ Danh sách sản phẩm */}
      <FlatList
        data={filteredProducts.slice(0, visibleCount)}
        numColumns={2}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={styles.productGrid}
        showsVerticalScrollIndicator={false}
      />

      {/* 🔽 Nút xem thêm */}
      {filteredProducts.length > 0 ? (
        visibleCount < filteredProducts.length ? (
          <TouchableOpacity style={styles.loadMoreBtn} onPress={handleLoadMore}>
            <Text style={styles.loadMoreText}>Xem thêm</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.endMessage}>
            <Text style={styles.endText}>🎉 Hết sản phẩm rồi 🎉</Text>
          </View>
        )
      ) : (
        <View style={styles.endMessage}>
          <Text style={styles.endText}>Không tìm thấy sản phẩm nào</Text>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F3F6FB" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },

  // 🔵 Header tone lạnh
  header: {
    backgroundColor: "#1E2A78",
    paddingVertical: 18,
    paddingHorizontal: 16,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  greeting: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "700",
    marginBottom: 10,
  },
  searchContainer: {
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    shadowColor: "#1E2A78",
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 1 },
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: "#333",
  },

  // 🛒 Grid sản phẩm
  productGrid: {
    paddingHorizontal: 10,
    paddingBottom: 40,
  },
  productCard: {
    width: "47%",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    margin: "1.5%",
    padding: 10,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  productImage: {
    width: "100%",
    height: 150,
    resizeMode: "contain",
    marginBottom: 8,
    backgroundColor: "#F5F7FB",
    borderRadius: 8,
  },
  productName: {
    fontSize: 13,
    color: "#333",
    fontWeight: "500",
    marginBottom: 4,
  },
  priceOriginal: {
    fontSize: 12,
    color: "#888",
    textDecorationLine: "line-through",
  },
  priceDiscount: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#00B8D9",
  },

  // 🔽 Load more
  loadMoreBtn: {
    backgroundColor: "#00B8D9",
    marginHorizontal: 80,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 25,
    shadowColor: "#1E2A78",
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
  loadMoreText: { color: "#fff", fontWeight: "bold", fontSize: 15 },
  endMessage: { alignItems: "center", marginBottom: 20 },
  endText: { fontSize: 14, color: "#55627A" },
});
