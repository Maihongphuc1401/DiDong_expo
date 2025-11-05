import React, { useState, useContext, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Alert,
  ActivityIndicator,
  ScrollView,
  Image,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import * as FileSystem from "expo-file-system/legacy";
import { AppContext } from "../hook/Appcontext";
import UserService from "../service/UserService";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

// 🖼️ Hàm fix URL ảnh chuẩn từ server Laravel
const getAvatarUrl = (avatar) => {
  if (!avatar) return null;
  if (avatar.startsWith("http")) return avatar;
  return `http://172.20.10.9:8000/${avatar}`; // đổi IP này theo máy mày
};

export default function ProfileEdit() {
  const { user, token, updateUser, loading } = useContext(AppContext);
  const router = useRouter();

  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [avatar, setAvatar] = useState(null);
  const [saving, setSaving] = useState(false);

  // ✅ Load thông tin user khi mở trang
  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setAddress(user.address || "");
      setPhone(user.phone || "");
      setAvatar(getAvatarUrl(user.avatar));
    }
  }, [user]);

  // 📂 Lưu ảnh chọn/chụp vào thư mục avatar trong app
  const saveToLocalAvatarFolder = async (uri) => {
    try {
      const fileName = uri.split("/").pop();
      const dir = FileSystem.documentDirectory + "avatar/";
      await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
      const newPath = dir + fileName;
      await FileSystem.copyAsync({ from: uri, to: newPath });
      console.log("✅ Ảnh đã lưu tại:", newPath);
      return newPath;
    } catch (error) {
      console.log("❌ Lỗi khi lưu ảnh:", error);
      return uri;
    }
  };

  // 🖼️ Chọn ảnh từ thư viện
  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.9,
    });
    if (!result.canceled) {
      const savedUri = await saveToLocalAvatarFolder(result.assets[0].uri);
      setAvatar(savedUri);
    }
  };

  // 📷 Chụp ảnh từ camera
  const takePhoto = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Quyền bị từ chối", "Vui lòng cho phép truy cập camera.");
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.9,
    });

    if (!result.canceled) {
      const savedUri = await saveToLocalAvatarFolder(result.assets[0].uri);
      setAvatar(savedUri);
    }
  };

  // 💾 Lưu thông tin user
  const handleUpdate = async () => {
    if (!name.trim()) return Alert.alert("Lỗi", "Họ và tên không được để trống!");

    setSaving(true);
    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("address", address);
      formData.append("phone", phone);

      // ✅ Thêm ảnh nếu có
      if (avatar && !avatar.startsWith("http")) {
        let filename = avatar.split("/").pop();
        if (!/\.(jpg|jpeg|png)$/i.test(filename)) filename += ".jpg";
        const ext = filename.split(".").pop();

        formData.append("avatar", {
          uri: avatar,
          name: filename,
          type: `image/${ext}`,
        });
      }

      // ✅ Gửi request API
      const res = await UserService.updateUser(token, formData);
      const updatedUser = res.user || res.data || res;
      updateUser(updatedUser);

      // ✅ Hiển thị lại ảnh server ngay
      if (updatedUser.avatar) setAvatar(getAvatarUrl(updatedUser.avatar));

      Alert.alert("✅ Thành công", "Thông tin đã được cập nhật!");
    } catch (error) {
      console.error("Lỗi cập nhật user:", error.response || error);
      Alert.alert("❌ Lỗi", "Không thể cập nhật thông tin!");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#00B8D9" />
      </View>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#F3F6FB" }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
        >
          {/* 🔙 Nút quay lại */}
          <TouchableOpacity
            onPress={() => router.push("/(tabs)/account")}
            style={styles.backButton}
          >
            <Ionicons name="arrow-back" size={22} color="#1E2A78" />
            <Text style={styles.backButtonText}>Quay lại</Text>
          </TouchableOpacity>

          <Text style={styles.title}>Chỉnh sửa hồ sơ</Text>

          {/* 🖼️ Ảnh đại diện */}
          <View style={styles.avatarSection}>
            <View style={styles.avatarContainer}>
              {avatar ? (
                <Image
                  source={{ uri: avatar }}
                  style={styles.avatar}
                  onError={() => console.log("⚠️ Không tải được ảnh:", avatar)}
                />
              ) : (
                <View style={styles.avatarPlaceholder}>
                  <Ionicons name="person" size={50} color="#9FB3D9" />
                </View>
              )}
            </View>

            <View style={styles.avatarOptions}>
              <TouchableOpacity onPress={pickImage} style={styles.avatarBtn}>
                <Ionicons name="images" size={16} color="#fff" />
                <Text style={styles.avatarBtnText}>Chọn ảnh</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={takePhoto} style={styles.avatarBtn}>
                <Ionicons name="camera" size={16} color="#fff" />
                <Text style={styles.avatarBtnText}>Chụp ảnh</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* ✍️ Form nhập */}
          <View style={styles.form}>
            <Text style={styles.label}>Họ và tên</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              style={styles.input}
              placeholder="Nhập họ và tên"
              placeholderTextColor="#999"
            />

            <Text style={styles.label}>Địa chỉ</Text>
            <TextInput
              value={address}
              onChangeText={setAddress}
              style={styles.input}
              placeholder="Nhập địa chỉ"
              placeholderTextColor="#999"
            />

            <Text style={styles.label}>Số điện thoại</Text>
            <TextInput
              value={phone}
              onChangeText={setPhone}
              style={styles.input}
              placeholder="Nhập số điện thoại"
              keyboardType="phone-pad"
              placeholderTextColor="#999"
            />
          </View>

          {/* 💾 Nút lưu */}
          <TouchableOpacity
            style={[styles.saveButton, saving && { backgroundColor: "#88D2E0" }]}
            onPress={handleUpdate}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.saveButtonText}>💾 Lưu thay đổi</Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, alignItems: "center" },
  backButton: {
    flexDirection: "row",
    alignSelf: "flex-start",
    alignItems: "center",
    marginBottom: 10,
  },
  backButtonText: {
    marginLeft: 6,
    fontSize: 16,
    color: "#1E2A78",
    fontWeight: "600",
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#1E2A78",
    marginVertical: 20,
  },
  avatarSection: { alignItems: "center", marginBottom: 25 },
  avatarContainer: {
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: "#E7ECF7",
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
    elevation: 4,
    borderWidth: 3,
    borderColor: "#00B8D9",
  },
  avatar: { width: "100%", height: "100%" },
  avatarPlaceholder: {
    justifyContent: "center",
    alignItems: "center",
    flex: 1,
  },
  avatarOptions: {
    flexDirection: "row",
    marginTop: 12,
  },
  avatarBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#00B8D9",
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 10,
    marginHorizontal: 5,
    shadowColor: "#1E2A78",
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  avatarBtnText: { color: "#fff", fontWeight: "600", marginLeft: 5 },
  form: { width: "100%" },
  label: {
    alignSelf: "flex-start",
    fontSize: 15,
    color: "#1E2A78",
    marginBottom: 6,
    marginTop: 10,
    fontWeight: "600",
  },
  input: {
    width: "100%",
    borderWidth: 1,
    borderColor: "#D5DBE7",
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    backgroundColor: "#fff",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 1 },
  },
  saveButton: {
    width: "100%",
    backgroundColor: "#00B8D9",
    paddingVertical: 15,
    borderRadius: 12,
    marginTop: 30,
    alignItems: "center",
    shadowColor: "#1E2A78",
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
  saveButtonText: { color: "#fff", fontSize: 16, fontWeight: "700" },
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
});
